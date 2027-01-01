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
"پیشنهاد هوشمند بر اساس اطلاعات مجاز برنامه":"AI suggestion based on permitted planner information",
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
"دستیار از سرویس هوش مصنوعی متصل به حساب تو پاسخ می‌گیرد.":"The assistant uses the AI service connected to your account.",
"وظایف باز فعلی: ":"Open tasks: "," مورد.":" items.",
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
Object.assign(EN_TEXT, {
"دستیارهای هوشمند My Planner":"My Planner AI assistants",
"گفت‌وگوی دوستانه":"Friendly chat","برنامه‌ریزی":"Planning","کمک‌درسی و مطالعه":"Study help","نویسنده":"Writer","تحلیلگر":"Analyst",
"گفت‌وگوهای قبلی":"Previous conversations","گفت‌وگوی جدید":"New conversation","گفت‌وگو":"Conversation","اتصال هوش مصنوعی":"AI connection",
"پیامت را بنوی…":"Write your message…","پیامت":"Your message","هنوز گفت‌وگویی ثبت نشده است.":"No conversations yet.",
"آزمون از متن درس":"Quiz from your study text","سؤال‌سازی عادی":"Regular questions","فلش‌کارت‌سازی با هوش مصنوعی":"AI flashcard generation",
"در حالت عادی سؤال‌ها با قواعد معمولی از متن استخراج می‌شوند؛ در حالت AI، متن تحلیل می‌شود و سؤال‌های متنوع‌تری طراحی می‌شوند.":"Regular mode extracts questions locally. AI mode analyzes the text and creates more varied questions.",
"متن درس یا جزوه‌ات را اینجا وارد کن…":"Paste your study text here…","ساخت آزمون عادی":"Create regular quiz","ساخت فلش‌کارت با هوش مصنوعی":"Generate flashcards with AI",
"پیشنهاد هوشمند این تب":"AI suggestion for this section","دریافت پیشنهاد":"Get a suggestion","در حال بررسی…":"Thinking…",
"ارزیابی روزانه هوشمند":"Daily AI review","بستن":"Dismiss"
});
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
  settings:"تنظیمات", support:"پشتیبانی", archive:"بایگانی", trash:"زباله‌دان", profile:"پروفایل", help:"راهنمای استفاده", register:"ثبت‌نام"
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
  if (String(tag).toLowerCase() === "form") node.noValidate = true;
  return node;
};
const button = (text, cls, action) => {
  const node = $("button", "btn " + (cls || "btn-secondary"), text);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
};
const submitButton = (text, cls) => { const node = $("button", "btn " + (cls || "btn-primary"), text); node.type = "submit"; return node; };
const calendarActionButton=(kind,label,action)=>{
  const node=button("","row-icon-button calendar-event-action",action);
  node.setAttribute("aria-label",label);
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("width","17");svg.setAttribute("height","17");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.8");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");svg.setAttribute("aria-hidden","true");
  const shapes={pencil:[["path","M12 20h9"],["path","M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"]],archive:[["rect","M3 4h18v4H3z"],["path","M5 8v12h14V8"],["path","M10 12h4"]],trash:[["path","M3 6h18"],["path","M8 6V4h8v2"],["path","M19 6l-1 14H6L5 6"],["path","M10 11v5"],["path","M14 11v5"]]};
  for(const [tag,d] of shapes[kind]||[]){const shape=document.createElementNS("http://www.w3.org/2000/svg",tag);if(tag==="path")shape.setAttribute("d",d);else if(tag==="rect"){shape.setAttribute("x","3");shape.setAttribute("y","4");shape.setAttribute("width","18");shape.setAttribute("height","4");}svg.append(shape);}
  node.append(svg);return node;
};
const iconButton = (icon, label, action, cls="row-icon-button") => {
  const node = button("", cls, action);
  node.type = "button";
  node.setAttribute("aria-label", label);
  const glyph = $("i", "");
  glyph.setAttribute("data-lucide", icon);
  node.dataset.icon = icon;
  glyph.setAttribute("aria-hidden", "true");
  node.append(glyph);
  return node;
};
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
    control.dataset.action=icon;
    control.setAttribute("aria-label",label);
    const routeForAction={"bell":"reminders","settings":"settings","archive":"archive","trash-2":"trash","headset":"support","user-round":"profile","info":"help"};
    if(routeForAction[icon]===page){
      control.classList.add("is-active");
      control.setAttribute("aria-current","page");
    }
    const glyph=document.createElement("i");
    glyph.setAttribute("data-lucide",icon);
    glyph.setAttribute("aria-hidden","true");
    control.append(glyph);actions.append(control);
  };
  const en=getLanguage()==="en";
  addAction("info",en?"Help guide":"راهنمای استفاده",()=>navigateTo("help"));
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

let homeClockTimer = null;

function renderHomeClocks(container) {
  if (homeClockTimer) clearInterval(homeClockTimer);
  const en = getLanguage() === "en";
  const panel = card(en ? "Local time" : "ساعت محلی", null, "home-clocks");
  const local = $("div", "clock-item");
  local.append($("span", "clock-label", en ? "Device local time" : "ساعت محلی دستگاه"));
  const value = $("strong", "clock-value", "--:--:--");
  local.append(value);
  panel.append(local);
  container.append(panel);
  const numberLocale = (getState().settings || {}).numberFormat === "en" ? "en-GB" : "fa-IR";
  const format = date => new Intl.DateTimeFormat(numberLocale, {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
  }).format(date);
  const tick = () => { value.textContent = format(new Date()); };
  tick();
  homeClockTimer = setInterval(tick, 1000);
}



function openCustomProgressPicker(input,label){
 const root=document.getElementById("modal-container");if(!root)return;const previous=root.firstChild,restore=()=>{root.replaceChildren();if(previous)root.append(previous);};
 const en=getLanguage()==="en";let selected=Math.max(0,Math.min(100,Number(input.value)||0));
 const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal planner-progress-picker"),heading=$("div","planner-modal-heading"),preview=$("div","planner-progress-preview",""),wheel=$("div","planner-progress-wheel"),actions=$("div","planner-modal-actions");
 dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");heading.append($("strong","",label),button("×","planner-modal-close",restore));
 for(let n=0;n<=100;n++){const b=button(String(n),"planner-progress-option",()=>{selected=n;paint();});b.dataset.value=String(n);wheel.append(b);}
 function paint(){preview.textContent=selected+"%";wheel.querySelectorAll(".planner-progress-option").forEach(el=>el.classList.toggle("selected",Number(el.dataset.value)===selected));wheel.querySelector('[data-value="'+selected+'"]')?.scrollIntoView({block:"center"});}
 wheel.addEventListener("scroll",()=>{const r=wheel.getBoundingClientRect(),center=r.top+r.height/2;let near=null,dist=Infinity;wheel.querySelectorAll(".planner-progress-option").forEach(el=>{const b=el.getBoundingClientRect(),d=Math.abs(b.top+b.height/2-center);if(d<dist){dist=d;near=el;}});if(near){selected=Number(near.dataset.value);preview.textContent=selected+"%";wheel.querySelectorAll(".planner-progress-option").forEach(el=>el.classList.toggle("selected",el===near));}},{passive:true});
 actions.append(button(en?"Cancel":"انصراف","btn-secondary",restore),button(en?"Confirm":"تأیید","btn-primary",()=>{input.value=String(selected);input.textContent=selected+"%";input.dispatchEvent(new Event("change",{bubbles:true}));restore();}));
 dialog.append(heading,preview,wheel,actions);overlay.append(dialog);overlay.addEventListener("click",e=>{if(e.target===overlay)restore();});root.replaceChildren(overlay);paint();
}
function customProgressInput(value,label){const b=$("button","form-control planner-custom-picker planner-progress-trigger");b.type="button";b.value=String(Math.max(0,Math.min(100,Number(value)||0)));b.textContent=b.value+"%";b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-label",label);b.addEventListener("click",()=>openCustomProgressPicker(b,label));return b;}
function openCustomNumberPicker(input,label,options={}){
 const root=document.getElementById("modal-container");if(!root)return;
 const previous=root.firstChild,restore=()=>{root.replaceChildren();if(previous)root.append(previous);};
 const en=getLanguage()==="en",min=Number.isFinite(Number(options.min))?Number(options.min):0,max=Number.isFinite(Number(options.max))?Number(options.max):1440,step=Number.isFinite(Number(options.step))&&Number(options.step)>0?Number(options.step):1;
 const unit=options.unit||"",decimals=step<1?Math.min(2,String(step).split(".")[1]?.length||0):0;
 let selected=Math.min(max,Math.max(min,Number(input.value)||min));
 const values=[];for(let n=min;n<=max+step/1000&&values.length<2001;n+=step)values.push(Number(n.toFixed(decimals)));
 const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal planner-progress-picker"),heading=$("div","planner-modal-heading"),preview=$("div","planner-progress-preview",""),wheel=$("div","planner-progress-wheel"),actions=$("div","planner-modal-actions");
 dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");heading.append($("strong","",label),button("×","planner-modal-close",restore));
 const display=n=>String(n)+(unit?(" "+unit):"");
 values.forEach(n=>{const b=button(display(n),"planner-progress-option",()=>{selected=n;paint();});b.dataset.value=String(n);wheel.append(b);});
 function paint(){preview.textContent=display(selected);wheel.querySelectorAll(".planner-progress-option").forEach(el=>el.classList.toggle("selected",Number(el.dataset.value)===selected));wheel.querySelector('[data-value="'+selected+'"]')?.scrollIntoView({block:"center"});}
 wheel.addEventListener("scroll",()=>{const r=wheel.getBoundingClientRect(),center=r.top+r.height/2;let near=null,dist=Infinity;wheel.querySelectorAll(".planner-progress-option").forEach(el=>{const b=el.getBoundingClientRect(),d=Math.abs(b.top+b.height/2-center);if(d<dist){dist=d;near=el;}});if(near){selected=Number(near.dataset.value);preview.textContent=display(selected);wheel.querySelectorAll(".planner-progress-option").forEach(el=>el.classList.toggle("selected",el===near));}},{passive:true});
 actions.append(button(en?"Cancel":"انصراف","btn-secondary",restore),button(en?"Confirm":"تأیید","btn-primary",()=>{input.value=String(selected);input.textContent=display(selected);input.dispatchEvent(new Event("change",{bubbles:true}));restore();}));
 dialog.append(heading,preview,wheel,actions);overlay.append(dialog);overlay.addEventListener("click",e=>{if(e.target===overlay)restore();});root.replaceChildren(overlay);paint();
}
function customNumberInput(value,label,options={}){
 const min=Number.isFinite(Number(options.min))?Number(options.min):0,max=Number.isFinite(Number(options.max))?Number(options.max):1440,step=Number.isFinite(Number(options.step))?Number(options.step):1;
 const b=$("button","form-control planner-number-picker planner-progress-trigger");b.type="button";b.min=String(min);b.max=String(max);b.step=String(step);b.value=options.allowEmpty&&value===""?"":String(Math.min(max,Math.max(min,Number(value)||min)));b.textContent=b.value?b.value+(options.unit?" "+options.unit:""):(options.placeholder||(getLanguage()==="en"?"Choose a number":"انتخاب عدد"));b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-label",label);b.addEventListener("click",()=>openCustomNumberPicker(b,label,{...options,min,max,step}));return b;
}
function habitDatesEditor(values,label,en){
 const hidden=$("textarea","form-control");hidden.style.display="none";hidden.value=[...new Set((values||[]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)))].sort().join("\n");
 const wrap=$("div","habit-date-editor"),list=$("div","habit-date-list");
 const sync=()=>{hidden.value=Array.from(list.querySelectorAll(".habit-date-value")).map(x=>dateInputISO(x)).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).filter((x,i,a)=>a.indexOf(x)===i).sort().join("\n");};
 const add=value=>{const row=$("div","habit-date-row"),date=customDateInput(value||todayISO(),label);date.classList.add("habit-date-value");date.addEventListener("change",sync);row.append(date,button("×","habit-date-remove",()=>{row.remove();sync();}));list.append(row);sync();};
 (values||[]).forEach(add);wrap.append(list,button(en?"＋ Add a day":"＋ افزودن روز","habit-date-add",()=>add(todayISO())));return {hidden,wrap};
}
function openRecordEditor(collection, item, pageToRefresh = activePage) {
  const root = document.getElementById("modal-container");
  if (!root || !item) return;
  const en = getLanguage() === "en";
  const excluded = new Set(["id", "createdAt", "updatedAt", "movedAt", "originalCollection"]);
  const labels = {
    title: en ? "Title" : "عنوان", name: en ? "Name" : "نام",
    content: en ? "Notes / content" : "یادداشت / محتوا",
    description: en ? "Description" : "توضیحات",
    date: en ? "Date" : "تاریخ", time: en ? "Time" : "ساعت",
    dueDate: en ? "Due date" : "موعد", status: en ? "Status" : "وضعیت",
    repeat: en ? "Repeat" : "تکرار", amount: en ? "Amount" : "مبلغ",
    category: en ? "Category" : "دسته‌بندی", priority: en ? "Priority" : "اولویت",
    subject: en ? "Subject" : "درس", topic: en ? "Topic" : "موضوع",
    author: en ? "Author" : "نویسنده", genre: en ? "Genre" : "ژانر",
    target: en ? "Target" : "هدف", nextStep: en ? "Next step" : "قدم بعدی",
    highlight: en ? "Highlight" : "نکته مهم", gratitude: en ? "Gratitude" : "قدردانی",
    influence: en ? "Influence" : "عامل اثرگذار", dayMood: en ? "Mood" : "حال روز",
    progress: en ? "Progress (%)" : "درصد پیشرفت", completedDates: en ? "Completed days" : "روزهای ثبت‌شده", minutes: en ? "Minutes" : "دقایق",
    energy: en ? "Energy" : "انرژی", moodLevel: en ? "Mood level" : "سطح حال",
    rating: en ? "Rating" : "امتیاز", platform: en ? "Platform" : "پلتفرم",
    totalPages: en ? "Total pages" : "تعداد صفحات", currentPage: en ? "Current page" : "صفحه فعلی",
    deadline: en ? "Deadline" : "مهلت", mediaType: en ? "Media type" : "نوع محتوا",
    difficulty: en ? "Difficulty" : "سختی", estimatedMinutes: en ? "Estimated duration (minutes)" : "مدت تقریبی (دقیقه)"
  };
  const overlay = $("div", "planner-modal-backdrop record-editor-backdrop");
  const dialog = $("section", "planner-modal record-editor-dialog");
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  const heading = $("div", "planner-modal-heading");
  heading.append($("strong", "", en ? "Edit entry" : "ویرایش مورد"), button("×", "planner-modal-close", () => root.replaceChildren()));
  const form = $("form", "record-editor-form");
  const controls = {};
  Object.entries(item).forEach(([key, value]) => {
    if (excluded.has(key) || value === null || value === undefined || typeof value === "object" && !Array.isArray(value)) return;
    if (typeof value === "boolean") {
      const input = $("input", "form-control"); input.type = "checkbox"; input.checked = value;
      controls[key] = input;
      const wrap = $("label", "form-field record-editor-check");
      wrap.append(input, $("span", "field-label", labels[key] || key));
      form.append(wrap);
      return;
    }
    let input;
    const enumChoices = {
      status: collection === "goals"
        ? [["active",en?"In progress":"در حال انجام"],["paused",en?"Paused":"متوقف"],["completed",en?"Completed":"تکمیل‌شده"]]
        : collection === "tasks"
          ? [["pending",en?"Pending":"در انتظار انجام"],["completed",en?"Completed":"تکمیل‌شده"]]
          : collection === "habits"
            ? [["active",en?"Active":"فعال"],["paused",en?"Paused":"متوقف"],["completed",en?"Completed":"تکمیل‌شده"]]
            : collection === "books"
              ? [["planned",en?"Want to read":"برای مطالعه"],["reading",en?"Currently reading":"در حال مطالعه"],["completed",en?"Finished":"خوانده‌شده"]]
              : collection === "watchlist"
                ? [["planned",en?"To watch":"برای تماشا"],["watching",en?"Watching":"در حال تماشا"],["completed",en?"Watched":"تماشا‌شده"]]
                : collection === "reminders"
                  ? [["active",en?"Active":"فعال"],["completed",en?"Completed":"انجام‌شده"]]
                  : null,
      category: collection === "goals"
        ? [["personal",en?"Personal":"شخصی"],["education",en?"Education":"تحصیل"],["health",en?"Wellbeing":"سلامت"],["creative",en?"Creative":"هنری"],["other",en?"Other":"سایر"]]
        : collection === "notes"
          ? [["idea",en?"Idea":"ایده"],["work",en?"Work / study":"کار / درس"],["personal",en?"Personal":"شخصی"],["reference",en?"Reference":"اطلاعات مرجع"],["other",en?"Other":"سایر"]]
          : null,
      priority: [["high",en?"High":"زیاد"],["medium",en?"Medium":"متوسط"],["low",en?"Low":"کم"]],
      difficulty: [["easy",en?"Easy":"آسان"],["medium",en?"Medium":"متوسط"],["hard",en?"Hard":"سخت"]],
      repeat: [["none",en?"No repeat":"بدون تکرار"],["daily",en?"Daily":"روزانه"],["weekly",en?"Weekly":"هفتگی"],["monthly",en?"Monthly":"ماهانه"],["yearly",en?"Yearly":"سالانه"]],
      mediaType: [["movie",en?"Movie":"فیلم"],["series",en?"Series":"سریال"],["documentary",en?"Documentary":"مستند"],["anime",en?"Animation / anime":"انیمیشن / انیمه"]],
      dayMood: [["great",en?"Great":"عالی"],["good",en?"Good":"خوب"],["okay",en?"Okay":"معمولی"],["hard",en?"Difficult":"سخت"]],
      pinned: [["no",en?"No":"خیر"],["yes",en?"Yes":"بله"]]
    };
    const choices = enumChoices[key];
    if (choices) {
      input = $("select", "form-control");
      choices.forEach(([optionValue, optionLabel]) => {
        const option = $("option", "", optionLabel); option.value = optionValue; input.append(option);
      });
      if (!choices.some(([optionValue]) => optionValue === String(value))) {
        const option = $("option", "", String(value)); option.value = String(value); input.append(option);
      }
      input.value = String(value);
    } else if (collection === "habits" && key === "completedDates" && Array.isArray(value)) {
      const dates=habitDatesEditor(value,labels[key],en);input=dates.hidden;controls[key]=input;form.append(field(labels[key],dates.wrap));return;
    } else if (collection === "habits" && key === "progress") {
      input=customProgressInput(value,labels[key]);
    } else if (["content", "description", "note", "details", "text", "body", "highlight", "gratitude", "influence", "nextStep"].includes(key)) {
      input = $("textarea", "form-control"); input.rows = 3; input.value = String(value);
    } else if (/date|deadline|dueDate/i.test(key)) {
      input = customDateInput(String(value), labels[key] || key);
    } else if (/time/i.test(key)) {
      input = customTimeInput(String(value), labels[key] || (en ? "Choose time" : "انتخاب ساعت"));
      input.type = "text";
    } else {
      if(typeof value==="number"){
        const limits=key==="progress"?{min:0,max:100,step:1,unit:"%"}:["rating","moodLevel","energy"].includes(key)?{min:1,max:5,step:1}:["totalPages","currentPage"].includes(key)?{min:0,max:10000,step:1}:key==="minutes"||key==="estimatedMinutes"?{min:0,max:1440,step:1,unit:en?"min":"دقیقه"}:{min:0,max:1440,step:1};
        input=customNumberInput(value,labels[key]||key,limits);
      }else{input=$("input","form-control");input.type="text";input.value=String(value);}
    }
    controls[key] = input;
    form.append(field(labels[key] || key, input));
  });
  if(collection==="tasks"&&!controls.time){
    const time=customTimeInput(String(item.time||""),en?"Choose task time (optional)":"انتخاب ساعت انجام (اختیاری)");
    controls.time=time;
    form.append(field(en?"Time":"ساعت انجام",time));
  }
  if(collection==="tasks"&&!controls.estimatedMinutes){
    const duration=customNumberInput(item.estimatedMinutes==null?"":item.estimatedMinutes,en?"Estimated duration (minutes)":"مدت تقریبی (دقیقه)",{min:5,max:1440,step:5,unit:en?"min":"دقیقه",allowEmpty:true,placeholder:en?"Optional":"اختیاری"});
    controls.estimatedMinutes=duration;
    form.append(field(en?"Estimated duration (minutes)":"مدت تقریبی (دقیقه)",duration));
  }
  form.append(submitButton(en ? "Save changes" : "ذخیره تغییرات", "btn-primary"));
  form.addEventListener("submit", event => {
    event.preventDefault();
    const updates = {};
    Object.entries(controls).forEach(([key, input]) => {
      if (input.type === "checkbox") updates[key] = input.checked;
      else if (Array.isArray(item[key])) updates[key] = collection === "habits" && key === "completedDates" ? [...new Set(input.value.split(/\n|,/).map(x => x.trim()).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)))].sort() : input.value.split("\n").map(x => x.trim()).filter(Boolean);
      else if (collection === "habits" && key === "progress") updates[key] = Math.max(0, Math.min(100, Math.round(Number(input.value) || 0)));
      else if (key === "estimatedMinutes") updates[key] = input.value === "" ? null : Math.max(5,Math.min(1440,Number(input.value))); else if (typeof item[key] === "number") updates[key] = input.value === "" ? 0 : Number(input.value);
      else updates[key] = input.type==="text" && input.classList.contains("planner-custom-picker") ? dateInputISO(input) : input.value;
    });
    if (collection === "habits" && controls.completedDates && controls.progress) {
      const enteredProgress = Math.max(0, Math.min(100, Math.round(Number(controls.progress.value) || 0)));
      const originalProgress = Number(item.progress);
      if (Number.isFinite(originalProgress) && enteredProgress !== originalProgress) updates.progress = enteredProgress;
      else updates.progress = Math.max(Number.isFinite(originalProgress)?Math.max(0,Math.min(100,Math.round(originalProgress))):0,Math.min(100,Math.round((updates.completedDates.length / 14) * 100)));
    }
    if (updateItem(collection, item.id, updates)) {
      root.replaceChildren();
      showToast(en ? "Changes saved" : "تغییرات ذخیره شد");
      renderPage(pageToRefresh);
    } else showToast(en ? "Could not update this entry" : "ویرایش این مورد انجام نشد", "warning");
  });
  enhanceSelectControls(form);
  dialog.append(heading, form);
  overlay.append(dialog);
  overlay.addEventListener("click", event => { if (event.target === overlay) root.replaceChildren(); });
  root.replaceChildren(overlay);
  form.querySelector("input,textarea,select")?.focus();
}

function renderHome(container) {
  const state = getState();
  const tasks = state.tasks || [];
  const todayTasks = tasks.filter(isTaskForToday);
  const done = todayTasks.filter(t => t.status === "completed").length;
  const goals = state.goals || [];
  const activeGoals = goals.filter(g => g.status !== "completed");
  const greeting = new Date().getHours()<12 ? "صبح بخیر" : new Date().getHours()<18 ? "روز بخیر" : "عصر بخیر";
  container.append(pageHeading("home","یک قدم کوچک هم پیشرفت محسوب می‌شود."));
  const welcome = card("",null,"welcome-card");
  const welcomeRow = $("div","welcome-row");
  const welcomeCopy = $("div","");
  welcomeCopy.append($("span","eyebrow",faDate(new Date())), $("h2","welcome-title",greeting), $("p","welcome-text","برای امروزت یک برنامه‌ی سبک و قابل انجام بچین."));
  welcomeRow.append(welcomeCopy,button("افزودن وظیفه","btn-primary",()=>openEditor("tasks")));
  welcome.append(welcomeRow);
  container.append(welcome);
  renderHomeClocks(container);
  const pendingToday=todayTasks.filter(t=>t.status!=="completed").length;
  const stats = $("div","stats-grid");
  stats.append(statCard("وظایف باقی‌مانده",pendingToday,"امروز · برای پیگیری"),statCard("تکمیل‌شده",done,"امروز"),statCard("اهداف فعال",goals.filter(g=>g.status!=="completed").length,"قدم‌های بلندمدت"));
  container.append(stats);
  const grid = $("div","content-grid");
  const taskCard = card("کارهای پیش رو",list(todayTasks.slice(0,3),t=>taskRow(t)));
  taskCard.append(button("رفتن به همه وظایف","btn-quiet",()=>location.hash="#/fa/tasks"));
  const goalCard = card("هدف فعال",list(activeGoals.slice(0,1),goal=>{
    const row = $("div","task-row");
    const body = $("div","task-row-body");
    body.append($("strong","task-name",goal.title||"بدون عنوان"));
    if(goal.nextStep) body.append($("small","task-meta","قدم بعدی: "+goal.nextStep));
    if(goal.progress!==undefined && goal.progress!==null && goal.progress!=="") body.append($("small","task-meta","پیشرفت: "+goal.progress+"٪"));
    row.append(body);
    return row;
  }));
  goalCard.append(button("رفتن به همه هدف‌ها","btn-quiet",()=>location.hash="#/fa/goals"));
  grid.append(taskCard,goalCard);
  container.append(grid);
}

function taskRow(task) {
  const row = $("div","task-row");
  const check = $("input","task-check");
  check.type="checkbox"; check.checked=task.status==="completed";
  check.setAttribute("aria-label","تغییر وضعیت وظیفه");
  check.addEventListener("change",()=>{updateItem("tasks",task.id,check.checked?{status:"completed",completedAt:new Date().toISOString()}:{status:"pending",completedAt:null});renderPage(activePage);});
  const body = $("div","task-row-body");
  body.append($("strong","task-name",task.title||"بدون عنوان"));
  const meta = $("small","task-meta",(task.dueDate?"موعد: "+faDate(task.dueDate):"بدون موعد")+(task.time?" · ساعت: "+task.time:"")+(task.estimatedMinutes?" · حدود "+task.estimatedMinutes+" دقیقه":"")+(task.priority?" · "+priorityLabel(task.priority):""));
  body.append(meta);
  const actions=$("div","record-actions");
  actions.append(iconButton("pencil", "ویرایش",()=>openRecordEditor("tasks",task,"tasks")));
  actions.append(iconButton("archive", "بایگانی",()=>{archiveItem("tasks",task.id);renderPage(activePage);showToast("وظیفه بایگانی شد");}));
  actions.append(iconButton("trash-2", "حذف",()=>{moveToTrash("tasks",task.id);renderPage(activePage);showToast("وظیفه به زباله‌دان منتقل شد");}));
  row.append(check,body,actions);
  if(task.status==="completed") row.classList.add("is-complete");
  return row;
}
function priorityLabel(p){return ({high:"زیاد",medium:"متوسط",low:"کم"})[p]||p;}

