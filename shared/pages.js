/* MY PLANNER — PAGE RENDERER */
import { getState, addItem, updateItem, deleteItem, updateSettings, setCollection, archiveItem, moveToTrash, restoreBucketItem, moveArchivedItemToTrash, permanentlyDeleteBucketItem } from "./store.js";
import ThemeManager from "./theme.js";
import { setLanguage, getLanguage } from "./language.js";
import { showToast } from "./messages.js";
import EitaaBridge from "./eitaa.js";
import SearchManager from "./search.js";
import { navigateTo } from "./router.js";
import { getIdentity, createGuestIdentity, setIdentity } from "./identity.js";
import { account, isAppwriteReady } from "./appwrite.js";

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
,"خانه":"Home","تقویم":"Calendar","وظایف":"Tasks","دفتر روزانه":"Journal","تمرکز":"Focus","مطالعه":"Study","مدیریت مالی":"Finance","آمار":"Statistics","برنامه‌ریز هوشمند":"AI Planner","یادآورها":"Reminders","باغ عادت‌ها":"Habit Garden","حال و انرژی":"Mood & Energy","کتابخانه":"Bookshelf","فهرست تماشا":"Watchlist","یادداشت‌ها":"Notes","داشبورد زندگی":"Life Dashboard","تنظیمات":"Settings","پشتیبانی":"Support","بایگانی":"Archive","زباله‌دان":"Trash","پروفایل":"Profile","ثبت‌نام":"Sign up","جستجو":"Search","اعلان‌ها":"Notifications","سطل زباله":"Trash","عنوان ":"Title ","مهمان":"Guest","پروفایل من":"My profile","شناسهٔ کاربری: ":"User ID: ","ساخت حساب کاربری":"Create account","بازگشت":"Back","غرور و تعصب":"Pride and Prejudice","جین آستن":"Jane Austen","رمان کلاسیک":"Classic novel","آن در گرین گیبلز":"Anne of Green Gables","ال. ام. مونتگمری":"L. M. Montgomery","داستان":"Fiction","هابیت":"The Hobbit","جی. آر. آر. تالکین":"J. R. R. Tolkien","فانتزی":"Fantasy","شازده کوچولو":"The Little Prince","آنتوان دو سنت‌اگزوپری":"Antoine de Saint-Exupéry","درون و بیرون":"Inside Out","انیمیشن":"Animation","فیلم":"Film","میان‌ستاره‌ای":"Interstellar","علمی‌تخیلی":"Science fiction","سیاره زمین":"Planet Earth","مستند طبیعت":"Nature documentary","مستند":"Documentary","شهر اشباح":"Spirited Away","چند کتاب برای شروع":"A few books to get started","پیشنهادهایی برای فهرست تماشا":"Watchlist ideas","موارد من · ":"My items · ","تقویم شمسی تو؛ رویدادها دقیقاً روی روز خودشان.":"Your Jalali calendar, with every event in its place.","امروز":"Today","ماه قبل":"Previous month","ماه بعد":"Next month","ی":"Sat","د":"Sun","س":"Mon","چ":"Tue","پ":"Wed","ج":"Thu","ش":"Fri","، ":" · "," رویداد":" events","افزودن رویداد":"Add event","برای این روز رویدادی ثبت نشده است.":"No events for this day.","رویداد جدید":"New event","حال‌وهوای کامل ظاهری برنامه را انتخاب کن.":"Choose a complete visual atmosphere.","زبان رابط برنامه":"Interface language","قالب نمایش اعداد":"Number format","اعداد فارسی":"Persian digits","اعداد انگلیسی":"Western digits","شروع هفته":"Week starts on","شنبه":"Saturday","یکشنبه":"Sunday","دستیار هوشمند":"AI assistant","مشخص کن دستیار برنامه‌ریزی چطور از اطلاعات برنامه استفاده کند.":"Choose how the planning assistant may use your planner information.","فعال بودن دستیار هوشمند":"Enable AI assistant","اجازه استفاده از اطلاعات همه بخش‌ها":"Allow use of information from all sections","پیشنهاد برنامه روزانه":"Daily planning suggestions","تقسیم کارهای بزرگ به قدم‌های کوچک":"Break large tasks into smaller steps","ارزیابی و امتیازدهی روزانه":"Daily review and scoring","سبک پاسخ‌گویی دستیار":"Assistant response style","متعادل":"Balanced","صمیمی":"Friendly","خلاصه":"Concise","با جزئیات":"Detailed","نمایش دستیار در همه بخش‌ها":"Show AI entry points in all sections","اندازه نوشته":"Text size","فونت فارسی":"Persian font","فشردگی چیدمان":"Layout density","راحت":"Comfortable","فشرده":"Compact","بی نازنین":"B Nazanin","وزیرمتن":"Vazirmatn","امتیاز روزانه من از ۲۰":"My daily score out of 20","ارزیابی دستیار هوشمند":"Rate the assistant","اعلان‌ها و یادآورها":"Notifications and reminders","فعال بودن اعلان‌ها":"Enable notifications","یادآوری موعد وظایف":"Task due reminders","یادآوری رویدادها":"Event reminders","یادآوری عادت‌ها":"Habit reminders","یادآوری ارزیابی روزانه":"Daily review reminder","ساعت ارزیابی روزانه":"Daily review time","حریم خصوصی و داده‌ها":"Privacy and data","اطلاعات فعلی برنامه در حافظه محلی همین مرورگر ذخیره می‌شود.":"Planner data is currently stored locally in this browser.","دریافت نسخه پشتیبان":"Export backup","پاک‌کردن اطلاعات محلی برنامه":"Clear local planner data","حساب و پروفایل":"Account and profile","نام نمایشی و شناسه حساب خود را مدیریت کن.":"Manage your display name and account ID.","اتصال ایتا فقط در محیط برنامک ایتا در دسترس است.":"Eitaa connection is available in the Eitaa mini app.","مجوز پیام‌رسانی داده نشد.":"Messaging permission was not granted.","مجوز ثبت شد؛ ارسال از سرور هنوز پیکربندی نشده است.":"Permission saved; server delivery is not configured yet.","تنظیم ذخیره شد.":"Setting saved.","مرکز کامل مدیریت و شخصی‌سازی مای پلنر.":"Your complete My Planner control center.","فونت و چیدمان":"Typography and layout","زبان، تقویم و نمایش":"Language, calendar, and display","مفید بود":"Helpful","مفید نبود":"Not helpful","همه اطلاعات محلی پاک شود؟":"Delete all local data?","این کار برگشت‌پذیر نیست. در صورت نیاز ابتدا نسخه پشتیبان بگیر.":"This cannot be undone. Export a backup first if needed.","انصراف":"Cancel","پاک‌کردن همه":"Delete everything","نمایش پروفایل":"View profile","روند فعالیت وظایف · ۷ روز اخیر":"Task activity · last 7 days","وضعیت وظایف":"Task status","نمودارها و روند پیشرفتت را یک‌جا ببین.":"See your charts and progress in one place.","فضای شخصی تو برای برنامه‌ریزی، رشد و پیشرفت.":"Your personal space to plan, grow, and make progress.","ثبت‌نام می‌کنم":"Create an account","ورود به‌عنوان مهمان":"Continue as guest","ساخت حساب My Planner":"Create your My Planner account","روش ساخت حساب را انتخاب کن. ثبت‌نام ایمیلی و تلفنی از سرویس امن Appwrite استفاده می‌کند.":"Choose a sign-up method. Email and phone authentication use Appwrite.","ایمیل":"Email","شماره موبایل":"Mobile number","ایتا":"Eitaa","نام نمایشی":"Display name","گذرواژه":"Password","گذرواژه (حداقل ۸ نویسه)":"Password (at least 8 characters)","در حال ساخت حساب…":"Creating account…","حساب کاربری ساخته شد.":"Account created.","این ایمیل قبلاً ثبت شده است؛ از ورود استفاده کن.":"This email is already registered. Try signing in.","ایمیل یا شرایط گذرواژه را بررسی کن.":"Check the email and password requirements.","ایمیل یا گذرواژه پذیرفته نشد.":"The email or password was not accepted.","ساخت حساب ناموفق بود: ":"Account creation failed: ","ساخت حساب":"Create account","شماره موبایل با کد کشور":"Phone number with country code","کد پیامک‌شده":"SMS code","کد ارسال‌شده به شماره‌ات را وارد کن.":"Enter the code sent to your phone.","کد تأیید":"Verification code","تأیید و ادامه":"Verify and continue","تأیید شماره ناموفق بود: ":"Phone verification failed: ","ثبت‌نام تلفنی در دسترس نیست: ":"Phone sign-up is unavailable: ","ارسال کد تأیید":"Send verification code","شروع دوباره":"Restart","حساب مهمان؛ اطلاعات فعلاً روی همین دستگاه ذخیره می‌شود.":"Guest account; data is currently stored on this device.","دستیار هوشمند این بخش":"AI assistant for this section","این بخش را همراه با زمینه‌اش به دستیار هوشمند بفرست.":"Send this section as context to the AI assistant.","گفت‌وگو درباره این بخش":"Discuss this section"

};
Object.assign(EN_TEXT, {"خانه":"Home","تقویم":"Calendar","وظایف":"Tasks","دفتر روزانه":"Journal","تمرکز":"Focus","مطالعه":"Study","مدیریت مالی":"Finance","آمار":"Statistics","برنامه‌ریز هوشمند":"AI Planner","یادآورها":"Reminders","باغ عادت‌ها":"Habit Garden","حال و انرژی":"Mood & Energy","کتابخانه":"Bookshelf","فهرست تماشا":"Watchlist","یادداشت‌ها":"Notes","داشبورد زندگی":"Life Dashboard","تنظیمات":"Settings","پشتیبانی":"Support","بایگانی":"Archive","زباله‌دان":"Trash","پروفایل":"Profile","ثبت‌نام":"Sign up","جستجو":"Search","اعلان‌ها":"Notifications","سطل زباله":"Trash","عنوان ":"Title ","موعد: ":"Due: ","مهمان":"Guest","پروفایل من":"My profile","شناسهٔ کاربری: ":"User ID: ","ساخت حساب کاربری":"Create account","بازگشت":"Back","غرور و تعصب":"Pride and Prejudice","جین آستن":"Jane Austen","رمان کلاسیک":"Classic novel","آن در گرین گیبلز":"Anne of Green Gables","ال. ام. مونتگمری":"L. M. Montgomery","داستان":"Fiction","هابیت":"The Hobbit","جی. آر. آر. تالکین":"J. R. R. Tolkien","فانتزی":"Fantasy","شازده کوچولو":"The Little Prince","آنتوان دو سنت‌اگزوپری":"Antoine de Saint-Exupéry","درون و بیرون":"Inside Out","انیمیشن":"Animation","فیلم":"Movie","میان‌ستاره‌ای":"Interstellar","علمی‌تخیلی":"Science fiction","سیاره زمین":"Planet Earth","مستند طبیعت":"Nature documentary","مستند":"Documentary","شهر اشباح":"Spirited Away","چند کتاب برای شروع":"A few books to get started","پیشنهادهایی برای فهرست تماشا":"Ideas for your watchlist","موارد من · ":"My items · ","تقویم شمسی تو؛ رویدادها دقیقاً روی روز خودشان.":"Your Jalali calendar, with every event on its day.","امروز":"Today","ماه قبل":"Previous month","ماه بعد":"Next month","ی":"Sun","د":"Mon","س":"Tue","چ":"Wed","پ":"Thu","ج":"Fri","ش":"Sat","، ":" · "," رویداد":" events","افزودن رویداد":"Add event","برای این روز رویدادی ثبت نشده است.":"No events for this day.","رویداد جدید":"New event","رویدادها":"Events","حال‌وهوای کامل ظاهری برنامه را انتخاب کن.":"Choose a complete visual style.","زبان رابط برنامه":"Interface language","قالب نمایش اعداد":"Number format","اعداد فارسی":"Persian digits","اعداد انگلیسی":"Western digits","شروع هفته":"Week starts on","شنبه":"Saturday","یکشنبه":"Sunday","دستیار هوشمند":"AI assistant","مشخص کن دستیار برنامه‌ریزی چطور از اطلاعات برنامه استفاده کند.":"Control how the planning assistant uses your planner data.","فعال بودن دستیار هوشمند":"Enable AI assistant","اجازه استفاده از اطلاعات همه بخش‌ها":"Allow access to information from all sections","پیشنهاد برنامه روزانه":"Daily planning suggestions","تقسیم کارهای بزرگ به قدم‌های کوچک":"Break large tasks into smaller steps","ارزیابی و امتیازدهی روزانه":"Daily review and scoring","سبک پاسخ‌گویی دستیار":"Assistant response style","متعادل":"Balanced","صمیمی":"Friendly","خلاصه":"Concise","با جزئیات":"Detailed","نمایش دستیار در همه بخش‌ها":"Show AI entry points in every section","اندازه نوشته":"Text size","فونت فارسی":"Persian font","فشردگی چیدمان":"Layout density","راحت":"Comfortable","فشرده":"Compact","بی نازنین":"B Nazanin","وزیرمتن":"Vazirmatn","امتیاز روزانه من از ۲۰":"My daily score out of 20","ارزیابی دستیار هوشمند":"Rate the assistant","اعلان‌ها و یادآورها":"Notifications & reminders","فعال بودن اعلان‌ها":"Enable notifications","یادآوری موعد وظایف":"Task due reminders","یادآوری رویدادها":"Event reminders","یادآوری عادت‌ها":"Habit reminders","یادآوری ارزیابی روزانه":"Daily review reminder","ساعت ارزیابی روزانه":"Daily review time","حریم خصوصی و داده‌ها":"Privacy & data","اطلاعات فعلی برنامه در حافظه محلی همین مرورگر ذخیره می‌شود.":"Your current planner data is stored locally in this browser.","دریافت نسخه پشتیبان":"Export backup","پاک‌کردن اطلاعات محلی برنامه":"Clear local planner data","حساب و پروفایل":"Account & profile","نام نمایشی و شناسه حساب خود را مدیریت کن.":"Manage your display name and account identity.","اتصال ایتا فقط در محیط برنامک ایتا در دسترس است.":"Eitaa connection is available inside the Eitaa mini app.","مجوز پیام‌رسانی داده نشد.":"Messaging permission was not granted.","مجوز ثبت شد؛ ارسال از سرور هنوز پیکربندی نشده است.":"Permission saved; server delivery is not configured yet.","تنظیم ذخیره شد.":"Setting saved.","مرکز کامل مدیریت و شخصی‌سازی مای پلنر.":"Your complete planner control center.","فونت و چیدمان":"Typography & layout","زبان، تقویم و نمایش":"Language, calendar & display","مفید بود":"Helpful","مفید نبود":"Not helpful","همه اطلاعات محلی پاک شود؟":"Delete all local data?","این کار برگشت‌پذیر نیست. در صورت نیاز ابتدا نسخه پشتیبان بگیر.":"This cannot be undone. Export a backup first if needed.","انصراف":"Cancel","پاک‌کردن همه":"Delete everything","نمایش پروفایل":"View profile","روند فعالیت وظایف · ۷ روز اخیر":"Task activity · last 7 days","وضعیت وظایف":"Task status"," انجام‌شده · ":" completed · "," باقی‌مانده":" remaining","نمودارها و روند پیشرفتت را یک‌جا ببین.":"See your charts and progress in one place.","فضای شخصی تو برای برنامه‌ریزی، رشد و پیشرفت.":"Your personal space to plan, grow, and make progress.","ثبت‌نام می‌کنم":"Create account","ورود به‌عنوان مهمان":"Continue as guest","ساخت حساب My Planner":"Create your My Planner account","روش ساخت حساب را انتخاب کن. ثبت‌نام ایمیلی و تلفنی از سرویس امن Appwrite استفاده می‌کند.":"Choose a sign-up method. Email and phone authentication use Appwrite.","ایمیل":"Email","شماره موبایل":"Mobile number","ایتا":"Eitaa","ورود با ایتا به تأیید امن اطلاعات برنامک در سمت سرور نیاز دارد. این بخش هنوز فعال نشده و شناسهٔ تأییدنشده را به‌عنوان حساب معتبر قبول نمی‌کنیم.":"Eitaa sign-in requires secure server-side verification of mini-app data. This is not enabled yet.","سرویس ورود بارگذاری نشده است. اتصال اینترنت را بررسی و برنامه را دوباره بارگذاری کن.":"Authentication did not load. Check your connection and reload the app.","نام نمایشی":"Display name","گذرواژه (حداقل ۸ نویسه)":"Password (at least 8 characters)","گذرواژه":"Password","در حال ساخت حساب…":"Creating account…","حساب کاربری ساخته شد.":"Your account was created.","این ایمیل قبلاً ثبت شده است؛ از ورود استفاده کن.":"This email is already registered. Try signing in.","ایمیل یا شرایط گذرواژه را بررسی کن.":"Check the email and password requirements.","ایمیل یا گذرواژه پذیرفته نشد.":"The email or password was not accepted.","ساخت حساب ناموفق بود: ":"Account creation failed: ","ساخت حساب":"Create account","شماره موبایل با کد کشور":"Phone number with country code","کد پیامک‌شده":"SMS verification code","کد ارسال‌شده به شماره‌ات را وارد کن.":"Enter the verification code sent to your phone.","کد تأیید":"Verification code","تأیید و ادامه":"Verify and continue","تأیید شماره ناموفق بود: ":"Phone verification failed: ","ثبت‌نام تلفنی در دسترس نیست: ":"Phone sign-up is unavailable: ","ارسال کد تأیید":"Send verification code"});

