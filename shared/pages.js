/* MY PLANNER — PAGE RENDERER */
import { getState, addItem, updateItem, deleteItem, updateSettings, archiveItem, moveToTrash, restoreBucketItem, moveArchivedItemToTrash, permanentlyDeleteBucketItem } from "./store.js";
import ThemeManager from "./theme.js";
import { setLanguage, getLanguage } from "./language.js";
import { showToast } from "./messages.js";
import EitaaBridge from "./eitaa.js";
import SearchManager from "./search.js";
import { navigateTo } from "./router.js";
import { getIdentity, createGuestIdentity } from "./identity.js";

const EN_TEXT = {
"صبح بخیر":"Good morning","روز بخیر":"Good day","عصر بخیر":"Good evening",
"برای امروزت یک برنامه‌ی سبک و قابل انجام بچین.":"Build a light, achievable plan for today.",
"یک قدم کوچک هم پیشرفت محسوب می‌شود.":"Every small step counts.",
"افزودن وظیفه":"Add task","وظایف باقی‌مانده":"Remaining tasks","برای پیگیری":"To follow up",
"تکمیل‌شده":"Completed","در همه‌ی روزها":"All time","اهداف فعال":"Active goals","قدم‌های بلندمدت":"Long-term steps",
"کارهای پیش رو":"Upcoming tasks","رفتن به همه وظایف":"View all tasks","پیشنهاد امروز":"Today's suggestion",
"برنامه‌ات شلوغ به نظر می‌رسد؛ فقط سه کار مهم را برای امروز انتخاب کن.":"Your schedule looks busy; choose just three important tasks for today.",
"یک کار را انتخاب کن و فقط ۱۵ دقیقه روی شروع آن تمرکز کن.":"Choose one task and focus on getting started for just 15 minutes.",
"امروز فضای خوبی برای برنامه‌ریزی و تعیین یک هدف کوچک داری.":"Today is a good opportunity to plan and set a small goal.",
"پیشنهاد محلی برنامه؛ اتصال هوش مصنوعی هنوز راه‌اندازی نشده است.":"A local suggestion. AI service is not connected yet.",
"کارهایت را ثبت کن، اولویت بده و پیشرفت را ببین.":"Add tasks, set priorities, and track your progress.",
"مثلاً: مرور فصل اول":"e.g. Review chapter one","عنوان وظیفه":"Task title","موعد":"Due date","اولویت":"Priority",
"متوسط":"Medium","زیاد":"High","کم":"Low","افزودن":"Add","وظیفه ذخیره شد":"Task saved",
"در انتظار انجام":"Pending","عنوان":"Title","توضیحات":"Details","توضیحات (اختیاری)":"Details (optional)",
"ذخیره":"Save","ذخیره شد":"Saved","بدون عنوان":"Untitled","بدون موعد":"No due date","موعد: ":"Due: ",
"افزودن مورد جدید":"Add new item","موارد ثبت‌شده":"Saved items","عنوان یادداشت":"Note title",
"ثبت رویداد":"Add event","عنوان رویداد":"Event title","تاریخ":"Date","ساعت":"Time","رویداد ثبت شد":"Event saved",
"قرارها و رویدادهای مهمت را ثبت کن.":"Keep track of important events and appointments.",
"یک بازه‌ی کوتاه انتخاب کن و با تمرکز پیش برو.":"Choose a short session and focus.",
"تایمر تمرکز":"Focus timer","شروع":"Start","مکث":"Pause","ادامه":"Resume","شروع مجدد":"Restart",
"مدت پیش‌فرض: ۲۵ دقیقه":"Default duration: 25 minutes","آفرین! زمان تمرکز تمام شد.":"Well done! Your focus session is complete.",
"اطلاعاتت را اینجا ثبت و در همین دستگاه نگه‌داری کن.":"Add information here and keep it on this device.",
"موارد بایگانی‌شده را هر زمان خواستی برگردان.":"Restore archived items whenever you like.",
"موارد حذف‌شده را بازیابی یا برای همیشه پاک کن.":"Restore deleted items or remove them permanently.",
"بازیابی":"Restore","انتقال به زباله‌دان":"Move to trash","حذف همیشگی":"Delete permanently",
"پیشنهادها و گزارش خطاهایت را برای بررسی ثبت کن.":"Send suggestions and bug reports.",
"ارسال پیام":"Send message","پیام":"Message","گزارش خطا":"Bug report","پیشنهاد ویژگی":"Feature suggestion",
"شناسه ایتا":"Eitaa ID","پیامت را بنویس...":"Write your message...","نوع درخواست":"Request type",
"ثبت درخواست":"Submit request","درخواست روی همین دستگاه ذخیره شد؛ ارسال به پشتیبانی هنوز متصل نیست.":"Request saved on this device; support delivery is not connected yet.",
"اتصال هوش مصنوعی":"AI connection",
"زیرساخت رابط دستیار آماده شده، اما سرویس مدل هوش مصنوعی هنوز به سرور متصل نشده است؛ بنابراین این صفحه فعلاً پاسخ ساختگی را به‌عنوان هوش مصنوعی نمایش نمی‌دهد.":"The assistant interface is ready, but the AI model service is not connected to the server. No simulated AI responses are shown.",
"وظایف باز فعلی: ":"Open tasks: "," مورد. پس از اتصال امن سرویس AI، دستیار می‌تواند با اجازه‌ی تو از همین داده‌ها برای پیشنهاد برنامه استفاده کند.":" items. Once the AI service is securely connected, it can use this data with your permission to suggest a plan.",
"نمای کلی بر اساس اطلاعات ذخیره‌شده در این دستگاه.":"Overview based on information stored on this device.",
"نمای کلی بخش‌های برنامه.":"Overview of your planner sections.",
"کل وظایف":"Total tasks","ثبت‌شده":"Saved","در انتظار":"Pending","وظایف باز":"Open tasks","اهداف":"Goals","عادت‌ها":"Habits",
"جستجو در وظایف، یادداشت‌ها و رویدادها...":"Search tasks, notes, and events...",
"برای جستجو، عبارتی بنویس.":"Type something to search."

,"هنوز موردی ثبت نشده است.":"Nothing has been added yet."
,"تغییر وضعیت وظیفه":"Change task status"
,"وظیفه بایگانی شد":"Task archived"
,"وظیفه به زباله‌دان منتقل شد":"Task moved to trash"
,"در انتظار انجام · ":"Pending · "
,"تکمیل‌شده · ":"Completed · "
,"موارد ثبت‌شده · ":"Saved items · "
,"حذف":"Delete"
,"رویدادها":"Events"
,"مای پلنر را مطابق سلیقه‌ات تنظیم کن.":"Customize My Planner to suit you."
,"ظاهر و رنگ‌بندی":"Appearance & colors"
,"حال‌وهوای رنگی دلخواهت را انتخاب کن.":"Choose your preferred color palette."
,"زبان برنامه":"App language"
,"نوع تقویم":"Calendar type"
,"نیمه‌شب":"Midnight"
,"روشن":"Light"
,"قهوه‌ای":"Coffee"
,"رز":"Rose"
,"آلویی":"Plum"
,"یاسی":"Lavender"
,"اقیانوسی":"Ocean"
,"سبز مریم‌گلی":"Sage"
,"زبان رابط برنامه. ترجمه‌ی بخش‌های قدیمی‌تر نیز در حال تکمیل است.":"The interface language. Translation of older sections is being completed."
,"تقویمی را که برای نمایش تاریخ‌ها می‌خواهی انتخاب کن.":"Choose the calendar used to display dates."
,"تقویم شمسی":"Persian calendar"
,"تقویم میلادی":"Gregorian calendar"
,"داده‌های برنامه":"Planner data"
,"اطلاعات برنامه در مرورگر همین دستگاه ذخیره می‌شود.":"Your planner data is stored in this browser on this device."
,"اتصال به ایتا":"Eitaa connection"
,"این گزینه فقط داخل محیط برنامک ایتا فعال می‌شود.":"This option is available inside the Eitaa mini app."
,"فعال‌سازی پیام‌های ایتا":"Enable Eitaa messages"
,"حساب متصل: ":"Connected account: "
,"مجوز ارسال پیام داده نشد.":"Message permission was not granted."
,"مجوز پیام‌رسانی ثبت شد؛ سرویس سرور هنوز آماده نیست.":"Messaging permission was saved; the server service is not ready yet."
,"زبان و تقویم":"Language & calendar"
,"فارسی":"Persian"
,"پیام‌رسانی My Planner برای این حساب فعال شد.":"My Planner messaging is enabled for this account."
,"متن پیام":"Message"
,"درخواست پشتیبانی: ":"Support request: "
,"دستیار برنامه‌ریزی My Planner":"My Planner planning assistant"
,"انجام‌شده":"Completed"
,"باقی‌مانده":"Remaining"
};
function localizeRenderedPage(root) {
  if (getLanguage() !== "en" || !root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const original = node.nodeValue;
    const trimmed = original.trim();
    if (EN_TEXT[trimmed]) node.nodeValue = original.replace(trimmed, EN_TEXT[trimmed]);
    else if (trimmed.startsWith("موعد: ")) node.nodeValue = original.replace(trimmed, "Due: " + trimmed.slice(6));
    else if (trimmed.startsWith("عنوان ")) node.nodeValue = original.replace(trimmed, "Title " + trimmed.slice(6));
    else if (trimmed.startsWith("درخواست پشتیبانی: ")) node.nodeValue = original.replace(trimmed, "Support request: " + trimmed.slice(17));
    else if (trimmed.startsWith("وظایف باز فعلی: ")) node.nodeValue = original.replace(trimmed, "Currently open tasks: " + trimmed.slice(16));
  }
  root.querySelectorAll("input[placeholder],textarea[placeholder]").forEach(el => {
    if (EN_TEXT[el.placeholder]) el.placeholder = EN_TEXT[el.placeholder];
  });
  root.querySelectorAll("[aria-label]").forEach(el => {
    if (EN_TEXT[el.getAttribute("aria-label")]) el.setAttribute("aria-label", EN_TEXT[el.getAttribute("aria-label")]);
  });
}