function renderTasks(container) {
  const en=getLanguage()==="en";
  const tasks = (getState().tasks || []).filter(isTaskForToday);
  container.append(pageHeading("tasks","کارهایت را ثبت کن، اولویت بده و پیشرفت را ببین."));
  const panel = card("افزودن وظیفه",null,"editor-card");
  const form = $("form","inline-form");
  const title = $("input","form-control"); title.placeholder="مثلاً: مرور فصل اول"; title.required=true; title.maxLength=120;
  const date=customDateInput(todayISO(),en?"Choose due date":"انتخاب تاریخ موعد");
  const time=customTimeInput("",en?"Choose task time (optional)":"انتخاب ساعت انجام (اختیاری)");
  const priority = $("select","form-control");
  [["medium","متوسط"],["high","زیاد"],["low","کم"]].forEach(([v,l])=>{const o=$("option","",l);o.value=v;priority.append(o);});
  const duration=customNumberInput("",en?"Estimated duration (minutes, optional)":"مدت تقریبی (دقیقه، اختیاری)",{min:5,max:1440,step:5,unit:en?"min":"دقیقه",allowEmpty:true,placeholder:en?"Optional":"اختیاری"});
  form.append(field("عنوان وظیفه",title),field("موعد",date),field(en?"Time":"ساعت انجام",time),field("اولویت",priority),field(en?"Estimated duration (minutes, optional)":"مدت تقریبی (دقیقه، اختیاری)",duration),submitButton("افزودن","btn-primary"));
  form.addEventListener("submit",e=>{e.preventDefault();if(!title.value.trim())return;addItem("tasks",{title:title.value.trim(),dueDate:dateInputISO(date),time:time.value||"",estimatedMinutes:duration.value?Math.max(5,Math.min(1440,Number(duration.value))):null,priority:priority.value,status:"pending"});showToast("وظیفه ذخیره شد");renderPage("tasks");});
  panel.append(form); container.append(panel);
  const pending=tasks.filter(t=>t.status!=="completed"), completed=tasks.filter(t=>t.status==="completed");
  const grid=$("div","content-grid");
  grid.append(card("در انتظار انجام · "+pending.length,list(pending,taskRow)),card("تکمیل‌شده · "+completed.length,list(completed,taskRow)));
  container.append(grid);
  const planPanel=card(en?"Active AI planner":"برنامه‌ریز فعال هوشمند",null,"ai-context-card ai-inline-suggestion");
  planPanel.append($("p","settings-hint",en?"Get a concrete order and suggested time slots based on your tasks, priorities, durations, and calendar. Nothing changes unless you do it yourself.":"از دستیار بخواه ترتیب دقیق کارها و ساعت‌های پیشنهادی را با توجه به اولویت، مدت هر کار و رویدادهای تقویمت مشخص کند. هیچ وظیفه‌ای بدون اقدام خودت تغییر نمی‌کند."));
  const planResult=$("div","ai-suggestion-result");
  const planButton=button(en?"Build my suggested schedule":"برنامه پیشنهادی من را بچین","btn-primary",async()=>{
    const latest=getState(),settings=latest.settings||{},identity=getIdentity();
    if(!settings.aiEnabled){planResult.textContent=en?"Enable AI in Settings first.":"اول دستیار هوشمند را در تنظیمات فعال کن.";return;}
    if(settings.aiPermissionTasks===false){planResult.textContent=en?"Allow task data access in Settings first.":"ابتدا مجوز دسترسی دستیار به اطلاعات وظایف را در تنظیمات فعال کن.";return;}
    if(identity?.type!=="account"||!account){planResult.textContent=en?"Sign in with your email account first.":"برای استفاده از این قابلیت ابتدا با حساب ایمیلی وارد شو.";return;}
    const open=(latest.tasks||[]).filter(t=>isTaskForToday(t)&&t.status!=="completed");
    if(!open.length){planResult.textContent=en?"Add a task first.":"اول چند وظیفه ثبت کن تا بتوانم برنامه‌ریزی کنم.";return;}
    const today=localDayKey(),events=(latest.events||[]).filter(e=>String(e.date||"")===today);
    const context={kind:"active_task_planning",date:today,planningWindow:"08:00-22:00 (suggest only; ask the user to confirm if this window is unsuitable)",tasks:open.map(t=>({title:t.title,priority:t.priority||"medium",dueDate:t.dueDate||null,preferredTime:t.time||null,estimatedMinutes:t.estimatedMinutes||null,details:t.details||t.description||""})),calendarEvents:events.map(e=>({title:e.title,date:e.date,time:e.time||null,durationMinutes:e.durationMinutes||null})),goals:(latest.goals||[]).filter(g=>g.status!=="completed").map(g=>({title:g.title,target:g.target||"",deadline:g.deadline||g.dueDate||null}))};
    planButton.disabled=true;planButton.textContent=en?"Planning…":"دارم برنامه‌ریزی می‌کنم…";planResult.textContent=en?"Reviewing your tasks and calendar…":"در حال بررسی وظایف، اولویت‌ها و تقویم…";
    try{
      const promptText=(en?"Create a specific, realistic day plan using only the supplied data. Rank tasks by priority and deadlines; propose exact start/end times inside the planning window and around calendar events. Respect existing preferred times. For tasks with estimatedMinutes, allocate that duration; if a task is large, suggest splitting it into smaller sessions and explain why. For tasks without duration, do not pretend to know its length: give a clearly labeled tentative estimate or ask the user. Low-priority tasks may be postponed or left until higher-priority work is done. Explain each decision briefly. If the calendar data is insufficient, state assumptions. Return an actionable Persian/English response in clear bullets. Do not modify, create, delete, or reschedule anything; recommendations only, and require explicit approval before any change.\n\nDATA: ":"با تکیه فقط بر داده‌های زیر یک برنامه روزانه دقیق و واقع‌بینانه پیشنهاد بده. وظایف را بر اساس اولویت و موعد مرتب کن؛ برای هرکدام ساعت شروع و پایان دقیق در بازه برنامه‌ریزی و با رعایت رویدادهای تقویم پیشنهاد بده. ساعت ترجیحی ثبت‌شده را رعایت کن. برای وظایفی که مدت دارند همان مدت را لحاظ کن؛ اگر کار بزرگی است تقسیم آن به چند نوبت کوتاه‌تر را پیشنهاد بده و دلیلش را بگو. برای کارهای بدون مدت، وانمود نکن زمان دقیق را می‌دانی؛ تخمین را واضح و موقت اعلام کن یا سؤال بپرس. کارهای کم‌اولویت را می‌توان به آخر برنامه یا زمان دیگری موکول کرد. دلیل هر تصمیم را کوتاه توضیح بده. اگر اطلاعات تقویم کافی نیست فرض‌ها را شفاف بگو. خروجی کاملاً عملی و فهرست‌وار باشد. هیچ وظیفه‌ای را تغییر نده، نساز، حذف نکن یا جابه‌جا نکن؛ فقط پیشنهاد بده و برای هر تغییری تأیید صریح کاربر لازم است.\n\nداده‌ها: ")+JSON.stringify(context);
      const answer=await requestPlannerAI([{role:"user",content:promptText}],en,null);planResult.textContent=answer;
    }catch(error){planResult.textContent=error?.message||(en?"Could not build a plan.":"ساخت برنامه پیشنهادی انجام نشد.");}
    finally{planButton.disabled=false;planButton.textContent=en?"Build my suggested schedule":"برنامه پیشنهادی من را بچین";}
  });
  planPanel.append(planButton,planResult);container.append(planPanel);
}

function field(label,control){
  const wrap=$("label","form-field");wrap.append($("span","field-label",label),control);return wrap;
}
function openChoice(label,value,options,onChange){
  const row=$("div","settings-choice-row"),trigger=button(options.find(option=>option[0]===value)?.[1]||options[0]?.[1]||label,"settings-choice-button",()=>{
    const root=document.getElementById("modal-container");if(!root)return;
    const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal"),head=$("div","planner-modal-heading");
    dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");
    head.append($("strong","",label),button("×","planner-modal-close",()=>root.replaceChildren()));dialog.append(head);
    options.forEach(([optionValue,optionLabel])=>{
      const choice=button(optionLabel,"settings-option"+(optionValue===selectedValue?" selected":""),()=>{
        selectedValue=optionValue;onChange(optionValue);trigger.textContent=optionLabel;root.replaceChildren();trigger.focus();
      });
      choice.setAttribute("aria-pressed",String(optionValue===selectedValue));dialog.append(choice);
    });
    overlay.append(dialog);overlay.addEventListener("click",event=>{if(event.target===overlay)root.replaceChildren();});root.replaceChildren(overlay);
  });
  let selectedValue=value;
  trigger.type="button";trigger.setAttribute("aria-haspopup","dialog");
  row.append($("span","settings-choice-label",label),trigger);return row;
}
function openReminderRepeatChoice(value,onChange,en=false){
  const labels={none:en?"Does not repeat":"بدون تکرار",daily:en?"Every day":"روزانه",weekly:en?"Every week":"هفتگی",monthly:en?"Every month":"ماهانه",yearly:en?"Every year":"سالانه"};
  let selected=value||"none";
  const trigger=button(labels[selected]||labels.none,"settings-choice-button reminder-repeat-trigger",()=>{
    const root=document.getElementById("modal-container");if(!root)return;
    const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal reminder-repeat-dialog"),head=$("div","planner-modal-heading");
    dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");
    head.append($("strong","",en?"Repeat":"نوع تکرار"),button("×","planner-modal-close",()=>root.replaceChildren()));
    dialog.append(head);
    Object.entries(labels).forEach(([key,label])=>{
      const option=button(label,"settings-option"+(selected===key?" selected":""),()=>{
        selected=key;onChange(key);trigger.textContent=label;root.replaceChildren();
      });
      option.type="button";option.setAttribute("aria-pressed",String(selected===key));dialog.append(option);
    });
    overlay.append(dialog);overlay.addEventListener("click",event=>{if(event.target===overlay)root.replaceChildren();});root.replaceChildren(overlay);
  });
  trigger.type="button";trigger.setAttribute("aria-haspopup","dialog");
  return trigger;
}
function openReminderEditor(item){
  const root=document.getElementById("modal-container");
  if(!root||!item)return;
  const en=getLanguage()==="en";
  const overlay=$("div","planner-modal-backdrop record-editor-backdrop");
  const dialog=$("section","planner-modal record-editor-dialog");
  dialog.setAttribute("role","dialog");
  dialog.setAttribute("aria-modal","true");
  const heading=$("div","planner-modal-heading");
  heading.append($("strong","",en?"Edit reminder":"ویرایش یادآور"),button("×","planner-modal-close",()=>root.replaceChildren()));
  const form=$("form","record-editor-form");
  const title=$("input","form-control");
  title.value=item.title||"";
  title.required=true;
  title.maxLength=140;
  const details=$("textarea","form-control");
  details.rows=2;
  details.value=item.content||"";
  const date=customDateInput(String(item.date||todayISO()),en?"Choose reminder date":"انتخاب روز یادآور");
  date.required=true;
  const time=customTimeInput(String(item.time||"20:00"),en?"Choose reminder time":"انتخاب ساعت یادآور");
  time.required=true;
  let repeatValue=item.repeat||"none";
  const repeat=openReminderRepeatChoice(repeatValue,value=>{repeatValue=value;},en);
  form.append(
    field(en?"Title":"عنوان",title),
    field(en?"Details":"توضیحات",details),
    field(en?"Date":"روز",date),
    field(en?"Time":"ساعت",time),
    field(en?"Repeat":"نوع تکرار",repeat),
    submitButton(en?"Save changes":"ذخیره تغییرات","btn-primary")
  );
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if(!title.value.trim()||!dateInputISO(date)||!time.value)return;
    const updated=updateItem("reminders",item.id,{
      title:title.value.trim(),
      content:details.value.trim(),
      date:dateInputISO(date),
      time:time.value,
      repeat:repeatValue
    });
    if(updated){
      root.replaceChildren();
      showToast(en?"Changes saved":"تغییرات ذخیره شد");
      renderPage("reminders");
    }else showToast(en?"Could not update this reminder":"ویرایش یادآور انجام نشد","warning");
  });
  dialog.append(heading,form);
  overlay.append(dialog);
  overlay.addEventListener("click",event=>{if(event.target===overlay)root.replaceChildren();});
  root.replaceChildren(overlay);
}
function renderReminders(container){
  const en=getLanguage()==="en",items=getState().reminders||[];
  container.append(pageHeading("reminders",en?"Set a date, time, and repeat schedule for each reminder.":"برای هر یادآور روز، ساعت و زمان‌بندی تکرار را مشخص کن."));
  const panel=card(en?"Add a reminder":"افزودن یادآور",null,"editor-card");
  const form=$("form","inline-form");
  const title=$("input","form-control");title.placeholder=en?"Reminder title":"عنوان یادآور";title.required=true;title.maxLength=140;
  const details=$("textarea","form-control");details.placeholder=en?"Details (optional)":"توضیحات (اختیاری)";details.rows=2;
  const date=customDateInput(todayISO(),en?"Choose reminder date":"انتخاب روز یادآور");
  date.required=true;
  const time=customTimeInput("20:00",en?"Choose reminder time":"انتخاب ساعت یادآور");time.required=true;
  let repeatValue="none";
  const repeat=openChoice(en?"Repeat":"نوع تکرار",repeatValue,[["none",en?"Does not repeat":"بدون تکرار"],["daily",en?"Every day":"روزانه"],["weekly",en?"Every week":"هفتگی"],["monthly",en?"Every month":"ماهانه"],["yearly",en?"Every year":"سالانه"]],value=>{repeatValue=value;});
  form.append(field(en?"Title":"عنوان",title),field(en?"Details":"توضیحات",details),field(en?"Date":"روز",date),field(en?"Time":"ساعت",time),field(en?"Repeat":"نوع تکرار",repeat),submitButton(en?"Save reminder":"ثبت یادآور","btn-primary"));
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if(!title.value.trim()||!dateInputISO(date)||!time.value)return;
    addItem("reminders",{title:title.value.trim(),content:details.value.trim(),date:dateInputISO(date),time:time.value,repeat:repeatValue,status:"active"});
    showToast(en?"Reminder saved":"یادآور ذخیره شد");renderPage("reminders");
  });
  panel.append(form);container.append(panel);
  const repeatLabels={none:en?"No repeat":"بدون تکرار",daily:en?"Daily":"روزانه",weekly:en?"Weekly":"هفتگی",monthly:en?"Monthly":"ماهانه",yearly:en?"Yearly":"سالانه"};
  const records=list(items,item=>{
    const row=$("article","simple-record"),body=$("div",""),actions=$("div","record-actions");
    body.append($("strong","",item.title|| (en?"Untitled":"بدون عنوان")));
    if(item.content)body.append($("p","record-description",item.content));
    const dateText=item.date?faDate(item.date):"—";
    body.append($("small","record-date",dateText+" · "+(item.time||"—")+" · "+(repeatLabels[item.repeat||"none"])));
    actions.append(iconButton("pencil",en?"Edit":"ویرایش",()=>openReminderEditor(item)));
    actions.append(iconButton("archive",en?"Archive":"بایگانی",()=>{archiveItem("reminders",item.id);renderPage("reminders");}));
    actions.append(iconButton("trash-2",en?"Delete":"حذف",()=>{moveToTrash("reminders",item.id);renderPage("reminders");}));
    row.append(body,actions);return row;
  });
  container.append(card((en?"My reminders · ":"یادآورهای من · ")+items.length,records));
}

function extractRuleBasedQuestions(source,en=false){
  const raw=String(source||"").replace(/\r/g,"\n");
  const lines=raw.split(/[\n.!؟?؛]+/).map(x=>x.replace(/^\s*[-•*\d.)]+\s*/,"").trim()).filter(x=>x.length>=12);
  const facts=[],seen=new Set();
  const clean=value=>String(value||"").replace(/\s+/g," ").replace(/[؛،,:：.]+$/,"").trim();
  const add=(q,a,kind,explanation)=>{
    q=clean(q);a=clean(a);const key=q.toLocaleLowerCase();
    if(q.length>7&&a.length>2&&!seen.has(key)&&!/[؟?]$/.test(a)){
      seen.add(key);facts.push({q,a,kind,explanation:clean(explanation||("بر اساس متن درس: "+a))});
    }
  };
  for(const line of lines){
    let m;
    if(!en){
      m=line.match(/^(.{2,65}?)\s*(?:یعنی|عبارت\s+است\s+از|تعریف\s+می‌شود\s+به|به\s+معنای)\s*(.{3,220})$/i);
      if(!m)m=line.match(/^(.{2,65}?)\s*[:：]\s*(.{3,180})$/);
      if(m){add("«"+clean(m[1])+"» چه مفهومی دارد؟",m[2],"definition");continue;}
      m=line.match(/^(.{2,65}?)\s+(?:شامل|در بر گیرنده(?:‌ی)?|متشکل از)\s+(.{2,180}?)\s*(?:است|هستند|می‌باشد)?$/);
      if(m){add("«"+clean(m[1])+"» شامل چیست؟",m[2],"parts");continue;}
      m=line.match(/^(.{2,100}?)\s+باعث\s+(.{2,160}?)\s+می‌شود$/);
      if(m){add("چه چیزی باعث «"+clean(m[2])+"» می‌شود؟",m[1],"cause");continue;}
      m=line.match(/^(.{2,100}?)\s+برای\s+(.{2,160}?)\s+استفاده\s+می‌شود$/);
      if(m){add("«"+clean(m[1])+"» برای چه کاری استفاده می‌شود؟",m[2],"purpose");continue;}
      m=line.match(/^(.{2,100}?)\s+در\s+(.{2,160}?)\s+(?:انجام|رخ|اتفاق)\s+می‌شود$/);
      if(m){add("«"+clean(m[1])+"» کجا رخ می‌دهد؟",m[2],"place");continue;}
      m=line.match(/^(.{2,90}?)\s+(?:دارای|شاملِ)\s+(.{2,150}?)\s+(?:است|هست|می‌باشد)$/);
      if(m){add("«"+clean(m[1])+"» چه ویژگی یا اجزایی دارد؟",m[2],"parts");continue;}
      m=line.match(/^(.{2,100}?)\s+یکی\s+از\s+(.{2,150}?)\s+(?:است|هست|می‌باشد)$/);
      if(m){add("«"+clean(m[1])+"» در کدام گروه قرار می‌گیرد؟",m[2],"group");continue;}
      m=line.match(/^(.{2,100}?)\s+(?:به\s+دلیل|در\s+نتیجهٔ?|در\s+اثر)\s+(.{2,150})$/);
      if(m){add("علت یا عامل «"+clean(m[1])+"» چیست؟",m[2],"cause");continue;}
      m=line.match(/^(.{2,100}?)\s+(?:عبارتند\s+از|شامل\s+موارد\s+زیر\s+است)\s+(.{2,180})$/);
      if(m){add("موارد مربوط به «"+clean(m[1])+"» کدام‌اند؟",m[2],"parts");continue;}
    }else{
      m=line.match(/^(.{2,65}?)\s+(?:means|is defined as|refers to)\s+(.{3,220})$/i);
      if(!m)m=line.match(/^(.{2,65}?)\s*[:：]\s*(.{3,180})$/);
      if(m){add("What does “"+clean(m[1])+"” mean?",m[2],"definition");continue;}
      m=line.match(/^(.{2,65}?)\s+includes?\s+(.{2,180})$/i);
      if(m){add("What does “"+clean(m[1])+"” include?",m[2],"parts");continue;}
      m=line.match(/^(.{2,100}?)\s+causes?\s+(.{2,160})$/i);
      if(m){add("What causes “"+clean(m[2])+"”?",m[1],"cause");continue;}
      m=line.match(/^(.{2,100}?)\s+is used for\s+(.{2,160})$/i);
      if(m){add("What is “"+clean(m[1])+"” used for?",m[2],"purpose");continue;}
      m=line.match(/^(.{2,100}?)\s+occurs? in\s+(.{2,160})$/i);
      if(m){add("Where does “"+clean(m[1])+"” occur?",m[2],"place");continue;}
      m=line.match(/^(.{2,100}?)\s+is one of\s+(.{2,160})$/i);
      if(m){add("Which group does “"+clean(m[1])+"” belong to?",m[2],"group");continue;}
      m=line.match(/^(.{2,100}?)\s+has\s+(.{2,160})$/i);
      if(m){add("What does “"+clean(m[1])+"” have?",m[2],"parts");continue;}
    }
  }
  const normalized=value=>clean(value).toLocaleLowerCase().replace(/[\u064a]/g,"ی").replace(/[\u0643]/g,"ک");
  const result=[];
  for(const fact of facts){
    const same=facts.filter(other=>other!==fact&&other.kind===fact.kind&&other.a.length<=180);
    const distractors=same.map(x=>x.a).filter((value,index,array)=>normalized(value)!==normalized(fact.a)&&array.findIndex(v=>normalized(v)===normalized(value))===index);
    if(distractors.length<3)continue;
    const options=[fact.a,...distractors.slice(0,3)];
    result.push({...fact,options,correctIndex:0});
    if(result.length>=20)break;
  }
  return result;
}
function openStudyFlashcards(sourceCards,en=false){
  const root=document.getElementById("modal-container");if(!root)return;
  const cards=sourceCards.map((item,index)=>({id:"study-flashcard-"+index,q:String(item.q||"").trim(),a:String(item.a||"").trim()})).filter(x=>x.q&&x.a);
  if(!cards.length){showToast(en?"No valid flashcards were returned.":"فلش‌کارت معتبری ساخته نشد؛ دوباره تلاش کن.","warning");return;}
  const overlay=$("div","planner-modal-backdrop study-quiz-backdrop"),dialog=$("section","planner-modal study-quiz-dialog");
  dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");dialog.setAttribute("aria-labelledby","study-quiz-title");
  const close=()=>root.replaceChildren();
  let queue=cards.slice(),known=0,missed=0,round=1,flipped=false;
  function finish(){
    dialog.replaceChildren();const result=$("div","study-quiz-final");
    result.append($("div","study-quiz-result-icon","✓"),$("h2","study-quiz-modal-title",en?"Flashcards completed":"مرور فلش‌کارت‌ها تمام شد"));
    result.append($("p","study-quiz-instruction",(en?"Known: ":"بلد بودم: ")+known+" · "+(en?"Needs review: ":"نیازمند مرور: ")+missed));
    result.append(button(en?"Review again":"مرور دوباره","btn-primary",()=>{queue=cards.slice();known=0;missed=0;round++;paint();}),button(en?"Close":"بستن","btn-secondary",close));dialog.append(result);
  }
  function paint(){
    flipped=false;dialog.replaceChildren();const current=queue[0],header=$("div","study-quiz-modal-header");
    header.append($("span","study-quiz-progress",(en?"Remaining: ":"باقی‌مانده: ")+queue.length+" · "+(en?"Round: ":"دور: ")+round),button("×","planner-modal-close",close));
    const title=$("h2","study-quiz-modal-title",en?"Flashcard":"فلش‌کارت");title.id="study-quiz-title";
    const stats=$("p","study-quiz-instruction",(en?"Known: ":"بلد بودم: ")+known+" · "+(en?"Needs review: ":"نیازمند مرور: ")+missed);
    const cardButton=button("","study-quiz-flip-card",()=>{flipped=!flipped;cardButton.classList.toggle("is-flipped",flipped);});
    const front=$("span","study-quiz-card-front");front.append($("span","study-quiz-card-label",en?"QUESTION · TAP TO FLIP":"سؤال · برای دیدن پاسخ لمس کن"),$("strong","",current.q));
    const back=$("span","study-quiz-card-back");back.textContent=current.a;cardButton.append(front,back);
    const actions=$("div","study-quiz-actions");
    const wrong=button(en?"Needs review":"بلد نبودم","btn-secondary",()=>{queue.shift();missed++;if(queue.length){const position=queue.length>1?1+Math.floor(Math.random()*(queue.length-1)):queue.length;queue.splice(position,0,current);paint();}else finish();});
    const right=button(en?"I knew it":"بلد بودم","btn-primary",()=>{queue.shift();known++;if(queue.length)paint();else finish();});
    actions.append(wrong,right);dialog.append(header,title,stats,cardButton,$("p","study-quiz-instruction",en?"After viewing the answer, mark whether you knew it.":"بعد از دیدن پاسخ، مشخص کن بلد بودی یا نیاز به مرور دارد."),actions);
  }
  overlay.addEventListener("click",event=>{if(event.target===overlay)close();});overlay.append(dialog);root.replaceChildren(overlay);paint();
}