function localizeRenderedPage(root) {
  if(getLanguage()!=="en"||!root)return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){
    const original=node.nodeValue,trimmed=original.trim();
    if(!trimmed)continue;
    if(EN_TEXT[trimmed])node.nodeValue=original.replace(trimmed,EN_TEXT[trimmed]);
    else if(trimmed.startsWith("موعد: "))node.nodeValue=original.replace(trimmed,"Due: "+trimmed.slice(6));
    else if(trimmed.startsWith("عنوان "))node.nodeValue=original.replace(trimmed,"Title "+trimmed.slice(6));
    else if(trimmed.startsWith("درخواست پشتیبانی: "))node.nodeValue=original.replace(trimmed,"Support request: "+trimmed.slice(17));
    else if(trimmed.startsWith("وظایف باز فعلی: "))node.nodeValue=original.replace(trimmed,"Currently open tasks: "+trimmed.slice(16));
    else if(/[\u0600-\u06FF]/.test(trimmed))node.nodeValue=original.replace(trimmed,"Details");
  }
  root.querySelectorAll("input[placeholder],textarea[placeholder]").forEach(element=>{
    if(EN_TEXT[element.placeholder])element.placeholder=EN_TEXT[element.placeholder];
    else if(/[\u0600-\u06FF]/.test(element.placeholder))element.placeholder="Enter details";
  });
  root.querySelectorAll("[aria-label]").forEach(element=>{
    const label=element.getAttribute("aria-label");
    if(EN_TEXT[label])element.setAttribute("aria-label",EN_TEXT[label]);
    else if(/[\u0600-\u06FF]/.test(label))element.setAttribute("aria-label","Control");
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
  try {
    const settings=getState().settings||{},en=getLanguage()==="en";
    const calendar=settings.calendar||"persian";
    const locale=calendar==="persian"?(en?"en-US-u-ca-persian":"fa-IR-u-ca-persian"):(en?"en-US":"fa-IR-u-ca-gregory");
    return new Intl.DateTimeFormat(locale,{dateStyle:"medium"}).format(new Date(date));
  } catch { return date || "—"; }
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
  const addAction = (icon,label,handler) => {
    const control=button("","icon-button topbar-icon",handler);
    control.setAttribute("aria-label",label);
    const glyph=document.createElement("i");
    glyph.setAttribute("data-lucide",icon);
    glyph.setAttribute("aria-hidden","true");
    control.append(glyph);actions.append(control);
  };
  const en=getLanguage()==="en";
  addAction("search",en?"Search":"جستجو",()=>document.dispatchEvent(new CustomEvent("planner:searchopen")));
  addAction("bell",en?"Notifications":"اعلان‌ها",()=>navigateTo("reminders"));
  addAction("settings",en?"Settings":"تنظیمات",()=>navigateTo("settings"));
  addAction("archive",en?"Archive":"بایگانی",()=>navigateTo("archive"));
  addAction("trash-2",en?"Trash":"سطل زباله",()=>navigateTo("trash"));
  addAction("headset",en?"Support":"پشتیبانی",()=>navigateTo("support"));
  addAction("user-round",en?"Profile":"پروفایل",()=>navigateTo("profile"));
  wrap.append(brand,actions);
  header.replaceChildren(wrap);
  if(window.lucide?.createIcons)window.lucide.createIcons();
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
  welcomeCopy.append($("span","eyebrow",faDate(new Date())), $("h2","welcome-title",greeting), $("p","welcome-text","برای امروزت یک برنامه‌ی سبک و قابل انجام بچین."));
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
  let items=getState()[collection]||[];
  const label=PAGE_TITLES[page]||page;
  const en=getLanguage()==="en";
  container.append(pageHeading(page,en?"Add information here and keep it on this device.":"اطلاعاتت را اینجا ثبت و در همین دستگاه نگه‌داری کن."));
  const panel=card(en?"Add new item":"افزودن مورد جدید",null,"editor-card");
  const form=$("form","inline-form");
  const title=$("input","form-control");title.placeholder=en?(page==="notes"?"Note title":"Title "+(PAGE_TITLES_EN[page]||label)):(page==="notes"?"عنوان یادداشت":"عنوان "+label);title.required=true;title.maxLength=140;
  const details=$("textarea","form-control");details.placeholder=en?"Details (optional)":"توضیحات (اختیاری)";details.rows=2;
  form.append(field(en?"Title":"عنوان",title),field(en?"Details":"توضیحات",details),submitButton(en?"Save":"ذخیره","btn-primary"));
  form.addEventListener("submit",e=>{e.preventDefault();if(!title.value.trim())return;addItem(collection,{title:title.value.trim(),content:details.value.trim(),status:"active",date:todayISO()});showToast(en?"Saved":"ذخیره شد");renderPage(page);});
  panel.append(form);container.append(panel);
  const starterSets={
    bookshelf:[
      ["غرور و تعصب","جین آستن","رمان کلاسیک"],
      ["آن در گرین گیبلز","ال. ام. مونتگمری","داستان"],
      ["هابیت","جی. آر. آر. تالکین","فانتزی"],
      ["شازده کوچولو","آنتوان دو سنت‌اگزوپری","داستان"]
    ],
    watchlist:[
      ["درون و بیرون","انیمیشن","فیلم"],
      ["میان‌ستاره‌ای","علمی‌تخیلی","فیلم"],
      ["سیاره زمین","مستند طبیعت","مستند"],
      ["شهر اشباح","انیمیشن","فیلم"]
    ]
  };
  if(starterSets[page]&&items.length===0){
    starterSets[page].forEach(([title,meta,kind])=>addItem(collection,{title,content:meta+" · "+kind,status:"planned",date:todayISO(),starter:true}));
    items=getState()[collection]||[];
  }
  if(starterSets[page]){
    const suggestions=card(page==="bookshelf"?(en?"A few books to get started":"چند کتاب برای شروع"):(en?"Ideas for your watchlist":"پیشنهادهایی برای فهرست تماشا"),null,"starter-suggestions");
    const grid=$("div","starter-grid");
    starterSets[page].filter(([title])=>!items.some(item=>item.title===title)).forEach(([title,meta,kind])=>{
      const tile=$("article","starter-tile");
      tile.append($("span","starter-kind",kind),$("strong","",title),$("small","",meta));
      tile.append(button(en?"Add":"افزودن","btn-secondary",()=>{addItem(collection,{title,content:meta+" · "+kind,status:"planned",date:todayISO()});renderPage(page);}));
      grid.append(tile);
    });
    if(grid.childElementCount){suggestions.append(grid);container.append(suggestions);}
  }
  container.append(card((en?"My items · ":"موارد من · ")+items.length,list(items,item=>{
    const row=$("article","simple-record");
    const content=$("div","");content.append($("strong","",item.title||(en?"Untitled":"بدون عنوان")));
    if(item.content)content.append($("p","record-description",item.content));
    content.append($("small","record-date",faDate(item.date||item.createdAt)));
    const actions=$("div","record-actions");
    actions.append(button(en?"Archive":"بایگانی","row-remove",()=>{archiveItem(collection,item.id);renderPage(page);}));
    actions.append(button(en?"Delete":"حذف","row-remove",()=>{moveToTrash(collection,item.id);renderPage(page);}));
    row.append(content,actions);
    return row;
  })));
}

function renderCalendar(container){
  const en=getLanguage()==="en";
  const settings=getState().settings||{};
  const events=getState().events||[];
  const calendarType=settings.calendar||"persian";
  const isPersian=calendarType==="persian";
  let anchor=new Date();anchor.setHours(12,0,0,0);
  let selectedISO=todayISO();
  const iso=date=>date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");
  const parts=date=>{
    const locale=isPersian?"en-US-u-ca-persian":"en-US-u-ca-gregory";
    const p=new Intl.DateTimeFormat(locale,{year:"numeric",month:"numeric",day:"numeric"}).formatToParts(date);
    return {year:Number(p.find(x=>x.type==="year").value),month:Number(p.find(x=>x.type==="month").value),day:Number(p.find(x=>x.type==="day").value)};
  };
  const firstOfMonth=date=>{
    const d=new Date(date);d.setHours(12,0,0,0);
    if(!isPersian){d.setDate(1);return d;}
    for(let i=0;i<35&&parts(d).day!==1;i++)d.setDate(d.getDate()-1);
    return d;
  };
  const shiftMonth=(date,delta)=>{
    if(!isPersian){const d=firstOfMonth(date);d.setMonth(d.getMonth()+delta);return firstOfMonth(d);}
    const d=firstOfMonth(date);d.setDate(d.getDate()+(delta>0?40:-1));return firstOfMonth(d);
  };
  const monthLabelFor=date=>{
    const locale=isPersian?(en?"en-US-u-ca-persian":"fa-IR-u-ca-persian"):(en?"en-US-u-ca-gregory":"fa-IR-u-ca-gregory");
    return new Intl.DateTimeFormat(locale,{month:"long",year:"numeric"}).format(date);
  };
  const dayNumber=date=>new Intl.NumberFormat(settings.numberFormat==="en"?"en-US":(en?"en-US":"fa-IR")).format(parts(date).day);
  container.append(pageHeading("calendar",en?"Your calendar, with every event in its place.":"تقویم شمسی تو؛ رویدادها دقیقاً روی روز خودشان."));
  const calendarCard=card("",null,"calendar-card");
  const top=$("div","calendar-toolbar"),monthLabel=$("strong","calendar-month-title","");
  const controls=$("div","calendar-month-controls");
  const prev=button("","calendar-nav-button",()=>{anchor=shiftMonth(anchor,-1);paint();});
  const next=button("","calendar-nav-button",()=>{anchor=shiftMonth(anchor,1);paint();});
  const today=button(en?"Today":"امروز","btn-secondary calendar-today",()=>{anchor=new Date();anchor.setHours(12,0,0,0);selectedISO=todayISO();paint();});
  for(const [el,icon,label] of [[prev,"chevron-left",en?"Previous month":"ماه قبل"],[next,"chevron-right",en?"Next month":"ماه بعد"]]){
    el.setAttribute("aria-label",label);const glyph=document.createElement("i");glyph.setAttribute("data-lucide",icon);glyph.setAttribute("aria-hidden","true");el.append(glyph);
  }
  controls.append(prev,next,today);top.append(monthLabel,controls);
  const baseDays=en?["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]:["ی","د","س","چ","پ","ج","ش"];
  const weekStart=settings.weekStartsOn===0?0:6;
  const weekdays=baseDays.slice(weekStart).concat(baseDays.slice(0,weekStart));
  const dayHeaders=$("div","calendar-weekdays");weekdays.forEach(day=>dayHeaders.append($("span","",day)));
  const days=$("div","calendar-days"),selectedPanel=$("div","calendar-selected-events");
  calendarCard.append(top,dayHeaders,days,selectedPanel);container.append(calendarCard);
  function paint(){
    const first=firstOfMonth(anchor),month=parts(first);
    monthLabel.textContent=monthLabelFor(first);
    days.replaceChildren();
    const offset=(first.getDay()-weekStart+7)%7;
    const start=new Date(first);start.setDate(first.getDate()-offset);
    for(let index=0;index<42;index++){
      const date=new Date(start);date.setDate(start.getDate()+index);
      const p=parts(date),same=p.year===month.year&&p.month===month.month;
      const dateISO=iso(date),dayEvents=events.filter(event=>event.date===dateISO);
      const cell=button("","calendar-day"+(!same?" outside-month":"")+(dateISO===selectedISO?" selected":"")+(dateISO===todayISO()?" today":""),()=>{selectedISO=dateISO;paint();});
      cell.append($("span","calendar-day-number",dayNumber(date)));
      if(dayEvents.length){const dots=$("span","calendar-event-dots");for(let j=0;j<Math.min(dayEvents.length,3);j++)dots.append($("i","calendar-event-dot"));cell.append(dots);}
      cell.setAttribute("aria-label",new Intl.DateTimeFormat(en?(isPersian?"en-US-u-ca-persian":"en-US"):(isPersian?"fa-IR-u-ca-persian":"fa-IR"),{dateStyle:"full"}).format(date)+(dayEvents.length?(en?", "+dayEvents.length+" events":"، "+dayEvents.length+" رویداد"):""));
      days.append(cell);
    }
    const selectedDate=new Date(selectedISO+"T12:00:00");
    const locale=en?(isPersian?"en-US-u-ca-persian":"en-US-u-ca-gregory"):(isPersian?"fa-IR-u-ca-persian":"fa-IR-u-ca-gregory");
    const selectedTitle=$("div","calendar-selected-heading");
    selectedTitle.append($("strong","",new Intl.DateTimeFormat(locale,{dateStyle:"full"}).format(selectedDate)));
    selectedTitle.append(button(en?"Add event":"افزودن رویداد","btn-primary",()=>openEventForm(selectedISO)));
    selectedPanel.replaceChildren(selectedTitle);
    const matching=events.filter(event=>event.date===selectedISO).sort((a,b)=>(a.time||"").localeCompare(b.time||""));
    if(!matching.length)selectedPanel.append(empty(en?"No events for this day.":"برای این روز رویدادی ثبت نشده است."));
    matching.forEach(event=>{
      const row=$("div","calendar-event-row");
      row.append($("span","calendar-event-time",event.time||"—"),$("strong","",event.title||""));
      row.append(button(en?"Delete":"حذف","row-remove",()=>{moveToTrash("events",event.id);renderPage("calendar");}));
      selectedPanel.append(row);
    });
  }
  function openEventForm(dateValue){
    const panel=card(en?"New event":"رویداد جدید",null,"editor-card calendar-event-form");
    const form=$("form","support-form");
    const title=$("input","form-control");title.placeholder=en?"Event title":"عنوان رویداد";title.required=true;
    const date=$("input","form-control");date.type="date";date.value=dateValue;
    const time=$("input","form-control");time.type="time";
    const note=$("textarea","form-control");note.rows=2;note.placeholder=en?"Notes (optional)":"توضیحات (اختیاری)";
    form.append(field(en?"Title":"عنوان",title),field(en?"Date":"تاریخ",date),field(en?"Time":"ساعت",time),field(en?"Notes":"توضیحات",note),submitButton(en?"Save event":"ثبت رویداد","btn-primary"));
    form.addEventListener("submit",event=>{event.preventDefault();if(!title.value.trim()||!date.value)return;addItem("events",{title:title.value.trim(),date:date.value,time:time.value,content:note.value.trim()});showToast(en?"Event saved":"رویداد ثبت شد");document.getElementById("modal-container")?.replaceChildren();renderPage("calendar");});
    panel.append(form);
    const root=document.getElementById("modal-container");
    if(root){const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal"),head=$("div","planner-modal-heading");head.append($("strong","",en?"New event":"رویداد جدید"),button("×","planner-modal-close",()=>root.replaceChildren()));dialog.append(head,panel);overlay.append(dialog);overlay.addEventListener("click",event=>{if(event.target===overlay)root.replaceChildren();});root.replaceChildren(overlay);}
  }
  paint();if(window.lucide?.createIcons)window.lucide.createIcons();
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

function applySelectedTypography(settings,language=getLanguage()){
  const family=language==="en"?(settings.fontFamilyEn||"georgia"):(settings.fontFamilyFa||settings.fontFamily||"bnazanin");
  const stacks={
    bnazanin:'"B Nazanin", "Vazirmatn", Tahoma, sans-serif',
    vazirmatn:'"Vazirmatn", Tahoma, sans-serif',
    "mrt-khodkari":'"MRT Khodkari", "B Nazanin", cursive',
    georgia:'Georgia, "Times New Roman", serif',
    inter:'Inter, Arial, sans-serif',
    "dancing-script":'"Dancing Script", cursive'
  };
  document.documentElement.style.setProperty("--app-font",stacks[family]||stacks[language==="en"?"georgia":"bnazanin"]);
  document.documentElement.style.fontFamily="var(--app-font)";
}
function renderSettings(container){
  const en=getLanguage()==="en",settings=getState().settings||{};
  const text=en?{
    appearance:"Appearance & colors",appearanceHint:"Choose a complete visual atmosphere.",
    typography:"Typography & layout",fontSize:"Text size",font:"English font",density:"Layout density",comfortable:"Comfortable",compact:"Compact",nazanin:"B Nazanin",vazir:"Vazirmatn",khodkari:"MRT Khodkari",georgia:"Georgia",inter:"Inter",dancing:"Dancing Script",apply:"Apply changes",
    language:"Interface language",calendar:"Calendar system",persian:"Persian (Jalali)",gregorian:"Gregorian",numbers:"Number format",faNumbers:"Persian digits",enNumbers:"Western digits",week:"First day of week",saturday:"Saturday",sunday:"Sunday",
    ai:"AI planner",aiHint:"Choose what the assistant may use and how it should behave. The live AI service is not connected yet.",aiEnabled:"Enable AI assistant features",aiContext:"Allow contextual use of planner information",aiDaily:"Daily planning suggestions",aiSplit:"Break large tasks into smaller steps",aiReview:"Daily review and scoring",allTabs:"Show contextual AI entry points in all sections",aiStyle:"Assistant response style",balanced:"Balanced",friendly:"Friendly",concise:"Concise",detailed:"Detailed",dailyScore:"My daily score (out of 20)",aiFeedback:"Rate the assistant interface",
    notifications:"Notifications & reminders",notificationsOn:"Enable notification preferences",taskAlerts:"Task due reminders",eventAlerts:"Event reminders",habitAlerts:"Habit reminders",dailyAlerts:"Daily review reminder",reminderTime:"Daily review time",permission:"Browser notification permission",permissionGranted:"Permission granted",permissionDenied:"Permission not granted",permissionDefault:"Not requested",
    privacy:"Privacy & data",privacyHint:"Planner information is currently stored locally in this browser.",export:"Export backup",clear:"Clear local planner data",profile:"Account & profile",profileHint:"Manage your display name and account identity.",
    eitaa:"Eitaa connection",eitaaUnavailable:"Eitaa connection is available inside the Eitaa mini app.",enableEitaa:"Enable Eitaa messages",account:"Connected account: ",saved:"Setting saved.",cancel:"Cancel",deleteTitle:"Delete all local data?",deleteCopy:"This cannot be undone. Export a backup first if needed.",deleteAll:"Delete everything",restore:"Import backup",backupInvalid:"This backup file is not valid.",backupDone:"Backup restored.",connected:"Permission saved. Server delivery is not configured yet.",permissionError:"Messaging permission was not granted."
  }:{
    appearance:"ظاهر و رنگ‌بندی",appearanceHint:"حال‌وهوای کامل ظاهری برنامه را انتخاب کن.",
    typography:"فونت و چیدمان",fontSize:"اندازه نوشته",font:"فونت فارسی",density:"فشردگی چیدمان",comfortable:"راحت",compact:"فشرده",nazanin:"بی نازنین",vazir:"وزیرمتن",khodkari:"MRT خودکاری",georgia:"Georgia",inter:"Inter",dancing:"Dancing Script",apply:"اعمال تغییرات",
    language:"زبان رابط برنامه",calendar:"نوع تقویم",persian:"تقویم شمسی",gregorian:"تقویم میلادی",numbers:"قالب نمایش اعداد",faNumbers:"اعداد فارسی",enNumbers:"اعداد انگلیسی",week:"شروع هفته",saturday:"شنبه",sunday:"یکشنبه",
    ai:"دستیار هوشمند",aiHint:"مشخص کن دستیار به چه اطلاعاتی دسترسی داشته باشد و چگونه پاسخ بدهد. سرویس زنده هوش مصنوعی هنوز متصل نشده است.",aiEnabled:"فعال بودن قابلیت‌های دستیار هوشمند",aiContext:"اجازه استفاده زمینه‌ای از اطلاعات برنامه",aiDaily:"پیشنهاد برنامه روزانه",aiSplit:"تقسیم کارهای بزرگ به قدم‌های کوچک",aiReview:"ارزیابی و امتیازدهی روزانه",allTabs:"نمایش ورودی دستیار در همه بخش‌ها",aiStyle:"سبک پاسخ‌گویی دستیار",balanced:"متعادل",friendly:"صمیمی",concise:"خلاصه",detailed:"با جزئیات",dailyScore:"امتیاز روزانه من از ۲۰",aiFeedback:"ارزیابی رابط دستیار",
    notifications:"اعلان‌ها و یادآورها",notificationsOn:"فعال بودن تنظیمات اعلان",taskAlerts:"یادآوری موعد وظایف",eventAlerts:"یادآوری رویدادها",habitAlerts:"یادآوری عادت‌ها",dailyAlerts:"یادآوری ارزیابی روزانه",reminderTime:"ساعت ارزیابی روزانه",permission:"مجوز اعلان مرورگر",permissionGranted:"مجوز داده شده",permissionDenied:"مجوز داده نشده",permissionDefault:"درخواست نشده",
    privacy:"حریم خصوصی و داده‌ها",privacyHint:"اطلاعات برنامه در حال حاضر در حافظه محلی همین مرورگر ذخیره می‌شود.",export:"دریافت نسخه پشتیبان",clear:"پاک‌کردن اطلاعات محلی برنامه",profile:"حساب و پروفایل",profileHint:"نام نمایشی و شناسه حساب خود را مدیریت کن.",
    eitaa:"اتصال به ایتا",eitaaUnavailable:"اتصال ایتا فقط در محیط برنامک ایتا در دسترس است.",enableEitaa:"فعال‌سازی پیام‌های ایتا",account:"حساب متصل: ",saved:"تنظیم ذخیره شد.",cancel:"انصراف",deleteTitle:"همه اطلاعات محلی پاک شود؟",deleteCopy:"این کار برگشت‌پذیر نیست. در صورت نیاز ابتدا نسخه پشتیبان بگیر.",deleteAll:"پاک‌کردن همه",restore:"بازیابی نسخه پشتیبان",backupInvalid:"فایل پشتیبان معتبر نیست.",backupDone:"نسخه پشتیبان بازیابی شد.",connected:"مجوز ثبت شد؛ ارسال از سرور هنوز پیکربندی نشده است.",permissionError:"مجوز پیام‌رسانی داده نشد."
  };
  container.append(pageHeading("settings",en?"A complete control center for your planner.":"مرکز کامل مدیریت و شخصی‌سازی مای پلنر."));
  const openChoice=(label,value,options,onChange,rerender=true)=>{
    const row=$("div","settings-choice-row");row.append($("span","settings-choice-label",label));
    let selectedValue=value;
    const current=options.find(option=>option[0]===selectedValue)?.[1]||options[0][1];
    const trigger=button(current,"settings-choice-button",()=>{
      const root=document.getElementById("modal-container");if(!root)return;
      const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal"),head=$("div","planner-modal-heading");
      head.append($("strong","",label),button("×","planner-modal-close",()=>root.replaceChildren()));
      dialog.append(head);
      options.forEach(([optionValue,optionLabel])=>dialog.append(button(optionLabel,"settings-option"+(optionValue===selectedValue?" selected":""),async()=>{
        await onChange(optionValue);selectedValue=optionValue;trigger.textContent=optionLabel;root.replaceChildren();if(rerender)renderPage("settings");
      })));
      overlay.append(dialog);overlay.addEventListener("click",event=>{if(event.target===overlay)root.replaceChildren();});root.replaceChildren(overlay);
    });
    row.append(trigger);return row;
  };
  const toggle=(label,key,defaultValue=true)=>{
    const row=$("label","settings-toggle-row"),input=$("input","settings-toggle");input.type="checkbox";
    input.checked=settings[key]===undefined?defaultValue:!!settings[key];
    input.addEventListener("change",()=>{updateSettings({[key]:input.checked});showToast(text.saved);});
    row.append(input,$("span","",label));return row;
  };
  const themeCard=card(text.appearance,null,"settings-panel");
  themeCard.append($("p","settings-hint",text.appearanceHint));
  const themeGrid=$("div","theme-grid");
  const themes=[["dark",en?"Midnight":"نیمه‌شب","#080808","#4a071c","#d9aabd"],["light",en?"Light":"روشن","#f7f3ef","#5c0e2a","#b97891"],["coffee",en?"Coffee":"قهوه‌ای","#171310","#76543b","#b99a78"],["rose",en?"Rose":"رز","#160d12","#842b50","#e3a2bd"],["plum",en?"Plum":"آلویی","#100b16","#63366f","#d0a6d9"],["lavender",en?"Lavender":"یاسی","#11101a","#665b9b","#c7b9f1"],["ocean",en?"Ocean":"اقیانوسی","#091319","#24677a","#8bcbd5"],["sage",en?"Sage":"سبز مریم‌گلی","#101611","#486e55","#a9c8a9"]];
  themes.forEach(([id,label,bg,primary,accent])=>{
    const choice=button("","theme-choice"+((settings.theme||"dark")===id?" selected":""),()=>{ThemeManager.setTheme(id);renderPage("settings");});
    const swatches=$("span","theme-swatches");
    [bg,primary,accent].forEach(color=>{const dot=$("i","theme-swatch");dot.style.background=color;swatches.append(dot);});
    choice.append(swatches,$("span","theme-choice-label",label));themeGrid.append(choice);
  });
  themeCard.append(themeGrid);container.append(themeCard);
  const display=card(text.typography,null,"settings-panel");
  const typographyDraft={
    fontSize:Number(settings.fontSize||15),
    fontFamilyFa:settings.fontFamilyFa||settings.fontFamily||"bnazanin",
    fontFamilyEn:settings.fontFamilyEn||"georgia",
    layoutDensity:settings.layoutDensity||"comfortable"
  };
  const size=$("input","form-control");size.type="range";size.min="13";size.max="22";size.step="1";size.value=typographyDraft.fontSize;
  const sizeLabel=$("span","settings-choice-label",size.value+"px");
  const previewTypography=()=>{
    document.documentElement.style.setProperty("--app-font-size",typographyDraft.fontSize+"px");
    document.documentElement.style.setProperty("--font-scale",String(typographyDraft.fontSize/15));
    document.documentElement.dataset.density=typographyDraft.layoutDensity;
    applySelectedTypography(typographyDraft,en?"en":"fa");
  };
  size.addEventListener("input",()=>{typographyDraft.fontSize=Number(size.value);sizeLabel.textContent=size.value+"px";previewTypography();});
  const fontOptions=en?[["georgia",text.georgia],["inter",text.inter],["dancing-script",text.dancing]]:[["bnazanin",text.nazanin],["vazirmatn",text.vazir],["mrt-khodkari",text.khodkari]];
  const fontKey=en?"fontFamilyEn":"fontFamilyFa";
  const fontChoice=openChoice(text.font,en?typographyDraft.fontFamilyEn:typographyDraft.fontFamilyFa,fontOptions,value=>{
    typographyDraft[fontKey]=value;previewTypography();
  },false);
  const densityChoice=openChoice(text.density,typographyDraft.layoutDensity,[["comfortable",text.comfortable],["compact",text.compact]],value=>{
    typographyDraft.layoutDensity=value;previewTypography();
  },false);
  display.append(field(text.fontSize,size),sizeLabel,fontChoice,densityChoice,
    button(text.apply,"btn-primary",()=>{
      updateSettings({
        fontSize:typographyDraft.fontSize,
        fontFamilyFa:typographyDraft.fontFamilyFa,
        fontFamilyEn:typographyDraft.fontFamilyEn,
        fontFamily:typographyDraft.fontFamilyFa,
        layoutDensity:typographyDraft.layoutDensity
      });
      previewTypography();showToast(text.saved);renderPage("settings");
    })
  );
  previewTypography();
  container.append(display);
  const preferences=card(en?"Language, calendar & display":"زبان، تقویم و نمایش",null,"settings-panel");
  preferences.append(
    openChoice(text.language,getLanguage(),[["fa","فارسی"],["en","English"]],async value=>{await setLanguage(value);updateSettings({language:value});}),
    openChoice(text.calendar,settings.calendar||"persian",[["persian",text.persian],["gregorian",text.gregorian]],value=>updateSettings({calendar:value})),
    openChoice(text.numbers,settings.numberFormat||"fa",[["fa",text.faNumbers],["en",text.enNumbers]],value=>updateSettings({numberFormat:value})),
    openChoice(text.week,settings.weekStartsOn===0?0:6,[[6,text.saturday],[0,text.sunday]],value=>updateSettings({weekStartsOn:value}))
  );container.append(preferences);
  const ai=card(text.ai,null,"settings-panel");ai.append($("p","settings-hint",text.aiHint));
  ai.append(toggle(text.aiEnabled,"aiEnabled",false),toggle(text.aiContext,"aiContext",true),toggle(text.aiDaily,"aiDaily",true),toggle(text.aiSplit,"aiSplit",true),toggle(text.aiReview,"aiReview",true),toggle(text.allTabs,"showAIInTabs",true));
  const score=$("input","form-control");score.type="number";score.min="0";score.max="20";score.value=settings.dailySelfScore??10;
  score.addEventListener("change",()=>{const value=Math.max(0,Math.min(20,Number(score.value)||0));score.value=value;updateSettings({dailySelfScore:value});});
  ai.append(field(text.dailyScore,score),openChoice(text.aiStyle,settings.aiStyle||"balanced",[["balanced",text.balanced],["friendly",text.friendly],["concise",text.concise],["detailed",text.detailed]],value=>updateSettings({aiStyle:value})));
  const feedback=$("div","settings-feedback-row");
  ["thumbs-up","thumbs-down"].forEach((name,index)=>{
    const control=button("","feedback-button",()=>{updateSettings({aiFeedback:index===0?"positive":"negative"});showToast(text.saved);});
    const icon=document.createElement("i");icon.setAttribute("data-lucide",name);icon.setAttribute("aria-hidden","true");control.append(icon);
    control.setAttribute("aria-label",index===0?(en?"Helpful":"مفید بود"):(en?"Not helpful":"مفید نبود"));feedback.append(control);
  });
  ai.append($("p","settings-hint",text.aiFeedback),feedback);container.append(ai);
  const notifications=card(text.notifications,null,"settings-panel");
  notifications.append(toggle(text.notificationsOn,"notificationsEnabled",true),toggle(text.taskAlerts,"taskNotifications",true),toggle(text.eventAlerts,"eventNotifications",true),toggle(text.habitAlerts,"habitNotifications",true),toggle(text.dailyAlerts,"dailyReviewEnabled",true));
  const time=$("input","form-control");time.type="time";time.value=settings.dailyReviewTime||"20:00";time.addEventListener("change",()=>updateSettings({dailyReviewTime:time.value}));
  const permissionStatus=()=>typeof Notification==="undefined"?text.permissionDenied:Notification.permission==="granted"?text.permissionGranted:Notification.permission==="denied"?text.permissionDenied:text.permissionDefault;
  notifications.append(field(text.reminderTime,time),$("p","settings-hint",text.permission+": "+permissionStatus()));
  if(typeof Notification!=="undefined"&&Notification.permission!=="granted"){
    notifications.append(button(en?"Request browser permission":"درخواست مجوز اعلان مرورگر","btn-secondary",async()=>{
      const result=await Notification.requestPermission();showToast(result==="granted"?text.permissionGranted:text.permissionDenied);renderPage("settings");
    }));
  }
  container.append(notifications);
  const privacy=card(text.privacy,null,"settings-panel");privacy.append($("p","settings-hint",text.privacyHint));
  privacy.append(button(text.export,"btn-secondary",()=>{
    const blob=new Blob([JSON.stringify({format:"my-planner-backup-v1",exportedAt:new Date().toISOString(),data:getState()},null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob),link=$("a","");link.href=url;link.download="my-planner-backup.json";link.click();URL.revokeObjectURL(url);
  }));
  const importFile=$("input","form-control");importFile.type="file";importFile.accept="application/json";
  importFile.addEventListener("change",async()=>{
    const file=importFile.files?.[0];if(!file)return;
    try{
      const parsed=JSON.parse(await file.text()),data=parsed.data||parsed;
      const allowed=["tasks","events","goals","habits","focusSessions","journalEntries","moodEntries","studySubjects","studySessions","transactions","reminders","books","watchlist","notes","dailyReviews","supportRequests","archive","trash"];
      if(!data||typeof data!=="object"||!allowed.some(key=>Array.isArray(data[key])))throw new Error("Invalid backup");
      for(const key of allowed)if(Array.isArray(data[key]))setCollection(key,data[key]);
      if(data.settings&&typeof data.settings==="object")updateSettings(data.settings);
      showToast(text.backupDone);renderPage("settings");
    }catch{showToast(text.backupInvalid,"error");}
  });
  privacy.append(field(text.restore,importFile));
  privacy.append(button(text.clear,"btn-danger",()=>{
    const root=document.getElementById("modal-container");if(!root)return;
    const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal"),actions=$("div","planner-modal-actions");
    dialog.append($("h2","",text.deleteTitle),$("p","settings-hint",text.deleteCopy));
    actions.append(button(text.cancel,"btn-secondary",()=>root.replaceChildren()),button(text.deleteAll,"btn-danger",()=>{localStorage.removeItem("my-planner-data");localStorage.removeItem("my-planner-identity-v1");root.replaceChildren();location.reload();}));
    dialog.append(actions);overlay.append(dialog);root.replaceChildren(overlay);
  }));container.append(privacy);
  const profile=card(text.profile,null,"settings-panel");
  profile.append($("p","settings-hint",text.profileHint),button(en?"Open profile":"نمایش پروفایل","btn-secondary",()=>navigateTo("profile")));container.append(profile);
  const eitaaPanel=card(text.eitaa,null,"settings-panel"),eitaaUser=EitaaBridge.getUser();
  eitaaPanel.append($("p","settings-hint",eitaaUser?(text.account+(eitaaUser.firstName||"Eitaa user")):text.eitaaUnavailable));
  if(EitaaBridge.isAvailable())eitaaPanel.append(button(text.enableEitaa,"btn-secondary",async()=>{
    const permission=await EitaaBridge.requestWriteAccess();if(!permission.granted){showToast(text.permissionError,"warning");return;}
    try{localStorage.setItem("my-planner-eitaa-permission-asked","yes");}catch{}
    await EitaaBridge.sendMessageRequest({text:en?"My Planner messaging is enabled.":"پیام‌رسانی My Planner فعال شد.",notificationId:"my-planner-permission-confirmed-v1"});
    showToast(text.connected,"info");
  }));
  container.append(eitaaPanel);
  if(window.lucide?.createIcons)window.lucide.createIcons();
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
  const en=getLanguage()==="en",state=getState();
  const contextPage=sessionStorage.getItem("my-planner-ai-context")||"home";
  const collection=COLLECTIONS[contextPage]||"tasks";
  const items=state[collection]||[];
  const pending=(state.tasks||[]).filter(task=>task.status!=="completed");
  const contextNames=PAGE_TITLES_EN[contextPage]||contextPage;
  container.append(pageHeading("ai-planner",en?"A planning companion for every section.":"دستیار برنامه‌ریزی در کنار همه بخش‌ها."));
  const panel=card(en?"AI service status":"وضعیت اتصال هوش مصنوعی",null,"insight-card");
  panel.append($("p","insight-copy",en?"The AI model service is not connected to this app yet. Settings here control the planned assistant behavior, but this page will not pretend that a live AI response is available.":"سرویس مدل هوش مصنوعی هنوز به برنامه متصل نشده است. تنظیمات این بخش رفتار مورد انتظار دستیار را مشخص می‌کنند، اما برنامه پاسخ ساختگی را به‌عنوان پاسخ هوش مصنوعی نمایش نمی‌دهد."));
  panel.append($("p","muted-copy",(en?"Context selected from: ":"زمینه انتخاب‌شده از بخش: ")+contextNames));
  const summary=card(en?"Your current planner context":"خلاصه اطلاعات مرتبط",null,"settings-panel");
  summary.append($("p","settings-hint",en?contextNames+": "+items.length+" saved items. "+pending.length+" open tasks across your planner.":contextNames+": "+items.length+" مورد ثبت‌شده؛ "+pending.length+" وظیفه باز در کل برنامه."));
  summary.append(button(en?"Back to this section":"بازگشت به همین بخش","btn-secondary",()=>navigateTo(contextPage)));
  container.append(panel,summary);
}
function renderStatistics(container){
  const en=getLanguage()==="en",state=getState(),tasks=state.tasks||[];
  const done=tasks.filter(t=>t.status==="completed").length,pending=tasks.length-done;
  const grid=$("div","stats-grid");
  grid.append(statCard(en?"All tasks":"کل وظایف",tasks.length,en?"Saved":"ثبت‌شده"),statCard(en?"Completed":"تکمیل‌شده",done,en?"Done":"انجام‌شده"),statCard(en?"Remaining":"در انتظار",pending,en?"To do":"باقی‌مانده"));
  const chart=card(en?"Task activity · last 7 days":"روند فعالیت وظایف · ۷ روز اخیر",null,"statistics-chart-card");
  const bars=$("div","statistics-bars"),today=new Date();today.setHours(12,0,0,0);
  const counts=[];
  for(let i=6;i>=0;i--){
    const day=new Date(today);day.setDate(today.getDate()-i);
    const key=day.getFullYear()+"-"+String(day.getMonth()+1).padStart(2,"0")+"-"+String(day.getDate()).padStart(2,"0");
    const count=tasks.filter(task=>(task.createdAt||"").slice(0,10)===key).length;
    counts.push({day,count,date:day});
  }
  const max=Math.max(1,...counts.map(x=>x.count));
  counts.forEach(item=>{
    const row=$("div","statistics-bar-row");
    const label=$("span","statistics-bar-label",new Intl.DateTimeFormat(en?"en-US":"fa-IR",{weekday:"short"}).format(item.date));
    const track=$("div","statistics-bar-track"),fill=$("span","statistics-bar-fill");fill.style.width=(item.count/max*100)+"%";track.append(fill);
    row.append(label,track,$("strong","statistics-bar-value",new Intl.NumberFormat(en?"en-US":"fa-IR").format(item.count)));bars.append(row);
  });
  chart.append(bars);
  const breakdown=card(en?"Task completion":"وضعیت وظایف",null,"statistics-chart-card");
  const completion=$("div","statistics-completion");
  const percent=tasks.length?Math.round(done/tasks.length*100):0;
  const ring=$("div","statistics-ring");ring.style.setProperty("--completion",percent+"%");
  ring.append($("strong","",percent+"%"));
  completion.append(ring,$("p","settings-hint",en?done+" completed · "+pending+" remaining":done+" انجام‌شده · "+pending+" باقی‌مانده"));
  breakdown.append(completion);
  container.append(pageHeading("statistics",en?"Your progress at a glance.":"نمودارها و روند پیشرفتت را یک‌جا ببین."),grid,chart,breakdown);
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
  const en=getLanguage()==="en";
  const panel=card(en?"Create your account":"ساخت حساب My Planner",null,"settings-panel registration-panel");
  panel.append($("p","settings-hint",en?"Choose a secure sign-up method. Email and phone authentication use Appwrite.":"روش ساخت حساب را انتخاب کن. ثبت‌نام ایمیلی و تلفنی از سرویس امن Appwrite استفاده می‌کند."));
  const methods=$("div","registration-methods");
  const formArea=$("div","registration-form-area");
  const error=$("p","registration-error","");
  const methodNames=[["email",en?"Email":"ایمیل"],["phone",en?"Mobile number":"شماره موبایل"],["eitaa",en?"Eitaa":"ایتا"]];
  const showError=message=>{error.textContent=message;error.hidden=false;};
  const clearError=()=>{error.textContent="";error.hidden=true;};
  function showMethod(method){
    clearError();formArea.replaceChildren();
    if(method==="eitaa"){
      formArea.append($("p","settings-hint",en
        ?"Eitaa sign-in needs server-side verification of the mini-app launch data. It is not enabled yet, so the app will not pretend that an unverified Eitaa ID is authenticated."
        :"ورود با ایتا به تأیید امن اطلاعات برنامک در سمت سرور نیاز دارد. این بخش هنوز فعال نشده و شناسهٔ تأییدنشده را به‌عنوان حساب معتبر قبول نمی‌کنیم."));
      return;
    }
    if(!isAppwriteReady){
      showError(en?"The authentication service did not load. Check your connection and reload the app.":"سرویس ورود بارگذاری نشده است. اتصال اینترنت را بررسی و برنامه را دوباره بارگذاری کن.");
      return;
    }
    const form=$("form","support-form");
    const name=$("input","form-control");name.placeholder=en?"Display name":"نام نمایشی";name.required=true;
    if(method==="email"){
      const email=$("input","form-control");email.type="email";email.placeholder="name@example.com";email.required=true;
      const password=$("input","form-control");password.type="password";password.minLength=8;password.placeholder=en?"Password (at least 8 characters)":"گذرواژه (حداقل ۸ نویسه)";password.required=true;
      form.append(field(en?"Display name":"نام نمایشی",name),field("Email",email),field(en?"Password":"گذرواژه",password));
      form.addEventListener("submit",async event=>{
        event.preventDefault();clearError();
        const submit=form.querySelector('button[type="submit"]');submit.disabled=true;submit.textContent=en?"Creating account…":"در حال ساخت حساب…";
        try{
          const userId=window.Appwrite?.ID?.unique?.()||crypto.randomUUID();
          const user=await account.create(userId,email.value.trim(),password.value,name.value.trim());
          await account.createEmailPasswordSession(email.value.trim(),password.value);
          setIdentity({id:user.$id,displayName:name.value.trim(),type:"account",authMethod:"email",createdAt:new Date().toISOString()});
          showToast(en?"Your account was created.":"حساب کاربری ساخته شد.");
          navigateTo("home",{replace:true});
        }catch(err){
          const message=err?.code===409?(en?"This email is already registered. Try signing in.":"این ایمیل قبلاً ثبت شده است؛ از ورود استفاده کن.")
            :err?.code===400?(en?"Check the email and password requirements, then try again.":"ایمیل یا شرایط گذرواژه را بررسی کن.")
            :err?.code===401?(en?"The email or password was not accepted.":"ایمیل یا گذرواژه پذیرفته نشد.")
            :(en?"Account creation failed: ":"ساخت حساب ناموفق بود: ")+(err?.message||"Unknown service error");
          showError(message);submit.disabled=false;submit.textContent=en?"Create account":"ساخت حساب";
        }
      });
      form.append(submitButton(en?"Create account":"ساخت حساب","btn-primary"));
    }else{
      const phone=$("input","form-control");phone.type="tel";phone.placeholder="+989xxxxxxxxx";phone.required=true;
      form.append(field(en?"Display name":"نام نمایشی",name),field(en?"Phone number (international format)":"شماره موبایل با کد کشور",phone));
      form.addEventListener("submit",async event=>{
        event.preventDefault();clearError();
        const submit=form.querySelector('button[type="submit"]');submit.disabled=true;
        try{
          const userId=window.Appwrite?.ID?.unique?.()||crypto.randomUUID();
          await account.createPhoneToken(userId,phone.value.trim());
          formArea.replaceChildren();
          const verify=$("form","support-form"),code=$("input","form-control");code.inputMode="numeric";code.placeholder=en?"SMS verification code":"کد پیامک‌شده";code.required=true;
          verify.append($("p","settings-hint",en?"Enter the verification code sent to your phone.":"کد ارسال‌شده به شماره‌ات را وارد کن."),field(en?"Verification code":"کد تأیید",code),submitButton(en?"Verify and continue":"تأیید و ادامه","btn-primary"));
          verify.addEventListener("submit",async ev=>{
            ev.preventDefault();const verifyButton=verify.querySelector('button[type="submit"]');verifyButton.disabled=true;
            try{
              await account.updatePhoneSession(userId,code.value.trim());
              const user=await account.get();
              setIdentity({id:user.$id,displayName:name.value.trim(),type:"account",authMethod:"phone",createdAt:new Date().toISOString()});
              navigateTo("home",{replace:true});
            }catch(err){showError((en?"Phone verification failed: ":"تأیید شماره ناموفق بود: ")+(err?.message||""));verifyButton.disabled=false;}
          });
          formArea.append(verify);
        }catch(err){showError((en?"Phone sign-up is unavailable: ":"ثبت‌نام تلفنی در دسترس نیست: ")+(err?.message||"Check that phone authentication is enabled."));submit.disabled=false;}
      });
      form.append(submitButton(en?"Send verification code":"ارسال کد تأیید","btn-primary"));
    }
    formArea.append(form);
  }
  methodNames.forEach(([method,label])=>methods.append(button(label,"registration-method",()=>showMethod(method))));
  panel.append(methods,error,formArea,button(en?"Back":"بازگشت","btn-quiet",()=>navigateTo("welcome",{replace:true})));
  error.hidden=true;
  container.append(pageHeading("register",""),panel);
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

function enhanceSelectControls(root){
  root.querySelectorAll("select:not([data-planner-select-enhanced])").forEach(select=>{
    select.dataset.plannerSelectEnhanced="true";
    const label=select.closest(".form-field")?.querySelector(".field-label")?.textContent?.trim()||select.getAttribute("aria-label")||"انتخاب گزینه";
    const trigger=button("","settings-choice-button planner-native-select-trigger",()=>{
      const modalRoot=document.getElementById("modal-container");if(!modalRoot)return;
      const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal");
      dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");
      const heading=$("div","planner-modal-heading");
      heading.append($("strong","",label),button("×","planner-modal-close",()=>modalRoot.replaceChildren()));
      dialog.append(heading);
      Array.from(select.options).forEach(option=>{
        const choice=button(option.textContent,"settings-option"+(option.value===select.value?" selected":""),()=>{
          select.value=option.value;
          select.dispatchEvent(new Event("change",{bubbles:true}));
          select.dispatchEvent(new Event("input",{bubbles:true}));
          updateLabel();modalRoot.replaceChildren();trigger.focus();
        });
        choice.setAttribute("aria-pressed",String(option.value===select.value));
        dialog.append(choice);
      });
      overlay.addEventListener("click",event=>{if(event.target===overlay)modalRoot.replaceChildren();});
      overlay.append(dialog);modalRoot.replaceChildren(overlay);
    });
    trigger.type="button";trigger.setAttribute("aria-haspopup","dialog");trigger.setAttribute("aria-label",label);
    const updateLabel=()=>{trigger.textContent=select.selectedOptions[0]?.textContent||label;};
    updateLabel();select.addEventListener("change",updateLabel);
    select.classList.add("planner-native-select-hidden");
    select.insertAdjacentElement("afterend",trigger);
  });
}

function renderPage(page="home"){
  activePage=page;
  const container=document.getElementById("page-container");
  if(!container)return;
  const typography=getState().settings||{};
  applySelectedTypography(typography,getLanguage());
  document.documentElement.style.setProperty("--app-font-size",(typography.fontSize||15)+"px");
  document.documentElement.style.setProperty("--font-scale",String((typography.fontSize||15)/15));
  document.documentElement.style.fontSize=(typography.fontSize||15)+"px";
  document.documentElement.dataset.density=typography.layoutDensity||"comfortable";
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
  if(!entryPage && page!=="ai-planner" && getState().settings.showAIInTabs!==false){
    const en=getLanguage()==="en";
    const aiShortcut=card(en?"AI assistant for this section":"دستیار هوشمند این بخش",null,"ai-context-card");
    aiShortcut.append($("p","settings-hint",en?"Open the assistant with this section as context.":"این بخش را همراه با زمینه‌اش به دستیار هوشمند بفرست."));
    aiShortcut.append(button(en?"Open contextual assistant":"گفت‌وگو درباره این بخش","btn-secondary",()=>{try{sessionStorage.setItem("my-planner-ai-context",page);}catch{}navigateTo("ai-planner");}));
    container.append(aiShortcut);
  }
  enhanceSelectControls(container);
  container.querySelectorAll("form button[type=button]").forEach(b=>b.setAttribute("tabindex","-1"));
  localizeRenderedPage(container);
}


function openSearch(){
  const root=document.getElementById("search-container");
  if(!root)return;
  const overlay=$("div","search-backdrop");
  const panel=$("section","search-panel");
  const top=$("div","search-top");
  const input=$("input","form-control");input.type="search";input.placeholder=getLanguage()==="en"?"Search tasks, notes, events, and more...":"جستجو در وظایف، یادداشت‌ها، رویدادها و بخش‌های دیگر...";
  const close=button("×","row-remove",()=>root.replaceChildren());
  top.append(input,close);
  const results=$("div","search-results");
  results.append(empty("برای جستجو، عبارتی بنویس."));
  function runSearch(){
    const matches=SearchManager.search(input.value);
    SearchManager.renderResults(results,matches,result=>{
      const route=({events:"calendar",journalEntries:"journal",dailyReviews:"journal",moodEntries:"mood",studySubjects:"study",studySessions:"study",transactions:"finance",books:"bookshelf",supportRequests:"support"})[result.collection]||result.collection;
      root.replaceChildren();
      navigateTo(route);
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
