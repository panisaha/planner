/* Cloudflare Worker — My Planner APIs.
   Secrets:
   APPWRITE_API_KEY, EITAA_PROGRAM_TOKEN
   Vars:
   APPWRITE_DATABASE_ID, APP_ORIGIN
   Durable Object binding: IDENTITY_COUNTER
*/
const encoder = new TextEncoder();
const json = (body, status=200, headers={}) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type":"application/json; charset=utf-8", ...headers }
});
function corsHeaders(origin, env) {
  const allowed = env.APP_ORIGIN || "";
  if (!origin || origin !== allowed) return {};
  return { "Access-Control-Allow-Origin":allowed, "Access-Control-Allow-Methods":"POST, OPTIONS",
    "Access-Control-Allow-Headers":"Content-Type", "Vary":"Origin" };
}
async function hmac(keyBytes, data) {
  const key = await crypto.subtle.importKey("raw", keyBytes, {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC",key,data));
}
function toHex(bytes) { return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join(""); }
function safeEqual(a,b) {
  if(a.length!==b.length)return false; let diff=0;
  for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
async function verifyInitData(initData, token) {
  if(typeof initData!=="string"||initData.length>10000)return null;
  const params=new URLSearchParams(initData), receivedHash=params.get("hash")||"";
  if(!receivedHash)return null;
  params.delete("hash");
  const checkString=Array.from(params.entries()).sort(([a],[b])=>a<b?-1:a>b?1:0)
    .map(([key,value])=>key+"="+value).join("\n");
  const secret=await hmac(encoder.encode("WebAppData"),encoder.encode(token));
  const calculated=toHex(await hmac(secret,encoder.encode(checkString)));
  if(!safeEqual(calculated,receivedHash.toLowerCase()))return null;
  const authDate=Number(params.get("auth_date")), now=Math.floor(Date.now()/1000);
  if(!Number.isFinite(authDate)||authDate>now+60||now-authDate>900)return null;
  try { const user=JSON.parse(params.get("user")||"null"); return user&&user.id!=null?user:null; }
  catch { return null; }
}
async function handleGuestIdentity(request,env) {
  if(!env.APPWRITE_API_KEY||!env.APPWRITE_DATABASE_ID||!env.IDENTITY_COUNTER)
    return json({ok:false,error:"identity_service_not_configured"},503);
  const body=await request.json().catch(()=>null);
  if(!body||typeof body.requestId!=="string"||!/^[0-9a-f-]{36}$/i.test(body.requestId))
    return json({ok:false,error:"invalid_request"},400);

  const counterId=env.IDENTITY_COUNTER.idFromName("global-public-user-number");
  const counter=env.IDENTITY_COUNTER.get(counterId);
  const allocation=await counter.fetch("https://identity-counter/allocate",{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requestId:body.requestId})
  });
  if(!allocation.ok)return json({ok:false,error:"id_allocation_failed"},503);
  const allocated=await allocation.json();
  if(allocated.existing)return json({ok:true,identity:{id:String(allocated.id),displayName:"کاربر "+allocated.id,createdAt:allocated.createdAt}});

  const id=String(allocated.id), createdAt=allocated.createdAt;
  const row={
    guestId:id, displayName:"کاربر "+id, authMethod:"guest", accountType:"guest",
    registeredAt:createdAt, accountStatus:"active", registrationSource:"web", guestDataMigrated:false
  };
  const url="https://fra.cloud.appwrite.io/v1/tablesdb/"+encodeURIComponent(env.APPWRITE_DATABASE_ID)+
    "/tables/users/rows";
  const saved=await fetch(url,{method:"POST",headers:{
    "Content-Type":"application/json","X-Appwrite-Project":"6b2272e4001ae2655709",
    "X-Appwrite-Key":env.APPWRITE_API_KEY
  },body:JSON.stringify({rowId:"guest-"+id,data:row})});
  if(!saved.ok){
    const detail=await saved.text();
    console.error("Appwrite guest row creation failed",saved.status,detail.slice(0,500));
    return json({ok:false,error:"identity_record_creation_failed"},502);
  }
  return json({ok:true,identity:{id,displayName:row.displayName,createdAt}});
}
async function handleSend(request,env) {
  if(!env.EITAA_PROGRAM_TOKEN)return json({ok:false,error:"server_not_configured"},503);
  if(!env.NOTIFICATION_KV)return json({ok:false,error:"notification_storage_not_configured"},503);
  const body=await request.json().catch(()=>null);
  if(!body||typeof body.text!=="string"||!body.text.trim()||body.text.length>1800)return json({ok:false,error:"invalid_message"},400);
  const user=await verifyInitData(body.initData,env.EITAA_PROGRAM_TOKEN);
  if(!user)return json({ok:false,error:"invalid_or_expired_init_data_or_permission"},401);
  if(user.allows_write_to_pm!==true)return json({ok:false,error:"write_permission_required"},403);
  const notificationId=String(body.notificationId||"").slice(0,100);
  if(!notificationId)return json({ok:false,error:"notification_id_required"},400);
  const idempotencyKey="sent:"+String(user.id)+":"+notificationId;
  if(await env.NOTIFICATION_KV.get(idempotencyKey))return json({ok:true,result:"success",duplicate:true});
  const day=new Date().toISOString().slice(0,10), dailyKey="daily:"+String(user.id)+":"+day;
  const sentToday=Number(await env.NOTIFICATION_KV.get(dailyKey)||"0");
  const userLimit=Math.max(1,Math.min(50,Number(env.MAX_USER_MESSAGES_PER_DAY||10)));
  if(sentToday>=userLimit)return json({ok:false,error:"user_daily_message_limit_reached"},429);
  const response=await fetch("https://eitaayar.ir/api/app/sendMessage",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({token:env.EITAA_PROGRAM_TOKEN,chat_id:user.id,text:body.text})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||result.ok!==true||result.result!=="success")
    return json({ok:false,error:String(result.description||result.error||"eitaa_send_failed").slice(0,180)},response.status===429?429:502);
  await env.NOTIFICATION_KV.put(idempotencyKey,"1");
  await env.NOTIFICATION_KV.put(dailyKey,String(sentToday+1),{expirationTtl:172800});
  return json({ok:true,result:"success"});
}
export class IdentityCounter {
  constructor(ctx) { this.ctx=ctx; }
  async fetch(request) {
    if(request.method!=="POST")return json({error:"method_not_allowed"},405);
    const body=await request.json().catch(()=>null);
    if(!body||typeof body.requestId!=="string")return json({error:"invalid_request"},400);
    return this.ctx.storage.transaction(async tx=>{
      const prior=await tx.get("request:"+body.requestId);
      if(prior)return json({...prior,existing:true});
      const current=await tx.get("lastId")||1000;
      const next=current+1, createdAt=new Date().toISOString();
      const record={id:next,createdAt};
      await tx.put("lastId",next);
      await tx.put("request:"+body.requestId,record);
      return json(record);
    });
  }
}
export default {
  async fetch(request,env) {
    const origin=request.headers.get("Origin")||"", headers=corsHeaders(origin,env);
    if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
    if(origin&&Object.keys(headers).length===0)return json({ok:false,error:"origin_not_allowed"},403);
    const url=new URL(request.url);
    let result;
    if(url.pathname==="/api/identity/guest"&&request.method==="POST")result=await handleGuestIdentity(request,env);
    else if(url.pathname==="/api/eitaa/messages"&&request.method==="POST")result=await handleSend(request,env);
    else return json({ok:false,error:"not_found"},404);
    const merged=new Headers(result.headers);Object.entries(headers).forEach(([k,v])=>merged.set(k,v));
    return new Response(result.body,{status:result.status,headers:merged});
  }
};