function openStudyQuiz(sourceQuestions,sourceText,en=false){
  const root=document.getElementById("modal-container");if(!root)return;
  const answers=[...new Set(sourceQuestions.map(x=>String(x.a||"").trim()).filter(Boolean))];
  const sourceParts=String(sourceText||"").replace(/\r/g,"").split(/[\n.!؟?؛]+/).map(x=>x.trim()).filter(x=>x.length>5);
  const questions=sourceQuestions.filter((x,i)=>sourceQuestions.findIndex(y=>y.q===x.q)===i).map((item,index)=>{
    const pool=[...answers,...sourceParts].filter((value,i,array)=>value&&value!==item.a&&array.indexOf(value)===i);
    if(!(Array.isArray(item.options)&&item.options.length===4&&new Set(item.options).size===4)&&pool.length<3)return null;
    const options=Array.isArray(item.options)&&item.options.length===4&&new Set(item.options).size===4
      ?item.options.map((label,i)=>({label,correct:i===item.correctIndex}))
      :[item.a,...pool.slice(0,3)].map((label,i)=>({label,correct:i===0}));
    if(options.filter(option=>option.correct).length!==1)return null;
    return {id:"study-card-"+index,q:item.q,options,explanation:String(item.explanation||"")};
  }).filter(Boolean);
  if(!questions.length){showToast(en?"Not enough distinct answer choices were found. Add more notes.":"برای ساخت چهار گزینه، متن جزوه باید چند عبارت متفاوت داشته باشد. کمی متن بیشتر وارد کن.","warning");return;}
  const shuffle=list=>{const copy=list.slice();for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;};
  let queue=questions.slice(),mastered=new Set(),wrongAttempts=0,answered=false,currentOptions=[];
  const overlay=$("div","planner-modal-backdrop study-quiz-backdrop"),dialog=$("section","planner-modal study-quiz-dialog");
  dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");dialog.setAttribute("aria-labelledby","study-quiz-title");
  const close=()=>root.replaceChildren();
  function paint(){
    answered=false;dialog.replaceChildren();
    const current=queue[0],displayOptions=shuffle(current.options.map(option=>({...option,selected:false})));currentOptions=displayOptions;
    const header=$("div","study-quiz-modal-header");
    const progress=$("span","study-quiz-progress",(en?"Cards remaining: ":"کارت‌های باقی‌مانده: ")+queue.length);
    header.append(progress,button("×","planner-modal-close",close));
    const title=$("h2","study-quiz-modal-title",current.q);title.id="study-quiz-title";
    const stats=$("p","study-quiz-instruction",(en?"Known: ":"بلد بودم: ")+mastered.size+"  ·  "+(en?"Mistakes: ":"اشتباه‌ها: ")+wrongAttempts);
    const instruction=$("p","study-quiz-instruction",en?"Choose the answer. After the cards flip, tap any card again to turn it back.":"یک گزینه را انتخاب کن. بعد از برگرداندن کارت‌ها، روی هر کارت دوباره بزن تا به روی گزینه برگردد.");
    const grid=$("div","study-quiz-card-grid"),feedback=$("div","study-quiz-feedback");
    const next=button(en?"Next question":"سؤال بعدی","btn-primary study-quiz-next",()=>{
      if(!answered)return;
      const wasCorrect=Boolean(currentOptions.find(option=>option.selected)?.correct);
      queue.shift();
      if(wasCorrect){mastered.add(current.id);}
      else{
        const insertAt=queue.length?1+Math.floor(Math.random()*queue.length):0;
        queue.splice(insertAt,0,current);
      }
      if(!queue.length)paintResult();else paint();
    });
    next.disabled=true;
    displayOptions.forEach((option,index)=>{
      const cardButton=button("","study-quiz-flip-card",()=>{
        if(answered){cardButton.classList.toggle("is-flipped");return;}
        answered=true;displayOptions[index].selected=true;
        if(option.correct)mastered.add(current.id);else wrongAttempts++;
        [...grid.children].forEach((node,i)=>{
          const data=displayOptions[i];
          node.classList.add("is-flipped",data.correct?"is-correct":"is-wrong");
          node.querySelector(".study-quiz-card-back").textContent=data.label+" · "+(data.correct?(en?"Correct answer":"پاسخ درست"):(en?"Incorrect option":"گزینه نادرست"));
          if(i===index)node.classList.add("is-selected");
        });
        feedback.className="study-quiz-feedback "+(option.correct?"is-correct":"is-wrong");
        feedback.textContent=(option.correct?(en?"Well done! Correct answer. ":"آفرین! پاسخ درست بود. "):(en?"Not quite. Correct answer is shown above. ":"این بار درست نبود؛ پاسخ درست بالاست. ")+(current.explanation?(en?"Explanation: ":"توضیح: ")+current.explanation:""));
        next.disabled=false;
      });
      const front=$("span","study-quiz-card-front"),back=$("span","study-quiz-card-back");
      front.append($("small","study-quiz-card-label",(en?"OPTION ":"گزینه‌ی ")+String(index+1)),$("strong","",option.label));
      back.textContent=en?"Reveal":"بعد از انتخاب مشخص می‌شود";
      cardButton.append(front,back);cardButton.setAttribute("aria-label",(en?"Option ":"گزینه‌ی ")+(index+1));grid.append(cardButton);
    });
    const scrollArea=$("div","study-quiz-scroll");
    scrollArea.append(header,title,stats,instruction,grid,feedback);
    const footer=$("div","study-quiz-footer");
    footer.append(next);
    dialog.append(scrollArea,footer);
  }
  function paintResult(){
    dialog.replaceChildren();
    const result=$("div","study-quiz-final");
    result.append($("div","study-quiz-result-icon","✓"),$("h2","",en?"Review completed":"مرور تمام شد"),$("p","",en?("Known: "+mastered.size+" of "+questions.length+" · Mistakes: "+wrongAttempts):("بلد بودی: "+mastered.size+" از "+questions.length+" · تعداد پاسخ‌های اشتباه: "+wrongAttempts)));
    const actions=$("div","planner-modal-actions");
    actions.append(button(en?"Review again":"مرور دوباره","btn-primary",()=>{queue=shuffle(questions);mastered=new Set();wrongAttempts=0;paint();}),button(en?"Close":"بستن","btn-secondary",close));
    result.append(actions);dialog.append(result);
  }
  paint();overlay.append(dialog);overlay.addEventListener("click",event=>{if(event.target===overlay)close();});root.replaceChildren(overlay);
}
function renderCollection(container,page){
  const en=getLanguage()==="en",state=getState(),collection=COLLECTIONS[page]||"notes";
  let items=(state[collection]||[]).slice().sort((a,b)=>(b.date||b.createdAt||"").localeCompare(a.date||a.createdAt||""));
  const configs={
    bookshelf:{title:en?"My bookshelf":"کتابخانه من",intro:en?"Track what you read, what you want to read, and your notes for each book.":"کتاب‌هایت را با نویسنده، ژانر و وضعیت مطالعه مدیریت کن.",fields:[
      ["author",en?"Author":"نویسنده","text"],["genre",en?"Genre":"ژانر","text"],["status",en?"Reading status":"وضعیت مطالعه","select",[["planned",en?"Want to read":"برای مطالعه"],["reading",en?"Currently reading":"در حال مطالعه"],["completed",en?"Finished":"خوانده‌شده"]]],["rating",en?"Your rating (1–5)":"امتیاز تو (۱ تا ۵)","number"],["totalPages",en?"Total pages":"تعداد کل صفحات","number"],["currentPage",en?"Current page":"صفحه فعلی","number"],["content",en?"Your notes":"یادداشت تو","textarea"]]},
    watchlist:{title:en?"Watchlist":"فهرست تماشا",intro:en?"Keep films, series, and documentaries organized by status and genre.":"فیلم‌ها، سریال‌ها و مستندها را با ژانر و وضعیت تماشا مرتب کن.",fields:[
      ["mediaType",en?"Type":"نوع","select",[["movie",en?"Movie":"فیلم"],["series",en?"Series":"سریال"],["documentary",en?"Documentary":"مستند"],["anime",en?"Animation / anime":"انیمیشن / انیمه"]]],["genre",en?"Genre":"ژانر","text"],["status",en?"Watch status":"وضعیت تماشا","select",[["planned",en?"To watch":"برای تماشا"],["watching",en?"Watching":"در حال تماشا"],["completed",en?"Watched":"تماشا‌شده"]]],["rating",en?"Your rating (1–5)":"امتیاز تو (۱ تا ۵)","number"],["platform",en?"Platform":"پلتفرم","text"],["content",en?"Review / notes":"نظر و یادداشت","textarea"]]},
    goals:{title:en?"My goals":"هدف‌های من",intro:en?"Turn a goal into a measurable result with a deadline and progress.":"برای هر هدف نتیجه قابل‌اندازه‌گیری، مهلت و میزان پیشرفت تعیین کن.",fields:[
      ["category",en?"Area":"حوزه","select",[["personal",en?"Personal":"شخصی"],["education",en?"Education":"تحصیل"],["health",en?"Wellbeing":"سلامت"],["creative",en?"Creative":"هنری"],["other",en?"Other":"سایر"]]],["target",en?"What does success look like?":"نتیجه نهایی چیست؟","text"],["deadline",en?"Deadline":"مهلت","date"],["progress",en?"Progress (%)":"پیشرفت (درصد)","number"],["nextStep",en?"Next small step":"قدم بعدی","text"],["status",en?"Status":"وضعیت","select",[["active",en?"In progress":"در حال انجام"],["paused",en?"Paused":"متوقف"],["completed",en?"Completed":"تکمیل‌شده"]]],["content",en?"Why this matters / notes":"دلیل و یادداشت‌ها","textarea"]]},
    journal:{title:en?"Daily journal":"دفتر روزانه",intro:en?"Write a dated entry and capture the moments, thoughts, and highlights of your day.":"هر روز یک ورودی تاریخ‌دار با اتفاق‌ها، فکرها و نکته‌های مهمت ثبت کن.",fields:[
      ["date",en?"Entry date":"تاریخ نوشته","date"],["dayMood",en?"How was your day?":"حال امروزت چطور بود؟","select",[["great",en?"Great":"عالی"],["good",en?"Good":"خوب"],["okay",en?"Okay":"معمولی"],["hard",en?"Difficult":"سخت"]]],["highlight",en?"Today's highlight":"اتفاق خوب امروز","text"],["gratitude",en?"One thing I'm grateful for":"یک چیز که بابتش قدردانم","text"],["content",en?"Journal entry":"متن دفتر روزانه","textarea"]]},
    mood:{title:en?"Mood & energy check-in":"ثبت حال و انرژی",intro:en?"Notice patterns by recording your mood, energy, and what may have influenced them.":"با ثبت حال، انرژی و عوامل اثرگذار، الگوهای روزانه‌ات را بهتر بشناس.",fields:[
      ["date",en?"Date":"تاریخ","date"],["moodLevel",en?"Mood (1–5)":"حال (۱ تا ۵)","select",[["1","1 · "+(en?"Low":"پایین")],["2","2"],["3","3 · "+(en?"Neutral":"معمولی")],["4","4"],["5","5 · "+(en?"Great":"خیلی خوب")]]],["energy",en?"Energy (1–5)":"انرژی (۱ تا ۵)","select",[["1","1"],["2","2"],["3","3"],["4","4"],["5","5"]]],["influence",en?"What influenced your mood?":"چه چیزی روی حالت اثر گذاشت؟","text"],["content",en?"Notes":"یادداشت","textarea"]]},
    notes:{title:en?"Notes workspace":"فضای یادداشت‌ها",intro:en?"Capture ideas, organize them by category, and mark important notes.":"ایده‌ها و اطلاعاتت را دسته‌بندی کن و یادداشت‌های مهم را سنجاق کن.",fields:[
      ["category",en?"Category":"دسته‌بندی","select",[["idea",en?"Idea":"ایده"],["work",en?"Work / study":"کار / درس"],["personal",en?"Personal":"شخصی"],["reference",en?"Reference":"اطلاعات مرجع"],["other",en?"Other":"سایر"]]],["pinned",en?"Pin this note?":"این یادداشت مهم است؟","select",[["no",en?"No":"خیر"],["yes",en?"Yes":"بله"]]],["content",en?"Note content":"متن یادداشت","textarea"]]},
    study:{title:en?"Study desk":"میز مطالعه",intro:en?"Save study materials and create review questions locally or with AI.":"مطالب درسی‌ات را ثبت کن و با روش عادی یا کمک هوش مصنوعی از آن‌ها آزمون بساز.",fields:[
      ["subject",en?"Subject":"درس","text"],["topic",en?"Topic / chapter":"موضوع / فصل","text"],["date",en?"Study date":"تاریخ مطالعه","date"],["minutes",en?"Study time (minutes)":"مدت مطالعه (دقیقه)","number"],["difficulty",en?"Difficulty":"سختی مطلب","select",[["easy",en?"Easy":"آسان"],["medium",en?"Medium":"متوسط"],["hard",en?"Hard":"سخت"]]],["content",en?"What did you learn? Paste your notes here":"چه چیزی یاد گرفتی؟ متن جزوه یا خلاصه را اینجا بنویس","textarea"]]}
  };
  const config=configs[page]||{title:PAGE_TITLES[page]||page,intro:en?"Save and organize your items.":"مواردت را ثبت و مرتب کن.",fields:[["content",en?"Details":"توضیحات","textarea"]]};
  container.append(pageHeading(page,config.intro));
  if(page==="study")container.append(button(en?"Go to quiz maker":"رفتن به آزمون‌ساز","btn-secondary",()=>{const quiz=container.querySelector("#study-quiz-maker");quiz?.scrollIntoView({behavior:"smooth",block:"start"});quiz?.querySelector("textarea")?.focus();}));
  const panel=card(en?"Add new":"افزودن",null,"editor-card section-specific-editor");
  const form=$("form","inline-form section-specific-form");
  const title=$("input","form-control");title.required=true;title.maxLength=160;title.placeholder=page==="bookshelf"?(en?"Book title":"نام کتاب"):page==="watchlist"?(en?"Film or series title":"نام فیلم یا سریال"):page==="study"?(en?"Study session title":"عنوان جلسه مطالعه"):page==="journal"?(en?"Entry title":"عنوان نوشته"):page==="goals"?(en?"Goal name":"نام هدف"):page==="mood"?(en?"Check-in title":"عنوان ثبت حال"):(en?"Note title":"عنوان یادداشت");
  form.append(field(en?"Title":"عنوان",title));
  const controls={};
  config.fields.forEach(([key,label,type,options])=>{
    let input;
    if(type==="textarea"){input=$("textarea","form-control");input.rows=4;}
    else if(type==="select"){input=$("select","form-control");(options||[]).forEach(([value,text])=>{const option=$("option","",text);option.value=value;input.append(option);});}
    else if(type==="date")input=customDateInput(todayISO(),label);
    else if(type==="number"){const limits=key==="progress"?{min:0,max:100,step:1,unit:"%"}:["rating","moodLevel","energy"].includes(key)?{min:1,max:5,step:1}:key==="minutes"||key==="estimatedMinutes"?{min:0,max:1440,step:1,unit:en?"min":"دقیقه"}:{min:0,max:2000,step:1};input=customNumberInput("",label,limits);}
    else {input=$("input","form-control");input.type=type;}
    if(key==="content"&&page==="study")input.required=true;
    if(key==="content"&&page==="goals")input.maxLength=250;
    controls[key]=input;form.append(field(label,input));
  });
  form.append(submitButton(en?"Save":"ذخیره","btn-primary"));
  form.addEventListener("submit",event=>{
    event.preventDefault();if(!title.value.trim())return;
    const record={title:title.value.trim(),status:"active",date:todayISO(),...Object.fromEntries(Object.entries(controls).map(([key,input])=>[key,(input.classList.contains("planner-custom-picker")?dateInputISO(input):input.value).trim()]))};
    if(page==="bookshelf"){record.status=controls.status.value;record.rating=Number(controls.rating.value)||0;record.totalPages=Number(controls.totalPages.value)||0;record.currentPage=Number(controls.currentPage.value)||0;}
    if(page==="watchlist"){record.status=controls.status.value;record.rating=Number(controls.rating.value)||0;}
    if(page==="goals"){record.progress=Math.max(0,Math.min(100,Number(controls.progress.value)||0));record.status=controls.status.value;}
    if(page==="notes")record.pinned=controls.pinned.value==="yes";
    if(page==="mood"){record.moodLevel=Number(controls.moodLevel.value)||3;record.energy=Number(controls.energy.value)||3;}
    if(page==="study")record.minutes=Math.max(0,Number(controls.minutes.value)||0);
    addItem(collection,record);showToast(en?"Saved successfully":"با موفقیت ذخیره شد");renderPage(page);
  });
  panel.append(form);container.append(panel);
  const summary=$("div","section-specific-summary");
  if(page==="bookshelf"){
    const reading=items.filter(x=>x.status==="reading").length,finished=items.filter(x=>x.status==="completed").length;
    summary.append(statCard(en?"Reading now":"در حال مطالعه",reading,en?"Books":"کتاب"),statCard(en?"Finished":"خوانده‌شده",finished,en?"Books":"کتاب"));
  } else if(page==="watchlist"){
    summary.append(statCard(en?"To watch":"برای تماشا",items.filter(x=>x.status==="planned").length,en?"Saved titles":"عنوان"),statCard(en?"Watched":"تماشا‌شده",items.filter(x=>x.status==="completed").length,en?"Titles":"عنوان"));
  } else if(page==="study"){
    const total=items.reduce((n,x)=>n+(Number(x.minutes)||0),0);
    summary.append(statCard(en?"Study records":"جلسه‌های مطالعه",items.length,en?"Saved sessions":"ثبت‌شده"),statCard(en?"Study minutes":"دقایق مطالعه",total,en?"Total recorded":"مجموع زمان ثبت‌شده"));
    const quiz=card(en?"Flashcards from your study text":"فلش‌کارت از متن درس",null,"study-quiz-notice");
    const modeRow=$("div","study-quiz-actions");
    const normalMode=button(en?"Local flashcards":"فلش‌کارت‌سازی محلی","btn-primary",()=>setMode("normal"));
    const aiMode=button(en?"AI flashcard generation":"فلش‌کارت‌سازی با هوش مصنوعی","btn-secondary",()=>setMode("ai"));
    modeRow.append(normalMode,aiMode);
    const modeHint=$("p","settings-hint",en?"Local mode makes cards from clear facts in the text without sending it anywhere. AI mode creates a larger, more varied set of study flashcards.":"حالت محلی از نکته‌های روشن متن فلش‌کارت می‌سازد و چیزی ارسال نمی‌کند؛ حالت هوش مصنوعی مجموعه‌ای بزرگ‌تر و متنوع‌تر از فلش‌کارت‌ها می‌سازد.");
    const source=$("textarea","form-control");source.rows=7;source.maxLength=12000;source.placeholder=en?"Paste your study text here…":"متن درس یا جزوه‌ات را اینجا وارد کن…";
    const output=$("div","study-quiz-results");
    let selectedMode="normal";
    function setMode(mode){selectedMode=mode;normalMode.className="btn "+(mode==="normal"?"btn-primary":"btn-secondary");aiMode.className="btn "+(mode==="ai"?"btn-primary":"btn-secondary");if(run)run.hidden=mode!=="normal";if(runAI)runAI.hidden=mode!=="ai";modeHint.textContent=mode==="ai"?(en?"AI creates 20 distinct flashcards from your text. Study-content access must be enabled in Settings.":"هوش مصنوعی تا ۲۰ فلش‌کارت با نکته‌های مستقل از متن می‌سازد. برای ارسال متن درس باید مجوز مطالعه را در تنظیمات فعال کنی."):(en?"Local flashcards are created on this device only.":"فلش‌کارت‌های محلی فقط روی همین دستگاه ساخته می‌شوند و متن جایی ارسال نمی‌شود.");}
    const run=button(en?"Create local flashcards":"ساخت فلش‌کارت محلی","btn-primary",()=>{const qs=extractRuleBasedQuestions(source.value,en);if(!qs.length){output.replaceChildren(empty(en?"No clear facts or definitions were found. Add a little more structured text.":"نکته یا تعریف روشنی پیدا نشد؛ کمی متن منظم‌تر یا توضیح‌دارتر وارد کن."));return;}openStudyQuiz(qs,source.value,en);});
    const runAI=button(en?"Generate flashcards with AI":"ساخت فلش‌کارت با هوش مصنوعی","btn-secondary",async()=>{
      const text=source.value.trim();if(!text){showToast(en?"Paste your study text first.":"اول متن درس را وارد کن.","warning");return;}
      const settings=getState().settings||{};
      if(!settings.aiEnabled||!settings.aiPermissionStudy){showToast(en?"Enable the AI assistant and Study access in Settings first.":"ابتدا دستیار هوشمند و مجوز دسترسی به مطالعه را در تنظیمات فعال کن.","warning");navigateTo("settings");return;}
      if(getIdentity()?.type!=="account"||!account){showToast(en?"Sign in to use AI flashcard generation.":"برای استفاده از سؤال‌سازی AI باید وارد حساب ایمیلی شوی.","warning");return;}
      runAI.disabled=true;runAI.textContent=en?"Creating flashcards…":"در حال ساخت فلش‌کارت‌ها…";output.replaceChildren();
      try{
        const answer=await requestPlannerAI([{role:"user",content:(en?"Create up to 20 multiple-choice study questions from the source text. Return ONLY a JSON array. Each object MUST have: q (question string), options (array of exactly 4 short distinct strings), correctIndex (integer 0-3), explanation (brief string). Make exactly one option correct. Distractors must be plausible but clearly incorrect according to the source. Do not use the same answer as multiple options. Do not invent facts. Avoid duplicate questions and fill-in-the-blank prompts. If fewer than 5 distinct questions are supported, return fewer.\\n\\n":"از متن زیر حداکثر ۲۰ سؤال چهارگزینه‌ای آموزشی بساز. فقط یک آرایه JSON معتبر برگردان. هر شیء حتماً این کلیدها را داشته باشد: q (متن سؤال)، options (آرایه دقیقاً شامل ۴ گزینه کوتاه و متفاوت)، correctIndex (عدد صحیح از ۰ تا ۳ که شماره گزینه درست است)، explanation (توضیح کوتاه پاسخ). دقیقاً یک گزینه درست باشد. گزینه‌های انحرافی معقول اما طبق متن قطعاً نادرست باشند. گزینه تکراری نساز و واقعیت جدیدی اختراع نکن. سؤال‌ها تکراری یا جای‌خالی نباشند. اگر متن کمتر از ۵ نکته مستقل دارد، سؤال‌های کمتری بساز.\\n\\n")+text.slice(0,2600)}],en);
        let parsed;
        try{
          const clean=answer.replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/,"").trim();
          let candidate=clean;
          try{parsed=JSON.parse(candidate);}catch{
            const start=clean.indexOf("[");const end=clean.lastIndexOf("]");
            if(start<0||end<=start)throw new Error("missing JSON array");
            parsed=JSON.parse(clean.slice(start,end+1));
          }
          if(!Array.isArray(parsed)&&parsed&&typeof parsed==="object")parsed=parsed.cards||parsed.flashcards||parsed.questions||parsed.data;
          if(!Array.isArray(parsed))throw new Error("not an array");
        }catch{throw new Error(en?"The AI response was not valid flashcard data. Try again.":"پاسخ هوش مصنوعی قالب فلش‌کارت معتبری نداشت؛ دوباره تلاش کن.");}
        const seenQuestions=new Set();const flashcards=parsed.map(x=>{
          const q=String(x?.q||x?.question||x?.front||"").trim();
          const options=Array.isArray(x?.options)?x.options.map(v=>String(v).trim()).filter(Boolean):[];
          const rawIndex=Number(x?.correctIndex??x?.correct_index??x?.answerIndex);
          const correctIndex=Number.isInteger(rawIndex)&&rawIndex>=0&&rawIndex<options.length?rawIndex:Math.max(0,options.indexOf(String(x?.correctAnswer||"").trim()));
          const a=String(x?.a||x?.answer||x?.back||(options.length?options[correctIndex]:"")).trim();
          return {q,a,options:options.length===4?options:null,correctIndex,explanation:String(x?.explanation||"").trim()};
        }).filter(x=>{
          const key=x.q.toLocaleLowerCase();
          if(!x.q||!x.a||/جای\s*خالی|کامل\s*کن|_{2,}|□{2,}|fill\s*in\s*the\s*blank|complete\s*the\s*sentence/i.test(x.q)||seenQuestions.has(key))return false;
          if(x.options&&new Set(x.options).size!==4)return false;
          seenQuestions.add(key);return true;
        }).slice(0,20);
        if(!flashcards.length)throw new Error(en?"No usable flashcards were created.":"فلش‌کارت قابل استفاده‌ای ساخته نشد.");
        output.replaceChildren();openStudyQuiz(flashcards,text,en);
      }
      catch(error){output.replaceChildren(empty((en?"Could not generate flashcards: ":"ساخت فلش‌کارت ناموفق بود: ")+String(error?.message||error)));}
      finally{runAI.disabled=false;runAI.textContent=en?"Generate flashcards with AI":"ساخت فلش‌کارت با هوش مصنوعی";}
    });
    runAI.hidden=true;setMode("normal");
    quiz.id="study-quiz-maker";quiz.append(modeRow,modeHint,source,run,runAI,output);container.append(quiz);
    
  } else if(page==="goals"){
    summary.append(statCard(en?"Active goals":"هدف‌های فعال",items.filter(x=>x.status==="active").length,en?"In progress":"در حال انجام"),statCard(en?"Completed goals":"هدف‌های تکمیل‌شده",items.filter(x=>x.status==="completed").length,en?"Achieved":"محقق‌شده"));
  }
  if(summary.childElementCount)container.append(summary);
  const filters=$("div","section-specific-filters"),search=$("input","form-control");search.type="search";search.placeholder=en?"Search in this section":"جستجو در این بخش…";filters.append(search);container.append(filters);
  const listRoot=card((en?"Your collection · ":"موارد تو · ")+items.length,null,"section-specific-list");
  const records=$("div","section-specific-records");
  const statusLabels={planned:en?"Planned":"در برنامه",reading:en?"Reading":"در حال مطالعه",completed:en?"Completed":"تکمیل‌شده",watching:en?"Watching":"در حال تماشا",active:en?"Active":"فعال",paused:en?"Paused":"متوقف"};
  const paint=()=>{
    records.replaceChildren();
    const query=search.value.trim().toLocaleLowerCase();
    const filtered=items.filter(item=>[item.title,item.content,item.author,item.genre,item.subject,item.topic,item.category,item.target,item.highlight,item.influence].some(v=>String(v||"").toLocaleLowerCase().includes(query)));
    if(!filtered.length){records.append(empty(en?"Nothing matches yet.":"هنوز موردی برای نمایش نیست."));return;}
    filtered.forEach(item=>{
      const row=$("article","simple-record section-specific-record"),body=$("div","section-specific-record-body"),meta=[];
      const fullText=String(item.content||"").trim();
      const expandablePages=["journal","mood","notes","study","bookshelf","watchlist"];
      const hasExpandableText=expandablePages.includes(page)&&fullText.length>90;
      let titleNode;
      let previewContent=null,fullContent=null;
      if(hasExpandableText){
        titleNode=button(item.title|| (en?"Untitled":"بدون عنوان"),"record-expand-title",()=>{const expanded=fullContent.hidden;fullContent.hidden=!expanded;previewContent.hidden=expanded;titleNode.setAttribute("aria-expanded",String(expanded));titleNode.classList.toggle("is-expanded",expanded);});
        previewContent=$("p","record-description record-description-preview",fullText);
        fullContent=$("p","record-description record-description-full",fullText);fullContent.hidden=true;
        body.append(titleNode,previewContent,fullContent);
        titleNode.setAttribute("aria-expanded","false");
        titleNode.title=en?"Expand or collapse full text":"برای باز و بسته کردن متن کامل بزن";
      }else{
        titleNode=$("strong","",item.title|| (en?"Untitled":"بدون عنوان"));
        body.append(titleNode);
        if(fullText)body.append($("p","record-description",fullText));
      }
      if(page==="bookshelf"){if(item.author)meta.push(item.author);if(item.genre)meta.push(item.genre);if(item.status)meta.push(statusLabels[item.status]||item.status);if(item.currentPage||item.totalPages)meta.push((item.currentPage||0)+" / "+(item.totalPages||"—")+" "+(en?"pages":"صفحه"));if(item.rating)meta.push("★ "+item.rating+"/5");}
      else if(page==="watchlist"){if(item.mediaType)meta.push(item.mediaType);if(item.genre)meta.push(item.genre);if(item.status)meta.push(statusLabels[item.status]||item.status);if(item.rating)meta.push("★ "+item.rating+"/5");if(item.platform)meta.push(item.platform);}
      else if(page==="goals"){if(item.category)meta.push(item.category);if(item.deadline)meta.push((en?"Due: ":"مهلت: ")+faDate(item.deadline));meta.push((item.progress||0)+"%");if(item.status)meta.push(statusLabels[item.status]||item.status);if(item.nextStep)meta.push((en?"Next: ":"قدم بعدی: ")+item.nextStep);}
      else if(page==="study"){if(item.subject)meta.push(item.subject);if(item.topic)meta.push(item.topic);if(item.date)meta.push(faDate(item.date));if(item.minutes)meta.push(item.minutes+" "+(en?"min":"دقیقه"));if(item.difficulty)meta.push(item.difficulty);}
      else if(page==="journal"){if(item.date)meta.push(faDate(item.date));if(item.dayMood)meta.push(item.dayMood);if(item.highlight)meta.push((en?"Highlight: ":"نکته امروز: ")+item.highlight);if(item.gratitude)meta.push((en?"Grateful for: ":"قدردانی: ")+item.gratitude);}
      else if(page==="mood"){if(item.date)meta.push(faDate(item.date));meta.push((en?"Mood ":"حال ")+(item.moodLevel||"—")+"/5");meta.push((en?"Energy ":"انرژی ")+(item.energy||"—")+"/5");if(item.influence)meta.push(item.influence);}
      else if(page==="notes"){if(item.category)meta.push(item.category);if(item.pinned)meta.push(en?"★ Pinned":"★ سنجاق‌شده");}
      else if(item.date)meta.push(faDate(item.date));
      if(meta.length)body.append($("small","record-date",meta.join(" · ")));

      if(page==="goals"&&Number.isFinite(Number(item.progress))){const track=$("div","finance-progress-track"),bar=$("span","finance-progress-fill");bar.style.width=Math.max(0,Math.min(100,Number(item.progress)))+"%";track.append(bar);body.append(track);}
      const actions=$("div","record-actions");
      actions.append(iconButton("pencil",en?"Edit":"ویرایش",()=>openRecordEditor(collection,item,page)));
      actions.append(iconButton("archive",en?"Archive":"بایگانی",()=>{archiveItem(collection,item.id);renderPage(page);}));
      actions.append(iconButton("trash-2",en?"Delete":"حذف",()=>{moveToTrash(collection,item.id);renderPage(page);}));
      row.append(body,actions);records.append(row);
    });
  };
  search.addEventListener("input",paint);paint();listRoot.append(records);container.append(listRoot);
}