const PAGE_TITLES = {
  home:"خانه", calendar:"تقویم", tasks:"وظایف", journal:"دفتر روزانه",
  goals:"اهداف", focus:"تمرکز", study:"مطالعه", finance:"مدیریت مالی",
  statistics:"آمار", "ai-planner":"برنامه‌ریز هوشمند", reminders:"یادآورها",
  "habit-garden":"باغ عادت‌ها", mood:"حال و انرژی", bookshelf:"کتابخانه",
  watchlist:"فهرست تماشا", notes:"یادداشت‌ها", "life-dashboard":"داشبورد زندگی",
  settings:"تنظیمات", support:"پشتیبانی", archive:"بایگانی", trash:"زباله‌دان", profile:"پروفایل", register:"ثبت‌نام"
};
const COLLECTIONS = {
  tasks:"tasks", calendar:"events", goals:"goals", notes:"notes",
  journal:"journalEntries", reminders:"reminders", mood:"moodEntries",
  "habit-garden":"habits", study:"studySubjects", finance:"transactions",
  bookshelf:"books", watchlist:"watchlist", statistics:"tasks", "ai-planner":"notes", "life-dashboard":"tasks"
};
let activePage = "home";

const $ = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};
const button = (text, cls, action) => {
  const node = $("button", "btn " + (cls || "btn-secondary"), text);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
};
const submitButton = (text, cls) => { const node = $("button", "btn " + (cls || "btn-primary"), text); node.type = "submit"; return node; };
const card = (title, body, extra) => {
  const node = $("section", "card " + (extra || ""));
  if (title) node.append($("h2", "card-title", title));
  if (body) node.append(body);
  return node;
};
const empty = (message) => $("p", "empty-copy", message);
const faDate = (date) => {
  try { return new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium"}).format(new Date(date)); }
  catch { return date || "—"; }
};
const todayISO = () => {
  const d = new Date();
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
};
const list = (items, renderer) => {
  const ul = $("div","record-list");
  if (!items.length) { ul.append(empty("هنوز موردی ثبت نشده است.")); return ul; }
  items.forEach(item => ul.append(renderer(item)));
  return ul;
};

function makeHeader(page) {
  const header = document.getElementById("app-header");
  if (!header) return;
  const identity = getIdentity();
  const wrap = $("div","app-topbar");
  const brand = $("div","brand-lockup");
  const mark = $("img","brand-mark");
  mark.src = "./assets/icons/app-icon.svg";
  mark.alt = "My Planner";
  const names = $("div","brand-names");
  names.append($("strong","","My Planner"));
  if (identity?.displayName) names.append($("small","brand-user-name",identity.displayName));
  brand.append(mark,names);

  const actions = $("div","topbar-actions");
  const addAction = (icon, label, handler, extraClass = "") => {
    const control = button("", "icon-button topbar-icon " + extraClass, handler);
    control.setAttribute("aria-label", label);
    const glyph = document.createElement("i");
    glyph.setAttribute("data-lucide", icon);
    glyph.setAttribute("aria-hidden", "true");
    control.append(glyph);
    actions.append(control);
  };
  addAction("search",getLanguage()==="en"?"Search":"جستجو",()=>document.dispatchEvent(new CustomEvent("planner:searchopen")));
  addAction("bell",getLanguage()==="en"?"Notifications":"اعلان‌ها",()=>navigateTo("reminders"));
  addAction("archive",getLanguage()==="en"?"Archive":"بایگانی",()=>navigateTo("archive"));
  addAction("trash-2",getLanguage()==="en"?"Trash":"سطل زباله",()=>navigateTo("trash"));
  addAction("headset",getLanguage()==="en"?"Support":"پشتیبانی",()=>navigateTo("support"));
  addAction("user-round",getLanguage()==="en"?"Profile":"پروفایل",()=>navigateTo("profile"),"profile-button");

  wrap.append(brand,actions);
  header.replaceChildren(wrap);
  if (window.lucide?.createIcons) window.lucide.createIcons();
}

const PAGE_TITLES_EN = {
  home:"Home",calendar:"Calendar",tasks:"Tasks",journal:"Journal",goals:"Goals",focus:"Focus",
  study:"Study",finance:"Finance",statistics:"Statistics","ai-planner":"AI Planner",reminders:"Reminders",
  "habit-garden":"Habit Garden",mood:"Mood & Energy",bookshelf:"Bookshelf",watchlist:"Watchlist",
  notes:"Notes","life-dashboard":"Life Dashboard",settings:"Settings",support:"Support",archive:"Archive",trash:"Trash",profile:"Profile",register:"Create account"
};
function pageHeading(page, subtitle) {
  const head = $("div","page-heading");
  const copy = $("div","");
  const en = getLanguage() === "en";
  const englishSubtitles = {
    home:"A little progress still counts.",calendar:"Plan your time with clarity.",
    tasks:"Keep your next steps in one place.",journal:"A space for your daily thoughts.",
    goals:"Turn intentions into achievable steps.",focus:"Make room for focused work.",
    study:"Organize your learning.",finance:"Keep an eye on your finances.",
    statistics:"See your progress over time.", "ai-planner":"A thoughtful planning companion.",
    reminders:"The things you don't want to miss.", "habit-garden":"Small habits grow over time.",
    mood:"Check in with yourself.",bookshelf:"Your reading corner.",watchlist:"Keep track of what you want to watch.",
    notes:"Your ideas, collected.", "life-dashboard":"A wider view of your life.",
    settings:"Make My Planner feel like yours."
  };
  copy.append($("h1","page-title",en?(PAGE_TITLES_EN[page]||"My Planner"):(PAGE_TITLES[page]||"My Planner")));
  const translatedSubtitle=en?(englishSubtitles[page]||""):subtitle;
  if (translatedSubtitle) copy.append($("p","page-subtitle",translatedSubtitle));
  head.append(copy);
  return head;
}

function statCard(label,value,detail) {
  const el = $("div","stat-card");
  el.append($("span","stat-label",label),$("strong","stat-value",String(value)),$("small","stat-detail",detail||""));
  return el;
}

function renderHome(container) {
  const state = getState();
  const tasks = state.tasks || [];
  const todayTasks = tasks.filter(t => t.status !== "completed");
  const done = tasks.filter(t => t.status === "completed").length;
  const goals = state.goals || [];
  const greeting = new Date().getHours()<12 ? "صبح بخیر" : new Date().getHours()<18 ? "روز بخیر" : "عصر بخیر";
  container.append(pageHeading("home","یک قدم کوچک هم پیشرفت محسوب می‌شود."));
  const welcome = card("",null,"welcome-card");
  const welcomeRow = $("div","welcome-row");
  const welcomeCopy = $("div","");
  welcomeCopy.append($("span","eyebrow",faDate(new Date())), $("h2","welcome-title",greeting+" 🌱"), $("p","welcome-text","برای امروزت یک برنامه‌ی سبک و قابل انجام بچین."));
  welcomeRow.append(welcomeCopy,button("افزودن وظیفه","btn-primary",()=>openEditor("tasks")));
  welcome.append(welcomeRow);
  container.append(welcome);
  const stats = $("div","stats-grid");
  stats.append(statCard("وظایف باقی‌مانده",todayTasks.length,"برای پیگیری"),statCard("تکمیل‌شده",done,"در همه‌ی روزها"),statCard("اهداف فعال",goals.filter(g=>g.status!=="completed").length,"قدم‌های بلندمدت"));
  container.append(stats);
  const grid = $("div","content-grid");
  const taskCard = card("کارهای پیش رو",list(todayTasks.slice(0,5),t=>taskRow(t)));
  taskCard.append(button("رفتن به همه وظایف","btn-quiet",()=>location.hash="#/fa/tasks"));
  const insight = card("پیشنهاد امروز",null,"insight-card");
  insight.append($("p","insight-copy",todayTasks.length>5
    ? "برنامه‌ات شلوغ به نظر می‌رسد؛ فقط سه کار مهم را برای امروز انتخاب کن."
    : todayTasks.length ? "یک کار را انتخاب کن و فقط ۱۵ دقیقه روی شروع آن تمرکز کن."
    : "امروز فضای خوبی برای برنامه‌ریزی و تعیین یک هدف کوچک داری."));
  insight.append($("span","insight-note","پیشنهاد محلی برنامه؛ اتصال هوش مصنوعی هنوز راه‌اندازی نشده است."));
  grid.append(taskCard,insight);
  container.append(grid);
}

function taskRow(task) {
  const row = $("div","task-row");
  const check = $("input","task-check");
  check.type="checkbox"; check.checked=task.status==="completed";
  check.setAttribute("aria-label","تغییر وضعیت وظیفه");
  check.addEventListener("change",()=>{updateItem("tasks",task.id,{status:check.checked?"completed":"pending"});renderPage(activePage);});
  const body = $("div","task-row-body");
  body.append($("strong","task-name",task.title||"بدون عنوان"));
  const meta = $("small","task-meta",(task.dueDate?"موعد: "+faDate(task.dueDate):"بدون موعد")+(task.priority?" · "+priorityLabel(task.priority):""));
  body.append(meta);
  const actions=$("div","record-actions");
  actions.append(button("بایگانی","row-remove",()=>{archiveItem("tasks",task.id);renderPage(activePage);showToast("وظیفه بایگانی شد");}));
  actions.append(button("×","row-remove",()=>{moveToTrash("tasks",task.id);renderPage(activePage);showToast("وظیفه به زباله‌دان منتقل شد");}));
  row.append(check,body,actions);
  if(task.status==="completed") row.classList.add("is-complete");
  return row;
}
function priorityLabel(p){return ({high:"زیاد",medium:"متوسط",low:"کم"})[p]||p;}

function renderTasks(container) {
  const tasks = getState().tasks || [];
  container.append(pageHeading("tasks","کارهایت را ثبت کن، اولویت بده و پیشرفت را ببین."));
  const panel = card("افزودن وظیفه",null,"editor-card");
  const form = $("form","inline-form");
  const title = $("input","form-control"); title.placeholder="مثلاً: مرور فصل اول"; title.required=true; title.maxLength=120;
  const date = $("input","form-control"); date.type="date"; date.value=todayISO();
  const priority = $("select","form-control");
  [["medium","متوسط"],["high","زیاد"],["low","کم"]].forEach(([v,l])=>{const o=$("option","",l);o.value=v;priority.append(o);});
  form.append(field("عنوان وظیفه",title),field("موعد",date),field("اولویت",priority),submitButton("افزودن","btn-primary"));
  form.addEventListener("submit",e=>{e.preventDefault();if(!title.value.trim())return;addItem("tasks",{title:title.value.trim(),dueDate:date.value,priority:priority.value,status:"pending"});showToast("وظیفه ذخیره شد");renderPage("tasks");});
  panel.append(form); container.append(panel);
  const pending=tasks.filter(t=>t.status!=="completed"), completed=tasks.filter(t=>t.status==="completed");
  const grid=$("div","content-grid");
  grid.append(card("در انتظار انجام · "+pending.length,list(pending,taskRow)),card("تکمیل‌شده · "+completed.length,list(completed,taskRow)));
  container.append(grid);
}

function field(label,control){
  const wrap=$("label","form-field");wrap.append($("span","field-label",label),control);return wrap;
}
function renderCollection(container,page){
  const collection=COLLECTIONS[page]||"notes";
  const items=getState()[collection]||[];
  const label=PAGE_TITLES[page]||page;
  container.append(pageHeading(page,"اطلاعاتت را اینجا ثبت و در همین دستگاه نگه‌داری کن."));
  const panel=card("افزودن مورد جدید",null,"editor-card");
  const form=$("form","inline-form");
  const title=$("input","form-control");title.placeholder=page==="notes"?"عنوان یادداشت": "عنوان "+label;title.required=true;title.maxLength=140;
  const details=$("textarea","form-control");details.placeholder="توضیحات (اختیاری)";details.rows=2;
  form.append(field("عنوان",title),field("توضیحات",details),submitButton("ذخیره","btn-primary"));
  form.addEventListener("submit",e=>{e.preventDefault();if(!title.value.trim())return;addItem(collection,{title:title.value.trim(),content:details.value.trim(),status:"active",date:todayISO()});showToast("ذخیره شد");renderPage(page);});
  panel.append(form);container.append(panel);
  container.append(card("موارد ثبت‌شده · "+items.length,list(items,item=>{
    const row=$("article","simple-record");
    const content=$("div","");content.append($("strong","",item.title||"بدون عنوان"));
    if(item.content)content.append($("p","record-description",item.content));
    content.append($("small","record-date",faDate(item.date||item.createdAt)));
    const actions=$("div","record-actions");
    actions.append(button("بایگانی","row-remove",()=>{archiveItem(collection,item.id);renderPage(page);}));
    actions.append(button("حذف","row-remove",()=>{moveToTrash(collection,item.id);renderPage(page);}));
    row.append(content,actions);
    return row;
  })));
}

function renderCalendar(container){
  const state=getState(),events=state.events||[];
  container.append(pageHeading("calendar","قرارها و رویدادهای مهمت را ثبت کن."));
  const panel=card("ثبت رویداد",null,"editor-card"),form=$("form","inline-form");
  const title=$("input","form-control");title.placeholder="عنوان رویداد";title.required=true;
  const date=$("input","form-control");date.type="date";date.value=todayISO();
  const time=$("input","form-control");time.type="time";
  form.append(field("عنوان",title),field("تاریخ",date),field("ساعت",time),submitButton("ثبت رویداد","btn-primary"));
  form.addEventListener("submit",e=>{e.preventDefault();if(!title.value.trim())return;addItem("events",{title:title.value.trim(),date:date.value,time:time.value});showToast("رویداد ثبت شد");renderPage("calendar");});
  panel.append(form);container.append(panel);
  const sorted=[...events].sort((a,b)=>(a.date||"").localeCompare(b.date||""));
  container.append(card("رویدادها",list(sorted,event=>{const row=$("div","simple-record");const body=$("div","",event.title+" · "+faDate(event.date)+(event.time?" · "+event.time:""));
    const actions=$("div","record-actions");
    actions.append(button("بایگانی","row-remove",()=>{archiveItem("events",event.id);renderPage("calendar");}));
    actions.append(button("حذف","row-remove",()=>{moveToTrash("events",event.id);renderPage("calendar");}));
    row.append(body,actions);return row;})));
}

function renderFocus(container){
  container.append(pageHeading("focus","یک بازه‌ی کوتاه انتخاب کن و با تمرکز پیش برو."));
  const panel=card("تایمر تمرکز",null,"focus-panel");
  const display=$("strong","timer-display","۲۵:۰۰");
  const controls=$("div","timer-controls");
  const start=button("شروع","btn-primary",()=>runTimer());
  let remaining=1500, timer=null;
  function paint(){display.textContent=String(Math.floor(remaining/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0");}
  function runTimer(){if(timer){clearInterval(timer);timer=null;start.textContent="ادامه";return;}start.textContent="مکث";timer=setInterval(()=>{remaining--;paint();if(remaining<=0){clearInterval(timer);timer=null;start.textContent="شروع دوباره";showToast("آفرین! زمان تمرکز تمام شد.");}},1000);}
  controls.append(start,button("شروع مجدد","btn-secondary",()=>{if(timer)clearInterval(timer);timer=null;remaining=1500;paint();start.textContent="شروع";}));
  panel.append(display,controls,$("p","muted-copy","مدت پیش‌فرض: ۲۵ دقیقه"));
  container.append(panel);
}

function renderSettings(container){
  const settings=getState().settings||{};
  const en=getLanguage()==="en";
  const t=en?{
    title:"Settings",subtitle:"Make My Planner feel like yours.",
    appearance:"Appearance & colors",appearanceHint:"Choose a complete color atmosphere.",
    language:"Language",calendar:"Calendar",dark:"Midnight",light:"Soft light",coffee:"Warm coffee",
    rose:"Rose",plum:"Plum",lavender:"Lavender",ocean:"Ocean",sage:"Sage",
    languageHint:"The interface language. Some older page content is still being localized.",
    calendarHint:"Choose the calendar used for dates.",
    persian:"Persian calendar",gregorian:"Gregorian calendar",
    device:"Your data",deviceHint:"Your planner data is saved in this browser on this device.",
    eitaa:"Eitaa connection",eitaaUnavailable:"This option is available inside the Eitaa mini app.",
    enableEitaa:"Enable Eitaa messages",account:"Connected account: ",
    permissionDenied:"Message permission was not granted.",
    connected:"Messaging permission was saved. The server service is not ready yet."
  }:{
    title:"تنظیمات",subtitle:"مای پلنر را مطابق سلیقه‌ات تنظیم کن.",
    appearance:"ظاهر و رنگ‌بندی",appearanceHint:"حال‌وهوای رنگی دلخواهت را انتخاب کن.",
    language:"زبان برنامه",calendar:"نوع تقویم",dark:"نیمه‌شب",light:"روشن",coffee:"قهوه‌ای",
    rose:"رز",plum:"آلویی",lavender:"یاسی",ocean:"اقیانوسی",sage:"سبز مریم‌گلی",
    languageHint:"زبان رابط برنامه. ترجمه‌ی بخش‌های قدیمی‌تر نیز در حال تکمیل است.",
    calendarHint:"تقویمی را که برای نمایش تاریخ‌ها می‌خواهی انتخاب کن.",
    persian:"تقویم شمسی",gregorian:"تقویم میلادی",
    device:"داده‌های برنامه",deviceHint:"اطلاعات برنامه در مرورگر همین دستگاه ذخیره می‌شود.",
    eitaa:"اتصال به ایتا",eitaaUnavailable:"این گزینه فقط داخل محیط برنامک ایتا فعال می‌شود.",
    enableEitaa:"فعال‌سازی پیام‌های ایتا",account:"حساب متصل: ",
    permissionDenied:"مجوز ارسال پیام داده نشد.",
    connected:"مجوز پیام‌رسانی ثبت شد؛ سرویس سرور هنوز آماده نیست."
  };
  container.append(pageHeading("settings",t.subtitle));
  const appearance=card(t.appearance,null,"settings-panel settings-appearance");
  appearance.append($("p","settings-hint",t.appearanceHint));
  const themeGrid=$("div","theme-grid");
  const themeOptions=[
    ["dark",t.dark,"#080808","#4a071c","#c98fa8"],
    ["light",t.light,"#f7f3ef","#5c0e2a","#b97891"],
    ["coffee",t.coffee,"#171310","#76543b","#b99a78"],
    ["rose",t.rose,"#160d12","#842b50","#e3a2bd"],
    ["plum",t.plum,"#100b16","#63366f","#d0a6d9"],
    ["lavender",t.lavender,"#11101a","#665b9b","#c7b9f1"],
    ["ocean",t.ocean,"#091319","#24677a","#8bcbd5"],
    ["sage",t.sage,"#101611","#486e55","#a9c8a9"]
  ];
  themeOptions.forEach(([value,label,bg,primary,accent])=>{
    const option=button("", "theme-choice"+((settings.theme||ThemeManager.getTheme())===value?" selected":""),()=>{
      ThemeManager.setTheme(value);
      renderPage("settings");
    });
    option.setAttribute("aria-pressed",String((settings.theme||ThemeManager.getTheme())===value));
    const swatches=$("span","theme-swatches");
    [bg,primary,accent].forEach(color=>{const dot=$("i","theme-swatch");dot.style.background=color;swatches.append(dot);});
    option.append(swatches,$("span","theme-choice-label",label));
    themeGrid.append(option);
  });
  appearance.append(themeGrid);
  container.append(appearance);

  const preferences=card(en?"Language & calendar":"زبان و تقویم",null,"settings-panel");
  const language=$( "select","form-control");
  [["fa","فارسی"],["en","English"]].forEach(([v,l])=>{const o=$("option","",l);o.value=v;o.selected=getLanguage()===v;language.append(o);});
  language.addEventListener("change",async()=>{await setLanguage(language.value);renderPage("settings");});
  const calendar=$("select","form-control");
  [[ "persian",t.persian ],[ "gregorian",t.gregorian ]].forEach(([v,l])=>{const o=$("option","",l);o.value=v;o.selected=(settings.calendar||"persian")===v;calendar.append(o);});
  calendar.addEventListener("change",()=>updateSettings({calendar:calendar.value}));
  preferences.append(field(t.language,language),$("p","settings-hint",t.languageHint),field(t.calendar,calendar),$("p","settings-hint",t.calendarHint));
  container.append(preferences);

  const dataPanel=card(t.device,null,"settings-panel");
  dataPanel.append($("p","settings-hint",t.deviceHint));
  container.append(dataPanel);

  const eitaaPanel=card(t.eitaa,null,"settings-panel");
  const eitaaUser=EitaaBridge.getUser();
  eitaaPanel.append($("p","settings-hint",eitaaUser?(t.account+(eitaaUser.firstName||"Eitaa user")):t.eitaaUnavailable));
  if(EitaaBridge.isAvailable()){
    eitaaPanel.append(button(t.enableEitaa,"btn-secondary",async()=>{
      const permission=await EitaaBridge.requestWriteAccess();
      if(!permission.granted){showToast(t.permissionDenied,"warning");return;}
      try{localStorage.setItem("my-planner-eitaa-permission-asked","yes");}catch{}
      const result=await EitaaBridge.sendMessageRequest({text:en?"My Planner messaging is now enabled for this account.":"پیام‌رسانی My Planner برای این حساب فعال شد.",notificationId:"my-planner-permission-confirmed-v1"});
      showToast(result.sent?t.connected:t.connected,"warning");
    }));
  }
  container.append(eitaaPanel);
}

function renderSupport(container){
  container.append(pageHeading("support","پیشنهادها و گزارش خطاهایت را برای بررسی ثبت کن."));
  const panel=card("ارسال پیام",null,"editor-card"),form=$("form","support-form");
  const type=$("select","form-control");
  [["message","پیام"],["bug","گزارش خطا"],["idea","پیشنهاد ویژگی"]].forEach(([v,l])=>{const o=$("option","",l);o.value=v;type.append(o);});
  const eitaa=$("input","form-control");eitaa.placeholder="شناسه ایتا";eitaa.required=true;
  const message=$("textarea","form-control");message.placeholder="پیامت را بنویس...";message.rows=5;message.required=true;
  form.append(field("نوع درخواست",type),field("شناسه ایتا",eitaa),field("متن پیام",message),submitButton("ثبت درخواست","btn-primary"));
  form.addEventListener("submit",e=>{e.preventDefault();addItem("supportRequests",{title:"درخواست پشتیبانی: "+type.value,content:message.value.trim()+"\nشناسه ایتا: "+eitaa.value.trim(),date:todayISO()});form.reset();showToast("درخواست روی همین دستگاه ذخیره شد؛ ارسال به پشتیبانی هنوز متصل نیست.","warning");});
  panel.append(form);container.append(panel);
}


function renderBucketPage(container,bucket){
  const items=getState()[bucket]||[];
  const label=bucket==="archive"?"بایگانی":"زباله‌دان";
  container.append(pageHeading(bucket,bucket==="archive"?"موارد بایگانی‌شده را هر زمان خواستی برگردان.":"موارد حذف‌شده را بازیابی یا برای همیشه پاک کن."));
  container.append(card(label+" · "+items.length,list(items,item=>{
    const row=$("article","simple-record"),body=$("div","");
    body.append($("strong","",item.title||"بدون عنوان"));
    body.append($("small","record-date",faDate(item.movedAt||item.createdAt)));
    const actions=$("div","record-actions");
    actions.append(button("بازیابی","btn-secondary",()=>{restoreBucketItem(bucket,item.id);renderPage(bucket);}));
    if(bucket==="archive") actions.append(button("انتقال به زباله‌دان","row-remove",()=>{moveArchivedItemToTrash(item.id);renderPage(bucket);}));
    else actions.append(button("حذف همیشگی","row-remove",()=>{permanentlyDeleteBucketItem("trash",item.id);renderPage(bucket);}));
    row.append(body,actions);return row;
  })));
}
function renderAIPlanner(container){
  const state=getState(),pending=(state.tasks||[]).filter(t=>t.status!=="completed");
  container.append(pageHeading("ai-planner","دستیار برنامه‌ریزی My Planner"));
  const panel=card("اتصال هوش مصنوعی",null,"insight-card");
  panel.append($("p","insight-copy","زیرساخت رابط دستیار آماده شده، اما سرویس مدل هوش مصنوعی هنوز به سرور متصل نشده است؛ بنابراین این صفحه فعلاً پاسخ ساختگی را به‌عنوان هوش مصنوعی نمایش نمی‌دهد."));
  panel.append($("p","muted-copy","وظایف باز فعلی: "+pending.length+" مورد. پس از اتصال امن سرویس AI، دستیار می‌تواند با اجازه‌ی تو از همین داده‌ها برای پیشنهاد برنامه استفاده کند."));
  container.append(panel);
}
function renderStatistics(container){
  const state=getState(),tasks=state.tasks||[],done=tasks.filter(t=>t.status==="completed").length;
  const grid=$("div","stats-grid");
  grid.append(statCard("کل وظایف",tasks.length,"ثبت‌شده"),statCard("تکمیل‌شده",done,"انجام‌شده"),statCard("در انتظار",tasks.length-done,"باقی‌مانده"));
  container.append(pageHeading("statistics","نمای کلی بر اساس اطلاعات ذخیره‌شده در این دستگاه."),grid);
}
function renderLifeDashboard(container){
  const state=getState(),tasks=state.tasks||[],goals=state.goals||[],habits=state.habits||[];
  const grid=$("div","stats-grid");
  grid.append(statCard("وظایف باز",tasks.filter(t=>t.status!=="completed").length,"برای پیگیری"),statCard("اهداف",goals.length,"ثبت‌شده"),statCard("عادت‌ها",habits.length,"ثبت‌شده"));
  container.append(pageHeading("life-dashboard","نمای کلی بخش‌های برنامه."),grid);
}

function renderWelcome(container) {
  const en = getLanguage() === "en";
  const panel = $("section","welcome-entry-card");
  const mark = $("img","welcome-entry-logo");
  mark.src = "./assets/icons/app-icon.svg";
  mark.alt = "My Planner";
  panel.append(mark,$("h1","welcome-entry-title","My Planner"));
  panel.append($("p","welcome-entry-copy",en?"Your personal space to plan, grow, and make progress.":"فضای شخصی تو برای برنامه‌ریزی، رشد و پیشرفت."));
  const choices = $("div","welcome-entry-actions");
  choices.append(
    button(en?"Create an account":"ثبت‌نام می‌کنم","btn-primary",()=>navigateTo("register")),
    button(en?"Continue as guest":"ورود به‌عنوان مهمان", "btn-secondary",()=>{
      createGuestIdentity();
      navigateTo("home",{replace:true});
    })
  );
  panel.append(choices);
  container.append(panel);
}
function renderRegister(container) {
  const en = getLanguage() === "en";
  const panel = card(en?"Create your account":"ثبت‌نام در My Planner",null,"settings-panel registration-panel");
  panel.append($("p","settings-hint",en
    ?"Choose a sign-up method. Account creation will be connected to the secure authentication service in the next setup step."
    :"روش ثبت‌نامت را انتخاب کن. اتصال ثبت‌نام امن به سرویس حساب کاربری در مرحلهٔ بعد تکمیل می‌شود."));
  const methods=$("div","registration-methods");
  [
    [en?"Email":"ایمیل"],
    [en?"Mobile number":"شمارهٔ موبایل"],
    [en?"Eitaa ID":"شناسهٔ ایتا"]
  ].forEach(([label])=>{
    const item=button(label, "registration-method",()=>showToast(en?"This sign-up method is being connected.":"این روش ثبت‌نام در حال اتصال است.","info"));
    methods.append(item);
  });
  panel.append(methods,button(en?"Back":"بازگشت","btn-quiet",()=>navigateTo("welcome",{replace:true})));
  container.append(pageHeading("register",""),panel);
  if(window.lucide?.createIcons)window.lucide.createIcons();
}
function renderProfile(container) {
  const en=getLanguage()==="en", identity=getIdentity();
  const panel=card(en?"Your profile":"پروفایل من",null,"settings-panel profile-panel");
  const displayName=identity?.displayName||(en?"Guest":"مهمان");
  const avatar=$("div","profile-avatar");
  const avatarIcon=document.createElement("i");avatarIcon.setAttribute("data-lucide","user-round");avatarIcon.setAttribute("aria-hidden","true");avatar.append(avatarIcon);
  panel.append(avatar,$("h2","profile-display-name",displayName));
  if(identity?.type==="guest") panel.append($("p","settings-hint",en?"Guest account — data is stored on this device.":"حساب مهمان؛ اطلاعات فعلاً روی همین دستگاه ذخیره می‌شود."));
  if(identity?.id) panel.append($("p","profile-id",(en?"User ID: ":"شناسهٔ کاربری: ")+identity.id));
  panel.append(button(en?"Settings":"تنظیمات","btn-secondary",()=>navigateTo("settings")));
  if(identity?.type==="guest") panel.append(button(en?"Create an account":"ساخت حساب کاربری","btn-primary",()=>navigateTo("register")));
  container.append(pageHeading("profile",""),panel);
}
function renderPage(page="home"){
  activePage=page;
  const container=document.getElementById("page-container");
  if(!container)return;
  container.replaceChildren();
  const entryPage=["welcome","register"].includes(page);
  document.getElementById("app-header")?.classList.toggle("entry-header-hidden",entryPage);
  document.getElementById("main-navigation")?.classList.toggle("entry-navigation-hidden",entryPage);
  makeHeader(page);
  if(page==="welcome")renderWelcome(container);
  else if(page==="register")renderRegister(container);
  else if(page==="profile")renderProfile(container);
  else if(page==="home")renderHome(container);
  else if(page==="tasks")renderTasks(container);
  else if(page==="calendar")renderCalendar(container);
  else if(page==="focus")renderFocus(container);
  else if(page==="settings")renderSettings(container);
  else if(page==="support")renderSupport(container);
  else if(page==="archive"||page==="trash")renderBucketPage(container,page);
  else if(page==="ai-planner")renderAIPlanner(container);
  else if(page==="statistics")renderStatistics(container);
  else if(page==="life-dashboard")renderLifeDashboard(container);
  else renderCollection(container,page);
  container.querySelectorAll("form button[type=button]").forEach(b=>b.setAttribute("tabindex","-1"));
  localizeRenderedPage(container);
}


function openSearch(){
  const root=document.getElementById("search-container");
  if(!root)return;
  const overlay=$("div","search-backdrop");
  const panel=$("section","search-panel");
  const top=$("div","search-top");
  const input=$("input","form-control");input.type="search";input.placeholder="جستجو در وظایف، یادداشت‌ها و رویدادها...";
  const close=button("×","row-remove",()=>root.replaceChildren());
  top.append(input,close);
  const results=$("div","search-results");
  results.append(empty("برای جستجو، عبارتی بنویس."));
  function runSearch(){
    const matches=SearchManager.search(input.value);
    SearchManager.renderResults(results,matches,result=>{
      const route=({events:"calendar",journalEntries:"journal",studySubjects:"study",transactions:"finance",books:"bookshelf"})[result.collection]||result.collection;
      root.replaceChildren();
      location.hash="#/fa/"+route;
    });
  }
  input.addEventListener("input",runSearch);
  overlay.addEventListener("click",event=>{if(event.target===overlay)root.replaceChildren();});
  panel.append(top,results);overlay.append(panel);root.replaceChildren(overlay);input.focus();
}

function openEditor(page){location.hash="#/fa/"+page;setTimeout(()=>{const input=document.querySelector(".inline-form input");input?.focus();},0);}
function initPages(){
  window.addEventListener("planner:routechange",e=>renderPage(e.detail.page));
  window.addEventListener("planner:datachange",()=>{if(activePage==="home")renderPage("home");});
  window.addEventListener("planner:languagechange",()=>renderPage(activePage));
  window.addEventListener("planner:searchopen",openSearch);
  renderPage("home");
}
export { initPages, renderPage };