function formatCustomDateValue(value){
  if(!value)return "";
  const settings=getState().settings||{},isPersian=(settings.calendar||"persian")==="persian";
  const calendar=isPersian?"persian":"gregory";
  const numbering=settings.numberFormat==="en"?"latn":"arabext";
  const date=new Date(String(value).slice(0,10)+"T12:00:00");
  if(Number.isNaN(date.getTime()))return String(value);
  return new Intl.DateTimeFormat("fa-IR",{calendar,numberingSystem:numbering,year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
}
function setCustomDateValue(input,value){
  input.dataset.isoDate=String(value||"").slice(0,10);
  input.value=formatCustomDateValue(input.dataset.isoDate);
}
function dateInputISO(input){return input?.dataset?.isoDate||"";}
function openCustomDatePicker(input,label){
  const en=getLanguage()==="en",settings=getState().settings||{},isPersian=(settings.calendar||"persian")==="persian";
  const root=document.getElementById("modal-container");if(!root)return;const previousModal=root.firstChild;const restoreModal=()=>{root.replaceChildren();if(previousModal)root.append(previousModal);};
  const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const parts=d=>{
    const p=new Intl.DateTimeFormat(isPersian?"en-US-u-ca-persian":"en-US-u-ca-gregory",{year:"numeric",month:"numeric",day:"numeric"}).formatToParts(d);
    return {year:Number(p.find(x=>x.type==="year").value),month:Number(p.find(x=>x.type==="month").value),day:Number(p.find(x=>x.type==="day").value)};
  };
  const firstOfMonth=d=>{
    const x=new Date(d);x.setHours(12,0,0,0);
    if(!isPersian){x.setDate(1);return x;}
    for(let i=0;i<35&&parts(x).day!==1;i++)x.setDate(x.getDate()-1);
    return x;
  };
  const shiftMonth=(d,delta)=>{
    if(!isPersian){const x=firstOfMonth(d);x.setMonth(x.getMonth()+delta);return firstOfMonth(x);}
    const x=firstOfMonth(d);x.setDate(x.getDate()+(delta>0?40:-1));return firstOfMonth(x);
  };
  let selected=input.dataset.isoDate||todayISO(),anchor=new Date(selected+"T12:00:00");
  if(Number.isNaN(anchor.getTime()))anchor=new Date();
  const locale=isPersian?(en?"en-US-u-ca-persian":"fa-IR-u-ca-persian"):(en?"en-US":"fa-IR-u-ca-gregory");
  const weekStart=settings.weekStartsOn===0?0:6;
  const weekdays=en?["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]:["ی","د","س","چ","پ","ج","ش"];
  const ordered=weekdays.slice(weekStart).concat(weekdays.slice(0,weekStart));
  const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal planner-date-picker");
  dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");
  const heading=$("div","planner-modal-heading"),title=$("strong","",label);
  heading.append(title,button("×","planner-modal-close",()=>restoreModal()));
  const toolbar=$("div","planner-picker-toolbar"),month=$("strong","planner-picker-month","");
  const grid=$("div","planner-picker-grid"),heads=$("div","planner-picker-weekdays");
  ordered.forEach(x=>heads.append($("span","",x)));
  toolbar.append(button("‹","planner-picker-nav",()=>{anchor=shiftMonth(anchor,-1);paint();}),month,button("›","planner-picker-nav",()=>{anchor=shiftMonth(anchor,1);paint();}));
  dialog.append(heading,toolbar,heads,grid);
  function paint(){
    const first=firstOfMonth(anchor),m=parts(first);month.textContent=new Intl.DateTimeFormat(locale,{month:"long",year:"numeric"}).format(first);
    grid.replaceChildren();
    const offset=(first.getDay()-weekStart+7)%7,start=new Date(first);start.setDate(first.getDate()-offset);
    for(let i=0;i<42;i++){
      const d=new Date(start);d.setDate(start.getDate()+i);
      const p=parts(d),same=p.year===m.year&&p.month===m.month,key=iso(d);
      const b=button(new Intl.NumberFormat(en?"en-US":"fa-IR").format(p.day),"planner-picker-day"+(!same?" outside":"")+(key===selected?" selected":""),()=>{
        selected=key;setCustomDateValue(input,key);input.dispatchEvent(new Event("change",{bubbles:true}));restoreModal();
      });
      b.setAttribute("aria-pressed",String(key===selected));grid.append(b);
    }
  }
  paint();overlay.append(dialog);overlay.addEventListener("click",e=>{if(e.target===overlay)restoreModal();});root.replaceChildren(overlay);
}
function customDateInput(value,label){
  const input=$("input","form-control planner-custom-picker");input.type="text";input.readOnly=true;setCustomDateValue(input,value||"");input.placeholder=label;
  input.setAttribute("aria-haspopup","dialog");input.addEventListener("click",()=>openCustomDatePicker(input,label));return input;
}
function openCustomTimePicker(input,label){
  const root=document.getElementById("modal-container");if(!root)return;const previousModal=root.firstChild;const restoreModal=()=>{root.replaceChildren();if(previousModal)root.append(previousModal);};
  const en=getLanguage()==="en",parts=(input.value||"20:00").split(":");
  let hour=Number(parts[0])||0,minute=Number(parts[1])||0;
  const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal planner-time-picker");
  dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");
  const heading=$("div","planner-modal-heading");
  heading.append($("strong","",label),button("×","planner-modal-close",()=>restoreModal()));
  const preview=$("div","planner-time-preview",""),hourTitle=$("strong","planner-picker-section-title",en?"Hour":"ساعت");
  const hourGrid=$("div","planner-time-grid"),minuteTitle=$("strong","planner-picker-section-title",en?"Minute":"دقیقه");
  const minuteGrid=$("div","planner-minute-grid"),actions=$("div","planner-modal-actions");
  function paint(){
    preview.textContent=String(hour).padStart(2,"0")+":"+String(minute).padStart(2,"0");
    hourGrid.replaceChildren();minuteGrid.replaceChildren();
    for(let h=0;h<24;h++){const b=button(String(h).padStart(2,"0"),"planner-time-option"+(h===hour?" selected":""),()=>{hour=h;paint();});b.setAttribute("aria-pressed",String(h===hour));hourGrid.append(b);}
    for(let m=0;m<60;m++){const b=button(String(m).padStart(2,"0"),"planner-time-option"+(m===minute?" selected":""),()=>{minute=m;paint();});b.setAttribute("aria-pressed",String(m===minute));minuteGrid.append(b);}
  }
  actions.append(button(en?"Cancel":"انصراف","btn-secondary",()=>restoreModal()),button(en?"Confirm":"تأیید","btn-primary",()=>{input.value=String(hour).padStart(2,"0")+":"+String(minute).padStart(2,"0");input.dispatchEvent(new Event("change",{bubbles:true}));restoreModal();}));
  dialog.append(heading,preview,hourTitle,hourGrid,minuteTitle,minuteGrid,actions);paint();
  overlay.append(dialog);overlay.addEventListener("click",e=>{if(e.target===overlay)restoreModal();});root.replaceChildren(overlay);
}
function customTimeInput(value,label){
  const input=$("button","form-control planner-custom-picker planner-time-trigger");
  input.type="button";
  input.value=value||"";
  input.textContent=input.value||"—";
  input.style.textAlign="start";
  input.setAttribute("aria-haspopup","dialog");
  input.setAttribute("aria-label",label);
  input.setAttribute("aria-required","true");
  input.addEventListener("change",()=>{input.textContent=input.value||"—";});
  input.addEventListener("click",()=>openCustomTimePicker(input,label));
  return input;
}
function enhanceSelectControls(root){
  root.querySelectorAll("select:not([data-planner-select-enhanced])").forEach(select=>{
    select.dataset.plannerSelectEnhanced="true";
    const label=select.closest(".form-field")?.querySelector(".field-label")?.textContent?.trim()||select.getAttribute("aria-label")||"انتخاب گزینه";
    const trigger=button("","settings-choice-button planner-native-select-trigger",()=>{
      const modalRoot=document.getElementById("modal-container");if(!modalRoot)return;
      const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal");
      dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");
      const heading=$("div","planner-modal-heading");heading.append($("strong","",label),button("×","planner-modal-close",()=>modalRoot.replaceChildren()));dialog.append(heading);
      Array.from(select.options).forEach(option=>{
        const choice=button(option.textContent,"settings-option"+(option.value===select.value?" selected":""),()=>{
          select.value=option.value;select.dispatchEvent(new Event("change",{bubbles:true}));select.dispatchEvent(new Event("input",{bubbles:true}));
          updateLabel();modalRoot.replaceChildren();trigger.focus();
        });
        choice.disabled=option.disabled;choice.setAttribute("aria-pressed",String(option.value===select.value));dialog.append(choice);
      });
      overlay.append(dialog);overlay.addEventListener("click",e=>{if(e.target===overlay)modalRoot.replaceChildren();});modalRoot.replaceChildren(overlay);
    });
    trigger.type="button";trigger.setAttribute("aria-haspopup","dialog");trigger.setAttribute("aria-label",label);
    const updateLabel=()=>{
      const caption=$("span","planner-select-caption",select.selectedOptions[0]?.textContent||label);
      const chevron=$("i","");
      chevron.setAttribute("data-lucide","chevron-down");
      chevron.setAttribute("aria-hidden","true");
      trigger.replaceChildren(caption,chevron);
      window.lucide?.createIcons?.();
    };
    updateLabel();select.addEventListener("change",updateLabel);select.classList.add("planner-native-select-hidden");select.tabIndex=-1;select.setAttribute("aria-hidden","true");select.insertAdjacentElement("afterend",trigger);
  });
}
function gardenPlantSvg(growth,health=55,rootStrength=0){
  const stage=Math.max(0,Math.min(14,Number(growth)||0)),h=Math.max(0,Math.min(100,health)),roots=Math.max(0,Math.min(14,Number(rootStrength)||0));
  const leaf=h<30?"#B98A4C":h<55?"#929A50":h<78?"#659B59":"#397D4D";
  const leafLight=h<30?"#D1A66B":h<55?"#B4B36B":h<78?"#91B978":"#79B879";
  const dry=h<30,stemColor=dry?"#9B7748":"#527B4D",rootColor=roots<3?"#B88A65":roots<7?"#9B704F":"#80583F";
  const rootOpacity=roots===0?.92:Math.min(1,.88+roots*.01),rw=2.1+Math.min(1.1,roots*.1);
  const rootPaths='<g fill="none" stroke="'+rootColor+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+rootOpacity+'"><path d="M70 111 C69 119 72 125 69 132 C67 140 70 149 66 158" stroke-width="'+rw+'"/><path d="M69 127 C64 129 61 134 57 139 C53 143 50 146 48 152 M70 131 C76 133 80 138 84 143 C88 147 91 151 93 157 M68 139 C63 143 62 149 59 155 M70 145 C75 149 77 154 79 160" stroke-width="'+Math.max(1,rw-.2)+'"/><path d="M58 138 Q53 137 50 142 M84 143 Q90 141 94 147 M62 150 Q56 151 54 157 M78 153 Q84 155 86 161 M49 151 Q45 153 44 157 M93 156 Q98 157 100 162" stroke-width=".9"/><path d="M70 116 Q67 121 65 124 M71 119 Q75 123 77 126 M67 134 Q62 136 60 140 M74 137 Q80 139 82 143" stroke-width=".65" opacity=".8"/></g>';
  const stem=stage<2?'':'<path d="M70 111 C65 96 75 78 70 62 C67 50 74 42 72 34" stroke="'+stemColor+'" stroke-width="3.7" fill="none" stroke-linecap="round"/>';
  const leafShape=(d,color,vein)=>'<path d="'+d+'" fill="'+color+'" stroke="#315F3D" stroke-opacity=".3" stroke-width=".75"/><path d="'+vein+'" fill="none" stroke="#E5F0CF" stroke-opacity=".72" stroke-width=".9" stroke-linecap="round"/><path d="'+vein+'" fill="none" stroke="#315F3D" stroke-opacity=".2" stroke-width=".4" stroke-linecap="round"/>';
  let leaves='';
  if(stage>=2) leaves+=leafShape("M69 94 C57 92 44 82 46 68 C58 65 70 77 69 94Z",leaf,"M68 92 Q58 80 49 70");
  if(stage>=2) leaves+=leafShape("M71 83 C70 68 82 54 96 55 C100 68 87 81 71 83Z",leafLight,"M73 81 Q84 66 95 57");
  if(stage>=4) leaves+=leafShape("M70 66 C59 59 57 47 64 39 C75 43 78 55 70 66Z",leafLight,"M70 64 Q68 51 65 41");
  if(stage>=6) leaves+=leafShape("M70 101 C58 103 47 98 45 88 C56 81 68 88 70 101Z",leafLight,"M68 99 Q57 91 47 89");
  if(stage>=6) leaves+=leafShape("M72 96 C81 84 94 81 102 88 C98 100 85 104 72 96Z",leaf,"M74 96 Q88 91 100 89");
  const branches=stage>=4?'<path d="M70 84 Q58 76 48 69 M71 78 Q83 66 95 57 M70 98 Q57 94 47 89 M72 95 Q86 91 100 88" stroke="'+stemColor+'" stroke-width="2.1" fill="none" stroke-linecap="round"/>':'';
  const bud=stage>=8&&stage<10?'<g transform="translate(72 29)"><path d="M0 8 C-12 2 -10 -10 -4 -13 C1 -13 3 -5 0 8Z" fill="'+leafLight+'" stroke="'+stemColor+'" stroke-width=".8"/><path d="M0 8 C3 -5 9 -14 15 -8 C17 0 9 7 0 8Z" fill="'+leaf+'" stroke="'+stemColor+'" stroke-width=".8"/></g>':'';
  const flower=stage>=10?'<g transform="translate(72 29)"><defs><radialGradient id="garden-petal" cx="38%" cy="28%" r="78%"><stop offset="0" stop-color="'+(dry?"#F1C98D":"#FFE0E8")+'"/><stop offset=".62" stop-color="'+(dry?"#D9A15E":"#E9A3BD")+'"/><stop offset="1" stop-color="'+(dry?"#B97B45":"#C96F91")+'"/></radialGradient><radialGradient id="garden-heart"><stop stop-color="#FFF1A8"/><stop offset=".72" stop-color="#E9B84F"/><stop offset="1" stop-color="#BD8734"/></radialGradient></defs><path d="M0 1 C-8 -3 -12 -12 -7 -17 C-3 -21 2 -16 2 -10 C4 -16 10 -20 14 -15 C18 -9 11 -2 3 2 C11 1 19 5 17 11 C15 18 5 15 0 6 C-2 16 -9 20 -14 15 C-19 9 -12 3 -3 1 C-13 3 -20 -2 -17 -8 C-14 -15 -5 -11 0 1Z" fill="url(#garden-petal)" stroke="'+(dry?"#B97B45":"#C87998")+'" stroke-opacity=".3" stroke-width=".65"/><path d="M0 -1 C-5 -7 -5 -12 -2 -15 M2 -1 C8 -7 10 -10 9 -14 M2 2 C10 4 13 8 12 11 M-1 3 C-4 10 -8 12 -11 11" fill="none" stroke="#FFF5E8" stroke-opacity=".48" stroke-width=".8" stroke-linecap="round"/><circle r="5.1" fill="url(#garden-heart)"/><circle r="3.1" fill="#E7B34B"/><g fill="#FFF0A8"><circle cx="-2.2" cy="-1.1" r=".7"/><circle cx="1.4" cy="-2" r=".65"/><circle cx="2.1" cy="1.3" r=".65"/><circle cx="-1.2" cy="2" r=".6"/><circle cx="-3.2" cy="1.1" r=".5"/></g></g>':'';
  const fruit=stage>=13?'<g><path d="M92 66 Q101 54 108 59" stroke="'+stemColor+'" stroke-width="1.8" fill="none"/><path d="M101 67 C100 58 110 55 115 62 C119 71 112 80 105 78 C100 76 98 72 101 67Z" fill="'+(dry?"#B98A50":"#D96F55")+'"/><path d="M107 61 Q109 55 115 57 Q114 63 107 63Z" fill="'+leaf+'"/></g>':'';
  return '<svg class="garden-plant-svg" viewBox="0 0 140 178" role="img" aria-label="Habit plant with visible roots" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="garden-pot-glaze" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#E3A17A"/><stop offset=".48" stop-color="#B87550"/><stop offset="1" stop-color="#92583F"/></linearGradient><linearGradient id="garden-soil" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#806047"/><stop offset="1" stop-color="#A17A58"/></linearGradient></defs><ellipse cx="70" cy="167" rx="43" ry="4.5" fill="#000" opacity=".09"/><g class="garden-pot"><path d="M39 108 Q70 112 101 108 L94 160 Q70 169 46 160Z" fill="url(#garden-pot-glaze)" fill-opacity=".23" stroke="#A96D4E" stroke-width="1.8"/><path d="M40 108 Q70 102 100 108 L98 116 Q70 122 42 116Z" fill="url(#garden-pot-glaze)" stroke="#A96D4E" stroke-width="1"/><path d="M45 117 Q70 123 95 117 L91 157 Q70 163 49 157Z" fill="url(#garden-soil)" fill-opacity=".23"/><path d="M48 113 Q70 118 92 113" stroke="#F0C09B" stroke-width="1.3" fill="none" opacity=".7"/><path d="M47 125 Q50 145 51 154 M93 124 Q90 146 89 154" stroke="#F2C2A0" stroke-opacity=".28" stroke-width="1.2" fill="none"/></g><g class="garden-roots">'+rootPaths+'</g><g class="garden-plant-sway" style="transform-origin:70px 112px">'+stem+branches+leaves+bud+flower+fruit+'</g></svg>';
}
function renderHabitGarden(container){
  const en=getLanguage()==="en",habits=getState().habits||[],settings=getState().settings||{};
  const weekStart=settings.weekStartsOn===0?0:6;
  const today=new Date();today.setHours(12,0,0,0);
  const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const todayKey=iso(today),weekOffset=(today.getDay()-weekStart+7)%7,weekStartDate=new Date(today);weekStartDate.setDate(today.getDate()-weekOffset);
  const weekKeys=Array.from({length:7},(_,i)=>{const d=new Date(weekStartDate);d.setDate(d.getDate()+i);return iso(d);});
  container.append(pageHeading("habit-garden",en?"Give every habit its own little place to grow.":"برای هر عادت، یک جای کوچک برای رشد بساز."));
  const addPanel=card(en?"Plant a new habit":"کاشت عادت جدید",null,"editor-card garden-add-panel");
  const form=$("form","inline-form"),title=$("input","form-control");
  title.placeholder=en?"Habit name":"نام عادت";title.maxLength=100;title.required=true;
  form.append(field(en?"Habit name":"نام عادت",title),submitButton(en?"Add habit":"افزودن عادت","btn-primary"));
  form.addEventListener("submit",e=>{e.preventDefault();const name=title.value.trim();if(!name)return;addItem("habits",{title:name,status:"active",completedDates:[]});showToast(en?"Habit added":"عادت اضافه شد");renderPage("habit-garden");});
  addPanel.append(form);container.append(addPanel);
  const grid=$("div","garden-grid");
  if(!habits.length)grid.append(empty(en?"Your garden is waiting for its first seed. Add a habit to begin.":"باغچه‌ات منتظر اولین بذر است. یک عادت اضافه کن تا شروع شود."));
  habits.forEach(habit=>{
    const completed=Array.isArray(habit.completedDates)?habit.completedDates:[];
    const growthCount=new Set(completed).size;
    const progress=Number.isFinite(Number(habit.progress))?Math.max(0,Math.min(100,Math.round(Number(habit.progress)))):Math.min(100,Math.round(growthCount/14*100));
    const doneToday=completed.includes(todayKey);
    const created=habit.createdAt?new Date(habit.createdAt):new Date(today);
    created.setHours(12,0,0,0);
    const healthStart=new Date(today);healthStart.setDate(today.getDate()-13);
    const firstDay=created>healthStart?created:healthStart;
    let plantHealth=55;
    for(let d=new Date(firstDay);d<=today;d.setDate(d.getDate()+1)){
      const key=iso(d);
      if(completed.includes(key))plantHealth+=5;
      else if(key<todayKey)plantHealth-=2;
    }
    plantHealth=Math.max(12,Math.min(100,plantHealth));
    let rootStreak=0;
    const sortedDates=[...new Set(completed)].filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort();
    let streakCursor=doneToday?todayKey:(()=>{const d=new Date(today);d.setDate(d.getDate()-1);return iso(d);})();
    while(sortedDates.includes(streakCursor)){rootStreak++;const d=new Date(streakCursor+"T12:00:00");d.setDate(d.getDate()-1);streakCursor=iso(d);}
    const gapDays=sortedDates.length?Math.max(0,Math.floor((new Date((doneToday?todayKey:sortedDates[sortedDates.length-1])+"T12:00:00")-new Date(sortedDates[sortedDates.length-1]+"T12:00:00"))/86400000)):0;
    rootStreak=Math.max(0,rootStreak-Math.max(0,gapDays-1)*2);
    const article=$("article","garden-card");
    const visualGrowth=Math.max(growthCount,Math.round(progress/100*14));
    const visualRoots=Math.max(rootStreak,Math.round(progress/100*14));
    const terrarium=$("div","garden-terrarium");terrarium.innerHTML=gardenPlantSvg(Math.min(14,visualGrowth),plantHealth,Math.min(14,visualRoots));
    const meta=$("div","garden-meta"),ring=$("div","garden-progress-ring");
    ring.innerHTML='<svg viewBox="0 0 52 52" aria-hidden="true"><circle class="garden-ring-track" cx="26" cy="26" r="21"/><circle class="garden-ring-value" cx="26" cy="26" r="21" style="stroke-dasharray:'+(2*Math.PI*21*progress/100)+' '+(2*Math.PI*21)+'"/></svg><span>'+progress+'%</span>';
    meta.append(ring,$("strong","garden-habit-name",habit.title|| (en?"Untitled habit":"عادت بدون نام")));
    const checkin=button(doneToday?(en?"Done today":"امروز ثبت شد"):(en?"Mark today complete":"ثبت پیشرفت امروز"),"btn-primary garden-checkin",()=>{
      const next=doneToday?completed.filter(x=>x!==todayKey):[...completed,todayKey];
      const recordedProgress=Math.min(100,Math.round(new Set(next).size/14*100));
      const currentProgress=Math.max(0,Math.min(100,Math.round(Number(habit.progress)||0)));
      updateItem("habits",habit.id,{completedDates:next,progress:Math.max(currentProgress,recordedProgress)});
      renderPage("habit-garden");
    });
    checkin.disabled=doneToday;
    const actions=$("div","garden-actions");
    actions.append(iconButton("pencil",en?"Edit":"ویرایش",()=>openRecordEditor("habits",habit,"habit-garden")),iconButton("archive",en?"Archive":"بایگانی",()=>{archiveItem("habits",habit.id);renderPage("habit-garden");}),iconButton("trash-2",en?"Delete":"حذف",()=>{moveToTrash("habits",habit.id);renderPage("habit-garden");}));
    article.append(terrarium,meta,checkin,actions);grid.append(article);
  });
  container.append(grid);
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
  const calendarArrowButton=(label,direction,action)=>{
    const node=button("", "calendar-nav-button", action);
    node.setAttribute("aria-label",label);
    node.dataset.arrow=direction;
    return node;
  };
  const prev=calendarArrowButton(en?"Previous month":"ماه قبل",en?"left":"right",()=>{anchor=shiftMonth(anchor,-1);paint();});
  const next=calendarArrowButton(en?"Next month":"ماه بعد",en?"right":"left",()=>{anchor=shiftMonth(anchor,1);paint();});
  const today=button(en?"Today":"امروز","btn-secondary calendar-today",()=>{anchor=new Date();anchor.setHours(12,0,0,0);selectedISO=todayISO();paint();});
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
      row.append(calendarActionButton("pencil",en?"Edit":"ویرایش",()=>openRecordEditor("events",event,"calendar")),calendarActionButton("archive",en?"Archive":"بایگانی",()=>{archiveItem("events",event.id);renderPage("calendar");showToast(en?"Event archived":"رویداد بایگانی شد");}),calendarActionButton("trash",en?"Delete":"حذف",()=>{moveToTrash("events",event.id);renderPage("calendar");}));
      selectedPanel.append(row);
    });
  }
  function openEventForm(dateValue){
    const panel=card(en?"New event":"رویداد جدید",null,"editor-card calendar-event-form");
    const form=$("form","support-form");
    const title=$("input","form-control");title.placeholder=en?"Event title":"عنوان رویداد";title.required=true;
    const date=customDateInput(dateValue,en?"Choose date":"انتخاب تاریخ");
    const time=customTimeInput("",en?"Choose time":"انتخاب ساعت");
    const note=$("textarea","form-control");note.rows=2;note.placeholder=en?"Notes (optional)":"توضیحات (اختیاری)";note.maxLength=250;
    form.append(field(en?"Title":"عنوان",title),field(en?"Date":"تاریخ",date),field(en?"Time":"ساعت",time),field(en?"Notes":"توضیحات",note),submitButton(en?"Save event":"ثبت رویداد","btn-primary"));
    form.addEventListener("submit",event=>{event.preventDefault();if(!title.value.trim()||!dateInputISO(date))return;addItem("events",{title:title.value.trim(),date:dateInputISO(date),time:time.value,content:note.value.trim()});showToast(en?"Event saved":"رویداد ثبت شد");document.getElementById("modal-container")?.replaceChildren();renderPage("calendar");});
    panel.append(form);
    const root=document.getElementById("modal-container");
    if(root){const overlay=$("div","planner-modal-backdrop"),dialog=$("section","planner-modal"),head=$("div","planner-modal-heading");head.append($("strong","",en?"New event":"رویداد جدید"),button("×","planner-modal-close",()=>root.replaceChildren()));dialog.append(head,panel);overlay.append(dialog);overlay.addEventListener("click",event=>{if(event.target===overlay)root.replaceChildren();});root.replaceChildren(overlay);}
  }
  paint();if(window.lucide?.createIcons)window.lucide.createIcons();
}

function renderFinance(container){
  const en=getLanguage()==="en",state=getState(),settings=state.settings||{};
  const items=(state.transactions||[]).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.createdAt||"").localeCompare(a.createdAt||""));
  const now=new Date(),monthKey=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0");
  const monthItems=items.filter(item=>(item.date||"").slice(0,7)===monthKey);
  const currency=settings.financeCurrency||"EUR";
  const money=value=>new Intl.NumberFormat(en?"en-US":"fa-IR",{style:"currency",currency,maximumFractionDigits:0}).format(Number(value)||0);
  const sum=(rows,type)=>rows.filter(item=>item.type===type).reduce((total,item)=>total+(Number(item.amount)||0),0);
  const income=sum(monthItems,"income"),expenses=sum(monthItems,"expense"),savings=sum(monthItems,"saving");
  const budget=Number(settings.financeMonthlyBudget)||0,target=Number(settings.financeSavingsGoal)||0;
  const remaining=budget-expenses,available=income-expenses-savings;
  const categories=[
    ["food",en?"Food":"خوراک"],["transport",en?"Transport":"رفت‌وآمد"],["housing",en?"Housing & bills":"خانه و قبض‌ها"],
    ["education",en?"Education":"آموزش"],["health",en?"Health":"سلامت"],["shopping",en?"Shopping":"خرید"],
    ["entertainment",en?"Entertainment":"تفریح"],["other",en?"Other":"سایر"]
  ];
  const categoryLabel=key=>categories.find(x=>x[0]===key)?.[1]||key||"—";
  container.append(pageHeading("finance",en?"Plan income, spending, and savings in one place.":"درآمد، هزینه‌ها و پس‌اندازت را یک‌جا مدیریت کن."));
  const overview=$( "div","finance-overview-grid");
  overview.append(
    statCard(en?"Income this month":"درآمد این ماه",money(income),en?"All recorded income":"مجموع درآمدهای ثبت‌شده"),
    statCard(en?"Expenses this month":"هزینه‌های این ماه",money(expenses),en?"Spending recorded":"مجموع هزینه‌های ثبت‌شده"),
    statCard(en?"Saved this month":"پس‌انداز این ماه",money(savings),en?"Money set aside":"مبلغ کنارگذاشته‌شده"),
    statCard(en?"Available balance":"مانده قابل‌استفاده",money(available),en?"Income minus expenses and savings":"درآمد منهای هزینه و پس‌انداز"),
    statCard(en?"Budget remaining":"مانده بودجه",money(remaining),remaining<0?(en?"Over budget":"بیشتر از بودجه"):(en?"Monthly budget left":"باقی‌مانده از بودجه ماهانه"))
  );
  container.append(overview);
  const guide=card(en?"How to use finance":"راهنمای ثبت درآمد و هزینه",null,"finance-howto");
  guide.append($("p","settings-hint",en?"To record money you received, choose “Income” in the transaction type below, enter the amount and date, then save. For purchases and bills choose “Expense”; for money set aside choose “Saving”. Monthly totals, available balance, and budget usage are calculated automatically from the dates and amounts you enter.":"برای ثبت پولی که دریافت کرده‌ای، در فرم پایین نوع تراکنش را روی «درآمد» بگذار، مبلغ و تاریخ را وارد کن و ذخیره بزن. برای خریدها و قبض‌ها «هزینه» و برای پولی که کنار می‌گذاری «پس‌انداز» را انتخاب کن. جمع درآمد، هزینه و پس‌انداز ماه جاری و مانده قابل‌استفاده به‌صورت خودکار از روی مبلغ و تاریخ تراکنش‌ها محاسبه می‌شود."));
  container.append(guide);
  const budgetPanel=card(en?"Monthly budget & goals":"بودجه و هدف‌های ماهانه",null,"editor-card finance-budget-panel");
  const budgetForm=$("form","inline-form finance-budget-form");
  const monthlyBudget=$("input","form-control");monthlyBudget.type="number";monthlyBudget.min="0";monthlyBudget.step="1";monthlyBudget.value=budget||"";monthlyBudget.placeholder=en?"Monthly spending limit":"سقف هزینه ماهانه";
  const savingsGoal=$("input","form-control");savingsGoal.type="number";savingsGoal.min="0";savingsGoal.step="1";savingsGoal.value=target||"";savingsGoal.placeholder=en?"Monthly savings target":"هدف پس‌انداز ماهانه";
  const currencySelect=$("select","form-control");
  [["EUR","Euro (€)"],["IRR",en?"Iranian rial":"ریال"],["USD","US dollar ($)"]].forEach(([v,l])=>{const o=$("option","",l);o.value=v;currencySelect.append(o);});
  currencySelect.value=currency;
  budgetForm.append(field(en?"Monthly budget":"بودجه ماهانه",monthlyBudget),field(en?"Savings target":"هدف پس‌انداز",savingsGoal),field(en?"Currency":"واحد پول",currencySelect),submitButton(en?"Save budget":"ذخیره بودجه","btn-primary"));
  budgetForm.addEventListener("submit",event=>{
    event.preventDefault();
    updateSettings({financeMonthlyBudget:Math.max(0,Number(monthlyBudget.value)||0),financeSavingsGoal:Math.max(0,Number(savingsGoal.value)||0),financeCurrency:currencySelect.value});
    showToast(en?"Budget settings saved":"تنظیمات بودجه ذخیره شد");renderPage("finance");
  });
  budgetPanel.append(budgetForm);
  const budgetStats=$("div","finance-budget-status");
  const expensePct=budget>0?Math.min(100,Math.round(expenses/budget*100)):0;
  const savingsPct=target>0?Math.min(100,Math.round(savings/target*100)):0;
  const progress=(label,pct,detail)=>{const wrap=$("div","finance-progress-item"),top=$("div","finance-progress-heading"),track=$("div","finance-progress-track"),bar=$("span","finance-progress-fill");top.append($("strong","",label),$("small","",pct+"%"));bar.style.width=pct+"%";track.append(bar);wrap.append(top,track,$("small","finance-muted",detail));return wrap;};
  budgetStats.append(
    progress(en?"Spending budget used":"از بودجه هزینه‌شده",expensePct,budget>0?money(Math.max(0,budget-expenses))+(en?" left":" باقی‌مانده"):(en?"Set a monthly budget to track this":"برای پیگیری، بودجه ماهانه تعیین کن")),
    progress(en?"Savings target reached":"میزان تحقق هدف پس‌انداز",savingsPct,target>0?money(Math.max(0,target-savings))+(en?" to go":" تا هدف"):(en?"Set a savings target":"هدف پس‌انداز ماهانه تعیین کن"))
  );
  budgetPanel.append(budgetStats);
  container.append(budgetPanel);
  const categoryPanel=card(en?"Category budgets":"بودجه‌بندی دسته‌ای",null,"finance-category-panel");
  const categoryForm=$("form","inline-form finance-category-form"),categoryInputs={};
  categories.forEach(([key,label])=>{
    const input=$("input","form-control");input.type="number";input.min="0";input.step="1";input.placeholder=en?"Monthly limit":"سقف ماهانه";
    input.value=Number(settings.financeCategoryBudgets?.[key])||"";
    categoryInputs[key]=input;
    categoryForm.append(field(label,input));
  });
  categoryForm.append(submitButton(en?"Save category limits":"ذخیره سقف دسته‌ها","btn-secondary"));
  categoryForm.addEventListener("submit",event=>{
    event.preventDefault();const next={};for(const [key,input] of Object.entries(categoryInputs))next[key]=Math.max(0,Number(input.value)||0);
    updateSettings({financeCategoryBudgets:next});showToast(en?"Category budgets saved":"بودجه دسته‌ها ذخیره شد");renderPage("finance");
  });
  categoryPanel.append(categoryForm);
  const categoryUsage=$("div","finance-category-usage");
  categories.forEach(([key,label])=>{
    const limit=Number(settings.financeCategoryBudgets?.[key])||0;
    const spent=sum(monthItems.filter(item=>item.category===key),"expense");
    if(!limit&&!spent)return;
    const pct=limit>0?Math.min(100,Math.round(spent/limit*100)):0;
    categoryUsage.append(progress(label,pct,limit>0?money(spent)+" / "+money(limit):(money(spent)+(en?" spent":" هزینه"))));
  });
  if(categoryUsage.childElementCount)categoryPanel.append(categoryUsage);
  container.append(categoryPanel);
  const entryPanel=card(en?"Add a transaction":"ثبت تراکنش جدید",null,"editor-card finance-entry-panel");
  const form=$("form","inline-form finance-entry-form");
  const type=$("select","form-control");
  [[ "expense",en?"Expense":"هزینه"],["income",en?"Income":"درآمد"],["saving",en?"Saving":"پس‌انداز"]].forEach(([v,l])=>{const o=$("option","",l);o.value=v;type.append(o);});
  const amount=$("input","form-control");amount.type="number";amount.min="0.01";amount.step="0.01";amount.required=true;amount.placeholder=en?"Amount":"مبلغ";
  const category=$("select","form-control");
  categories.forEach(([v,l])=>{const o=$("option","",l);o.value=v;category.append(o);});
  const date=customDateInput(todayISO(),en?"Choose date":"انتخاب تاریخ");
  const repeat=$("select","form-control");
  [[ "none",en?"No repeat":"بدون تکرار"],["weekly",en?"Weekly":"هفتگی"],["monthly",en?"Monthly":"ماهانه"],["yearly",en?"Yearly":"سالانه"]].forEach(([v,l])=>{const o=$("option","",l);o.value=v;repeat.append(o);});
  const note=$("textarea","form-control");note.rows=2;note.placeholder=en?"Description or note (optional)":"شرح یا توضیحات (اختیاری)";note.maxLength=250;
  const submit=submitButton(en?"Add transaction":"ثبت تراکنش","btn-primary");
  const cancel=button(en?"Cancel edit":"لغو ویرایش","btn-quiet",()=>{editingId=null;form.reset();setCustomDateValue(date,todayISO());submit.textContent=en?"Add transaction":"ثبت تراکنش";cancel.hidden=true;});
  cancel.hidden=true;
  let editingId=null;
  form.append(field(en?"Type":"نوع تراکنش",type),field(en?"Amount":"مبلغ",amount),field(en?"Category":"دسته‌بندی",category),field(en?"Date":"تاریخ",date),field(en?"Repeat":"تکرار",repeat),field(en?"Notes":"توضیحات",note),submit,cancel);
  form.addEventListener("submit",event=>{
    event.preventDefault();const value=Number(amount.value);
    if(!Number.isFinite(value)||value<=0||!dateInputISO(date))return;
    const record={type:type.value,amount:value,category:category.value,date:dateInputISO(date),repeat:repeat.value,content:note.value.trim()};
    if(editingId)updateItem("transactions",editingId,record);else addItem("transactions",record);
    showToast(en?"Transaction saved":"تراکنش ذخیره شد");renderPage("finance");
  });
  entryPanel.append(form);container.append(entryPanel);
  const tablePanel=card((en?"Transactions · ":"تراکنش‌ها · ")+items.length,null,"finance-table-panel");
  if(!items.length)tablePanel.append(empty(en?"No transactions yet. Add income, expenses, or savings above.":"هنوز تراکنشی ثبت نشده؛ از فرم بالا درآمد، هزینه یا پس‌انداز را اضافه کن."));
  else{
    const wrap=$("div","finance-table-wrap"),table=document.createElement("table");table.className="finance-table";
    const thead=document.createElement("thead"),headRow=document.createElement("tr");
    (en?["Date","Type","Category","Amount","Repeat","Description","Actions"]:["تاریخ","نوع","دسته‌بندی","مبلغ","تکرار","توضیحات","عملیات"]).forEach(label=>{const th=document.createElement("th");th.textContent=label;headRow.append(th);});
    thead.append(headRow);const tbody=document.createElement("tbody");
    items.forEach(item=>{
      const tr=document.createElement("tr");
      const cells=[faDate(item.date),item.type==="income"?(en?"Income":"درآمد"):item.type==="saving"?(en?"Saving":"پس‌انداز"):(en?"Expense":"هزینه"),categoryLabel(item.category),money(item.amount),({weekly:en?"Weekly":"هفتگی",monthly:en?"Monthly":"ماهانه",yearly:en?"Yearly":"سالانه"})[item.repeat]||(en?"No repeat":"بدون تکرار"),item.content||"—"];
      cells.forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.append(td);});
      const actions=document.createElement("td"),edit=button(en?"Edit":"ویرایش","btn-quiet",()=>{
        editingId=item.id;type.value=item.type||"expense";amount.value=item.amount||"";category.value=item.category||"other";setCustomDateValue(date,item.date||todayISO());repeat.value=item.repeat||"none";note.value=item.content||"";[type,category,repeat].forEach(select=>select.dispatchEvent(new Event("change",{bubbles:true})));
        submit.textContent=en?"Save changes":"ذخیره تغییرات";cancel.hidden=false;entryPanel.scrollIntoView({behavior:"smooth",block:"start"});amount.focus();
      }),remove=iconButton("trash-2",en?"Delete":"حذف",()=>{deleteItem("transactions",item.id);renderPage("finance");});
      actions.append(edit,remove);tr.append(actions);tbody.append(tr);
    });
    table.append(thead,tbody);wrap.append(table);tablePanel.append(wrap);
  }
  container.append(tablePanel);
}

function renderFocus(container){
  const en=getLanguage()==="en",settings=getState().settings||{},savedSessions=(getState().focusSessions||[]).length;
  container.append(pageHeading("focus",en?"Choose a focus session, then take a proper break.":"مدت تمرکزت را انتخاب کن و بعدش استراحت داشته باش."));
  const panel=card(en?"Focus & break timer":"تایمر تمرکز و استراحت",null,"focus-panel");
  const display=$("strong","timer-display","25:00"),phaseLabel=$("p","focus-phase-label",en?"Focus session":"زمان تمرکز");
  const showNumber=value=>settings.numberFormat==="en"?String(value):String(value).replace(/[0-9]/g,d=>"۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  const durationInput=current=>customNumberInput(current,en?"Duration (minutes)":"مدت (دقیقه)",{min:1,max:1440,step:1,unit:en?"min":"دقیقه"});
  const focusSelect=durationInput(settings.focusDuration||25),shortSelect=durationInput(settings.shortBreakDuration||5),longSelect=durationInput(settings.longBreakDuration||15);
  const readDuration=input=>Math.min(1440,Math.max(1,Math.round(Number(input.value)||1)));
  const settingsGrid=$("div","focus-settings-grid");
  settingsGrid.append(field(en?"Focus length":"مدت تمرکز",focusSelect),field(en?"Short break":"استراحت کوتاه",shortSelect),field(en?"Long break":"استراحت بلند",longSelect));
  const controls=$("div","timer-controls"),start=button(en?"Start":"شروع","btn-primary",()=>{if(remaining===0)beginPhase(phase);else toggleTimer()}),reset=button(en?"Reset":"شروع مجدد","btn-secondary",resetTimer);
  const breakControls=$("div","focus-break-controls"),shortBtn=button(en?"Start short break":"شروع استراحت کوتاه","btn-secondary",()=>beginPhase("short")),longBtn=button(en?"Start long break":"شروع استراحت بلند","btn-secondary",()=>beginPhase("long"));
  breakControls.append(shortBtn,longBtn);
  let phase="focus",remaining=(Number(settings.focusDuration)||25)*60,timer=null;
  const format=()=>{const raw=String(Math.floor(remaining/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0");return settings.numberFormat==="en"?raw:raw.replace(/[0-9]/g,d=>"۰۱۲۳۴۵۶۷۸۹"[Number(d)]);};
  function paint(){display.textContent=format();phaseLabel.textContent=phase==="focus"?(en?"Focus session":"زمان تمرکز"):phase==="short"?(en?"Short break":"استراحت کوتاه"):(en?"Long break":"استراحت بلند");}
  function selectedDuration(kind){return kind==="focus"?readDuration(focusSelect):kind==="short"?readDuration(shortSelect):readDuration(longSelect)}
  function stopTimer(){if(timer){clearInterval(timer);timer=null}}
  function beginPhase(kind){stopTimer();phase=kind;remaining=selectedDuration(kind)*60;start.textContent=en?"Start":"شروع";paint();toggleTimer()}
  function toggleTimer(){
    if(timer){stopTimer();start.textContent=en?"Resume":"ادامه";return}
    start.textContent=en?"Pause":"مکث";
    timer=setInterval(()=>{
      remaining=Math.max(0,remaining-1);paint();
      if(remaining===0){
        stopTimer();start.textContent=en?"Start again":"شروع دوباره";
        if(phase==="focus"){addItem("focusSessions",{date:todayISO(),minutes:selectedDuration("focus"),duration:selectedDuration("focus"),type:"focus"});showToast(en?"Focus session complete. Time for a break!":"آفرین! زمان تمرکز تمام شد؛ حالا وقت استراحته.");}
        else showToast(en?"Break complete. Ready to focus again?":"استراحت تمام شد؛ آماده‌ای دوباره تمرکز کنی؟");
      }
    },1000);
  }
  function resetTimer(){stopTimer();phase="focus";remaining=selectedDuration("focus")*60;start.textContent=en?"Start":"شروع";paint()}
  focusSelect.addEventListener("change",()=>{focusSelect.value=String(readDuration(focusSelect));updateSettings({focusDuration:readDuration(focusSelect)});if(phase==="focus"&&!timer){remaining=selectedDuration("focus")*60;paint()}});
  shortSelect.addEventListener("change",()=>{shortSelect.value=String(readDuration(shortSelect));updateSettings({shortBreakDuration:readDuration(shortSelect)});});
  longSelect.addEventListener("change",()=>{longSelect.value=String(readDuration(longSelect));updateSettings({longBreakDuration:readDuration(longSelect)});});
  controls.append(start,reset);const sessionInfo=$("p","muted-copy",(en?"Completed focus sessions: ":"جلسه‌های تمرکز تکمیل‌شده: ")+savedSessions);panel.append(phaseLabel,display,settingsGrid,controls,breakControls,sessionInfo);
  container.append(panel);paint();
}

function applySelectedTypography(settings,language=getLanguage()){
  const family=language==="en"?(settings.fontFamilyEn||"inter"):(settings.fontFamilyFa||settings.fontFamily||"vazirmatn");
  const stacks={vazirmatn:'"Vazirmatn", Tahoma, sans-serif',notonaskh:'"Noto Naskh Arabic", Tahoma, serif',georgia:'Georgia, "Times New Roman", serif',inter:'Inter, Arial, sans-serif',"dancing-script":'"Dancing Script", cursive'};
  const stack=stacks[family]||stacks[language==="en"?"inter":"vazirmatn"];
  document.documentElement.style.setProperty("--app-font",stack);document.documentElement.style.fontFamily="var(--app-font)";document.body.style.fontFamily="var(--app-font)";
}
function renderSettings(container){
  const en=getLanguage()==="en",settings=getState().settings||{};
  const text=en?{
    appearance:"Appearance & colors",appearanceHint:"Choose a complete visual atmosphere.",
    typography:"Typography & layout",fontSize:"Text size",font:"English font",fontAvailability:"Vazirmatn and Noto Naskh Arabic load as web fonts. B Nazanin and Khodkari require properly licensed font files supplied separately.",density:"Layout density",comfortable:"Comfortable",compact:"Compact",noto:"Noto Naskh Arabic",vazir:"Vazirmatn",georgia:"Georgia",inter:"Inter",dancing:"Dancing Script",apply:"Apply changes",
    language:"Interface language",calendar:"Calendar system",persian:"Persian (Jalali)",gregorian:"Gregorian",numbers:"Number format",faNumbers:"Persian digits",enNumbers:"Western digits",week:"First day of week",saturday:"Saturday",sunday:"Sunday",
    ai:"AI planner",aiHint:"Choose what the assistant may use and how it should behave. The live AI service is not connected yet.",aiEnabled:"Enable AI assistant features",aiContext:"Allow contextual use of planner information",aiDaily:"Daily planning suggestions",aiSplit:"Break large tasks into smaller steps",aiReview:"Daily review and scoring",allTabs:"Show contextual AI entry points in all sections",aiStyle:"Assistant response style",balanced:"Balanced",friendly:"Friendly",concise:"Concise",detailed:"Detailed",dailyScore:"My daily score (out of 20)",aiFeedback:"Rate the assistant interface",
    notifications:"Notifications & reminders",notificationsOn:"Enable notification preferences",taskAlerts:"Task due reminders",eventAlerts:"Event reminders",habitAlerts:"Habit reminders",dailyAlerts:"Daily review reminder",reminderTime:"Daily review time",permission:"Browser notification permission",permissionGranted:"Permission granted",permissionDenied:"Permission not granted",permissionDefault:"Not requested",testNotification:"Send a test notification",
    privacy:"Privacy & data",privacyHint:"Planner information is currently stored locally in this browser.",export:"Export backup",clear:"Clear local planner data",profile:"Account & profile",profileHint:"Manage your display name and account identity.",
    eitaa:"Eitaa connection",eitaaUnavailable:"Eitaa connection is available inside the Eitaa mini app.",enableEitaa:"Enable Eitaa messages",account:"Connected account: ",saved:"Setting saved.",cancel:"Cancel",deleteTitle:"Delete all local data?",deleteCopy:"This cannot be undone. Export a backup first if needed.",deleteAll:"Delete everything",restore:"Import backup",backupInvalid:"This backup file is not valid.",backupDone:"Backup restored.",connected:"Permission saved. Server delivery is not configured yet.",permissionError:"Messaging permission was not granted."
  }:{
    appearance:"ظاهر و رنگ‌بندی",appearanceHint:"حال‌وهوای کامل ظاهری برنامه را انتخاب کن.",
    typography:"فونت و چیدمان",fontSize:"اندازه نوشته",font:"فونت فارسی",fontAvailability:"وزیرمتن و نوتو نسخ عربی به‌صورت فونت وب بارگذاری می‌شوند. بی‌نازنین و خودکاری فقط با فایل فونت دارای مجوز قابل افزودن هستند.",density:"فشردگی چیدمان",comfortable:"راحت",compact:"فشرده",noto:"نوتو نسخ عربی",vazir:"وزیرمتن",georgia:"Georgia",inter:"Inter",dancing:"Dancing Script",apply:"اعمال تغییرات",
    language:"زبان رابط برنامه",calendar:"نوع تقویم",persian:"تقویم شمسی",gregorian:"تقویم میلادی",numbers:"قالب نمایش اعداد",faNumbers:"اعداد فارسی",enNumbers:"اعداد انگلیسی",week:"شروع هفته",saturday:"شنبه",sunday:"یکشنبه",
    ai:"دستیار هوشمند",aiHint:"مشخص کن دستیار به چه اطلاعاتی دسترسی داشته باشد و چگونه پاسخ بدهد. سرویس زنده هوش مصنوعی هنوز متصل نشده است.",aiEnabled:"فعال بودن قابلیت‌های دستیار هوشمند",aiContext:"اجازه استفاده زمینه‌ای از اطلاعات برنامه",aiDaily:"پیشنهاد برنامه روزانه",aiSplit:"تقسیم کارهای بزرگ به قدم‌های کوچک",aiReview:"ارزیابی و امتیازدهی روزانه",allTabs:"نمایش ورودی دستیار در همه بخش‌ها",aiStyle:"سبک پاسخ‌گویی دستیار",balanced:"متعادل",friendly:"صمیمی",concise:"خلاصه",detailed:"با جزئیات",dailyScore:"امتیاز روزانه من از ۲۰",aiFeedback:"ارزیابی رابط دستیار",
    notifications:"اعلان‌ها و یادآورها",notificationsOn:"فعال بودن تنظیمات اعلان",taskAlerts:"یادآوری موعد وظایف",eventAlerts:"یادآوری رویدادها",habitAlerts:"یادآوری عادت‌ها",dailyAlerts:"یادآوری ارزیابی روزانه",reminderTime:"ساعت ارزیابی روزانه",permission:"مجوز اعلان مرورگر",permissionGranted:"مجوز داده شده",permissionDenied:"مجوز داده نشده",permissionDefault:"درخواست نشده",testNotification:"ارسال اعلان آزمایشی",
    privacy:"حریم خصوصی و داده‌ها",privacyHint:"اطلاعات برنامه در حال حاضر در حافظه محلی همین مرورگر ذخیره می‌شود.",export:"دریافت نسخه پشتیبان",clear:"پاک‌کردن اطلاعات محلی برنامه",profile:"حساب و پروفایل",profileHint:"نام نمایشی و شناسه حساب خود را مدیریت کن.",
    eitaa:"اتصال به ایتا",eitaaUnavailable:"اتصال ایتا فقط در محیط برنامک ایتا در دسترس است.",enableEitaa:"فعال‌سازی پیام‌های ایتا",account:"حساب متصل: ",saved:"تنظیم ذخیره شد.",cancel:"انصراف",deleteTitle:"همه اطلاعات محلی پاک شود؟",deleteCopy:"این کار برگشت‌پذیر نیست. در صورت نیاز ابتدا نسخه پشتیبان بگیر.",deleteAll:"پاک‌کردن همه",restore:"بازیابی نسخه پشتیبان",backupInvalid:"فایل پشتیبان معتبر نیست.",backupDone:"نسخه پشتیبان بازیابی شد.",connected:"مجوز ثبت شد؛ ارسال از سرور هنوز پیکربندی نشده است.",permissionError:"مجوز پیام‌رسانی داده نشد."
  };
  container.append(pageHeading("settings",en?"A complete control center for your planner.":"مرکز کامل مدیریت و شخصی‌سازی مای پلنر."));
  const openChoice=(label,value,options,onChange,rerender=true)=>{
    const row=$("div","settings-choice-row");row.append($("span","settings-choice-label",label));
    let selectedValue=value;
    const trigger=button(options.find(option=>option[0]===selectedValue)?.[1]||options[0][1],"settings-choice-button",()=>{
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
  const themes=[
    ["dark",en?"Midnight":"مشکی","#080808","#4a071c","#d9aabd"],
    ["coffee",en?"Coffee":"قهوه‌ای","#171310","#76543b","#b99a78"],
    ["rose",en?"Rose":"رز","#160d12","#842b50","#e3a2bd"],
    ["plum",en?"Plum":"آلویی","#100b16","#63366f","#d0a6d9"],
    ["lavender",en?"Lavender":"یاسی","#11101a","#665b9b","#c7b9f1"],
    ["ocean",en?"Ocean blue":"آبی اقیانوسی","#091319","#24677a","#8bcbd5"],
    ["sage",en?"Sage":"سبز مریم‌گلی","#101611","#486e55","#a9c8a9"]
  ];
  const currentTheme=settings.theme||"dark";
  themes.forEach(([id,label,darkBg,primary,accent])=>{
    const lightBg={dark:"#f2f0f1",coffee:"#f5f0e9",rose:"#fbf0f4",plum:"#f4eff7",lavender:"#f3f1fc",ocean:"#edf6f8",sage:"#f0f5ef"}[id];
    [[id,en?"Dark":"تیره",darkBg],[id+"-light",en?"Light":"روشن",lightBg]].forEach(([themeId,mode,bg])=>{
      const choice=button("","theme-choice"+(currentTheme===themeId?" selected":""),()=>{ThemeManager.setTheme(themeId);renderPage("settings");});
      const swatches=$("span","theme-swatches");
      [bg,primary,accent].forEach(color=>{const dot=$("i","theme-swatch");dot.style.background=color;swatches.append(dot);});
      choice.append(swatches,$("span","theme-choice-label",label+" · "+mode));themeGrid.append(choice);
    });
  });
  themeCard.append(themeGrid);container.append(themeCard);
  const display=card(text.typography,null,"settings-panel");
  const draft={
    fontSize:Number(settings.fontSize||15),
    fontFamilyFa:settings.fontFamilyFa||settings.fontFamily||"vazirmatn",
    fontFamilyEn:settings.fontFamilyEn||"inter",
    layoutDensity:settings.layoutDensity||"comfortable"
  };
  const size=$("input","form-control");size.type="range";size.min="13";size.max="22";size.step="1";size.value=draft.fontSize;
  const sizeLabel=$("span","settings-choice-label",size.value+"px");
  const preview=()=>{
    document.documentElement.style.setProperty("--app-font-size",draft.fontSize+"px");
    document.documentElement.style.setProperty("--font-scale",String(draft.fontSize/15));
    document.documentElement.dataset.density=draft.layoutDensity;
    applySelectedTypography(draft,en?"en":"fa");
    document.documentElement.style.fontSize=draft.fontSize+"px";
  };
  size.addEventListener("input",()=>{draft.fontSize=Number(size.value);sizeLabel.textContent=size.value+"px";preview();});
  const fontOptions=en?[["georgia",text.georgia],["inter",text.inter],["dancing-script",text.dancing]]:[["vazirmatn",text.vazir],["notonaskh",text.noto]];
  const fontKey=en?"fontFamilyEn":"fontFamilyFa";
  const fontChoice=openChoice(text.font,en?draft.fontFamilyEn:draft.fontFamilyFa,fontOptions,value=>{draft[fontKey]=value;const patch={[fontKey]:value};if(!en)patch.fontFamily=value;const saved=updateSettings(patch);applySelectedTypography(saved,en?"en":"fa");preview();showToast(text.saved);},false);
  const densityChoice=openChoice(text.density,draft.layoutDensity,[["comfortable",text.comfortable],["compact",text.compact]],value=>{draft.layoutDensity=value;preview();},false);
  display.append(field(text.fontSize,size),sizeLabel,fontChoice,$("p","settings-hint",text.fontAvailability),densityChoice,
    button(text.apply,"btn-primary",()=>{
      updateSettings({fontSize:draft.fontSize,fontFamilyFa:draft.fontFamilyFa,fontFamilyEn:draft.fontFamilyEn,fontFamily:draft.fontFamilyFa,layoutDensity:draft.layoutDensity});
      preview();showToast(text.saved);renderPage("settings");
    })
  );
  preview();
  container.append(display);
  const preferences=card(en?"Language, calendar & display":"زبان، تقویم و نمایش",null,"settings-panel");
  preferences.append(
    openChoice(text.language,getLanguage(),[["fa","فارسی"],["en","English"]],async value=>{await setLanguage(value);updateSettings({language:value});}),
    openChoice(text.calendar,settings.calendar||"persian",[["persian",text.persian],["gregorian",text.gregorian]],value=>updateSettings({calendar:value})),
    openChoice(text.numbers,settings.numberFormat||"fa",[["fa",text.faNumbers],["en",text.enNumbers]],value=>updateSettings({numberFormat:value})),
    openChoice(text.week,settings.weekStartsOn===0?0:6,[[6,text.saturday],[0,text.sunday]],value=>updateSettings({weekStartsOn:value}))
  );container.append(preferences);
  const ai=card(text.ai,null,"settings-panel");ai.append($("p","settings-hint",en?"All data-sharing permissions start off. Enable only the sections you want the assistant to use.":"تمام مجوزهای دسترسی به اطلاعات در ابتدا خاموش هستند. فقط بخش‌هایی را روشن کن که می‌خواهی دستیار از آن‌ها استفاده کند."));
  ai.append(toggle(text.aiEnabled,"aiEnabled",false),toggle(text.aiDaily,"aiDaily",false),toggle(text.aiSplit,"aiSplit",false),toggle(text.aiReview,"aiReview",false),toggle(text.allTabs,"showAIInTabs",true));
  ai.append($("h3","settings-subheading",en?"Section access permissions":"مجوز دسترسی به اطلاعات هر بخش"));
  [[en?"Tasks and schedule":"وظایف و برنامه‌ریزی","aiPermissionTasks"],[en?"Study materials and AI quiz text":"متن درس و اطلاعات مطالعه","aiPermissionStudy"],[en?"Goals":"اهداف","aiPermissionGoals"],[en?"Habits":"عادت‌ها","aiPermissionHabits"],[en?"Statistics and progress":"آمار و پیشرفت","aiPermissionStatistics"],[en?"Home overview":"نمای کلی خانه","aiPermissionOverview"],[en?"Calendar events":"رویدادهای تقویم","aiPermissionCalendar"],[en?"Journal entries":"دفتر روزانه","aiPermissionJournal"],[en?"Mood and energy":"حال و انرژی","aiPermissionMood"],[en?"Notes":"یادداشت‌ها","aiPermissionNotes"],[en?"Finance record counts only":"تعداد رکوردهای مالی، بدون مبلغ","aiPermissionFinance"],[en?"Reminders":"یادآورها","aiPermissionReminders"],[en?"Books and watchlist":"کتابخانه و فهرست تماشا","aiPermissionBooks"]].forEach(([label,key])=>ai.append(toggle(label,key,false)));
  ai.append($("p","settings-hint",en?"Only a limited summary for the selected section is sent. The assistant cannot change tasks, goals, or schedules without your approval.":"فقط خلاصه‌ای محدود از بخش انتخاب‌شده ارسال می‌شود. دستیار بدون تأیید تو اجازه تغییر وظایف، اهداف یا برنامه را ندارد."));
  ai.append(openChoice(text.aiStyle,settings.aiStyle||"balanced",[["balanced",text.balanced],["friendly",text.friendly],["concise",text.concise],["detailed",text.detailed]],value=>updateSettings({aiStyle:value})));
  const feedback=$("div","settings-feedback-row");
  ["thumbs-up","thumbs-down"].forEach((name,index)=>{
    const control=button("","feedback-button",()=>{updateSettings({aiFeedback:index===0?"positive":"negative"});showToast(text.saved);});
    const icon=document.createElement("i");icon.setAttribute("data-lucide",name);icon.setAttribute("aria-hidden","true");control.append(icon);
    control.setAttribute("aria-label",index===0?(en?"Helpful":"مفید بود"):(en?"Not helpful":"مفید نبود"));feedback.append(control);
  });
  ai.append($("p","settings-hint",text.aiFeedback),feedback);container.append(ai);
  const notifications=card(text.notifications,null,"settings-panel");
  notifications.append(toggle(text.notificationsOn,"notificationsEnabled",true),toggle(text.taskAlerts,"taskNotifications",true),toggle(text.eventAlerts,"eventNotifications",true),toggle(text.habitAlerts,"habitNotifications",true),toggle(text.dailyAlerts,"dailyReviewEnabled",true));
  const time=customTimeInput(settings.dailyReviewTime||"20:00",text.reminderTime);
   time.addEventListener("change",()=>{
     const nextTime=String(time.value||"").trim();
     const currentTime=String((getState().settings||{}).dailyReviewTime||"20:00");
     if(!nextTime||nextTime===currentTime)return;
     try{
       const review=JSON.parse(localStorage.getItem(DAILY_AI_REVIEW_KEY)||"null");
       if(review&&review.date===localDayKey()){
         review.notificationSent=false;
         delete review.notificationSentAt;
         localStorage.setItem(DAILY_AI_REVIEW_KEY,JSON.stringify(review));
       }
     }catch(error){console.warn("Could not reschedule daily review notification:",error);}
     updateSettings({dailyReviewTime:nextTime});
   });
  const permissionStatus=()=>typeof Notification==="undefined"?text.permissionDenied:Notification.permission==="granted"?text.permissionGranted:Notification.permission==="denied"?text.permissionDenied:text.permissionDefault;
  notifications.append(field(text.reminderTime,time),$("p","settings-hint",text.permission+": "+permissionStatus()));
  if(typeof Notification!=="undefined"&&Notification.permission==="default"){
    notifications.append(button(en?"Request browser permission":"درخواست مجوز اعلان مرورگر","btn-secondary",async()=>{
      const result=await window.MyPlanner?.modules?.notifications?.requestPermission?.();
      showToast(result==="granted"?text.permissionGranted:result==="denied"?text.permissionDenied:(en?"Notifications are not supported here.":"اعلان مرورگر در این محیط پشتیبانی نمی‌شود."));renderPage("settings");
    }));
  }
  if(typeof Notification!=="undefined"&&Notification.permission==="granted"){
    notifications.append(button(text.testNotification,"btn-secondary",async()=>{
      const shown=await window.MyPlanner?.modules?.notifications?.test?.();
      showToast(shown?(en?"Test notification sent.":"اعلان آزمایشی ارسال شد."):(en?"Could not show the notification.":"نمایش اعلان ممکن نشد."),shown?"success":"warning");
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
  [["پیام","پیام"],["گزارش خطا","گزارش خطا"],["پیشنهاد ویژگی","پیشنهاد ویژگی"]].forEach(([v,l])=>{const o=$("option","",l);o.value=v;type.append(o);});
  const email=$("input","form-control");email.type="email";email.placeholder="آدرس ایمیل";email.name="email";email.required=true;
  const eitaa=$("input","form-control");eitaa.placeholder="شناسه ایتا (اختیاری)";eitaa.name="eitaa_id";eitaa.required=false;
  const message=$("textarea","form-control");message.name="message";message.placeholder="پیامت را بنویس...";message.rows=5;message.required=true;
  type.name="request_type";
  const subject=$("input","");subject.type="hidden";subject.name="_subject";subject.value="My Planner Support Request";
  const honeypot=$("input","");honeypot.type="text";honeypot.name="_gotcha";honeypot.tabIndex=-1;honeypot.autocomplete="off";honeypot.setAttribute("aria-hidden","true");honeypot.style.display="none";
  const submit=submitButton("ثبت درخواست","btn-primary");
  form.append(subject,honeypot,field("نوع درخواست",type),field("ایمیل (اجباری)",email),field("شناسه ایتا (اختیاری)",eitaa),field("متن پیام",message),submit);
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    submit.disabled=true;
    const originalLabel=submit.textContent;
    submit.textContent="در حال ارسال...";
    try{
      const response=await fetch("https://formspree.io/f/xeakvglo",{method:"POST",body:new FormData(form),headers:{Accept:"application/json"}});
      const result=await response.json().catch(()=>({}));
      if(!response.ok){
        const detail=Array.isArray(result.errors)?result.errors.map(item=>item.message).filter(Boolean).join("، "):"";
        if(response.status===429)throw new Error("تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کن.");
        throw new Error(detail||"ارسال درخواست انجام نشد؛ دوباره تلاش کن.");
      }
      form.reset();
      showToast("درخواستت با موفقیت برای پشتیبانی ارسال شد.","success");
    }catch(error){
      showToast(error?.message||"ارتباط با سرویس ارسال پیام برقرار نشد؛ دوباره تلاش کن.","error");
    }finally{
      submit.disabled=false;
      submit.textContent=originalLabel;
    }
  });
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
    actions.append(iconButton("rotate-ccw", "بازیابی",()=>{restoreBucketItem(bucket,item.id);renderPage(bucket);}));
    if(bucket==="archive") actions.append(iconButton("trash-2", "انتقال به زباله‌دان",()=>{moveArchivedItemToTrash(item.id);renderPage(bucket);}));
    else actions.append(iconButton("trash-2", "حذف همیشگی",()=>{permanentlyDeleteBucketItem("trash",item.id);renderPage(bucket);}));
    row.append(body,actions);return row;
  })));
}
async function requestPlannerAI(messages,en=false,context=null){
  const identity=getIdentity();if(identity?.type!=="account"||!account)throw new Error(en?"Sign in with an email account first.":"ابتدا با حساب ایمیلی وارد شو.");
  const token=await account.createJWT();if(!token?.jwt)throw new Error("Could not create a secure account token.");
  let lastError=null;
  for(let attempt=0;attempt<2;attempt++){
    try{
      const response=await fetch("https://my-planner-ai.panisahajizadeh.workers.dev/api/chat",{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token.jwt},body:JSON.stringify({messages,includeContext:Boolean(context),context:context||null,language:en?"en":"fa"})});
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(result.error||(en?"AI request failed (HTTP "+response.status+").":"درخواست هوش مصنوعی ناموفق بود (کد "+response.status+")."));
      const answer=String(result.reply||"").trim();
      if(!answer)throw new Error(en?"The AI service returned an empty answer.":"سرویس هوش مصنوعی پاسخ خالی برگرداند.");
      return answer;
    }catch(error){
      lastError=error;
      if(attempt===0)await new Promise(resolve=>setTimeout(resolve,700));
    }
  }
  if(lastError?.name==="TypeError"&&/fetch/i.test(String(lastError.message||"")))throw new Error(en?"Could not reach the AI service after retry. Check your connection and try again.":"پس از تلاش دوباره هم اتصال به سرویس هوش مصنوعی برقرار نشد. اتصال اینترنت را بررسی کن و دوباره امتحان کن.");
  throw lastError||new Error(en?"AI request failed.":"درخواست هوش مصنوعی ناموفق بود.");
}
function buildSectionAIContext(page,state){
  const counts=name=>Array.isArray(state[name])?state[name].length:0,today=new Date().toISOString().slice(0,10);
  const todayTasks=(state.tasks||[]).filter(isTaskForToday),pending=todayTasks.filter(x=>x.status!=="completed"),dueToday=pending,activeGoals=(state.goals||[]).filter(x=>x.status!=="completed");
  const permissionMap={tasks:"aiPermissionTasks",study:"aiPermissionStudy",goals:"aiPermissionGoals","habit-garden":"aiPermissionHabits",statistics:"aiPermissionStatistics",home:"aiPermissionOverview",calendar:"aiPermissionCalendar",journal:"aiPermissionJournal",mood:"aiPermissionMood",notes:"aiPermissionNotes",finance:"aiPermissionFinance",reminders:"aiPermissionReminders",bookshelf:"aiPermissionBooks",watchlist:"aiPermissionBooks",focus:"aiPermissionStatistics","life-dashboard":"aiPermissionStatistics"};
  const key=permissionMap[page],context={section:PAGE_TITLES[page]||page};
  if(key==="aiPermissionTasks")Object.assign(context,{openTasks:pending.length,dueToday:dueToday.length});
  if(key==="aiPermissionStudy")Object.assign(context,{studyRecords:counts("studySubjects"),studySessions:counts("studySessions")});
  if(key==="aiPermissionGoals")Object.assign(context,{activeGoals:activeGoals.length});
  if(key==="aiPermissionHabits")Object.assign(context,{habits:counts("habits")});
  if(key==="aiPermissionStatistics")Object.assign(context,{tasks:counts("tasks"),completedTasks:(state.tasks||[]).filter(x=>x.status==="completed").length,goals:counts("goals"),studyRecords:counts("studySubjects")});
  if(key==="aiPermissionOverview")Object.assign(context,{openTasks:pending.length,activeGoals:activeGoals.length});
  if(key==="aiPermissionCalendar")Object.assign(context,{events:counts("events")});
  if(key==="aiPermissionJournal")Object.assign(context,{journalEntries:counts("journalEntries")});
  if(key==="aiPermissionMood")Object.assign(context,{moodEntries:counts("moodEntries")});
  if(key==="aiPermissionNotes")Object.assign(context,{notes:counts("notes")});
  if(key==="aiPermissionFinance")Object.assign(context,{transactionRecords:counts("transactions")});
  if(key==="aiPermissionReminders")Object.assign(context,{reminders:counts("reminders")});
  if(key==="aiPermissionBooks")Object.assign(context,{savedBooks:counts("books"),watchlistItems:counts("watchlist")});
  return {key,context};
}
const AI_SECTION_CACHE_KEY="my-planner-ai-section-suggestions-v1";
function readSectionSuggestionCache(){try{return JSON.parse(localStorage.getItem(AI_SECTION_CACHE_KEY)||"{}")||{};}catch{return {};}}
function writeSectionSuggestionCache(value){try{localStorage.setItem(AI_SECTION_CACHE_KEY,JSON.stringify(value));}catch{}}
function createSectionAISuggestion(page){
  const en=getLanguage()==="en",state=getState(),settings=state.settings||{};
  const panel=card(en?"AI assistant's note":"نظر دستیار هوشمند",null,"ai-context-card ai-inline-suggestion");
  const result=$("p","ai-suggestion-result");
  const entry=buildSectionAIContext(page,state),today=localDayKey(),cache=readSectionSuggestionCache();
  const cached=cache[page],signature=JSON.stringify(entry.context);
  if(!settings.aiEnabled||entry.key&&!settings[entry.key]){
    result.textContent=en?"The assistant's note will appear when AI and this section's data permission are enabled in Settings.":"برای نمایش نظر دستیار، قابلیت AI و مجوز دسترسی به اطلاعات این بخش را در تنظیمات فعال کن.";
    panel.append(result);return panel;
  }
  if(getIdentity()?.type!=="account"){
    result.textContent=en?"Sign in with your email account to receive the assistant's note.":"برای دریافت نظر دستیار هوشمند، با حساب ایمیلی وارد شو.";
    panel.append(result);return panel;
  }
  if(cached?.date===today&&cached.signature===signature&&cached.status==="ready"&&cached.text){
    result.textContent=cached.text;panel.append(result);return panel;
  }
  if(cached?.date===today&&cached.signature===signature&&cached.status==="pending"&&Date.now()-Number(cached.updatedAt||0)<300000){
    result.textContent=en?"The assistant is preparing a note for this section…":"دستیار هوشمند در حال آماده‌کردن نظرش درباره این بخش است…";
    panel.append(result);return panel;
  }
  async function generate(){
    const current=readSectionSuggestionCache(),existing=current[page];
    if(existing?.date===today&&existing.signature===signature&&existing.status==="pending"&&Date.now()-Number(existing.updatedAt||0)<300000)return;
    current[page]={date:today,signature,status:"pending",updatedAt:Date.now()};writeSectionSuggestionCache(current);
    result.textContent=en?"The assistant is preparing a note for this section…":"دستیار هوشمند در حال آماده‌کردن نظرش درباره این بخش است…";
    try{
      const answer=await requestPlannerAI([{role:"user",content:(en?"Write one concise, practical observation and suggestion for the ":"برای این بخش یک نظر کوتاه و کاربردی همراه با یک پیشنهاد مشخص بنویس: ")+(PAGE_TITLES[page]||page)+". Use only this permitted minimal context. Do not claim that you changed anything: "+JSON.stringify(entry.context)}],en,entry.context);
      const latest=readSectionSuggestionCache();latest[page]={date:today,signature,status:"ready",text:answer,updatedAt:Date.now()};writeSectionSuggestionCache(latest);result.textContent=answer;
    }catch(error){
      const latest=readSectionSuggestionCache();latest[page]={date:today,signature,status:"error",text:(en?"The assistant could not prepare a note right now. ":"دستیار فعلاً نتوانست نظرش را آماده کند. ")+String(error?.message||error),updatedAt:Date.now()};writeSectionSuggestionCache(latest);result.textContent=latest[page].text;
    }
  }
  panel.append(result);generate();return panel;
}
const DAILY_AI_REVIEW_KEY="my-planner-daily-ai-review-v1";
let dailyReviewGenerating=false;
function localDayKey(date=new Date()){return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");}
function isTaskForDay(task,date=localDayKey()){
  if(task?.status==="completed")return String(task.completedAt||"").slice(0,10)===date;
  return String(task?.dueDate||"")===date;
}
function isTaskForToday(task){return isTaskForDay(task,localDayKey());}
function getStoredDailyReview(){
  try{
    const item=JSON.parse(localStorage.getItem(DAILY_AI_REVIEW_KEY)||"null");
    if(item&&item.date!==localDayKey()){localStorage.removeItem(DAILY_AI_REVIEW_KEY);return null;}
    return item&&!item.dismissed?item:null;
  }catch{return null;}
}
function renderDailyReviewCard(){
  const item=getStoredDailyReview();if(!item)return null;
  const en=getLanguage()==="en",panel=card(en?"Your daily AI review":"ارزیابی روزانه هوشمند",null,"ai-daily-review-card");
  if(item.score!==null&&item.score!==undefined&&Number.isFinite(Number(item.score))){
    const scoreLine=$("div","daily-review-score");
    scoreLine.append($("strong","",en?"AI score: ":"نمره‌ی هوش مصنوعی: "),$("strong","daily-review-score-value",String(item.score)+" / 20"));
    panel.append(scoreLine);
  }
  const analysis=$("p","ai-suggestion-result",item.text||"");
  analysis.style.whiteSpace="pre-wrap";panel.append(analysis);
  panel.append($("h3","",en?"Now rate your own day":"حالا تو هم به خودت نمره بده"));
  const selfScore=customNumberInput(item.selfRating??10,en?"My daily score out of 20":"امتیاز روزانه من از ۲۰",{min:1,max:20,step:1});
  selfScore.placeholder=en?"Your score from 1 to 20":"نمره‌ی خودت از ۱ تا ۲۰";
  const selfReason=$("textarea","form-control");selfReason.rows=3;selfReason.value=item.selfReason||"";
  selfReason.placeholder=en?"Why did you choose this score?":"چرا این نمره را به عملکرد امروزت می‌دهی؟";
  const saveSelf=button(en?"Save my review":"ثبت خودارزیابی","btn-primary",()=>{
    const value=Number(selfScore.value),reason=selfReason.value.trim();
    if(!Number.isInteger(value)||value<1||value>20){showToast(en?"Choose a score from 1 to 20.":"نمره باید عددی بین ۱ تا ۲۰ باشد.","warning");return;}
    try{
      const saved=JSON.parse(localStorage.getItem(DAILY_AI_REVIEW_KEY)||"{}");
      const ratedAt=new Date().toISOString();
      const updated={...saved,selfRating:value,selfReason:reason,selfRatedAt:ratedAt,dismissed:true};
      localStorage.setItem(DAILY_AI_REVIEW_KEY,JSON.stringify(updated));
      const state=getState(),records=Array.isArray(state.dailyReviews)?state.dailyReviews:[];
      const cleanRecords=records.map(x=>({date:x.date,aiScore:x.aiScore,selfScore:x.selfScore,createdAt:x.createdAt,selfRatedAt:x.selfRatedAt}));
      const existing=cleanRecords.findIndex(x=>x.date===updated.date);
      const record={date:updated.date,aiScore:Number(updated.score),selfScore:value,createdAt:updated.createdAt,selfRatedAt:ratedAt};
      if(existing>=0)cleanRecords[existing]=record;else cleanRecords.push(record);
      setCollection("dailyReviews",cleanRecords);
    }catch(error){console.warn("Could not save daily review:",error);}
    showToast(en?"Your self-review was saved.":"نمره‌ی خودارزیابی‌ات ثبت شد.");renderPage(activePage);
  });
  panel.append(field(en?"Your score (1–20)":"نمره‌ی خودت (۱ تا ۲۰)",selfScore),field(en?"Why this score?":"دلیل نمره",selfReason),saveSelf);
  if(Number.isFinite(Number(item.selfRating))&&Number.isFinite(Number(item.score))){
    panel.append($("p","settings-hint",(en?"Your score: ":"نمره‌ی تو: ")+item.selfRating+"/20 · "+(en?"AI score: ":"نمره‌ی AI: ")+item.score+"/20"));
  }
  return panel;
}
async function checkDailyAIReview(){
  const now=new Date(),date=localDayKey(now);
  try{const stored=JSON.parse(localStorage.getItem(DAILY_AI_REVIEW_KEY)||"null");if(stored&&stored.date!==date)localStorage.removeItem(DAILY_AI_REVIEW_KEY);}catch{localStorage.removeItem(DAILY_AI_REVIEW_KEY);}
  const settings=getState().settings||{},time=settings.dailyReviewTime||"20:00";
  if(!settings.aiEnabled||!settings.aiReview||!settings.dailyReviewEnabled||!(settings.aiPermissionTasks!==false||settings.aiPermissionStatistics!==false))return;
  if(getIdentity()?.type!=="account"||!account)return;
  const [hour,minute]=time.split(":").map(Number),target=new Date(now);target.setHours(hour,minute,0,0);
  const prepareAt=new Date(target.getTime()-120000);
  let previous=null;try{previous=JSON.parse(localStorage.getItem(DAILY_AI_REVIEW_KEY)||"null");}catch{}
  if(previous?.date!==date&&now<prepareAt)return;
  if(previous?.date!==date){
    if(dailyReviewGenerating)return;
    dailyReviewGenerating=true;
    try{
      const state=getState(),allTasks=state.tasks||[];
      const dayTasks=allTasks.filter(task=>isTaskForDay(task,date));
      const completedToday=dayTasks.filter(task=>task.status==="completed"&&(task.dueDate===date||String(task.completedAt||"").slice(0,10)===date));
      const pendingToday=dayTasks.filter(task=>task.status!=="completed"&&task.dueDate===date);
      const priorityCounts={high:dayTasks.filter(x=>x.priority==="high").length,medium:dayTasks.filter(x=>x.priority==="medium"||!x.priority).length,low:dayTasks.filter(x=>x.priority==="low").length};
      const plannedMinutes=dayTasks.reduce((n,x)=>n+(Number(x.estimatedMinutes)||0),0);
      const events=(state.events||[]).filter(x=>String(x.date||"")===date);
      const eventMinutes=events.reduce((n,x)=>n+(Number(x.durationMinutes)||0),0);
      const focusMinutes=(state.focusSessions||[]).filter(x=>String(x.createdAt||x.date||"").slice(0,10)===date).reduce((n,x)=>n+(Number(x.minutes)||Number(x.duration)||0),0);
      const studyMinutes=(state.studySessions||[]).filter(x=>String(x.createdAt||x.date||"").slice(0,10)===date).reduce((n,x)=>n+(Number(x.minutes)||Number(x.duration)||0),0);
      const goalsToday=state.goals||[],habitsToday=state.habits||[],journalToday=(state.journalEntries||[]).filter(x=>String(x.date||x.createdAt||"").slice(0,10)===date),moodToday=(state.moodEntries||[]).filter(x=>String(x.date||x.createdAt||"").slice(0,10)===date),habitCheckinsToday=habitsToday.filter(x=>Array.isArray(x.completedDates)&&x.completedDates.includes(date)).length;
      const metrics={date,planningWindow:"08:00-22:00",tasksPlanned:dayTasks.map(x=>({title:x.title,priority:x.priority||"medium",estimatedMinutes:Number(x.estimatedMinutes)||null,status:x.status==="completed"?"completed":"not completed",dueDate:x.dueDate||null,scheduledTime:x.time||null,completedAt:x.completedAt||null})),plannedTaskCount:dayTasks.length,completedTaskCount:completedToday.length,pendingTaskCount:pendingToday.length,priorityCounts,estimatedTaskMinutes:plannedMinutes,eventCount:events.length,eventMinutes,focusMinutesToday:focusMinutes,studyMinutesToday:studyMinutes,studySessionCount:(state.studySessions||[]).filter(x=>String(x.createdAt||x.date||"").slice(0,10)===date).length,activeGoals:goalsToday.filter(x=>x.status!=="completed").map(x=>({title:x.title,progress:Number(x.progress)||0,status:x.status||"active"})),habitCount:habitsToday.length,habitCheckinsToday,journalEntriesToday:journalToday.length,moodEntriesToday:moodToday.length};
      const prompt="تو ارزیاب روزانه‌ی دقیق، منصف و چندبعدی My Planner هستی. فقط بر اساس داده‌های واقعی زیر نمره‌ی صحیح ۱ تا ۲۰ بده. نمره را از مجموع شواهد روز بسنج: انجام وظایف و اهمیت اولویت‌ها، پیشرفت اهداف، عادت‌های ثبت‌شده، مطالعه، تمرکز، رویدادها و تعهدات تقویم، و در صورت وجود ثبت روزانه یا حال‌و‌انرژی. وظایف و پیشرفت واقعی مهم‌ترین معیارها هستند؛ تمرکز و مطالعه فقط دو معیار در کنار بقیه‌اند و نباید وزن غالب داشته باشند. قانون حیاتی: نبود ثبت زمان تمرکز یا مطالعه، ثبت نکردن مدت تخمینی، یا خالی بودن یک بخش به‌تنهایی به معنی کم‌کاری نیست و نباید بابت داده‌ی ثبت‌نشده نمره کم کنی؛ فقط بگو اطلاعات کافی برای سنجش آن بخش وجود ندارد و آن را از محاسبه کنار بگذار. هیچ‌وقت برای ثبت نکردن تایمر کاربر را به استفاده از تایمر مجبور نکن. فقط کارهایی را ارزیابی کن که مربوط به همین روز هستند. اولویت بالای انجام‌نشده را در حد اهمیتش لحاظ کن، اما آن را به‌تنهایی بر کل عملکرد غالب نکن. اگر برنامه بیش از حد فشرده یا غیرواقعی بوده، واقع‌بینانه تعدیل کن. برای بخش‌هایی که داده ندارند حدس نزن. پاسخ را با خط اول دقیقاً «نمره هوش مصنوعی: X/20» شروع کن که X عدد صحیح ۱ تا ۲۰ باشد. سپس دلیل نمره، نقاط قوت، کارهای باقی‌مانده و فقط یک پیشنهاد عملی بنویس. درباره ارزش شخصی کاربر قضاوت نکن و هیچ داده یا کاری را تغییر نده. داده‌های امروز: "+JSON.stringify(metrics);
      const answer=await requestPlannerAI([{role:"user",content:prompt}],false);
      const scoreMatch=answer.match(/(?:نمره\s*(?:هوش\s*مصنوعی|AI)?\s*:?\s*)(\d{1,2})\s*(?:از\s*۲۰|\/\s*20|\/\s*۲۰)/i)||answer.match(/(?:^|\n)\s*(\d{1,2})\s*\/\s*20/);
      const score=scoreMatch?Math.max(1,Math.min(20,Number(scoreMatch[1]||scoreMatch[0].match(/\d+/)?.[0]))):null;
      previous={date,text:answer,score,metrics,createdAt:new Date().toISOString(),notificationSent:false};
      localStorage.setItem(DAILY_AI_REVIEW_KEY,JSON.stringify(previous));
      window.dispatchEvent(new CustomEvent("planner:dailyreviewready"));
    }catch(error){console.warn("Daily AI review was not generated:",error);return;}
    finally{dailyReviewGenerating=false;}
  }
  if(now<target||previous.notificationSent===true||settings.notificationsEnabled===false)return;
  try{
    const body=(previous.score!==null?"نمره‌ی هوش مصنوعی: "+previous.score+"/20\n":"")+String(previous.text||"").slice(0,155)+"\nحالا نوبت توست؛ نمره و دلیل خودت را ثبت کن.";
    const shown=await window.MyPlanner?.modules?.notifications?.notify?.("ارزیابی روزانه My Planner",body,"my-planner-daily-review",{url:"./#/fa/home"});
    if(shown){previous.notificationSent=true;previous.notificationSentAt=new Date().toISOString();localStorage.setItem(DAILY_AI_REVIEW_KEY,JSON.stringify(previous));}
  }catch(error){console.warn("Daily review notification failed:",error);}
}
const AI_CHAT_STORAGE_KEY="my-planner-ai-conversations-v1";
const AI_ASSISTANTS=[
  {id:"friendly",fa:"گفت‌وگوی دوستانه",en:"Friendly chat",instruction:"Act as a friendly, respectful everyday conversation assistant. Be warm, clear, and age-appropriate."},
  {id:"planning",fa:"برنامه‌ریزی",en:"Planning",instruction:"Act as a practical planning assistant. Suggest realistic priorities and lighter plans on busy days. Never change schedules or tasks; ask for approval."},
  {id:"study",fa:"کمک‌درسی و مطالعه",en:"Study help",instruction:"Act as a patient study tutor. Explain concepts step by step, ask learning questions, and do not invent facts."},
  {id:"writer",fa:"نویسنده",en:"Writer",instruction:"Act as a writing assistant. Help draft, edit, summarize, and adjust tone while preserving the user's intent."},
  {id:"analyst",fa:"تحلیلگر",en:"Analyst",instruction:"Act as a careful progress analyst. Use only provided data, explain uncertainty, and never judge the user's worth."}
];
function readAIConversations(){
  try{const value=JSON.parse(localStorage.getItem(AI_CHAT_STORAGE_KEY)||"{}");return value&&typeof value==="object"?value:{};}catch{return {};}
}
function saveAIConversations(value){try{localStorage.setItem(AI_CHAT_STORAGE_KEY,JSON.stringify(value));return true;}catch{return false;}}
function renderAIPlanner(container){
  const en=getLanguage()==="en",state=getState(),endpoint="https://my-planner-ai.panisahajizadeh.workers.dev/api/chat";
  container.append(pageHeading("ai-planner",en?"Your My Planner AI assistants":"دستیارهای هوشمند My Planner"));
  const identity=getIdentity(),signedIn=identity?.type==="account"&&Boolean(account);
  if(!signedIn){const note=$("p","settings-hint",en?"Sign in with your email account to use AI assistants.":"برای استفاده از دستیارهای هوشمند با حساب ایمیلی وارد شو.");container.append(note,button(en?"Sign in / create account":"ورود یا ساخت حساب","btn-secondary",()=>navigateTo("register")));return;}
  if(!state.settings?.aiEnabled){const note=$("p","settings-hint",en?"Enable the AI assistant in Settings to continue.":"برای استفاده از دستیارها، قابلیت دستیار هوشمند را در تنظیمات فعال کن.");container.append(note,button(en?"Open Settings":"رفتن به تنظیمات","btn-secondary",()=>navigateTo("settings")));return;}
  const stored=readAIConversations();
  AI_ASSISTANTS.forEach(item=>{if(!Array.isArray(stored[item.id]))stored[item.id]=[];});
  let activeMode="friendly",currentId=null,showHistory=false;
  const modeBar=$("div","ai-assistant-modebar");
  const historyPanel=card(en?"Previous conversations":"گفت‌وگوهای قبلی",null,"ai-history-panel");
  const chat=card(en?"Conversation":"گفت‌وگو",null,"settings-panel");
  const chatTitle=$("h3","ai-chat-title");
  const transcript=$("div","ai-chat-transcript");transcript.setAttribute("aria-live","polite");
  const form=$("form","inline-form"),prompt=$("textarea","form-control");prompt.rows=3;prompt.maxLength=3000;prompt.placeholder=en?"Write your message…":"پیامت را بنویس…";prompt.required=true;
  const send=submitButton(en?"Send":"ارسال","btn-primary");
  const note=$("p","settings-hint",en?"AI may make mistakes. Your chats stay on this device and are not synced to other devices.":"پاسخ‌های AI ممکن است اشتباه باشند. گفت‌وگوها فقط روی همین دستگاه ذخیره می‌شوند و بین دستگاه‌ها همگام‌سازی نمی‌شوند.");
  form.append(field(en?"Your message":"پیامت",prompt),send);
  const newButton=button(en?"New conversation":"گفت‌وگوی جدید","btn-secondary",()=>createConversation());
  const historyButton=button(en?"Previous conversations":"گفت‌وگوهای قبلی","btn-secondary",()=>{showHistory=!showHistory;renderHistory();});
  const toolbar=$("div","ai-assistant-toolbar");toolbar.append(newButton,historyButton);
  function currentAssistant(){return AI_ASSISTANTS.find(x=>x.id===activeMode)||AI_ASSISTANTS[0];}
  function currentConversation(){return stored[activeMode].find(x=>x.id===currentId)||null;}
  function persist(){saveAIConversations(stored);}
  function createConversation(){
    const conversation={id:crypto.randomUUID(),title:en?"New conversation":"گفت‌وگوی جدید",messages:[],updatedAt:new Date().toISOString()};
    stored[activeMode].unshift(conversation);currentId=conversation.id;persist();renderChat();renderHistory();
  }
  function ensureConversation(){if(!currentConversation())createConversation();}
  function renderHistory(){
    historyPanel.replaceChildren($("h3","",en?"Previous conversations":"گفت‌وگوهای قبلی"));
    historyPanel.hidden=!showHistory;
    const entries=stored[activeMode];
    if(!entries.length){historyPanel.append(empty(en?"No conversations yet.":"هنوز گفت‌وگویی ثبت نشده است."));return;}
    entries.forEach(conversation=>{
      const row=$("div","ai-history-row"),open=button(conversation.title|| (en?"Untitled":"بدون عنوان"),"btn-secondary",()=>{currentId=conversation.id;showHistory=false;renderChat();renderHistory();});
      const rename=iconButton("pencil",en?"Rename":"تغییر نام",()=>{const next=window.prompt(en?"Conversation name":"نام گفت‌وگو",conversation.title||"");if(next&&next.trim()){conversation.title=next.trim().slice(0,70);persist();renderHistory();renderChat();}});
      const remove=iconButton("trash-2",en?"Delete":"حذف",()=>{if(!window.confirm(en?"Delete this conversation?":"این گفت‌وگو حذف شود؟"))return;stored[activeMode]=stored[activeMode].filter(x=>x.id!==conversation.id);if(currentId===conversation.id)currentId=null;persist();if(!currentConversation())createConversation();renderHistory();});
      row.append(open,rename,remove);historyPanel.append(row);
    });
  }
  function renderChat(){
    ensureConversation();const conversation=currentConversation();chatTitle.textContent=conversation.title;transcript.replaceChildren();
    if(!conversation.messages.length){const welcome=en?"Hello! Choose a task and I’ll help you with it.":"سلام! موضوعت را بگو تا در همین زمینه کمکت کنم.";const bubble=$("div","ai-message ai-message-assistant",welcome);transcript.append(bubble);}
    conversation.messages.forEach(message=>{const bubble=$("div",message.role==="user"?"ai-message ai-message-user":"ai-message ai-message-assistant",message.content);bubble.style.whiteSpace="pre-wrap";transcript.append(bubble);});
    transcript.scrollTop=transcript.scrollHeight;
  }
  function selectMode(mode){
    activeMode=mode;currentId=stored[mode][0]?.id||null;
    modeBar.querySelectorAll("button").forEach(buttonNode=>buttonNode.classList.toggle("is-active",buttonNode.dataset.mode===mode));
    renderChat();renderHistory();
  }
  AI_ASSISTANTS.forEach(assistant=>{
    const control=button(en?assistant.en:assistant.fa,"btn-secondary",()=>selectMode(assistant.id));
    control.dataset.mode=assistant.id;modeBar.append(control);
  });
  form.addEventListener("submit",async event=>{
    event.preventDefault();const message=prompt.value.trim();if(!message)return;
    ensureConversation();const conversation=currentConversation();prompt.value="";
    const assistant=currentAssistant(),userMessage={role:"user",content:assistant.instruction+"\n\n"+message};
    conversation.messages.push(userMessage);if(conversation.messages.length>10)conversation.messages.splice(0,2);
    conversation.updatedAt=new Date().toISOString();persist();renderChat();
    send.disabled=true;send.textContent=en?"Thinking…":"در حال پاسخ‌گویی…";
    try{
      const section={planning:"tasks",study:"study",analyst:"statistics",writer:"notes"}[activeMode];
      const access=section?buildSectionAIContext(section,getState()):{key:null,context:null};
      const latest=getState().settings||{},includeContext=Boolean(access.key&&latest[access.key]);
      const token=await account.createJWT();if(!token?.jwt)throw new Error("Could not create a secure account token.");
      const messages=conversation.messages.slice(-10).map(item=>({role:item.role,content:item.content}));
      const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token.jwt},body:JSON.stringify({messages,includeContext,context:includeContext?access.context:null,language:en?"en":"fa"})});
      const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||(en?"AI request failed.":"درخواست هوش مصنوعی ناموفق بود."));
      const answer=String(result.reply||"").trim();if(!answer)throw new Error(en?"The AI returned an empty response.":"پاسخ هوش مصنوعی خالی بود.");
      conversation.messages.push({role:"assistant",content:answer});conversation.updatedAt=new Date().toISOString();persist();renderChat();renderHistory();
    }catch(error){conversation.messages.pop();persist();renderChat();const bubble=$("div","ai-message ai-message-assistant",(en?"Connection error: ":"خطا در اتصال: ")+String(error?.message||error));bubble.style.whiteSpace="pre-wrap";transcript.append(bubble);}
    finally{send.disabled=false;send.textContent=en?"Send":"ارسال";prompt.focus();}
  });
  chat.append(chatTitle,transcript,form,note);
  container.append(modeBar,toolbar,historyPanel,chat);
  selectMode(activeMode);
}
function renderDailyScoreTrend(en){
 const records=(getState().dailyReviews||[]).filter(x=>x.date&&Number.isFinite(Number(x.aiScore))&&Number.isFinite(Number(x.selfScore))).slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(-30);
 const panel=card(en?"Daily scores · last 30 rated days":"روند نمره‌های روزانه · ۳۰ روز اخیر",null,"life-dashboard-chart daily-score-chart");
 if(!records.length){panel.append(empty(en?"Your AI and self scores will appear here after you rate a day.":"بعد از ثبت خودارزیابی، نمره‌ی تو و هوش مصنوعی اینجا به‌صورت نمودار نمایش داده می‌شود."));return panel;}
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 360 190");svg.setAttribute("role","img");svg.classList.add("life-line-chart");
 const left=22,right=338,top=18,bottom=142,step=(right-left)/Math.max(1,records.length-1);
 [0,5,10,15,20].forEach(v=>{const y=bottom-v/20*(bottom-top),g=document.createElementNS("http://www.w3.org/2000/svg","line");g.setAttribute("x1",left);g.setAttribute("x2",right);g.setAttribute("y1",y);g.setAttribute("y2",y);g.setAttribute("class","daily-score-grid");svg.append(g);});
 const pointsFor=k=>records.map((r,i)=>({x:records.length===1?180:left+i*step,y:bottom-Math.max(0,Math.min(20,Number(r[k])))/20*(bottom-top)}));
 [["aiScore","daily-score-ai"],["selfScore","daily-score-self"]].forEach(([k,cls])=>{const pts=pointsFor(k),line=document.createElementNS("http://www.w3.org/2000/svg","polyline");line.setAttribute("points",pts.map(p=>p.x+","+p.y).join(" "));line.setAttribute("class",cls);svg.append(line);pts.forEach(p=>{const dot=document.createElementNS("http://www.w3.org/2000/svg","circle");dot.setAttribute("cx",p.x);dot.setAttribute("cy",p.y);dot.setAttribute("r","3.5");dot.setAttribute("class",cls+"-dot");svg.append(dot);});});
 records.forEach((r,i)=>{if(i===0||i===records.length-1||records.length<=7){const d=new Date(r.date+"T12:00:00"),t=document.createElementNS("http://www.w3.org/2000/svg","text");t.setAttribute("x",String(records.length===1?180:left+i*step));t.setAttribute("y","164");t.setAttribute("text-anchor","middle");t.setAttribute("class","life-chart-label");t.textContent=new Intl.DateTimeFormat(en?"en-US":"fa-IR",{month:"numeric",day:"numeric"}).format(d);svg.append(t);}});
 const legend=$("div","daily-score-legend");[[en?"AI score":"نمره هوش مصنوعی","daily-score-ai"],[en?"My score":"نمره خودم","daily-score-self"]].forEach(([label,cls])=>{const item=$("span","daily-score-legend-item"),swatch=$("i",cls);item.append(swatch,$("span","",label));legend.append(item);});
 panel.append(svg,legend,$("p","settings-hint",en?"Text comments are not included.":"متن نظرها ذخیره نمی‌شود؛ فقط دو نمره ثبت می‌شوند."));return panel;
}
function renderStatistics(container){
  const en=getLanguage()==="en",state=getState(),today=new Date();
  const faNum=value=>new Intl.NumberFormat(en?"en-US":"fa-IR").format(value);
  const arrays={
    tasks:state.tasks||[],events:state.events||[],goals:state.goals||[],habits:state.habits||[],
    journal:state.journalEntries||[],mood:state.moodEntries||[],study:state.studySubjects||[],
    transactions:state.transactions||[],books:state.books||[],watchlist:state.watchlist||[],
    notes:state.notes||[],reminders:state.reminders||[],focus:state.focusSessions||[]
  };
  const todayKey=localDayKey(today);
  const todayTasks=arrays.tasks.filter(x=>isTaskForDay(x,todayKey));
  const completedTasks=todayTasks.filter(x=>x.status==="completed").length;
  const activeGoals=arrays.goals.filter(x=>x.status!=="completed").length;
  const completedGoals=arrays.goals.filter(x=>x.status==="completed").length;
  const habitCheckins=arrays.habits.reduce((n,h)=>n+(Array.isArray(h.completedDates)?h.completedDates.length:0),0);
  const studyMinutes=arrays.study.reduce((n,x)=>n+(Number(x.minutes)||0),0)+(state.studySessions||[]).reduce((n,x)=>n+(Number(x.minutes)||Number(x.duration)||0),0);
  const focusMinutes=arrays.focus.reduce((n,x)=>n+(Number(x.minutes)||Number(x.duration)||0),0);
  const monthKey=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0");
  const thisMonth=arrays.transactions.filter(x=>(x.date||x.createdAt||"").slice(0,7)===monthKey);
  const income=thisMonth.filter(x=>x.type==="income").reduce((n,x)=>n+(Number(x.amount)||0),0);
  const expenses=thisMonth.filter(x=>x.type==="expense").reduce((n,x)=>n+(Number(x.amount)||0),0);
  const currency=state.settings?.financeCurrency||"EUR";
  const money=n=>{try{return new Intl.NumberFormat(en?"en-US":"fa-IR",{style:"currency",currency,maximumFractionDigits:0}).format(n);}catch{return faNum(n);}};
  container.append(pageHeading("statistics",en?"A complete picture of your activity across My Planner.":"نمای کلی از فعالیت‌ها و پیشرفتت در تمام بخش‌های My Planner."),renderDailyScoreTrend(en));
  const overview=$("div","stats-grid");
  [
    [en?"Tasks completed today":"وظایف انجام‌شده امروز",completedTasks,en?"of "+todayTasks.length+" tasks today":"از "+faNum(todayTasks.length)+" وظیفه امروز"],
    [en?"Active goals":"هدف‌های فعال",activeGoals,en?completedGoals+" completed":faNum(completedGoals)+" تکمیل‌شده"],
    [en?"Habit check-ins":"ثبت‌های باغ عادت‌ها",habitCheckins,en?arrays.habits.length+" habits":"برای "+faNum(arrays.habits.length)+" عادت"],
    [en?"Study time":"زمان مطالعه",faNum(studyMinutes)+(en?" min":" دقیقه"),en?"Recorded study minutes":"مجموع زمان ثبت‌شده"],
    [en?"Journal entries":"نوشته‌های روزانه",arrays.journal.length,en?"Saved entries":"نوشته ثبت‌شده"],
    [en?"Books in library":"کتاب‌های کتابخانه",arrays.books.length,en?"Saved books":"کتاب ثبت‌شده"],
    [en?"Watchlist titles":"عنوان‌های فهرست تماشا",arrays.watchlist.length,en?"Saved titles":"عنوان ثبت‌شده"],
    [en?"Calendar events":"رویدادهای تقویم",arrays.events.length,en?"All saved events":"رویداد ثبت‌شده"],
    [en?"Focus sessions":"جلسه‌های تمرکز",arrays.focus.length,en?faNum(focusMinutes)+" recorded minutes":faNum(focusMinutes)+" دقیقه ثبت‌شده"],
    [en?"Notes":"یادداشت‌ها",arrays.notes.length,en?"Saved notes":"یادداشت ثبت‌شده"]
  ].forEach(([label,value,detail])=>overview.append(statCard(label,value,detail)));
  container.append(card(en?"Your overall activity":"خلاصه فعالیت کلی",overview,"statistics-overall-card"));
  const taskPanel=card(en?"Task progress":"پیشرفت وظایف",null,"statistics-chart-card");
  const taskPct=todayTasks.length?Math.round(completedTasks/todayTasks.length*100):0;
  const taskTrack=$("div","finance-progress-track"),taskFill=$("span","finance-progress-fill");taskFill.style.width=taskPct+"%";taskTrack.append(taskFill);
  taskPanel.append($("strong","",taskPct+"%"),taskTrack,$("p","settings-hint",en?completedTasks+" completed · "+(todayTasks.length-completedTasks)+" remaining today":faNum(completedTasks)+" انجام‌شده · "+faNum(todayTasks.length-completedTasks)+" باقی‌مانده امروز"));
  const goalPct=arrays.goals.length?Math.round(arrays.goals.reduce((n,g)=>n+Math.max(0,Math.min(100,Number(g.progress)||0)),0)/arrays.goals.length):0;
  const goalTrack=$("div","finance-progress-track"),goalFill=$("span","finance-progress-fill");goalFill.style.width=goalPct+"%";goalTrack.append(goalFill);
  taskPanel.append($("strong","",en?"Average goal progress":"میانگین پیشرفت هدف‌ها"),$("p","settings-hint",goalPct+"%"),goalTrack);
  container.append(taskPanel);
  const financePanel=card(en?"Money snapshot · this month":"خلاصه مالی · این ماه",null,"statistics-chart-card");
  const financeGrid=$("div","stats-grid");
  financeGrid.append(statCard(en?"Income":"درآمد",money(income),en?"This month":"این ماه"),statCard(en?"Expenses":"هزینه",money(expenses),en?"This month":"این ماه"),statCard(en?"Net balance":"مانده خالص",money(income-expenses),en?"Income minus expenses":"درآمد منهای هزینه"));
  financePanel.append(financeGrid);container.append(financePanel);
  const activity=card(en?"Activity · last 7 days":"فعالیت در ۷ روز اخیر",null,"statistics-chart-card");
  const bars=$("div","statistics-bars"),start=new Date(today);start.setHours(12,0,0,0);
  const records=[...arrays.tasks,...arrays.events,...arrays.goals,...arrays.journal,...arrays.mood,...arrays.study,...arrays.transactions,...arrays.books,...arrays.watchlist,...arrays.notes,...arrays.reminders];
  const counts=[];
  for(let i=6;i>=0;i--){
    const day=new Date(start);day.setDate(start.getDate()-i);
    const key=day.getFullYear()+"-"+String(day.getMonth()+1).padStart(2,"0")+"-"+String(day.getDate()).padStart(2,"0");
    let count=records.filter(x=>(x.date||x.createdAt||x.updatedAt||"").slice(0,10)===key).length;
    count+=arrays.habits.reduce((n,h)=>n+(Array.isArray(h.completedDates)&&h.completedDates.includes(key)?1:0),0);
    counts.push({day,count});
  }
  const max=Math.max(1,...counts.map(x=>x.count));
  counts.forEach(item=>{
    const row=$("div","statistics-bar-row");
    const label=$("span","statistics-bar-label",new Intl.DateTimeFormat(en?"en-US":"fa-IR",{weekday:"short"}).format(item.day));
    const track=$("div","statistics-bar-track"),fill=$("span","statistics-bar-fill");fill.style.width=(item.count/max*100)+"%";track.append(fill);
    row.append(label,track,$("strong","statistics-bar-value",faNum(item.count)));bars.append(row);
  });
  activity.append(bars);container.append(activity);
  const catalog=card(en?"Your planner at a glance":"نمای کلی بخش‌های برنامه",null,"statistics-chart-card");
  const categories=[
    [en?"Tasks":"وظایف",arrays.tasks.length],[en?"Events":"رویدادها",arrays.events.length],
    [en?"Goals":"هدف‌ها",arrays.goals.length],[en?"Habits":"عادت‌ها",arrays.habits.length],
    [en?"Study records":"ثبت‌های مطالعه",arrays.study.length],[en?"Transactions":"تراکنش‌ها",arrays.transactions.length],
    [en?"Journal entries":"دفتر روزانه",arrays.journal.length],[en?"Mood check-ins":"ثبت حال",arrays.mood.length],
    [en?"Reminders":"یادآورها",arrays.reminders.length],[en?"Notes":"یادداشت‌ها",arrays.notes.length]
  ];
  const rows=$("div","statistics-bars");
  categories.forEach(([label,count])=>{
    const row=$("div","statistics-bar-row");
    row.append($("span","statistics-bar-label",label));
    const track=$("div","statistics-bar-track"),fill=$("span","statistics-bar-fill");fill.style.width=(count/Math.max(1,...categories.map(x=>x[1]))*100)+"%";track.append(fill);
    row.append(track,$("strong","statistics-bar-value",faNum(count)));rows.append(row);
  });
  catalog.append(rows);container.append(catalog);
}

function renderLifeDashboard(container){
  const en=getLanguage()==="en",s=getState(),today=new Date(),tasks=s.tasks||[],goals=s.goals||[],habits=s.habits||[],events=s.events||[],journal=s.journalEntries||[],mood=s.moodEntries||[],study=s.studySubjects||[],tx=s.transactions||[],books=s.books||[],watch=s.watchlist||[],notes=s.notes||[],reminders=s.reminders||[];
  const n=x=>new Intl.NumberFormat(en?"en-US":"fa-IR").format(x),month=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0"),mt=tx.filter(x=>String(x.date||x.createdAt||"").slice(0,7)===month),income=mt.filter(x=>x.type==="income").reduce((a,x)=>a+(Number(x.amount)||0),0),expense=mt.filter(x=>x.type==="expense").reduce((a,x)=>a+(Number(x.amount)||0),0),currency=s.settings?.financeCurrency||"EUR";
  const money=x=>{try{return new Intl.NumberFormat(en?"en-US":"fa-IR",{style:"currency",currency,maximumFractionDigits:0}).format(x)}catch{return n(x)}};
  const open=tasks.filter(x=>x.status!=="completed").length,done=tasks.length-open,checks=habits.reduce((a,h)=>a+(h.completedDates?.length||0),0),minutes=study.reduce((a,x)=>a+(Number(x.minutes)||0),0)+(s.studySessions||[]).reduce((a,x)=>a+(Number(x.minutes)||Number(x.duration)||0),0);
  container.append(pageHeading("life-dashboard",en?"Your personal overview, based on saved planner data.":"تصویر کلی برنامه‌هایت بر پایه اطلاعات ثبت‌شده در My Planner."),renderDailyScoreTrend(en));
  const stats=$("div","stats-grid");[[en?"Open tasks":"وظایف باز",open,en?"To follow up":"برای پیگیری"],[en?"Completed tasks":"وظایف انجام‌شده",done,en?"All time":"از ابتدا"],[en?"Active goals":"هدف‌های فعال",goals.filter(x=>x.status!=="completed").length,en?"Long-term progress":"پیشرفت بلندمدت"],[en?"Habit check-ins":"ثبت‌های عادت",checks,en?"Completed check-ins":"ثبت‌های انجام‌شده"],[en?"Study time":"زمان مطالعه",n(minutes)+(en?" min":" دقیقه"),en?"Recorded minutes":"دقایق ثبت‌شده"],[en?"Active reminders":"یادآورهای فعال",reminders.filter(x=>x.status!=="archived").length,en?"Saved reminders":"یادآور ثبت‌شده"]].forEach(x=>stats.append(statCard(x[0],x[1],x[2])));
  container.append(card(en?"Today at a glance":"نگاه سریع به برنامه",stats,"life-dashboard-overview"));
  const all=[...tasks,...events,...goals,...journal,...mood,...study,...tx,...books,...watch,...notes,...reminders],days=[];
  for(let i=6;i>=0;i--){const d=new Date(today);d.setHours(12,0,0,0);d.setDate(today.getDate()-i);const key=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");days.push({count:all.filter(x=>String(x.date||x.createdAt||"").slice(0,10)===key).length,label:new Intl.DateTimeFormat(en?"en-US":"fa-IR",{weekday:"short"}).format(d)});}
  const ns="http://www.w3.org/2000/svg",trend=card(en?"Activity trend · last 7 days":"روند فعالیت · ۷ روز اخیر",null,"life-dashboard-chart"),svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 360 170");svg.setAttribute("role","img");svg.classList.add("life-line-chart");
  const max=Math.max(1,...days.map(x=>x.count)),pts=days.map((x,i)=>({x:22+i*52.5,y:124-x.count/max*90})),line=document.createElementNS(ns,"polyline");line.setAttribute("points",pts.map(x=>x.x+","+x.y).join(" "));line.setAttribute("class","life-chart-line");svg.append(line);
  pts.forEach((p,i)=>{const dot=document.createElementNS(ns,"circle");dot.setAttribute("cx",p.x);dot.setAttribute("cy",p.y);dot.setAttribute("r","4");dot.setAttribute("class","life-chart-dot");svg.append(dot);const t=document.createElementNS(ns,"text");t.setAttribute("x",p.x);t.setAttribute("y","150");t.setAttribute("text-anchor","middle");t.setAttribute("class","life-chart-label");t.textContent=days[i].label;svg.append(t)});trend.append(svg,$("p","settings-hint",en?"A count of records dated in each day.":"تعداد مواردی که تاریخ ثبتشان در هر یک از این روزهاست."));container.append(trend);
  const cats=[[en?"Tasks":"وظایف",tasks.length,"#c98fa8"],[en?"Events":"رویدادها",events.length,"#8d79b7"],[en?"Goals":"هدف‌ها",goals.length,"#70b58b"],[en?"Habits":"عادت‌ها",habits.length,"#d6a65d"],[en?"Study":"مطالعه",study.length,"#6fa8c9"],[en?"Finance":"مالی",tx.length,"#bc8bce"],[en?"Journal":"دفتر روزانه",journal.length,"#d88b78"],[en?"Books":"کتابخانه",books.length,"#8da78d"],[en?"Watchlist":"فهرست تماشا",watch.length,"#b2a1d1"],[en?"Notes":"یادداشت‌ها",notes.length,"#a7a7a7"]].filter(x=>x[1]>0),total=cats.reduce((a,x)=>a+x[1],0),pie=card(en?"Your planner mix":"ترکیب بخش‌های پلنر",null,"life-dashboard-chart"),wrap=$("div","life-donut-wrap"),donut=document.createElementNS(ns,"svg");
  donut.setAttribute("viewBox","0 0 120 120");donut.setAttribute("role","img");donut.classList.add("life-donut");let offset=0;const circumference=2*Math.PI*43;
  cats.forEach(x=>{const c=document.createElementNS(ns,"circle");c.setAttribute("cx","60");c.setAttribute("cy","60");c.setAttribute("r","43");c.setAttribute("fill","none");c.setAttribute("stroke",x[2]);c.setAttribute("stroke-width","18");const length=x[1]/total*circumference;c.setAttribute("stroke-dasharray",length+" "+(circumference-length));c.setAttribute("stroke-dashoffset",String(-offset));c.setAttribute("transform","rotate(-90 60 60)");donut.append(c);offset+=length});const center=document.createElementNS(ns,"text");center.setAttribute("x","60");center.setAttribute("y","64");center.setAttribute("text-anchor","middle");center.setAttribute("class","life-donut-total");center.textContent=n(total);donut.append(center);wrap.append(donut);
  const legend=$("div","life-donut-legend");if(!cats.length)legend.append(empty(en?"Charts appear after you add records.":"با ثبت اطلاعات، نمودار اینجا نمایش داده می‌شود."));cats.forEach(x=>{const row=$("div","life-legend-row"),sw=$("i","life-legend-swatch");sw.style.background=x[2];row.append(sw,$("span","",x[0]),$("strong","",n(x[1])));legend.append(row)});wrap.append(legend);pie.append(wrap);container.append(pie);
  const finance=card(en?"Finance · this month":"مدیریت مالی · این ماه",null,"life-dashboard-finance"),fg=$("div","stats-grid");fg.append(statCard(en?"Income":"درآمد",money(income),en?"This month":"این ماه"),statCard(en?"Expenses":"هزینه‌ها",money(expense),en?"This month":"این ماه"),statCard(en?"Balance":"مانده",money(income-expense),en?"Income minus expenses":"درآمد منهای هزینه"));finance.append(fg);container.append(finance);
  const quick=card(en?"Keep moving":"ادامه مسیر",null,"life-dashboard-shortcuts"),actions=$("div","life-dashboard-actions");[["tasks",en?"Tasks":"وظایف"],["calendar",en?"Calendar":"تقویم"],["habit-garden",en?"Habit garden":"باغ عادت‌ها"],["study",en?"Study":"مطالعه"],["finance",en?"Finance":"مدیریت مالی"],["statistics",en?"Statistics":"آمار"]].forEach(x=>actions.append(button(x[1],"btn-secondary",()=>navigateTo(x[0]))));quick.append(actions);container.append(quick);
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
  panel.append($("p","settings-hint",en
    ?"Sign in or create an account using your email address.":"با ایمیلت وارد شو یا حساب جدید بساز."));
  const formArea=$("div","registration-form-area");
  const error=$("p","registration-error","");
  const showError=message=>{error.textContent=message;error.hidden=false;};
  const clearError=()=>{error.textContent="";error.hidden=true;};
  const completeLogin=async user=>{
    if(!user.name && name.value.trim()){
      await account.updateName(name.value.trim());
      user=await account.get();
    }
    setIdentity({
      id:user.$id,
      displayName:user.name||name.value.trim(),
      type:"account",
      authMethod:"email",
      createdAt:new Date().toISOString()
    });
    showToast(en?"Your email was verified and your account is ready.":"ایمیل تأیید شد و حساب کاربری آماده است.");
    navigateTo("home",{replace:true});
  };
  if(!isAppwriteReady){
    showError(en?"The authentication service did not load. Check your connection and reload the app.":"سرویس ورود بارگذاری نشده است. اتصال اینترنت را بررسی و برنامه را دوباره بارگذاری کن.");
  }else{
    const form=$("form","support-form");
    const name=$("input","form-control");
    name.placeholder=en?"Display name":"نام نمایشی";
    name.autocomplete="nickname";
    name.required=true;
    const email=$("input","form-control");
    email.type="email";
    email.placeholder="name@example.com";
    email.autocomplete="email";
    email.required=true;
    form.append(
      field(en?"Display name":"نام نمایشی",name),
      field(en?"Email address":"نشانی ایمیل",email),
      submitButton(en?"Continue with email":"ادامه با ایمیل","btn-primary")
    );
    form.addEventListener("submit",async event=>{
      event.preventDefault();
      clearError();
      const submit=form.querySelector('button[type="submit"]');
      submit.disabled=true;
      submit.textContent=en?"Sending code…":"در حال ارسال کد…";
      try{
        const userId=window.Appwrite?.ID?.unique?.()||crypto.randomUUID();
        const emailToken=await account.createEmailToken({userId,email:email.value.trim()});
        const tokenId=emailToken.$id;
        formArea.replaceChildren();
        const verify=$("form","support-form");
        const code=$("input","form-control");
        code.inputMode="numeric";
        code.autocomplete="one-time-code";
        code.placeholder=en?"Email verification code":"کد ارسال‌شده به ایمیل";
        code.required=true;
        verify.append(
          $("p","settings-hint",en
            ?"Enter the one-time code sent to your email address."
            :"کد یک‌بارمصرف ارسال‌شده به ایمیلت را وارد کن."),
          field(en?"Verification code":"کد تأیید ایمیل",code),
          submitButton(en?"Verify and continue":"تأیید ایمیل و ادامه","btn-primary")
        );
        verify.addEventListener("submit",async ev=>{
          ev.preventDefault();
          const verifyButton=verify.querySelector('button[type="submit"]');
          verifyButton.disabled=true;
          try{
            const user=await account.createSession({tokenId,secret:code.value.trim()}).then(()=>account.get());
            await completeLogin(user);
          }catch(err){
            const message=String(err?.message||"");
            if(/session is active|active session|session.*prohibited/i.test(message)){
              try{
                const current=await account.get();
                if(String(current.email||"").toLowerCase()===email.value.trim().toLowerCase()){
                  await completeLogin(current);
                  return;
                }
                showError(en
                  ?"Another account is already signed in on this browser. Sign it out only if you want to continue with the email you entered."
                  :"در این مرورگر حساب دیگری وارد شده است. فقط اگر می‌خواهی با ایمیل واردشده ادامه بدهی، حساب فعلی را خارج کن.");
                const switchButton=button(en?"Sign out current account and continue":"خروج از حساب فعلی و ادامه","btn-primary",async()=>{
                  switchButton.disabled=true;
                  try{
                    await account.deleteSession({sessionId:"current"});
                    await account.createSession({tokenId,secret:code.value.trim()});
                    const user=await account.get();
                    await completeLogin(user);
                  }catch(switchError){
                    showError((en?"Could not switch account: ":"تعویض حساب انجام نشد: ")+(switchError?.message||"Please check the code and try again."));
                    switchButton.disabled=false;
                  }
                });
                formArea.append(switchButton);
              }catch(sessionError){
                showError((en?"Email verification failed: ":"تأیید ایمیل ناموفق بود: ")+(sessionError?.message||message));
              }
            }else{
              showError((en?"Email verification failed: ":"تأیید ایمیل ناموفق بود: ")+(message||"The code may be invalid or expired."));
            }
            verifyButton.disabled=false;
          }
        });
        formArea.append(verify);
      }catch(err){
        showError((en?"Could not send the email code: ":"ارسال کد ایمیل ناموفق بود: ")+(err?.message||"Check the Appwrite email authentication settings."));
        submit.disabled=false;
        submit.textContent=en?"Continue with email":"ادامه با ایمیل";
      }
    });
    formArea.append(form);
  }
  panel.append(error,formArea,button(en?"Back":"بازگشت","btn-quiet",()=>navigateTo("welcome",{replace:true})));
  error.hidden=!error.textContent;
  container.append(pageHeading("register",""),panel);
}
function renderHelpGuide(container){
  const en=getLanguage()==="en";
  const sections=en?[
    {title:"Start here · How to use this guide",intro:"Choose a section below and follow the steps in order. You can return to this guide at any time using the ⓘ button in the top bar.",steps:["The main navigation contains the planner's work areas. The top row contains quick links such as notifications, settings, archive, trash, support, profile, and this guide.","Most forms work the same way: fill in the fields, then press Save or Add. Required fields must be completed before saving.","If a feature asks for an account or permission, open Settings and check the relevant option."]},
    {title:"Home",intro:"Home is the overview of your day and your planner.",steps:["Open Home from the main navigation to see a short overview of your tasks and progress.","Use the shortcuts or section links to move to the relevant part of the planner.","Home is an overview; add or edit the actual information in its own section."]},
    {title:"Calendar",intro:"Use Calendar to keep dated events and appointments in one place.",steps:["Open Calendar and choose the day you want to view.","Use Add event to enter an event title, date, and time, then save it.","Move between months with the previous and next month controls. Select a day to see its events."]},
    {title:"Tasks",intro:"Tasks are individual things you want to get done.",steps:["Open Tasks and fill in the task title.","Choose a due date. If useful, also choose a preferred time, priority, and estimated duration in minutes.","Press Add. The task appears in the pending list.","When you finish a task, use its status control to mark it completed. You can edit or remove a task from its row controls.","To get an AI schedule suggestion, add your tasks first and press Build my suggested schedule. The assistant considers priorities, dates, durations, and today's calendar events. It only suggests changes; it does not change your tasks automatically."]},
    {title:"Study · Study records and time",intro:"Use Study to keep a record of what you studied and how long you spent.",steps:["Open Study and enter a title for the study session.","Fill in the subject, topic or chapter, study date, number of minutes, and difficulty. Add your notes or paste the lesson text in the content field.","Press Save. The session and its study minutes are added to your records.","The minutes field records how long you studied; it does not start a timer or reserve a future time. For a live countdown, use the Focus section."]},
    {title:"Study · Make and review flashcards / questions",intro:"The study-text tool creates review material from text you provide.",steps:["In Study, scroll to the area called Flashcards from your study text.","Paste or type your lesson text into the large text box. Clear, well-organized notes usually produce better results.","Choose Local flashcards to process the text on this device, or AI flashcard generation for AI-created questions.","For local generation, press Create local flashcards. For AI generation, press Generate flashcards with AI. AI generation requires an account, the AI assistant enabled, and Study access allowed in Settings.","Answer the questions in the review window. Read the choices, select your answer, and move to the next question. At the end, review your result or choose Review again.","If the local method cannot find enough clear facts, add more structured notes and try again."]},
    {title:"Focus",intro:"Focus is the live timer for a focused work or study session.",steps:["Open Focus and choose or enter the session length offered on the page.","Press Start to begin. Use Pause when you need a break and Resume to continue.","Use Restart if you want to begin the current session again. When the timer finishes, the completion message appears.","Use Study's minutes field separately when you want to save how long you studied."]},
    {title:"AI Planner",intro:"The AI Planner is a chat area for planning and other assistant tasks.",steps:["Open AI Planner. Sign in with an email account if the page asks you to do so.","Choose the assistant or type your question in the message field, then send it.","For answers that use planner information, check the AI and data-access permissions in Settings. Only enabled permissions can be used.","AI features need an internet connection. If the assistant cannot answer, check your connection, account, and permissions."]},
    {title:"Reminders and notifications",intro:"Use reminders for things you want to be reminded about.",steps:["Open Reminders and choose Add reminder.","Enter a title, details if needed, date, time, and repeat frequency, then save.","Use the notification controls in Settings to enable or disable notification preferences and choose which kinds of reminders are allowed.","Your browser or device may ask for notification permission. Allow it if you want notifications. Delivery can depend on the app being open and device/browser settings."]},
    {title:"Goals",intro:"Goals help you describe a result you want to reach and track progress.",steps:["Open Goals and add a goal name.","Choose its area, describe what success looks like, and optionally set a deadline.","Enter the next small step and your progress percentage, then save.","Edit the goal as you make progress; change its status to paused or completed when appropriate."]},
    {title:"Journal",intro:"Use the Journal to keep dated notes about your day.",steps:["Open Journal and add a title for the entry.","Choose the date and fill in the prompts, such as your mood, highlight, gratitude, and journal text.","Press Save. Your entry appears in your journal list and can be searched or edited."]},
    {title:"Finance",intro:"Finance helps you record income and expenses and view your budget.",steps:["Open Finance and use the add-transaction form to enter the amount and transaction details.","Choose whether the transaction is income or an expense and select its category and date where those fields are shown.","Save the transaction to update the monthly totals and balance.","Use the budget settings to enter a monthly limit or category limits. The page shows progress against the amounts you enter."]},
    {title:"Habit Garden",intro:"Use Habit Garden to keep track of habits you want to build.",steps:["Open Habit Garden and add a habit with a clear name.","Choose the available schedule or frequency options and save it.","Use the habit's daily control to mark whether you completed it. Check the history or progress shown on the page to follow your consistency."]},
    {title:"Mood & Energy",intro:"This section lets you record how you feel and your energy level.",steps:["Open Mood & Energy and add a check-in.","Choose the date, mood level, and energy level.","Add a short note about what may have influenced your day, then save."]},
    {title:"Bookshelf",intro:"Keep a list of books and track your reading.",steps:["Open Bookshelf and enter the book title.","Optionally add the author, genre, reading status, rating, total pages, current page, and notes.","Press Save. Edit the book as you read and update its status or current page."]},
    {title:"Watchlist",intro:"Keep films, series, and documentaries in one list.",steps:["Open Watchlist and enter the title.","Choose the media type and optionally add genre, viewing status, rating, platform, or notes.","Press Save. Update the status when you start or finish watching."]},
    {title:"Notes",intro:"Use Notes to save information, ideas, and reminders that are not tasks.",steps:["Open Notes and enter a title.","Choose a category and write the note content.","If the form offers the pin option, use it for an important note, then press Save."]},
    {title:"Statistics and Life Dashboard",intro:"These sections summarize information you have already entered.",steps:["Open Statistics to review the available counts, charts, and activity summaries.","Open Life Dashboard for a wider overview of records across planner areas.","If a chart or total is empty, add records in the relevant section first. These pages summarize your data; they are not data-entry forms."]},
    {title:"Settings",intro:"Settings is where you customize the app and manage permissions.",steps:["Open Settings and choose your preferred theme, text size, font, and layout density.","Set the interface language, calendar type, number format, and first day of the week if those options are available.","In the AI area, enable the assistant and only the data permissions you want it to use. Study flashcard generation needs Study access; AI planning needs task access.","In Notifications, choose which reminders are enabled and request browser permission if you want notifications.","Use the backup controls to export or restore your planner data. Read the warning carefully before clearing local data."]},
    {title:"Profile, Support, Archive, and Trash",intro:"These are the account and maintenance tools in the top bar.",steps:["Profile shows the current identity and provides a shortcut to Settings. Guest data is stored on the current device.","Support is where you can submit a suggestion or report a problem using the form shown there.","Archive contains items you have archived. Use Restore to return an item when that option is available.","Trash contains removed items. Restore brings an item back; Delete permanently removes it. Check carefully before permanent deletion."]},
    {title:"Icon guide",intro:"These are the main Lucide icons used across the app. The icon may appear in a different section, but its meaning stays the same.",icons:[
      ["info","Help guide","Open this guide."],["bell","Notifications","Open reminders and notification settings."],["settings","Settings","Customize the app and permissions."],["archive","Archive","Move an item out of its active list without deleting it."],["trash-2","Trash / Delete","Move an item to the trash."],["headset","Support","Open support and feedback."],["user-round","Profile","View your profile."],["house","Home","Go to the home dashboard."],["calendar-days","Calendar","Open the calendar."],["list-checks","Tasks","Open your task list."],["book-heart","Journal","Open your journal."],["target","Goals","Open your goals."],["book-open","Study","Open study records and tools."],["clock","Focus","Open the focus timer."],["wallet","Finance","Open finance records."],["chart-no-axes-column-increasing","Statistics","View statistics."],["sprout","Habit Garden","Open habit tracking."],["pencil","Edit","Change an existing item."],["chevron-left","Next month (English)","Move to the next month in left-to-right English layout."],["chevron-right","Previous month (English)","Move to the previous month in left-to-right English layout."],["chevron-right","ماه قبل در فارسی","رفتن به ماه قبل در چیدمان راست‌به‌چپ."],["chevron-left","ماه بعد در فارسی","رفتن به ماه بعد در چیدمان راست‌به‌چپ."],["calendar-plus","Add event","Create a calendar event."],["check","Complete","Mark a task or habit as completed."],["search","Search","Find saved information."],["pin","Pin","Keep an item easy to find."],["rotate-ccw","Restore","Return an archived or trashed item when available."],["x","Close","Close a dialog or panel."]
    ]},
    {title:"Search and common tips",intro:"A few simple habits make the planner easier to use.",steps:["Use the search icon or search field when you need to find a task, note, event, or other saved item.","If you cannot see a new item, check the section's search text or filters and make sure you pressed Save or Add.","Your information may be stored locally on this device. Export a backup before changing devices or clearing browser data.","The ⓘ button in the top bar always brings you back to this guide."]}
  ]:[
    {title:"از اینجا شروع کن · روش استفاده از راهنما",intro:"هر بخش را از فهرست زیر انتخاب کن و مراحلش را به‌ترتیب بخوان. هر زمان خواستی با دکمه ⓘ در نوار بالای برنامه دوباره به این راهنما برمی‌گردی.",steps:["نوار اصلی برنامه بخش‌های مختلف کار را نشان می‌دهد. ردیف بالای صفحه هم میان‌برهایی مثل اعلان‌ها، تنظیمات، بایگانی، زباله‌دان، پشتیبانی، پروفایل و همین راهنما دارد.","روش بیشتر فرم‌ها شبیه هم است: اطلاعات را وارد کن و در پایان دکمه «ذخیره» یا «افزودن» را بزن. فیلدهای ضروری باید کامل شوند.","اگر بخشی حساب کاربری یا مجوز خاصی خواست، وارد تنظیمات شو و گزینه مربوط را بررسی کن."]},
    {title:"خانه",intro:"خانه نمای کلی از روز و اطلاعات برنامه‌ات است.",steps:["از نوار اصلی وارد خانه شو تا خلاصه‌ای از وظایف و پیشرفتت را ببینی.","از میان‌برها یا پیوندهای بخش‌ها برای رفتن به قسمت موردنظر استفاده کن.","خانه بیشتر برای مشاهده‌ی خلاصه است؛ برای افزودن یا ویرایش اطلاعات، وارد بخش مربوط به همان اطلاعات شو."]},
    {title:"تقویم",intro:"برای ثبت قرارها و رویدادهای تاریخ‌دار از تقویم استفاده کن.",steps:["وارد تقویم شو و روزی را که می‌خواهی ببینی انتخاب کن.","دکمه «افزودن رویداد» را بزن، عنوان، تاریخ و ساعت رویداد را وارد کن و ذخیره کن.","با دکمه‌های ماه قبل و ماه بعد بین ماه‌ها جابه‌جا شو. با انتخاب هر روز، رویدادهای همان روز را می‌بینی."]},
    {title:"وظایف",intro:"وظیفه یعنی کاری که می‌خواهی انجامش بدهی.",steps:["وارد بخش وظایف شو و عنوان کار را بنویس.","موعد انجام را انتخاب کن. اگر لازم است ساعت دلخواه، اولویت و مدت تقریبی انجام کار را هم به دقیقه وارد کن.","دکمه «افزودن» را بزن. وظیفه در فهرست کارهای در انتظار قرار می‌گیرد.","بعد از انجام کار، از کنترل وضعیت همان وظیفه آن را تکمیل‌شده علامت بزن. از دکمه‌های کنار هر ردیف هم برای ویرایش یا حذف استفاده کن.","برای گرفتن برنامه پیشنهادی هوش مصنوعی، ابتدا وظایفت را ثبت کن و دکمه «برنامه پیشنهادی من را بچین» را بزن. دستیار اولویت‌ها، موعدها، مدت کارها و رویدادهای امروز تقویم را بررسی می‌کند؛ اما خودش هیچ وظیفه‌ای را تغییر نمی‌دهد."]},
    {title:"مطالعه · ثبت جلسه و مدت مطالعه",intro:"از بخش مطالعه برای ثبت درس‌هایی که خوانده‌ای و مدت زمانی که صرف کرده‌ای استفاده کن.",steps:["وارد مطالعه شو و برای جلسه مطالعه یک عنوان بنویس.","نام درس، موضوع یا فصل، تاریخ مطالعه، تعداد دقیقه‌ها و میزان سختی را وارد کن. در قسمت محتوا می‌توانی خلاصه یا متن جزوه‌ات را بنویسی یا بچسبانی.","دکمه «ذخیره» را بزن. جلسه و دقیقه‌های مطالعه در سوابق تو ثبت می‌شوند.","فیلد دقیقه‌ها فقط مدت مطالعه را ثبت می‌کند؛ تایمر را روشن نمی‌کند و برای آینده زمان رزرو نمی‌کند. برای شمارش زنده زمان، از بخش تمرکز استفاده کن."]},
    {title:"مطالعه · ساخت و مرور فلش‌کارت و سؤال",intro:"ابزار متن درس از نوشته‌ای که وارد می‌کنی، محتوای تمرینی برای مرور می‌سازد.",steps:["در صفحه مطالعه، کمی پایین‌تر به بخش «فلش‌کارت از متن درس» برو.","متن درس یا جزوه‌ات را در کادر بزرگ وارد کن. متن مرتب و دارای نکته‌ها و تعریف‌های روشن معمولاً نتیجه بهتری می‌دهد.","برای ساخت روی همین دستگاه، «فلش‌کارت‌سازی محلی» را انتخاب کن؛ برای ساخت سؤال با هوش مصنوعی، «فلش‌کارت‌سازی با هوش مصنوعی» را انتخاب کن.","در حالت محلی دکمه «ساخت فلش‌کارت محلی» را بزن. در حالت هوش مصنوعی دکمه «ساخت فلش‌کارت با هوش مصنوعی» را بزن. ساخت با هوش مصنوعی به حساب کاربری، فعال بودن دستیار و مجوز دسترسی به مطالعه در تنظیمات نیاز دارد.","در پنجره مرور به سؤال پاسخ بده، گزینه مناسب را انتخاب کن و به سؤال بعدی برو. در پایان نتیجه را ببین یا «مرور دوباره» را انتخاب کن.","اگر روش محلی نکته کافی پیدا نکرد، متن را کامل‌تر و منظم‌تر کن و دوباره امتحان کن."]},
    {title:"تمرکز",intro:"بخش تمرکز تایمر زنده برای یک بازه کار یا مطالعه است.",steps:["وارد تمرکز شو و مدت جلسه را از گزینه‌های موجود انتخاب یا وارد کن.","برای شروع دکمه «شروع» را بزن. اگر نیاز به استراحت داشتی «مکث» و برای ادامه «ادامه» را بزن.","اگر می‌خواهی همان جلسه را از اول شروع کنی، «شروع مجدد» را انتخاب کن. با پایان زمان، پیام پایان جلسه نمایش داده می‌شود.","اگر فقط می‌خواهی مدت مطالعه‌ات در سوابق ذخیره شود، آن را جداگانه در فیلد دقیقه‌های بخش مطالعه وارد کن."]},
    {title:"برنامه‌ریز هوشمند",intro:"برنامه‌ریز هوشمند فضای گفت‌وگو با دستیارهای هوش مصنوعی است.",steps:["وارد برنامه‌ریز هوشمند شو. اگر صفحه درخواست کرد، با حساب ایمیلی وارد شو.","دستیار موردنظر را انتخاب کن یا پرسشت را در کادر پیام بنویس و ارسال کن.","برای پاسخ‌هایی که از اطلاعات برنامه استفاده می‌کنند، مجوزهای دستیار و دسترسی به داده‌ها را در تنظیمات بررسی کن. دستیار فقط از اطلاعاتی استفاده می‌کند که اجازه داده‌ای.","امکانات هوش مصنوعی به اینترنت نیاز دارند. اگر پاسخی دریافت نکردی، اتصال اینترنت، حساب کاربری و مجوزها را بررسی کن."]},
    {title:"یادآورها و اعلان‌ها",intro:"برای چیزهایی که نمی‌خواهی فراموش کنی از یادآورها استفاده کن.",steps:["وارد یادآورها شو و گزینه افزودن یادآور را انتخاب کن.","عنوان، توضیحات در صورت نیاز، تاریخ، ساعت و نوع تکرار را وارد کن و ذخیره کن.","در تنظیمات اعلان‌ها مشخص کن کدام یادآوری‌ها فعال باشند.","ممکن است مرورگر یا دستگاه برای نمایش اعلان اجازه بخواهد. اگر اعلان می‌خواهی، اجازه بده. نمایش اعلان می‌تواند به باز بودن برنامه و تنظیمات دستگاه یا مرورگر وابسته باشد."]},
    {title:"هدف‌ها",intro:"در هدف‌ها نتیجه‌ای را که می‌خواهی به آن برسی ثبت و پیشرفتش را دنبال کن.",steps:["وارد هدف‌ها شو و نام هدف را بنویس.","حوزه هدف را انتخاب کن، موفقیت را توضیح بده و در صورت نیاز مهلت تعیین کن.","قدم بعدی و درصد پیشرفت را وارد کن و ذخیره کن.","هر وقت پیشرفت کردی هدف را ویرایش کن؛ در صورت نیاز وضعیتش را متوقف یا تکمیل‌شده قرار بده."]},
    {title:"دفتر روزانه",intro:"برای ثبت نوشته‌های روزانه و اتفاق‌های مهم از دفتر روزانه استفاده کن.",steps:["وارد دفتر روزانه شو و برای نوشته‌ات عنوان انتخاب کن.","تاریخ را مشخص کن و بخش‌هایی مثل حال روز، اتفاق خوب، قدردانی و متن نوشته را پر کن.","دکمه ذخیره را بزن. نوشته در فهرست دفتر روزانه قرار می‌گیرد و بعداً می‌توانی آن را جست‌وجو یا ویرایش کنی."]},
    {title:"مدیریت مالی",intro:"در مدیریت مالی درآمدها و هزینه‌ها را ثبت و بودجه را بررسی می‌کنی.",steps:["وارد مدیریت مالی شو و فرم افزودن تراکنش را برای ثبت مبلغ و جزئیات باز کن.","نوع تراکنش را درآمد یا هزینه انتخاب کن و دسته‌بندی و تاریخ را در فیلدهای نمایش‌داده‌شده مشخص کن.","تراکنش را ذخیره کن تا جمع ماهانه و مانده به‌روزرسانی شود.","در تنظیمات بودجه، سقف ماهانه یا محدودیت دسته‌بندی‌ها را وارد کن. صفحه میزان مصرف بودجه را نسبت به مبلغی که تعیین کرده‌ای نشان می‌دهد."]},
    {title:"باغ عادت‌ها",intro:"برای پیگیری عادت‌هایی که می‌خواهی بسازی از باغ عادت‌ها استفاده کن.",steps:["وارد باغ عادت‌ها شو و یک عادت با نام روشن و مشخص اضافه کن.","برنامه یا تناوبی را که در فرم وجود دارد انتخاب کن و ذخیره کن.","از کنترل روزانه همان عادت برای علامت‌زدن انجام آن استفاده کن. سابقه یا روند نمایش‌داده‌شده را برای پیگیری استمرار ببین."]},
    {title:"حال و انرژی",intro:"در این بخش می‌توانی حال و میزان انرژی خودت را ثبت کنی.",steps:["وارد حال و انرژی شو و یک ثبت جدید ایجاد کن.","تاریخ، سطح حال و سطح انرژی را انتخاب کن.","اگر خواستی، یادداشت کوتاهی درباره عامل‌های اثرگذار بنویس و ذخیره کن."]},
    {title:"کتابخانه",intro:"کتاب‌هایت را ثبت کن و وضعیت مطالعه‌شان را دنبال کن.",steps:["وارد کتابخانه شو و عنوان کتاب را بنویس.","در صورت تمایل نویسنده، ژانر، وضعیت مطالعه، امتیاز، تعداد کل صفحه‌ها، صفحه فعلی و یادداشت‌ها را وارد کن.","دکمه ذخیره را بزن. هنگام مطالعه می‌توانی اطلاعات کتاب را ویرایش و وضعیت یا صفحه فعلی را به‌روز کنی."]},
    {title:"فهرست تماشا",intro:"فیلم‌ها، سریال‌ها و مستندهایی را که می‌خواهی ببینی در یک فهرست نگه دار.",steps:["وارد فهرست تماشا شو و عنوان اثر را بنویس.","نوع محتوا را انتخاب کن و در صورت تمایل ژانر، وضعیت تماشا، امتیاز، پلتفرم یا یادداشت را وارد کن.","دکمه ذخیره را بزن. وقتی تماشا را شروع کردی یا به پایان رساندی، وضعیت را به‌روز کن."]},
    {title:"یادداشت‌ها",intro:"برای نگهداری ایده‌ها و اطلاعاتی که وظیفه نیستند از یادداشت‌ها استفاده کن.",steps:["وارد یادداشت‌ها شو و یک عنوان بنویس.","دسته‌بندی را انتخاب کن و متن یادداشت را وارد کن.","اگر گزینه سنجاق‌کردن یادداشت را می‌بینی، برای یادداشت مهم آن را فعال کن و سپس ذخیره را بزن."]},
    {title:"آمار و داشبورد زندگی",intro:"این دو بخش خلاصه‌ای از اطلاعاتی را نشان می‌دهند که قبلاً ثبت کرده‌ای.",steps:["وارد آمار شو تا تعدادها، نمودارها و خلاصه فعالیت‌های موجود را ببینی.","برای دید گسترده‌تر از اطلاعات بخش‌های مختلف، داشبورد زندگی را باز کن.","اگر نمودار یا عددی خالی است، ابتدا در بخش مربوط اطلاعاتی ثبت کن. این صفحه‌ها برای خلاصه‌سازی‌اند، نه ورود اطلاعات."]},
    {title:"تنظیمات",intro:"در تنظیمات ظاهر برنامه و مجوزهای آن را مدیریت می‌کنی.",steps:["وارد تنظیمات شو و پوسته رنگی، اندازه نوشته، فونت و فشردگی چیدمان دلخواهت را انتخاب کن.","در صورت نیاز زبان رابط، نوع تقویم، قالب اعداد و روز آغاز هفته را تغییر بده.","در قسمت دستیار هوشمند، دستیار و فقط مجوزهایی را فعال کن که می‌خواهی. ساخت فلش‌کارت هوش مصنوعی به مجوز مطالعه نیاز دارد؛ برنامه‌ریزی هوشمند به مجوز وظایف نیاز دارد.","در بخش اعلان‌ها، نوع یادآوری‌های مجاز را انتخاب کن و اگر اعلان می‌خواهی مجوز مرورگر را هم بده.","برای نگهداری اطلاعات از دریافت نسخه پشتیبان استفاده کن. پیش از پاک‌کردن اطلاعات محلی، هشدار را کامل بخوان."]},
    {title:"پروفایل، پشتیبانی، بایگانی و زباله‌دان",intro:"این گزینه‌ها ابزارهای حساب کاربری و نگهداری اطلاعات هستند و در نوار بالای برنامه قرار دارند.",steps:["پروفایل هویت فعلی را نشان می‌دهد و میان‌بری به تنظیمات دارد. اطلاعات حساب مهمان روی همین دستگاه نگهداری می‌شود.","در پشتیبانی می‌توانی از فرم موجود برای فرستادن پیشنهاد یا گزارش مشکل استفاده کنی.","بایگانی شامل مواردی است که بایگانی کرده‌ای. اگر گزینه بازیابی وجود دارد، با آن مورد را به فهرست اصلی برگردان.","زباله‌دان موارد حذف‌شده را نگه می‌دارد. بازیابی مورد را برمی‌گرداند؛ حذف همیشگی آن را برای همیشه پاک می‌کند. پیش از حذف همیشگی با دقت بررسی کن."]},
    {title:"راهنمای آیکن‌ها",intro:"این‌ها آیکن‌های اصلی لوسید در بخش‌های مختلف برنامه‌اند. ممکن است آیکن را در صفحه‌ای متفاوت ببینی، اما معنی آن ثابت است.",icons:[
      ["info","راهنما","باز کردن همین راهنما."],["bell","اعلان‌ها","رفتن به یادآورها و تنظیمات اعلان."],["settings","تنظیمات","تغییر ظاهر برنامه و مجوزها."],["archive","بایگانی","خارج کردن یک مورد از فهرست فعال، بدون حذف آن."],["trash-2","زباله‌دان / حذف","انتقال مورد به زباله‌دان."],["headset","پشتیبانی","رفتن به بخش پشتیبانی و ارسال بازخورد."],["user-round","پروفایل","دیدن اطلاعات پروفایل."],["house","خانه","رفتن به نمای کلی خانه."],["calendar-days","تقویم","باز کردن تقویم."],["list-checks","وظایف","رفتن به فهرست وظایف."],["book-heart","دفتر روزانه","باز کردن دفتر روزانه."],["target","هدف‌ها","رفتن به بخش هدف‌ها."],["book-open","مطالعه","باز کردن سوابق و ابزارهای مطالعه."],["clock","تمرکز","باز کردن تایمر تمرکز."],["wallet","مدیریت مالی","رفتن به بخش مالی."],["chart-no-axes-column-increasing","آمار","دیدن آمار و نمودارها."],["sprout","باغ عادت‌ها","باز کردن پیگیری عادت‌ها."],["pencil","ویرایش","تغییر اطلاعات یک مورد ثبت‌شده."],["chevron-right","ماه قبل","رفتن به ماه قبل در چیدمان فارسی."],["chevron-left","ماه بعد","رفتن به ماه بعد در چیدمان فارسی."],["chevron-left","ماه قبل (انگلیسی)","رفتن به ماه قبل در چیدمان انگلیسی."],["chevron-right","ماه بعد (انگلیسی)","رفتن به ماه بعد در چیدمان انگلیسی."],["calendar-plus","افزودن رویداد","ثبت رویداد تازه در تقویم."],["check","تکمیل","علامت‌زدن وظیفه یا عادت به‌عنوان انجام‌شده."],["search","جست‌وجو","پیدا کردن اطلاعات ثبت‌شده."],["pin","سنجاق","ثابت نگه‌داشتن یک مورد مهم."],["rotate-ccw","بازیابی","برگرداندن مورد بایگانی‌شده یا حذف‌شده، در صورت وجود گزینه."],["x","بستن","بستن پنجره یا کادر بازشده."]
    ]},
    {title:"جست‌وجو و چند نکته کاربردی",intro:"چند عادت ساده استفاده از برنامه را راحت‌تر می‌کند.",steps:["برای پیدا کردن وظیفه، یادداشت، رویداد یا مورد ذخیره‌شده از آیکون جست‌وجو یا کادر جست‌وجو استفاده کن.","اگر مورد تازه‌ای را نمی‌بینی، فیلترها و عبارت جست‌وجوی همان بخش را بررسی کن و مطمئن شو دکمه ذخیره یا افزودن را زده‌ای.","ممکن است اطلاعات برنامه فقط روی همین دستگاه ذخیره شوند. پیش از تعویض دستگاه یا پاک‌کردن داده‌های مرورگر، نسخه پشتیبان بگیر.","دکمه ⓘ در نوار بالا همیشه تو را به همین راهنما برمی‌گرداند."]}
  ];
  container.append(pageHeading("help",en?"Learn how to use every part of My Planner.":"آموزش ساده و قدم‌به‌قدم همه بخش‌ها و دکمه‌های برنامه."));
  const intro=card(en?"A guide for first-time users":"راهنمای شروع برای همه",null,"help-guide-intro");
  intro.append($("p","settings-hint",en?"No experience is needed. Open a topic and follow its steps.":"لازم نیست از قبل چیزی بلد باشی. موضوع موردنظرت را باز کن و مرحله‌ها را به‌ترتیب انجام بده."));
  container.append(intro);
  sections.forEach((section,index)=>{
    const details=$("details","help-guide-section");
    if(index===0||section.title.includes("مطالعه"))details.open=index===0;
    const summary=$("summary","help-guide-summary",section.title);
    const body=$("div","help-guide-copy");
    body.append($("p","",section.intro));
    if(section.icons){
      const iconList=$("div","help-icon-list");
      section.icons.forEach(([icon,label,description])=>{
        const item=$("div","help-icon-item");
        const glyph=$("i","help-icon-glyph");glyph.setAttribute("data-lucide",icon);glyph.setAttribute("aria-hidden","true");
        const copy=$("div","help-icon-copy");copy.append($("strong","",label),$("small","",description));
        item.append(glyph,copy);iconList.append(item);
      });
      body.append(iconList);
    }
    if(section.steps){
      const list=$("ol","help-guide-steps");
      section.steps.forEach(step=>list.append($("li","",step)));
      body.append(list);
    }
    details.append(summary,body);container.append(details);
  });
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
  if(page!=="home" && homeClockTimer){clearInterval(homeClockTimer);homeClockTimer=null;}
  const container=document.getElementById("page-container");
  if(!container)return;
  const typography=getState().settings||{};
  applySelectedTypography(typography,getLanguage());
  document.documentElement.style.setProperty("--app-font-size",(typography.fontSize||15)+"px");
  document.documentElement.style.setProperty("--font-scale",String((typography.fontSize||15)/15));
  document.documentElement.dataset.density=typography.layoutDensity||"comfortable";
  document.documentElement.style.fontSize=(typography.fontSize||15)+"px";
  container.replaceChildren();
  const entryPage=["welcome","register"].includes(page);
  document.getElementById("app-header")?.classList.toggle("entry-header-hidden",entryPage);
  document.getElementById("main-navigation")?.classList.toggle("entry-navigation-hidden",entryPage);
  makeHeader(page);
  if(page==="welcome")renderWelcome(container);
  else if(page==="register")renderRegister(container);
  else if(page==="profile")renderProfile(container);
  else if(page==="help")renderHelpGuide(container);
  else if(page==="home")renderHome(container);
  else if(page==="tasks")renderTasks(container);
  else if(page==="reminders")renderReminders(container);
  else if(page==="calendar")renderCalendar(container);
  else if(page==="finance")renderFinance(container);
  else if(page==="focus")renderFocus(container);
  else if(page==="settings")renderSettings(container);
  else if(page==="support")renderSupport(container);
  else if(page==="archive"||page==="trash")renderBucketPage(container,page);
  else if(page==="ai-planner")renderAIPlanner(container);
  else if(page==="statistics")renderStatistics(container);
  else if(page==="habit-garden")renderHabitGarden(container);
  else if(page==="life-dashboard")renderLifeDashboard(container);
  else renderCollection(container,page);
  if(!entryPage && page!=="ai-planner" && page!=="settings" && page!=="help"){
    const suggestion=createSectionAISuggestion(page);
    if(suggestion)container.append(suggestion);
  }
  const dailyReviewCard=page==="help"?null:renderDailyReviewCard();
  if(dailyReviewCard)container.append(dailyReviewCard);
  enhanceSelectControls(container);
  container.querySelectorAll("form button[type=button]").forEach(b=>b.setAttribute("tabindex","-1"));
  localizeRenderedPage(container);
  window.lucide?.createIcons?.();
}


function openSearch(){
  const root=document.getElementById("search-container");
  if(!root)return;
  const closeSearch=()=>{root.replaceChildren();document.body.classList.remove("search-open");};
  const overlay=$("div","search-backdrop");
  const panel=$("section","search-panel");
  const top=$("div","search-top");
  const input=$("input","form-control");input.type="search";input.placeholder=getLanguage()==="en"?"Search tasks, notes, events, and more...":"جستجو در وظایف، یادداشت‌ها، رویدادها و بخش‌های دیگر...";
  const close=button("×","row-remove",closeSearch);
  top.append(input,close);
  const results=$("div","search-results");
  results.append(empty("برای جستجو، عبارتی بنویس."));
  function runSearch(){
    const matches=SearchManager.search(input.value);
    SearchManager.renderResults(results,matches,result=>{
      const route=({events:"calendar",journalEntries:"journal",dailyReviews:"journal",moodEntries:"mood",studySubjects:"study",studySessions:"study",transactions:"finance",books:"bookshelf",supportRequests:"support",habits:"habit-garden",focusSessions:"focus"})[result.collection]||result.collection;
      closeSearch();
      navigateTo(route);
      setTimeout(() => openRecordEditor(result.collection, result.item, route), 80);
    });
  }
  input.addEventListener("input",runSearch);
  overlay.addEventListener("click",event=>{if(event.target===overlay)closeSearch();});
  panel.append(top,results);overlay.append(panel);root.replaceChildren(overlay);document.body.classList.add("search-open");input.focus();
}

function openEditor(page){location.hash="#/fa/"+page;setTimeout(()=>{const input=document.querySelector(".inline-form input");input?.focus();},0);}
function initPages(){
  document.addEventListener("keydown", event => {
    const root = document.getElementById("modal-container");
    const dialog = root?.querySelector(".planner-modal");
    if (!dialog) return;
    if (event.key === "Escape") {
      event.preventDefault();
      root.replaceChildren();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = Array.from(dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(element => element.getClientRects().length);
    if (!focusable.length) {
      event.preventDefault();
      dialog.focus();
      return;
    }
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }, true);
  let validationNoticeQueued = false;
  document.addEventListener("invalid", event => {
    const invalid = event.target;
    if (!(invalid instanceof HTMLElement)) return;
    event.preventDefault();
    if (validationNoticeQueued) return;
    validationNoticeQueued = true;
    const en = getLanguage() === "en";
    showToast(en ? "Please complete the required fields correctly." : "لطفاً فیلدهای ضروری را کامل و درست وارد کن.", "warning");
    invalid.focus?.();
    queueMicrotask(() => { validationNoticeQueued = false; });
  }, true);
  document.addEventListener("submit", event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    const invalid = form.querySelector(":invalid");
    if (!invalid) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const en = getLanguage() === "en";
    showToast(en ? "Please complete the required fields correctly." : "لطفاً فیلدهای ضروری را کامل و درست وارد کن.", "warning");
    invalid.focus?.();
  }, true);
  window.addEventListener("planner:routechange",e=>renderPage(e.detail.page));
  window.addEventListener("planner:datachange",()=>{if(activePage&&!["welcome","register","profile","settings","ai-planner"].includes(activePage))renderPage(activePage);});
  window.addEventListener("planner:languagechange",()=>renderPage(activePage));
  window.addEventListener("planner:searchopen",openSearch);
  window.addEventListener("planner:dailyreviewready",()=>renderPage(activePage));
  if(!window.__myPlannerDailyReviewTimer){
    window.__myPlannerDailyReviewTimer=setInterval(checkDailyAIReview,15000);
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkDailyAIReview();});
  }
  renderPage("home");
  checkDailyAIReview();
}
export { initPages, renderPage };
