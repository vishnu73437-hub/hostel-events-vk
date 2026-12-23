(() => {
"use strict";
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const escapeHtml = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const safeText = (v) => escapeHtml(v);
const storedLang = (() => { try { return localStorage.getItem("hostel5-lang"); } catch { return null; } })();
const storedTheme = (() => { try { return localStorage.getItem("hostel5-theme"); } catch { return null; } })();
const state = {
  lang: storedLang || ((navigator.language || "").toLowerCase().startsWith("ru") ? "ru" : "en"),
  theme: storedTheme || "dark",
  role: "guest",
  category: "All",
  query: "",
  calendarMonth: 0,
  selectedEvent: "winter-social",
  cameraStream: null,
  cameraLoop: false,
  authEmail: "",
  telegramEmailRequested: false,
  mfaChallenge: null,
  mfaSetup: null,
  mfaRecoveryCodes: null,
  registrationCatalogs: {},
  tickets: [],
  certificates: [],
  volunteerShifts: [],
  adminAnalytics: null,
  superAdminProviders: [],
  superAdminProvidersLoading: false,
  superAdminProvidersError: "",
  superAdminLoadErrors: [],
  superAdminSearchQuery: "",
  superAdminSearchResults: null,
  superAdminInvitations: [],
  superAdminInvitationEvents: [],
  eventMediaEventId: "",
  adminEventMedia: [],
  emailTemplates: [],
  emailTemplateEditId: "",
  emailTemplateDraft: null,
  storageBackupId: "",
  storageOutput: "",
  storageBusy: false,
  ticketTransferOpen: "",
  ticketTransferResult: null,
  staffInvitation: null,
  volunteerPermissionEditor: null,
  communityData: {},
  communityCache: {},
  certificateLookups: {},
  adminCommunity: {discussions:[],comments:[]},
  adminCommunityResults: {polls:[],surveys:[]},
  feedbackEvents: [],
  feedbackEditId: "",
  adminFeedback: [],
  adminFeedbackSummaries: [],
  targetedAnnouncements: [],
  publicFeedback: {}
};
const copy = {
en: {
 brand:"KSMU HOSTEL 5", sub:"EVENTS & COMMUNITY", home:"Home", events:"Events", calendar:"Calendar", news:"Announcements", about:"About", signIn:"Sign in", preview:"Preview workspaces", explore:"Explore events", allEvents:"All events", discover:"Find your next moment", heroTitle:"Your campus. Your people. <span class='gradient-text'>Your moment.</span>", heroText:"A shared space for the events, stories and people that make Hostel 5 feel like home. Discover what's happening and be part of it.", featured:"FEATURED EVENT", sample:"SAMPLE", sampleData:"Preview data — no real registrations, payments or attendance are submitted.", featuredTitle:"Hostel 5 Winter Social", featuredDesc:"An evening of music, warm conversations and new connections.", openEvent:"View event", viewAll:"View all events", upcoming:"UPCOMING AT HOSTEL 5", upcomingTitle:"Something to look forward to", upcomingText:"Explore gatherings, workshops and community moments.", categories:"Find your kind of event", all:"All", social:"Social", learning:"Learning", culture:"Culture", cultural:"Cultural", workshops:"Workshops", academic:"Academic", other:"Other", sports:"Sports", community:"Community", calendarTitle:"Save the date", calendarText:"A quick look at the moments coming up.", announcementsTitle:"From the Hostel 5 community", announcementText:"Updates, notes and things worth knowing.", joinTitle:"Your next favourite memory starts here.", joinText:"Find an event, bring a friend and make Hostel 5 feel even more like home.", getStarted:"Get started", footerText:"A welcoming home for the people, ideas and events of KSMU Hostel 5.", discoverEvents:"Discover events", communityLinks:"Community", support:"Support", contact:"Contact", privacy:"Privacy", terms:"Terms", madeFor:"Made for the Hostel 5 community", pageEvents:"Discover events", pageEventsText:"Browse what is happening, find the right date and save a place at the moments that matter.", search:"Search events", date:"Date", availability:"Availability", format:"Format", clear:"Clear filters", results:"events found", empty:"No events match these filters.", clearTry:"Try changing your search or clearing the filters.", list:"List", grid:"Grid", month:"Month", day:"Day", time:"Time", venue:"Venue", category:"Category", organizer:"Organized by", seats:"Places available", free:"Free", from:"From", register:"Register", waitlist:"Join waitlist", closed:"Registration closed", soldOut:"Full", online:"Online", inPerson:"In person", hybrid:"Hybrid", eventAbout:"About this event", schedule:"Schedule", tickets:"Tickets", whatToKnow:"Good to know", cancellation:"Cancellation policy", accessibility:"Accessibility", community:"Community", backEvents:"Back to events", chooseSession:"Choose a session", chooseTicket:"Choose ticket type", quantity:"Quantity", continue:"Continue to registration", noRefund:"Refund policy is set by the organizer and will be shown before confirmation.", registerTitle:"Reserve your place", registerText:"This is a demo checkout. Your details stay in this browser and are not sent to a server.", fullName:"Full name", email:"Email address", phone:"Phone (optional)", hostel:"Hostel / room (optional)", selectSession:"Select a session", selectTicket:"Select a ticket", notes:"Anything the organizer should know? (optional)", consent:"I agree to the event terms and privacy notice.", submitDemo:"Review demo registration", back:"Back", loginTitle:"Welcome back.", loginText:"Sign in to keep your registrations, passes and community updates together.", emailPassword:"Email and password", password:"Password", forgot:"Forgot password?", noAccount:"New to Hostel 5 events?", createAccount:"Create an account", continueGoogle:"Continue with Google", continueTelegram:"Continue with Telegram", or:"OR", authNote:"Telegram identity is verified by a secure server callback when configured. Email/password and Google sessions and account linking remain preview-only.", signUpTitle:"Make yourself at home.", signUpText:"Create one account for your registrations, tickets and community updates.", name:"Your name", confirmPassword:"Confirm password", acceptTerms:"I accept the terms and privacy notice.", createDemo:"Create demo account", alreadyAccount:"Already have an account?", signInLink:"Sign in", forgotTitle:"Reset your password", forgotText:"Enter your email and we will show the recovery experience in preview mode.", sendDemo:"Continue", verifyTitle:"Check your inbox", verifyText:"A verification step would appear here after account creation. This preview does not send email.", resend:"Resend code", myHub:"My hub", workspace:"Workspace", dashboard:"Overview", registrations:"My registrations", myPass:"My passes", payments:"Payments", notifications:"Notifications", profile:"Profile & security", feedback:"Feedback & surveys", volunteerHome:"Volunteer home", scanner:"QR scanner", attendance:"Attendance", organizerHome:"Organizer home", myEvents:"My events", tasks:"Tasks", reports:"Reports", adminHome:"Admin overview", manageEvents:"Events", adminRegistrations:"Registrations", team:"Team & roles", stations:"Stations", adminPayments:"Payments & refunds", communications:"Communications", media:"Media library", certificates:"Certificates", adminFeedback:"Feedback", analytics:"Analytics", settings:"Platform settings", previewMode:"Preview workspace", previewModeText:"Switch between sample workspaces to review the redesigned pages. This does not grant real access.", participant:"Participant", guest:"Guest", volunteer:"Volunteer", organizer:"Organizer", admin:"Administrator", superAdmin:"Super Admin", demoRole:"DEMO VIEW", nextEvent:"Your next event", quickActions:"Quick actions", pending:"Pending", approved:"Approved", waitlisted:"Waitlisted", cancelled:"Cancelled", completed:"Completed", status:"Status", event:"Event", ticket:"Ticket", payment:"Payment", action:"Action", open:"Open", paid:"Paid", unpaid:"Unpaid", noPayments:"No payment activity yet.", noAlerts:"You're all caught up.", upcomingRegistrations:"Upcoming registrations", recentActivity:"Recent activity", passTitle:"Your event pass", passText:"Your QR pass appears after a real registration is approved and any required payment is confirmed.", samplePass:"SAMPLE QR — NOT VALID FOR ENTRY", passCode:"DEMO-H5-2027", download:"Download pass", showAtEntry:"Show this pass at your assigned entry point.", profileTitle:"Profile & security", profileText:"Manage the details associated with your event account.", savedLocally:"Demo changes are saved in this browser only.", volunteerTitle:"Your volunteer shifts", volunteerText:"Event assignments and station details for your volunteer role.", assigned:"Assigned", shift:"Shift", station:"Station", startScan:"Start camera", stopScan:"Stop camera", manualToken:"Or enter a QR token manually", scanToken:"Enter token", verifyScan:"Check demo token", scannerNotice:"Preview mode: camera decoding is local only. No attendance record is created or sent to the live system.", cameraDenied:"Camera access is not available. Use the manual token field instead.", scanReady:"Camera ready. Hold a QR code inside the frame.", scanDecoded:"QR decoded in preview. No check-in was recorded.", attendanceTitle:"Attendance overview", attendanceText:"A sample view of event attendance. Real attendance is only recorded after server verification.", pendingSync:"Pending sync", verified:"Verified", demoScan:"Demo scan", organizerTitle:"Your event workspace", organizerText:"A focused view of the events and tasks assigned to your team.", adminTitle:"Platform at a glance", adminText:"A role-scoped operations overview for Hostel 5 event administrators.", totalEvents:"Published events", registrationsCount:"Registrations", checkedIn:"Checked in", volunteersCount:"Volunteers", capacity:"Capacity", approvals:"Approvals to review", createEvent:"Create event", manage:"Manage", view:"View", edit:"Edit", export:"Export", invite:"Invite member", addStation:"Add station", publish:"Publish", draft:"Draft", archived:"Archived", eventEditor:"Event editor", eventEditorText:"Edit bilingual event details and the schedule in preview mode.", titleEn:"Event title (English)", titleRu:"Event title (Russian)", descriptionEn:"Description (English)", descriptionRu:"Description (Russian)", location:"Venue / location", dateTime:"Date and time", saveDraft:"Save demo draft", tableName:"Name", tableEvent:"Event", tableDate:"Date", tableState:"Status", tableRole:"Role", tableStation:"Station", tableAmount:"Amount", noData:"Nothing to show here yet.", teamTitle:"People who make it happen", teamText:"Sample role assignments. Invitations and permissions are not connected.", stationTitle:"Entry points & stations", stationText:"A view of event entrances, staffing and scan health.", paymentTitle:"Payment overview", communicationTitle:"Messages for your community", communicationText:"Compose public and event-specific announcements in both languages.", mediaTitle:"Event media", mediaText:"A preview of event covers and shared media assets.", certificateTitle:"Certificates", certificateText:"Create and verify participation, winner and volunteer certificates.", feedbackTitle:"Feedback & surveys", analyticsTitle:"Analytics overview", analyticsText:"Illustrative metrics based on sample preview data.", settingTitle:"Platform preferences", settingText:"Preview controls for language, theme, permissions and integrations.", save:"Save changes", cancel:"Cancel", send:"Send preview", create:"Create", details:"Details", viewDetails:"View details", sampleOnly:"Sample data", demoSaved:"Saved in this browser only.", notConnected:"Not connected in preview", connection:"Connection", integrations:"Integrations", security:"Security", language:"Language", theme:"Theme", dark:"Dark", light:"Light", system:"System", highContrast:"High contrast", reduceMotion:"Reduce motion", searchAll:"Search events and community", publicNotices:"Public notices", noticeDate:"Published", noticeTag:"Community update", aboutTitle:"A place to belong.", aboutText:"Hostel 5 is more than a place to stay. It is the people you meet, the ideas you share and the moments you make together.", values:"What brings us together", valueOne:"A connected community", valueOneText:"Meet people across courses, cultures and interests.", valueTwo:"Room to grow", valueTwoText:"Learn from one another through workshops and shared experiences.", valueThree:"Moments worth keeping", valueThreeText:"Celebrate, collaborate and build memories together.", contactTitle:"Get in touch", contactText:"For event support, volunteering and community questions, use the contact channels shared by Hostel 5 administration.", notFound:"We couldn't find that page.", denied:"You don't have access to this page in the current preview role.", offline:"You're offline", expired:"Your session has expired", maintenance:"The platform is under maintenance", goHome:"Back to home", switchRole:"Choose demo workspace", demoOnly:"This is a visual and interaction preview. It does not create accounts, send messages, process payments, publish events or write attendance to the production system.", noLiveData:"Live account, event and attendance data are not connected to this preview.", faq:"Frequently asked questions", help:"Help centre", termsTitle:"Terms & privacy", seeAll:"See all", registrationSteps:"Your event journey", stepOne:"Discover an event", stepOneText:"Browse public events without signing in.", stepTwo:"Reserve your place", stepTwoText:"Sign in and complete the event-specific form.", stepThree:"Get your pass", stepThreeText:"Approved registrations receive a QR pass when eligible.", monthNames:"January,February,March,April,May,June,July,August,September,October,November,December"
},
ru: {
 brand:"ОБЩЕЖИТИЕ № 5 КГМУ", sub:"СОБЫТИЯ И СООБЩЕСТВО", home:"Главная", events:"События", calendar:"Календарь", news:"Объявления", about:"О нас", signIn:"Войти", preview:"Демо-кабинеты", explore:"Смотреть события", allEvents:"Все события", discover:"Найдите своё событие", heroTitle:"Ваш кампус. Ваши люди. <span class='gradient-text'>Ваш момент.</span>", heroText:"Общее пространство для событий, историй и людей, благодаря которым общежитие № 5 становится домом. Узнавайте о планах и участвуйте.", featured:"РЕКОМЕНДУЕМОЕ СОБЫТИЕ", sample:"ПРИМЕР", sampleData:"Демонстрационные данные — реальные регистрации, платежи и посещения не отправляются.", featuredTitle:"Зимняя встреча общежития № 5", featuredDesc:"Вечер музыки, тёплого общения и новых знакомств.", openEvent:"Подробнее", viewAll:"Все события", upcoming:"СКОРО В ОБЩЕЖИТИИ № 5", upcomingTitle:"Впереди много интересного", upcomingText:"Встречи, мастер-классы и события нашего сообщества.", categories:"Выберите событие по интересам", all:"Все", social:"Общение", learning:"Обучение", culture:"Культура", cultural:"Культурные", workshops:"Мастер-классы", academic:"Учебные", other:"Другое", sports:"Спорт", community:"Сообщество", calendarTitle:"Запланируйте дату", calendarText:"Ближайшие события в одном календаре.", announcementsTitle:"Новости сообщества общежития № 5", announcementText:"Обновления, важные заметки и полезная информация.", joinTitle:"Следующее яркое воспоминание начинается здесь.", joinText:"Найдите событие, пригласите друга и сделайте общежитие № 5 ещё уютнее.", getStarted:"Начать", footerText:"Дом для людей, идей и событий общежития № 5 КГМУ.", discoverEvents:"События", communityLinks:"Сообщество", support:"Поддержка", contact:"Контакты", privacy:"Конфиденциальность", terms:"Условия", madeFor:"Создано для сообщества общежития № 5", pageEvents:"Афиша событий", pageEventsText:"Выберите событие, удобную дату и присоединяйтесь к важным моментам.", search:"Поиск событий", date:"Дата", availability:"Наличие мест", format:"Формат", clear:"Сбросить фильтры", results:"событий найдено", empty:"По этим фильтрам событий не найдено.", clearTry:"Измените запрос или сбросьте фильтры.", list:"Список", grid:"Сетка", month:"Месяц", day:"День", time:"Время", venue:"Место", category:"Категория", organizer:"Организатор", seats:"Свободные места", free:"Бесплатно", from:"От", register:"Зарегистрироваться", waitlist:"Лист ожидания", closed:"Регистрация закрыта", soldOut:"Мест нет", online:"Онлайн", inPerson:"Очно", hybrid:"Гибридный формат", eventAbout:"О событии", schedule:"Расписание", tickets:"Билеты", whatToKnow:"Полезная информация", cancellation:"Условия отмены", accessibility:"Доступность", community:"Сообщество", backEvents:"К списку событий", chooseSession:"Выберите сеанс", chooseTicket:"Выберите тип билета", quantity:"Количество", continue:"Продолжить регистрацию", noRefund:"Условия возврата определяет организатор. Они будут показаны перед подтверждением.", registerTitle:"Забронировать место", registerText:"Это демонстрационная регистрация. Данные останутся в браузере и не отправятся на сервер.", fullName:"ФИО", email:"Электронная почта", phone:"Телефон (необязательно)", hostel:"Общежитие / комната (необязательно)", selectSession:"Выберите сеанс", selectTicket:"Выберите билет", notes:"Дополнительная информация организатору (необязательно)", consent:"Я принимаю правила события и уведомление о конфиденциальности.", submitDemo:"Проверить демо-регистрацию", back:"Назад", loginTitle:"С возвращением!", loginText:"Все ваши регистрации, пропуска и новости сообщества — в одном месте.", emailPassword:"Электронная почта и пароль", password:"Пароль", forgot:"Забыли пароль?", noAccount:"Впервые на сайте событий общежития № 5?", createAccount:"Создать аккаунт", continueGoogle:"Продолжить с Google", continueTelegram:"Продолжить с Telegram", or:"ИЛИ", authNote:"Telegram проверяет личность через защищённый серверный callback после настройки. Вход по почте, Google и привязка аккаунта пока доступны только в демо-режиме.", signUpTitle:"Добро пожаловать домой.", signUpText:"Создайте единый аккаунт для регистраций, билетов и новостей.", name:"Ваше имя", confirmPassword:"Повторите пароль", acceptTerms:"Я принимаю условия и уведомление о конфиденциальности.", createDemo:"Создать демо-аккаунт", alreadyAccount:"Уже есть аккаунт?", signInLink:"Войти", forgotTitle:"Восстановление пароля", forgotText:"Введите почту, чтобы посмотреть демонстрационный сценарий восстановления.", sendDemo:"Продолжить", verifyTitle:"Проверьте почту", verifyText:"После создания аккаунта здесь появится этап подтверждения. Демо не отправляет письма.", resend:"Отправить код повторно", myHub:"Мой кабинет", workspace:"Кабинет", dashboard:"Обзор", registrations:"Мои регистрации", myPass:"Мои пропуска", payments:"Платежи", notifications:"Уведомления", profile:"Профиль и безопасность", feedback:"Отзывы и опросы", volunteerHome:"Кабинет волонтёра", scanner:"QR-сканер", attendance:"Посещаемость", organizerHome:"Кабинет организатора", myEvents:"Мои события", tasks:"Задачи", reports:"Отчёты", adminHome:"Обзор администратора", manageEvents:"События", adminRegistrations:"Регистрации", team:"Команда и роли", stations:"Точки входа", adminPayments:"Платежи и возвраты", communications:"Коммуникации", media:"Медиатека", certificates:"Сертификаты", adminFeedback:"Отзывы", analytics:"Аналитика", settings:"Настройки платформы", previewMode:"Демо-кабинет", previewModeText:"Переключайтесь между демонстрационными ролями. Это не предоставляет реальных прав доступа.", participant:"Участник", guest:"Гость", volunteer:"Волонтёр", organizer:"Организатор", admin:"Администратор", superAdmin:"Суперадминистратор", demoRole:"ДЕМО-РЕЖИМ", nextEvent:"Ближайшее событие", quickActions:"Быстрые действия", pending:"На рассмотрении", approved:"Подтверждена", waitlisted:"Лист ожидания", cancelled:"Отменена", completed:"Завершена", status:"Статус", event:"Событие", ticket:"Билет", payment:"Оплата", action:"Действие", open:"Открыто", paid:"Оплачено", unpaid:"Не оплачено", noPayments:"Платежей пока нет.", noAlerts:"Новых уведомлений нет.", upcomingRegistrations:"Предстоящие регистрации", recentActivity:"Последняя активность", passTitle:"Ваш пропуск на событие", passText:"Настоящий QR-пропуск появится после подтверждения регистрации и необходимой оплаты.", samplePass:"ПРИМЕР QR — НЕ ДЕЙСТВУЕТ НА ВХОДЕ", passCode:"DEMO-H5-2027", download:"Скачать пропуск", showAtEntry:"Предъявите пропуск на назначенной точке входа.", profileTitle:"Профиль и безопасность", profileText:"Управляйте данными своего аккаунта событий.", savedLocally:"Демо-изменения сохраняются только в этом браузере.", volunteerTitle:"Ваши смены волонтёра", volunteerText:"Назначенные события, роли и точки работы.", assigned:"Назначено", shift:"Смена", station:"Точка", startScan:"Включить камеру", stopScan:"Остановить камеру", manualToken:"Или введите QR-токен вручную", scanToken:"Введите токен", verifyScan:"Проверить демо-токен", scannerNotice:"Демо-режим: камера распознаёт QR локально. Запись о посещении не создаётся и не отправляется в рабочую систему.", cameraDenied:"Нет доступа к камере. Используйте ручной ввод токена.", scanReady:"Камера готова. Поместите QR-код в рамку.", scanDecoded:"QR распознан в демо-режиме. Посещение не записано.", attendanceTitle:"Обзор посещаемости", attendanceText:"Пример отчёта. Реальное посещение фиксируется только после проверки сервером.", pendingSync:"Ожидает синхронизации", verified:"Проверено", demoScan:"Демо-сканирование", organizerTitle:"Рабочее пространство организатора", organizerText:"Назначенные события и задачи вашей команды.", adminTitle:"Состояние платформы", adminText:"Операционный обзор для администраторов событий общежития № 5.", totalEvents:"Опубликовано событий", registrationsCount:"Регистрации", checkedIn:"Прошли регистрацию входа", volunteersCount:"Волонтёры", capacity:"Вместимость", approvals:"Заявки на рассмотрении", createEvent:"Создать событие", manage:"Управлять", view:"Открыть", edit:"Изменить", export:"Экспорт", invite:"Пригласить участника", addStation:"Добавить точку", publish:"Опубликовать", draft:"Черновик", archived:"В архиве", eventEditor:"Редактор события", eventEditorText:"Редактирование описания на двух языках и расписания в демо-режиме.", titleEn:"Название события (английский)", titleRu:"Название события (русский)", descriptionEn:"Описание (английский)", descriptionRu:"Описание (русский)", location:"Место проведения", dateTime:"Дата и время", saveDraft:"Сохранить демо-черновик", tableName:"Имя", tableEvent:"Событие", tableDate:"Дата", tableState:"Статус", tableRole:"Роль", tableStation:"Точка", tableAmount:"Сумма", noData:"Пока нечего показать.", teamTitle:"Команда организаторов", teamText:"Примеры назначений. Приглашения и права не подключены.", stationTitle:"Точки входа", stationText:"Состояние входов, смен и сканеров.", paymentTitle:"Обзор платежей", communicationTitle:"Сообщения сообществу", communicationText:"Создавайте объявления для всех или участников конкретного события.", mediaTitle:"Материалы событий", mediaText:"Предпросмотр обложек событий и общих материалов.", certificateTitle:"Сертификаты", certificateText:"Сертификаты участника, победителя и волонтёра.", feedbackTitle:"Отзывы и опросы", analyticsTitle:"Обзор аналитики", analyticsText:"Иллюстративные показатели на основе демо-данных.", settingTitle:"Настройки платформы", settingText:"Настройки языка, темы, прав и интеграций в демо-режиме.", save:"Сохранить изменения", cancel:"Отмена", send:"Отправить демо", create:"Создать", details:"Подробности", viewDetails:"Подробнее", sampleOnly:"Демо-данные", demoSaved:"Сохранено только в этом браузере.", notConnected:"Не подключено в демо", connection:"Подключение", integrations:"Интеграции", security:"Безопасность", language:"Язык", theme:"Тема", dark:"Тёмная", light:"Светлая", system:"Системная", highContrast:"Высокая контрастность", reduceMotion:"Уменьшить анимацию", searchAll:"Поиск событий и новостей", publicNotices:"Публичные объявления", noticeDate:"Опубликовано", noticeTag:"Новости сообщества", aboutTitle:"Место, где каждый свой.", aboutText:"Общежитие № 5 — это не только место проживания. Это люди, встречи, идеи и воспоминания, которые мы создаём вместе.", values:"Что нас объединяет", valueOne:"Единое сообщество", valueOneText:"Знакомьтесь со студентами разных курсов, культур и интересов.", valueTwo:"Возможности для роста", valueTwoText:"Учитесь друг у друга на мастер-классах и совместных проектах.", valueThree:"Важные моменты", valueThreeText:"Празднуйте, сотрудничайте и создавайте воспоминания.", contactTitle:"Связаться с нами", contactText:"По вопросам событий, волонтёрства и жизни сообщества обращайтесь к администрации общежития № 5.", notFound:"Страница не найдена.", denied:"В этой демо-роли нет доступа к странице.", offline:"Нет подключения к интернету", expired:"Сессия завершена", maintenance:"Платформа временно недоступна", goHome:"На главную", switchRole:"Выберите демо-кабинет", demoOnly:"Это визуальный и интерактивный предпросмотр. Аккаунты, сообщения, платежи, публикации и посещения в рабочей системе не создаются.", noLiveData:"Реальные аккаунты, события и данные посещаемости не подключены к этому предпросмотру.", faq:"Частые вопросы", help:"Помощь", termsTitle:"Условия и конфиденциальность", seeAll:"Все", registrationSteps:"Как всё устроено", stepOne:"Найдите событие", stepOneText:"Смотрите публичную афишу без входа в аккаунт.", stepTwo:"Забронируйте место", stepTwoText:"Войдите и заполните форму события.", stepThree:"Получите пропуск", stepThreeText:"После подтверждения и оплаты вы получите QR-пропуск.", monthNames:"Январь,Февраль,Март,Апрель,Май,Июнь,Июль,Август,Сентябрь,Октябрь,Ноябрь,Декабрь"
}
};
let events = [];
let eventsLoadState = "loading";
let eventsLoadError = "";
let announcements = [];

const menu = {
 guest:[{label:"workspace",items:[["/me","⌂","dashboard"],["/me/registrations","▤","registrations"],["/me/pass","▦","myPass"],["/me/notifications","♧","notifications"],["/me/profile","◎","profile"]]}],
 volunteer:[{label:"workspace",items:[["/volunteer","⌂","volunteerHome"],["/volunteer/scan","▦","scanner"],["/volunteer/attendance","▤","attendance"]]}],
 admin:[{label:"workspace",items:[["/admin","⌂","adminHome"],["/admin/events","◫","manageEvents"],["/admin/registrations","▤","adminRegistrations"],["/admin/team","♙","team"],["/admin/media","▧","media"],["/admin/communications","✉","communications"],["/admin/email-templates","✉","Email templates"],["/admin/storage","▣","Storage & backups"]]}]
};
const roleHome = {guest:"/me",volunteer:"/volunteer",admin:"/admin"};
const roleName = (role) => t(role === "admin" ? "admin" : role);
function t(key){ return (copy[state.lang] && copy[state.lang][key]) || copy.en[key] || key; }
function local(value){ return typeof value === "object" ? (value[state.lang] || value.en || "") : value; }
function currentRoute(){ return (location.hash.replace(/^#/, "") || (location.pathname==="/login"?"/login":"/")).split("?")[0]; }
function go(path){ location.hash = path; }
function savePref(key,value){ try{localStorage.setItem(key,value);}catch{} }
function header(){
 const p=currentRoute();
 const links=[["/","home"],["/events","events"],["/calendar","calendar"],["/announcements","news"],["/about","about"]];
 return '<div class="demo-ribbon"><strong>✦ '+t("sample")+' MODE</strong>'+t("sampleData")+'</div><header class="topbar"><div class="topbar-inner">'+
 '<a class="brand" href="#/" data-route="/" aria-label="'+t("brand")+'"><span class="brand-mark"><img src="/assets/hostel5-brand.webp" alt="" aria-hidden="true" loading="eager"></span><span><span class="brand-title">'+t("brand")+'</span><span class="brand-sub">'+t("sub")+'</span></span></a>'+
 '<nav class="topnav" aria-label="Main navigation">'+links.map(x=>'<a href="#'+x[0]+'" data-route="'+x[0]+'" class="'+(p===x[0]?'active':'')+'">'+t(x[1])+'</a>').join("")+'</nav>'+
 '<div class="header-actions"><button class="lang-btn" data-action="language" aria-label="Change language">'+(state.lang==="en"?"EN":"RU")+'</button><button class="theme-btn" data-action="theme" aria-label="Change theme">'+(state.theme==="light"?"☼":state.theme==="dark"?"☾":"◐")+'</button><button class="btn btn-ghost btn-small" href="#/me" data-route="/me">'+t("myHub")+'</a><a class="btn btn-primary btn-small" href="#/login" data-route="/login">'+t("signIn")+'</a></div>'+
 '</div></header>';
}
function mobileNav(){
 const p=currentRoute();
 const links=[["/","⌂","home"],["/events","▦","events"],[roleHome[state.role]||"/me","◎","myHub"],["/me/profile","◉","profile"]];
 return links.map(x=>'<a href="#'+x[0]+'" data-route="'+x[0]+'" class="'+(p===x[0]?'active':'')+'"><span>'+x[1]+'</span>'+t(x[2])+'</a>').join("");
}
function footer(){
 return '<footer class="footer"><div class="container"><div class="footer-grid"><div class="footer-brand-col"><a class="brand" href="#/" data-route="/"><span class="brand-mark"><img src="/assets/hostel5-brand.webp" alt="" aria-hidden="true" loading="eager"></span><span><span class="brand-title">'+t("brand")+'</span><span class="brand-sub">'+t("sub")+'</span></span></a><p class="footer-brand" style="margin-top:14px">'+t("footerText")+'</p></div><div><h4>'+t("discoverEvents")+'</h4><a href="#/events" data-route="/events">'+t("allEvents")+'</a><a href="#/calendar" data-route="/calendar">'+t("calendar")+'</a><a href="#/announcements" data-route="/announcements">'+t("news")+'</a></div><div><h4>'+t("communityLinks")+'</h4><a href="#/about" data-route="/about">'+t("about")+'</a><a href="#/volunteer" data-route="/volunteer">'+t("volunteer")+'</a><a href="#/me/feedback" data-route="/me/feedback">'+t("feedback")+'</a></div><div><h4>'+t("support")+'</h4><a href="#/help" data-route="/help">'+t("support")+'</a><a href="#/privacy" data-route="/privacy">'+t("privacy")+'</a><a href="#/terms" data-route="/terms">'+t("terms")+'</a><a href="#/contacts" data-route="/contacts">'+(state.lang==="en"?"Contacts":"Контакты")+'</a></div></div><div class="footer-bottom"><span>© 2026 · '+t("brand")+'</span><span>'+t("madeFor")+'</span></div></div></footer>';
}
function pageShell(content,withFooter=true){
 return '<div class="container page">'+content+'</div>'+(withFooter?footer():"");
}
function pageHead(eyebrow,title,desc,actions=""){
 return '<div class="page-head"><div><div class="eyebrow">'+eyebrow+'</div><h2>'+title+'</h2>'+(desc?'<p class="lead">'+desc+'</p>':"")+'</div>'+(actions?'<div class="toolbar">'+actions+'</div>':"")+'</div>';
}
function eventDateParts(e){
 const d=e.event_date||e.date||"";
 const parsed=d?new Date(d+"T00:00:00"):null;
 const valid=parsed&&!Number.isNaN(parsed.getTime());
 return {date:d,day:valid?String(parsed.getDate()).padStart(2,"0"):"",month:valid?parsed.toLocaleDateString(state.lang==="ru"?"ru-RU":"en-US",{month:"short"}).toUpperCase():""};
}
function eventCard(e){
 const parts=eventDateParts(e),title=local(e.name),desc=local(e.desc);
 const status=e.registration_open===true?'<span class="event-status is-open">'+(state.lang==="en"?"Registration open":"Регистрация открыта")+'</span>':e.registration_open===false?'<span class="event-status is-closed">'+t("closed")+'</span>':'<span class="event-status">'+t("event")+'</span>';
 return '<article class="event-card"><div class="event-card-art"'+(e.cover_image_url?' style="background-image:linear-gradient(180deg,rgba(8,18,30,.08),rgba(8,18,30,.45)),url('+safeText(e.cover_image_url)+');background-size:cover;background-position:center"':'')+'><div class="event-date"><span>'+safeText(parts.month||"")+'</span><strong>'+safeText(parts.day||"—")+'</strong></div>'+(e.cover_image_url?"":'<div class="event-art-mark" aria-hidden="true">05</div>')+status+'</div><div class="event-body"><div class="event-meta-line"><span>'+safeText(parts.date||"")+(e.time?" · "+safeText(e.time):"")+'</span>'+(e.venue?'<span>'+safeText(e.venue)+'</span>':"")+'</div><h3>'+safeText(title)+'</h3><p>'+safeText(desc)+'</p><div class="event-bottom"><span>'+safeText(e.category||t("community"))+'</span><button class="action-link" data-action="open-event" data-id="'+safeText(e.id)+'">'+(state.lang==="en"?"Discover event":"Подробнее")+' ↗</button></div></div></article>';
}
function eventById(id){return events.find(e=>String(e.id)===String(id));}
function renderHome(){
 const cards=events.slice(0,3).map(eventCard).join("");
 const empty=eventsLoadState==="loading"?(state.lang==="en"?"Finding the next moments…":"Ищем ближайшие события…"):eventsLoadState==="error"?(state.lang==="en"?"The event calendar is temporarily unavailable. Please try again shortly.":"Календарь событий временно недоступен. Попробуйте позже."):(state.lang==="en"?"Our next gatherings are taking shape. Check back soon.":"Мы готовим новые встречи. Загляните сюда немного позже.");
 const en=state.lang==="en";
 const eventSection='<section class="container section home-events"><div class="section-head"><div><div class="eyebrow">'+(en?"THE HOSTEL 5 CALENDAR":"КАЛЕНДАРЬ ОБЩЕЖИТИЯ № 5")+'</div><h2>'+(en?"A little something to look forward to.":"То, чего стоит ждать.")+'</h2><p>'+(en?"Find a gathering, discover a new interest or meet someone new.":"Найдите встречу по интересам, откройте новое или познакомьтесь.")+'</p></div><a class="text-link" href="#/events" data-route="/events">'+(en?"Explore all events":"Все события")+' ↗</a></div><div class="event-grid">'+(cards||'<div class="home-empty"><span class="home-empty-mark">05</span><div><b>'+safeText(empty)+'</b><p>'+(en?"Published events will appear here with their date, place and registration details.":"Здесь появятся опубликованные события с датой, местом и условиями участия.")+'</p></div><a class="text-link" href="#/about" data-route="/about">'+(en?"Meet the community":"О сообществе")+' ↗</a></div>')+'</div></section>';
 const values='<section class="container section home-values"><div class="section-head"><div><div class="eyebrow">'+(en?"MORE THAN A PLACE TO STAY":"БОЛЬШЕ, ЧЕМ ПРОСТО МЕСТО")+'</div><h2>'+(en?"The best part is who you share it with.":"Главное — люди рядом.")+'</h2><p>'+(en?"A small community can make room for big ideas, good conversations and lasting memories.":"Даже небольшое сообщество открывает пространство для больших идей, тёплых разговоров и воспоминаний.")+'</p></div></div><div class="value-grid"><article class="value-card"><span>01</span><div class="value-symbol">✳</div><h3>'+(en?"Find your people":"Свои люди")+'</h3><p>'+(en?"Meet neighbours, share interests and feel part of something.":"Знакомьтесь, находите общие интересы и становитесь частью сообщества.")+'</p></article><article class="value-card"><span>02</span><div class="value-symbol">↗</div><h3>'+(en?"Try something new":"Новое рядом")+'</h3><p>'+(en?"From relaxed meetups to ideas worth bringing to life.":"От уютных встреч до идей, которые хочется воплотить.")+'</p></article><article class="value-card"><span>03</span><div class="value-symbol">⌁</div><h3>'+(en?"Make it memorable":"Моменты вместе")+'</h3><p>'+(en?"The moments you remember often start with simply showing up.":"Яркие воспоминания часто начинаются с простого шага — прийти.")+'</p></article></div></section>';
 const community=announcements.length?'<section class="container section home-community"><div class="section-head"><div><div class="eyebrow">'+t("community")+'</div><h2>'+t("announcementsTitle")+'</h2><p>'+t("announcementText")+'</p></div><a class="text-link" href="#/announcements" data-route="/announcements">'+t("seeAll")+' ↗</a></div><div class="split equal">'+announcements.slice(0,2).map(announcementCard).join("")+'</div></section>':"";
 return '<div class="home-wrap"><section class="container hero hero-premium"><div class="hero-copy"><div class="hero-kicker"><span class="hero-kicker-dot"></span>'+(en?"KAZAN · KSMU HOSTEL 5":"КАЗАНЬ · ОБЩЕЖИТИЕ № 5 КГМУ")+'</div><h1>'+(en?'Good things happen <em>when we come together.</em>':'Лучшее случается, <em>когда мы вместе.</em>')+'</h1><p class="lead">'+(en?"Discover the people, gatherings and ideas that make Hostel 5 feel like home. Your next favourite moment could be just around the corner.":"Открывайте людей, встречи и идеи, благодаря которым общежитие № 5 становится домом. Возможно, ваше следующее яркое событие уже близко.")+'</p><div class="hero-actions"><a class="btn btn-primary" href="#/events" data-route="/events">'+(en?"Explore events":"Смотреть события")+' <span>↗</span></a><a class="btn btn-quiet" href="#/about" data-route="/about">'+(en?"Our community":"О нашем сообществе")+'</a></div><div class="hero-footnote"><span class="hero-footnote-line"></span>'+(en?"A shared space for the Hostel 5 community":"Пространство для сообщества общежития № 5")+'</div></div><div class="hero-art hero-art-premium hero-art-photo" aria-label="KSMU Hostel 5 building photograph"><img class="hero-building-image" src="/assets/hostel5-building.webp" alt="KSMU Hostel 5 residential building at dusk" width="320" height="320" fetchpriority="high" decoding="async"><div class="hero-photo-caption"><span>KSMU HOSTEL 5</span><b>'+(en?"A place to belong.":"Место, где свои.")+'</b></div></div></section>'+eventSection+values+community+'<section class="container section home-cta"><div class="home-cta-inner"><div><div class="eyebrow">'+(en?"COME AS YOU ARE":"БУДЬТЕ СОБОЙ")+'</div><h2>'+(en?"There’s a place for you here.":"Здесь есть место для вас.")+'</h2><p>'+(en?"Start with an event. Stay for the people.":"Начните с события. Останьтесь ради людей.")+'</p></div><a class="btn btn-primary" href="#/signup" data-route="/signup">'+(en?"Join the community":"Присоединиться")+' ↗</a></div></section></div>'+footer();
}
function renderMiniCalendar(){
 const names=state.lang==="en"?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]:["Пн","Вт","Ср","Чт","Пт","Сб","Вс"];
 let out=names.map(n=>'<div class="cal-head">'+n+'</div>').join("");
 const today=new Date(), y=today.getFullYear(),m=today.getMonth(), first=new Date(y,m,1).getDay(),shift=(first+6)%7,max=new Date(y,m+1,0).getDate();
 for(let i=0;i<35;i++){const d=i-shift+1,valid=d>0&&d<=max, date=y+"-"+String(m+1).padStart(2,"0")+"-"+String(d).padStart(2,"0"),ev=events.find(e=>e.event_date===date);out+='<div class="cal-cell '+(!valid?"dim":"")+'">'+(valid?d:"")+(valid&&ev?'<span class="cal-event">'+safeText(local(ev.name))+'</span>':"")+'</div>';}
 return out;
}
function filteredPublicEvents(){
 const query=String(state.query||"").trim().toLowerCase();
 const category=String(state.category||"All").trim().toLowerCase();
 const dateMode=String(state.eventDateFilter||"all");
 const availability=String(state.eventAvailabilityFilter||"all");
 const now=new Date();
 const today=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
 return events.filter(event=>{
  const haystack=[local(event.name),local(event.desc),event.venue,event.category].join(" ").toLowerCase();
  const matchesQuery=!query||haystack.includes(query);
  const rawCategory=String(event.category||"").trim().toLowerCase();
  const eventCategory=["social","sports","cultural","workshops","academic","other"].includes(rawCategory)?rawCategory:"other";
  const matchesCategory=category==="all"||eventCategory===category;
  const eventDate=String(event.event_date||"").slice(0,10);
  const matchesDate=dateMode==="all"||(dateMode==="upcoming"&&!!eventDate&&eventDate>=today)||(dateMode==="past"&&!!eventDate&&eventDate<today);
  const matchesAvailability=availability==="all"||(availability==="open"&&event.registration_open===true)||(availability==="closed"&&event.registration_open===false);
  return matchesQuery&&matchesCategory&&matchesDate&&matchesAvailability;
 });
}
function eventResultsEmptyMessage(){
 if(eventsLoadState==="loading")return state.lang==="en"?"Loading published events…":"Загрузка опубликованных событий…";
 if(eventsLoadState==="error")return state.lang==="en"?"The event catalogue is temporarily unavailable. Please try again later.":"Афиша временно недоступна. Попробуйте позже.";
 return state.lang==="en"?"No published events match the selected filters.":"Опубликованных событий по выбранным фильтрам не найдено.";
}
function renderEventResults(list){
 return list.length?list.map(eventCard).join(""):'<div class="empty" style="grid-column:1/-1"><div class="empty-icon">⌕</div><b>'+safeText(eventResultsEmptyMessage())+'</b><p>'+t("clearTry")+'</p></div>';
}
function renderEventsPage(){
 const categories=["social","sports","cultural","workshops","academic","other"];
 const selected=String(state.category||"All").trim().toLowerCase();
 const categoryLabel=category=>{
  if(category==="All")return t("all");
  const key=category.toLowerCase(),translated=t(key);
  return translated===key?category.replace(/[-_]/g," ").replace(/\b\w/g,c=>c.toUpperCase()):translated;
 };
 const chips=["All",...categories].map(category=>{
  const active=selected===category.toLowerCase();
  return '<button class="chip '+(active?"active":"")+'" type="button" data-action="filter-category" data-category="'+safeText(category)+'" aria-pressed="'+(active?"true":"false")+'">'+safeText(categoryLabel(category))+'</button>';
 }).join("");
 const list=filteredPublicEvents();
 return pageShell(pageHead(t("events").toUpperCase(),t("pageEvents"),t("pageEventsText"),'<button class="btn btn-ghost btn-small" data-action="clear-filters">'+t("clear")+'</button>')+
 '<div class="glass panel" style="margin-bottom:14px"><div class="field"><label for="event-search">'+t("search")+'</label><input id="event-search" class="input" type="search" value="'+safeText(state.query)+'" placeholder="'+t("searchAll")+'"></div><div class="field-row"><div class="field"><label for="event-date-filter">'+t("date")+'</label><select class="select" id="event-date-filter"><option value="all" '+((state.eventDateFilter||"all")==="all"?"selected":"")+'>'+(state.lang==="en"?"Any date":"Любая дата")+'</option><option value="upcoming" '+(state.eventDateFilter==="upcoming"?"selected":"")+'>'+(state.lang==="en"?"Upcoming":"Предстоящие")+'</option><option value="past" '+(state.eventDateFilter==="past"?"selected":"")+'>'+(state.lang==="en"?"Past":"Прошедшие")+'</option></select></div><div class="field"><label for="event-availability-filter">'+t("availability")+'</label><select class="select" id="event-availability-filter"><option value="all" '+((state.eventAvailabilityFilter||"all")==="all"?"selected":"")+'>'+t("all")+'</option><option value="open" '+(state.eventAvailabilityFilter==="open"?"selected":"")+'>'+t("open")+'</option><option value="closed" '+(state.eventAvailabilityFilter==="closed"?"selected":"")+'>'+t("closed")+'</option></select></div></div></div>'+
 '<div class="category-row" role="group" aria-label="'+(state.lang==="en"?"Filter events by category":"Фильтр событий по категориям")+'">'+chips+'</div>'+
 '<div class="section-head"><div><div class="eyebrow">'+t("events")+'</div><p id="event-count">'+list.length+' '+t("results")+'</p></div></div><div class="event-grid" id="event-results">'+renderEventResults(list)+'</div>');
}

function announcementCard(a){
 return '<article class="glass panel"><div class="event-meta-line"><span>◷ '+a.date+'</span><span class="badge">'+t("noticeTag")+'</span></div><h3 style="margin:12px 0 8px">'+safeText(local(a.title))+'</h3><p class="muted" style="font-size:11px;line-height:1.75;margin:0">'+safeText(local(a.body))+'</p></article>';
}
function renderAnnouncements(){
 return pageShell(pageHead(t("news").toUpperCase(),t("announcementsTitle"),t("announcementText"))+'<div class="stack">'+announcements.map(announcementCard).join("")+'</div>');
}
function renderHelp(){
 const en=state.lang!=="ru";
 const articles=en?[
  ["Create and verify your account","Register with your name, email address and password. EventHub sends a one-time email verification code. Verify your email before signing in."],
  ["Sign in and recover access","Sign in with your verified email address and password. Use Forgot password to request a recovery code, then enter it and choose a new password."],
  ["Find an event and register","Browse published events, open an event page and choose Register. Sign in when asked; EventHub returns you to the event registration form. Complete the required details and submit once."],
  ["Understand registration status","Pending means the event team has not decided yet. Approved means your place is confirmed. Waitlisted means capacity has been reached and you are in the queue. Rejected and Cancelled registrations do not have an active pass."],
  ["Find and use your QR pass","After an event team approves your registration, open My Hub and choose My Pass. Present the QR code to an authorized check-in volunteer. The scanner verifies the pass with EventHub."],
  ["Cancel a registration","Open My Hub, choose My Registrations and select Cancel beside an eligible registration. The server checks the event start time and invalidates the pass when a cancellation succeeds."],
  ["Notifications and language","Open My Hub → Notifications to review in-app messages and delivery preferences. Use the language control in the website header to switch between English and Russian."]
 ]:[
  ["Создание и подтверждение аккаунта","Зарегистрируйтесь, указав имя, электронную почту и пароль. EventHub отправит одноразовый код подтверждения. Подтвердите адрес почты перед входом."],
  ["Вход и восстановление доступа","Войдите с подтверждённой электронной почтой и паролем. Через ссылку «Забыли пароль?» запросите код восстановления, введите его и задайте новый пароль."],
  ["Поиск события и регистрация","Откройте афишу опубликованных событий, выберите событие и нажмите «Зарегистрироваться». При необходимости войдите в аккаунт — EventHub вернёт вас к форме регистрации. Заполните обязательные поля и отправьте заявку один раз."],
  ["Статус регистрации","«На рассмотрении» означает, что команда события ещё не приняла решение. «Одобрена» означает подтверждённое участие. «Лист ожидания» означает, что свободные места закончились и вы находитесь в очереди. Отклонённая или отменённая заявка не даёт действующего пропуска."],
  ["Где найти QR-пропуск","После одобрения заявки откройте «Мой кабинет» → «Мои пропуска». Покажите QR-код уполномоченному волонтёру на входе. Сканер проверяет пропуск через EventHub."],
  ["Отмена регистрации","Откройте «Мой кабинет» → «Мои регистрации» и нажмите «Отменить» рядом с доступной заявкой. Сервер проверяет время начала события и отзывает пропуск при успешной отмене."],
  ["Уведомления и язык","В разделе «Мой кабинет» → «Уведомления» доступны сообщения и текущие настройки доставки. Переключатель языка находится в шапке сайта."]
 ];
 const cards=articles.map(item=>'<article class="glass panel help-article" data-help-search-term="'+safeText((item[0]+' '+item[1]).toLocaleLowerCase(en?'en':'ru'))+'"><h3>'+safeText(item[0])+'</h3><p class="muted">'+safeText(item[1])+'</p></article>').join("");
 return pageShell(pageHead(en?"HELP CENTRE":"ЦЕНТР ПОМОЩИ",en?"How can we help?":"Чем мы можем помочь?",en?"Search practical guidance for accounts, events, registration and QR passes.":"Найдите ответы об аккаунте, событиях, регистрации и QR-пропусках.")+
  '<div class="glass panel help-search"><label for="help-search">'+(en?"Search help articles":"Поиск по статьям")+'</label><input id="help-search" class="input" type="search" data-help-search placeholder="'+(en?"Search accounts, registration, tickets…":"Поиск: аккаунт, регистрация, билеты…")+'" autocomplete="off"></div>'+
  '<div id="help-articles" class="stack">'+cards+'</div><p id="help-empty" class="notice" hidden>'+(en?"No articles match your search.":"По вашему запросу ничего не найдено.")+'</p>');
}
function renderAbout(){
 return pageShell('<div class="hero" style="padding-top:10px"><div><div class="eyebrow">'+t("about")+'</div><h1>'+t("aboutTitle")+'</h1><p class="lead">'+t("aboutText")+'</p><div class="hero-actions" style="margin-top:22px"><a class="btn btn-primary" href="#/events" data-route="/events">'+t("explore")+' ↗</a></div></div><div class="about-building-wrap"><img class="about-building" src="/assets/hostel5-building.webp" alt="KSMU Hostel 5 residential building" loading="lazy" decoding="async"></div></div><section class="section"><div class="eyebrow">'+t("values")+'</div><div class="event-grid" style="margin-top:18px">'+[['✧','valueOne','valueOneText'],['◎','valueTwo','valueTwoText'],['✦','valueThree','valueThreeText']].map(x=>'<article class="glass panel"><div class="stat-icon" style="margin-bottom:16px">'+x[0]+'</div><h3>'+t(x[1])+'</h3><p class="muted" style="font-size:11px">'+t(x[2])+'</p></article>').join("")+'</div></section><section class="section"><div class="promo-strip"><div><h3>'+t("contactTitle")+'</h3><p>'+t("contactText")+'</p></div><span class="btn btn-ghost">✉ '+(state.lang==="en"?"Contact through official KSMU channels":"Свяжитесь через официальные каналы КГМУ")+'</span></div></section>');
}
function renderCalendar(){
 const dates=events.slice().sort((a,b)=>(a.event_date||"").localeCompare(b.event_date||""));
 return pageShell(pageHead(t("calendar").toUpperCase(),t("calendarTitle"),t("calendarText"))+'<div class="glass panel"><div class="section-head"><h3>'+t("upcomingTitle")+'</h3></div><div class="stack">'+(dates.length?dates.map(e=>{const p=eventDateParts(e);return '<div class="list-item"><div class="avatar">'+safeText(p.day||"•")+'</div><div class="list-main"><b>'+safeText(local(e.name))+'</b><span>'+safeText(e.event_date||"")+' · '+safeText(e.time||"")+' · '+safeText(e.venue||"")+'</span></div><button class="action-link" data-action="open-event" data-id="'+safeText(e.id)+'">'+t("view")+' →</button></div>';}).join(""):'<div class="empty">'+(eventsLoadState==="loading"?(state.lang==="en"?"Loading events…":"Загрузка событий…"):(state.lang==="en"?"No published events yet.":"Пока нет опубликованных событий."))+'</div>')+'</div></div>');
}
function renderEventDetail(id){
 const e=eventById(id||state.selectedEvent);
 if(!e)return pageShell('<div class="glass panel" style="max-width:620px;margin:35px auto;text-align:center"><h2>'+t("notFound")+'</h2><p class="muted">'+(state.lang==="en"?"This event is not in the published catalogue.":"Этого события нет в опубликованной афише.")+'</p><a class="btn btn-primary" href="#/events" data-route="/events">'+t("backEvents")+'</a></div>');
 state.selectedEvent=e.id;
 const title=local(e.name),desc=local(e.desc),date=e.event_date||"",time=e.time||"",venue=e.venue||"";
 const canRegister=e.registration_open===true;
 const gallery=Array.isArray(e.media)?e.media:[];
 const galleryHtml=gallery.length?'<section class="glass panel" style="margin-top:18px"><h3>Event photos</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">'+gallery.map(m=>'<figure style="margin:0"><img src="'+safeText(m.url)+'" alt="'+safeText(state.lang==="ru"?m.alt_ru:m.alt_en)+'" loading="lazy" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px"><figcaption class="tiny">'+safeText(state.lang==="ru"?m.caption_ru:m.caption_en)+'</figcaption></figure>').join("")+'</div></section>':"";
 return pageShell('<div style="margin-bottom:18px"><a class="text-link" href="#/events" data-route="/events">← '+t("backEvents")+'</a></div><div class="hero" style="padding:0 0 28px;grid-template-columns:1fr .8fr"><div><span class="badge '+(canRegister?"success":"warning")+'">● '+(canRegister?t("open"):t("closed"))+'</span><div class="eyebrow" style="margin-top:16px">'+t("events")+'</div><h1 style="font-size:clamp(34px,4.6vw,52px)">'+safeText(title)+'</h1><p class="lead">'+safeText(desc)+'</p><div class="hero-actions"><button class="btn btn-primary" data-action="register-event" data-id="'+safeText(e.id)+'" '+(canRegister?"":"disabled")+'>'+t("register")+' ↗</button><button class="btn btn-ghost" data-action="add-calendar" data-id="'+safeText(e.id)+'">Add to calendar</button><button class="btn btn-ghost" data-action="share">↗ '+(state.lang==="en"?"Share":"Поделиться")+'</button></div></div><div class="featured-card glass" style="transform:none;width:100%"><div class="featured-cover cover-2" style="height:250px"><span class="cover-label">'+t("featured")+'</span></div><div class="featured-info"><div class="featured-topline"><span>'+safeText(date)+'</span><span>'+safeText(time)+'</span></div><h3>'+safeText(title)+'</h3></div></div></div><div class="split"><div class="stack"><article class="glass panel"><h3>'+t("eventAbout")+'</h3><p class="muted" style="font-size:12px;line-height:1.8">'+safeText(desc)+'</p></article></div><aside class="glass panel"><h3>'+t("whatToKnow")+'</h3>'+detailRow("◷",t("date"),date+" · "+time)+detailRow("⌖",t("venue"),venue)+detailRow("♧",t("status"),canRegister?t("open"):t("closed"))+'<div class="notice warning" style="margin-top:17px">'+(state.lang==="en"?"Online registration is not enabled yet. This page displays published event information only.":"Онлайн-регистрация пока не подключена. Здесь отображается только информация об опубликованном событии.")+'</div></aside></div>'+galleryHtml);
}
function detailRow(icon,label,value){return '<div class="list-item"><div class="avatar">'+icon+'</div><div class="list-main"><span>'+label+'</span><b>'+safeText(value)+'</b></div></div>';}
function renderRegistration(id){
 const e=eventById(id||state.selectedEvent);
 return pageShell('<div style="margin-bottom:18px"><a class="text-link" href="#/events/'+e.id+'" data-route="/events/'+e.id+'">← '+t("back")+'</a></div>'+pageHead(t("register").toUpperCase(),t("registerTitle"),t("registerText"))+'<div class="split"><section class="glass panel"><div class="eyebrow">'+t("event")+'</div><h3 style="margin-top:10px">'+safeText(local(e.name))+'</h3><div class="event-meta-line"><span>◷ '+e.date+' · '+e.time+'</span><span>⌖ '+safeText(e.venue)+'</span></div><form id="registration-form" style="margin-top:22px"><div class="field-row"><div class="field"><label>'+t("fullName")+' *</label><input class="input" name="name" required minlength="2" autocomplete="name"></div><div class="field"><label>'+t("email")+' *</label><input class="input" name="email" type="email" required autocomplete="email"></div></div><div class="field-row"><div class="field"><label>'+t("phone")+'</label><input class="input" name="phone" type="tel"></div><div class="field"><label>'+t("hostel")+'</label><input class="input" name="hostel"></div></div><div class="field"><label>'+t("selectSession")+' *</label><select class="select" name="session" required><option value="">—</option>'+e.sessions.map(s=>'<option>'+safeText(s)+'</option>').join("")+'</select></div><div class="field"><label>'+t("selectTicket")+' *</label><select class="select" name="ticket" required><option value="">—</option><option>Standard · '+safeText(e.price)+'</option><option>Community supporter · '+safeText(e.price)+'</option></select></div><div class="field"><label>'+t("notes")+'</label><textarea class="textarea" name="notes"></textarea></div><div class="field"><label style="display:flex;align-items:flex-start;gap:8px"><input type="checkbox" required style="width:16px;min-height:16px;margin:0"> '+t("consent")+'</label></div><button class="btn btn-primary" type="submit">'+t("submitDemo")+' ↗</button></form></section><aside class="stack"><div class="glass panel"><h3>'+t("registrationSteps")+'</h3>'+[['01',"stepOne","stepOneText"],['02',"stepTwo","stepTwoText"],['03',"stepThree","stepThreeText"]].map(x=>'<div class="list-item"><div class="avatar">'+x[0]+'</div><div class="list-main"><b>'+t(x[1])+'</b><span>'+t(x[2])+'</span></div></div>').join("")+'</div><div class="notice warning">'+t("demoOnly")+'</div></aside></div>');
}
function renderAuth(kind){
 const isSignup=kind==="signup",isForgot=kind==="forgot",isVerify=kind==="verify";
 const telegramPendingToken=new URLSearchParams(location.search).get("telegram_pending")||"";
 const isTelegramPending=!!telegramPendingToken;
 const heading=isSignup?t("signUpTitle"):isForgot?t("forgotTitle"):isVerify?t("verifyTitle"):isTelegramPending?"Finish Telegram sign-in":t("loginTitle");
 const desc=isSignup?t("signUpText"):isForgot?t("forgotText"):isVerify?t("verifyText"):isTelegramPending?"Verify your email address to finish creating your EventHub account.":t("loginText");
 let form="";
 if(isTelegramPending) form=state.telegramEmailRequested
  ? '<form data-form="telegram-verify"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="email" value="'+safeText(state.authEmail)+'"></div><div class="field"><label>6-digit email code</label><input class="input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></div><button class="btn btn-primary" style="width:100%" type="submit">Verify email and finish Telegram sign-in</button></form>'
  : '<form data-form="telegram-email"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="email"></div><button class="btn btn-primary" style="width:100%" type="submit">Continue with verified email</button></form>';
 else if(isVerify) form='<form data-form="verify"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="email" value="'+safeText(state.authEmail)+'"></div><div class="field"><label>'+t("scanToken")+'</label><input class="input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required placeholder="000000"></div><button class="btn btn-primary" style="width:100%" type="submit">'+t("resend")+'</button></form>';
 else if(isForgot) form='<form data-form="forgot"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="email"></div><div class="field"><label>'+t("password")+' (new)</label><input class="input" type="password" name="password" minlength="8" autocomplete="new-password" required></div><div class="field"><label>6-digit email code</label><input class="input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></div><button class="btn btn-ghost" type="button" data-action="request-recovery">Send recovery code</button><button class="btn btn-primary" style="width:100%;margin-top:10px" type="submit">Reset password</button></form>';
 else if(isSignup) form='<form data-form="signup"><div class="field"><label>'+t("name")+'</label><input class="input" name="name" required autocomplete="name"></div><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="email"></div><div class="field"><label>'+t("phone")+' (+country code)</label><input class="input" type="tel" name="phone" required autocomplete="tel" placeholder="+7 900 000 00 00"></div><div class="field"><label>'+t("password")+'</label><input class="input" type="password" name="password" minlength="8" required autocomplete="new-password"></div><div class="field"><label>'+t("confirmPassword")+'</label><input class="input" type="password" name="confirm" minlength="8" required></div><div class="field"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" required style="width:16px;min-height:16px;margin:0">'+t("acceptTerms")+'</label></div><button class="btn btn-primary" style="width:100%" type="submit">'+t("createAccount")+'</button></form>';
 else form='<form data-form="login"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="email"></div><div class="field"><label>'+t("password")+'</label><input class="input" type="password" name="password" required autocomplete="current-password"></div><div style="display:flex;justify-content:flex-end;margin:-3px 0 14px"><a class="text-link" href="#/forgot-password" data-route="/forgot-password">'+t("forgot")+'</a></div><button class="btn btn-primary" style="width:100%" type="submit">'+t("signIn")+' ↗</button></form><div style="display:flex;align-items:center;gap:12px;margin:18px 0;color:#7e92b0;font-size:9px"><span style="height:1px;background:var(--line);flex:1"></span>'+t("or")+'<span style="height:1px;background:var(--line);flex:1"></span></div><div class="provider-row"><button class="provider-btn" data-action="google-login">G&nbsp; '+t("continueGoogle")+'</button><button class="provider-btn telegram-provider" data-action="telegram-login">➤&nbsp; '+t("continueTelegram")+'</button></div>';
 if(isSignup) form += '<div style="display:flex;align-items:center;gap:12px;margin:18px 0;color:#7e92b0;font-size:9px"><span style="height:1px;background:var(--line);flex:1"></span>'+t("or")+'<span style="height:1px;background:var(--line);flex:1"></span></div><div class="provider-row"><button class="provider-btn" data-action="google-login">G&nbsp; '+t("continueGoogle")+'</button><button class="provider-btn telegram-provider" data-action="telegram-login">➤&nbsp; '+t("continueTelegram")+'</button></div>';
 return pageShell('<div class="auth-layout"><div class="auth-story"><div class="eyebrow">'+t("brand")+'</div><h1>'+heading+'</h1><p class="lead">'+desc+'</p><div class="auth-extra callout" style="margin-top:22px">'+t("demoOnly")+'</div></div><section class="auth-card glass"><div class="eyebrow">'+t("workspace")+'</div><h2 style="font-size:27px;margin:8px 0 9px">'+heading+'</h2><p class="muted" style="font-size:11px;margin-bottom:22px">'+desc+'</p>'+form+'<p class="muted" style="font-size:10px;text-align:center;margin:18px 0 0">'+(isSignup?t("alreadyAccount"):t("noAccount"))+' <a class="text-link" href="#/'+(isSignup?"login":"signup")+'" data-route="/'+(isSignup?"login":"signup")+'">'+(isSignup?t("signInLink"):t("createAccount"))+'</a></p></section></div>');
}

function qrArt(){
 const cells=[];const seed=([..."KSMUHOSTEL5"].reduce((a,c)=>a+c.charCodeAt(0),0));
 for(let y=0;y<21;y++){for(let x=0;x<21;x++){let finder=(x<7&&y<7)||(x>13&&y<7)||(x<7&&y>13);let on=finder?((x%7===0||y%7===0||(x%7>1&&x%7<5&&y%7>1&&y%7<5))):(((x*13+y*7+seed)%11)<5);if(on)cells.push('<rect x="'+(x+1)+'" y="'+(y+1)+'" width="1" height="1" rx=".08" fill="#102036"/>');}}
 return '<svg viewBox="0 0 23 23" role="img" aria-label="Decorative sample QR code"><rect width="23" height="23" rx="1" fill="#fff"/>'+cells.join("")+'</svg>';
}
function roleSidebar(role,path){
 const groups=menu[role]||menu.participant;
 return '<aside class="sidebar glass">'+groups.map(g=>'<div class="side-label">'+t(g.label)+'</div>'+g.items.map(x=>'<a class="side-link '+(path===x[0]?"active":"")+'" href="#'+x[0]+'" data-route="'+x[0]+'"><span class="side-ico">'+x[1]+'</span>'+t(x[2])+'</a>').join("")).join("")+'</aside>';
}
function roleTitle(role,path){
 const all={guest:{"/me":"dashboard","/me/registrations":"registrations","/me/tickets":"tickets","/me/tickets/accept":"ticketTransfer","/me/pass":"myPass","/me/certificates":"certificates","/me/payments":"payments","/me/notifications":"notifications","/me/profile":"profile","/me/feedback":"feedback"},volunteer:{"/volunteer":"volunteerHome","/volunteer/shifts":"shifts","/volunteer/scan":"scanner","/volunteer/attendance":"attendance"},admin:{"/admin":"adminHome","/admin/control-centre":"Super Admin Control Centre","/admin/events":"manageEvents","/admin/events/new":"eventEditor","/admin/registrations":"adminRegistrations","/admin/tickets":"tickets","/admin/team":"team","/admin/community":"community","/admin/shifts":"shifts","/admin/stations":"stations","/admin/payments":"adminPayments","/admin/communications":"communications","/admin/media":"media","/admin/email-templates":"Email templates","/admin/certificates":"certificates","/admin/feedback":"adminFeedback","/admin/analytics":"analytics","/admin/settings":"settings","/admin/storage":"Storage & backups"}};
 return t(((all[role]||{})[path])||"workspace");
}
function workspaceLayout(role,path,content){
 const en=state.lang==="en";
 const desc=role==="guest"?(en?"Your registrations, tickets and account updates.":"Ваши регистрации, билеты и обновления аккаунта."):role==="volunteer"?t("volunteerText"):role==="organizer"?t("organizerText"):en?"Manage events, registrations, attendance, support and platform operations.":"Управляйте мероприятиями, регистрациями, посещаемостью, поддержкой и работой платформы.";
 const label=role==="guest"?(en?"MY EVENTHUB":"МОЙ EVENTHUB"):role==="volunteer"?(en?"VOLUNTEER WORKSPACE":"КАБИНЕТ ВОЛОНТЁРА"):(en?"ADMIN WORKSPACE":"КАБИНЕТ АДМИНИСТРАТОРА");
 return '<div class="container page"><div class="workspace">'+roleSidebar(role,path)+'<div class="workspace-main"><div class="workspace-head"><div><div class="eyebrow">KSMU HOSTEL 5 · '+label+'</div><h2>'+roleTitle(role,path)+'</h2><p>'+desc+'</p></div></div>'+content+'</div></div></div>'+footer();
}
function statCard(label,value,foot,icon){
 return '<article class="stat glass"><div style="display:flex;justify-content:space-between;align-items:center"><span class="stat-label">'+label+'</span><span class="stat-icon">'+icon+'</span></div><div class="stat-value">'+value+'</div><div class="stat-foot">'+foot+'</div></article>';
}
function table(headers,rows){
 return '<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
}
function workspaceParticipant(path){
 const rows=state.registrations||[];
 const count=status=>rows.filter(r=>r.status===status).length;
 if(path==="/me"){
  const next=rows.find(r=>r.status==="approved"||r.status==="pending");
  return '<div class="stats">'+statCard(t("registrations"),String(rows.length),"Live account registrations","▤")+statCard(t("pending"),String(count("pending")),"Awaiting event team","◷")+statCard(t("myPass"),String((state.passes||[]).length),"Approved passes","▦")+statCard(t("notifications"),String((state.inbox||[]).filter(n=>!n.read_at).length),"Unread inbox items","♧")+'</div><div class="split"><div class="stack"><article class="glass panel"><div class="panel-head"><h3>My next registration</h3>'+ (next?publicStatus(next.status):"")+'</div>'+(next?'<h2>'+safeText(next.title_en||next.event_name||("Event #"+next.event_id))+'</h2><p class="muted">'+safeText([next.event_date,next.event_time,next.venue].filter(Boolean).join(" · "))+'</p>':'<p class="muted">You have no registrations yet. Explore the published events to get started.</p>')+'<a class="btn btn-primary btn-small" href="#/events" data-route="/events">Explore events</a></article><article class="glass panel"><div class="panel-head"><h3>Recent registrations</h3><a class="text-link" href="#/me/registrations" data-route="/me/registrations">View all →</a></div>'+(rows.length?table(["Event","Date","Status"],rows.slice(0,5).map(r=>[safeText(r.title_en||r.event_name||("Event #"+r.event_id)),safeText(r.event_date||"—"),publicStatus(r.status)])):'<p class="muted">No registrations yet.</p>')+'</article></div><div class="stack"><article class="glass panel"><h3>Quick actions</h3><a class="side-link" href="#/me/pass" data-route="/me/pass">▦ My passes</a><a class="side-link" href="#/me/notifications" data-route="/me/notifications">♧ Notifications</a><a class="side-link" href="#/me/sessions" data-route="/me/sessions">⌁ Account sessions</a><a class="side-link" href="#/me/profile" data-route="/me/profile">◎ Profile</a></article><article class="glass panel"><h3>Account</h3><p class="muted">'+safeText(state.account?.email||"")+'</p><p class="tiny">Your registration and pass information is loaded from the production account API.</p></article></div></div>';
 }
 if(path==="/me/registrations"){
  const data=rows.map(r=>[safeText(r.title_en||r.event_name||("Event #"+r.event_id)),safeText(r.event_date||"—"),safeText(r.ticket_type_name||"Standard"),publicStatus(r.status),r.status==="approved"?'<a class="text-link" href="#/me/pass" data-route="/me/pass">View pass →</a>':"—"]);
  return pageHead(t("registrations").toUpperCase(),t("registrations"),"Your current and previous event registrations.")+'<div class="glass panel">'+(data.length?table(["Event","Date","Ticket","Status","Pass"],data):'<p class="muted">No registrations yet. Your real registrations will appear here after you apply for an event.</p>')+'</div>';
 }
 if(path==="/me/pass"){
  const passes=state.passes||[];
  const cards=passes.map(p=>'<article class="glass panel pass-preview"><div><span class="badge success">Approved</span><h2>'+safeText(p.title_en||("Event #"+p.eventId))+'</h2><p class="muted">'+safeText([p.event_date,p.event_time,p.venue].filter(Boolean).join(" · "))+'</p><b>'+safeText(p.passCode||"")+'</b><p class="tiny">This QR credential is signed and validated by the Cloudflare API.</p><button class="btn btn-ghost btn-small" data-action="download-pass" data-id="'+safeText(p.id)+'">Download QR</button></div><div class="qr-placeholder">'+(window.createHostel5QR?'<img alt="Signed event pass QR code" width="180" height="180" src="'+window.createHostel5QR(p.qrToken)+'">':"QR unavailable")+'</div></article>').join("");
  return pageHead(t("myPass").toUpperCase(),t("myPass"),"Only approved registrations have active passes.")+(cards||'<div class="glass panel"><p class="muted">You have no approved passes yet. A pass will appear here after an event organiser approves your registration.</p></div>');
 }
 if(path==="/me/notifications"){
  const items=state.inbox||[],pref=state.notificationPreferences||{email_enabled:1,inbox_enabled:1,reminders_enabled:1};
  const inbox='<div class="glass panel">'+(items.length?items.map(n=>'<div class="list-item"><div class="avatar">♧</div><div class="list-main"><b>'+safeText(n.title)+'</b><span>'+safeText(n.body)+'</span><span class="tiny">'+displayDateTime(n.created_at)+'</span></div>'+(n.read_at?'<span class="badge">Read</span>':'<button class="btn btn-ghost btn-small" data-action="mark-notification-read" data-id="'+safeText(n.id)+'">Mark read</button>')+'</div>').join(""):'<p class="muted">Your inbox is empty. Registration updates and event reminders will appear here.</p>')+'</div>';
  const prefs='<form class="glass panel" data-form="notification-preferences"><h3>Delivery preferences</h3>'+[["email_enabled","Email notifications"],["inbox_enabled","In-app inbox"],["reminders_enabled","Event reminders"]].map(([key,label])=>'<div class="field"><label><input type="checkbox" name="'+key+'" value="true" '+(Number(pref[key])===1?"checked":"")+'> '+label+'</label></div>').join("")+'<button class="btn btn-primary" type="submit">Save preferences</button></form>';
  return pageHead(t("notifications").toUpperCase(),t("notifications"),"Your account notification inbox and delivery settings.")+'<div class="split"><div>'+inbox+'</div>'+prefs+'</div>';
 }
 if(path==="/me/sessions"){
  const sessions=state.sessions||[];
  return pageHead("SECURITY","Active sessions","Manage devices and sessions connected to your account.")+'<div class="glass panel">'+(sessions.length?table(["Session","Last active","Expires",""],sessions.map(s=>[s.current?"Current session":"Other session",safeText(s.last_seen_at||s.created_at),safeText(s.expires_at),s.current?"Current":'<button class="btn btn-ghost btn-small" data-action="revoke-session" data-id="'+safeText(s.id)+'">Revoke</button>'])):'<p class="muted">No other active sessions.</p>')+'<button class="btn btn-danger btn-small" data-action="revoke-other-sessions">Sign out other devices</button></div>';
 }
 if(path==="/me/payments"){
  return pageHead(t("payments").toUpperCase(),t("payments"),"Online payment processing has not been enabled.")+'<div class="notice warning">No card payments or refunds are currently available. Do not send payment details through this website.</div>';
 }
 if(path==="/me/profile"){
  return pageHead(t("profile").toUpperCase(),t("profile"),"Your verified EventHub account details.")+'<div class="glass panel"><p><b>Name:</b> '+safeText(state.account?.fullName||"Not set")+'</p><p><b>Email:</b> '+safeText(state.account?.email||"")+'</p><p><b>Phone:</b> '+safeText(state.account?.phone||"Not set")+'</p><p class="tiny">Profile updates are saved through the Cloudflare account API.</p></div>';
 }
 return pageHead(t("feedback").toUpperCase(),t("feedback"),"Event feedback and surveys.")+'<div class="glass panel"><p class="muted">Surveys published for events you attend will be available from the event page.</p></div>';
}

function workspaceVolunteer(path){
 if(path==="/volunteer"){
  return '<div class="stats">'+statCard(t("assigned"),"02",t("sampleOnly"),"♙")+statCard(t("shift"),"04h",t("sampleOnly"),"◷")+statCard(t("station"),"02",t("sampleOnly"),"▦")+statCard(t("pendingSync"),"01",t("sampleOnly"),"⌁")+'</div><div class="split"><div class="stack"><article class="glass panel"><div class="panel-head"><h3>'+t("volunteerTitle")+'</h3><span class="badge success">'+t("assigned")+'</span></div><h3>'+t("featuredTitle")+'</h3><div class="event-meta-line">23 JAN 2027 · 17:30–21:30</div><div class="list-item"><div class="avatar">01</div><div class="list-main"><b>'+t("station")+' 1 · Main entrance</b><span>'+t("shift")+' · Entry support</span></div><span class="badge success">'+t("assigned")+'</span></div><div class="toolbar"><a href="#/volunteer/scan" class="btn btn-primary btn-small" data-route="/volunteer/scan">'+t("scanner")+' ↗</a><a href="#/volunteer/attendance" class="btn btn-ghost btn-small" data-route="/volunteer/attendance">'+t("attendance")+'</a></div></article></div><div class="stack"><article class="glass panel"><h3>'+t("quickActions")+'</h3><a class="side-link" href="#/volunteer/scan" data-route="/volunteer/scan">▦ '+t("startScan")+'</a><a class="side-link" href="#/volunteer/attendance" data-route="/volunteer/attendance">▤ '+t("attendance")+'</a></article><div class="notice warning">'+t("scannerNotice")+'</div></div></div>';
 }
 if(path==="/volunteer/scan"){
  return pageHead(t("scanner").toUpperCase(),t("scanner"),t("scannerNotice"))+'<div class="scanner-layout"><div class="stack"><div class="camera-box" id="camera-box"><video id="camera-video" autoplay muted playsinline></video><div class="scan-frame"></div><div class="camera-note" id="camera-note">'+t("cameraDenied")+'</div></div><div class="toolbar"><button class="btn btn-primary" data-action="camera-start">◉ '+t("startScan")+'</button><button class="btn btn-ghost" data-action="camera-stop">'+t("stopScan")+'</button></div></div><div class="stack"><div class="glass panel"><h3>'+t("manualToken")+'</h3><form id="manual-scan"><div class="field"><label>'+t("scanToken")+'</label><input class="input" name="token" placeholder="H5-DEMO-0001" required></div><button class="btn btn-primary" type="submit">'+t("verifyScan")+'</button></form><div id="scan-result" style="margin-top:13px"></div></div><div class="notice warning">'+t("scannerNotice")+'</div><div class="glass panel"><div class="panel-head"><h3>'+t("event")+'</h3><span class="badge">'+t("sampleOnly")+'</span></div><b style="font-size:12px">'+t("featuredTitle")+'</b><p class="muted" style="font-size:10px;margin:6px 0 0">Station 1 · Main entrance · 23 Jan 2027</p></div></div></div>';
 }
 return pageHead(t("attendance").toUpperCase(),t("attendanceTitle"),t("attendanceText"))+'<div class="stats">'+statCard(t("verified"),"84","Sample count","✓")+statCard(t("pendingSync"),"03","Not server confirmed","⌁")+statCard(t("station"),"02","Assigned","▦")+statCard("Duplicate scans","02","Flagged by system","!")+'</div><div class="glass panel">'+table([t("tableName"),t("event"),t("tableDate"),t("status"),t("tableStation")],[["Jamie K.","Winter Social","18:32",'<span class="badge success">'+t("verified")+'</span>',"Main entrance"],["Sam R.","Winter Social","18:34",'<span class="badge success">'+t("verified")+'</span>',"Main entrance"],["Taylor M.","Winter Social","18:38",'<span class="badge warning">'+t("pendingSync")+'</span>',"Side entrance"]])+'</div>';
}
function workspaceOrganizer(path){
 if(path==="/organizer"){
  return '<div class="stats">'+statCard(t("myEvents"),"03","Assigned events","◫")+statCard(t("registrationsCount"),"248","Across assigned events","▤")+statCard(t("volunteersCount"),"18","Assigned to events","♙")+statCard(t("tasks"),"05","2 due soon","☷")+'</div><div class="split"><div class="glass panel"><div class="panel-head"><h3>'+t("myEvents")+'</h3><a class="text-link" href="#/organizer/events" data-route="/organizer/events">'+t("seeAll")+' →</a></div>'+events.slice(0,3).map(e=>'<div class="list-item"><div class="avatar">'+e.day+'</div><div class="list-main"><b>'+safeText(local(e.name))+'</b><span>'+e.date+' · '+e.time+'</span></div><span class="badge '+(e.status==="Full"?"warning":"success")+'">'+(e.status==="Full"?t("soldOut"):t("open"))+'</span></div>').join("")+'</div><div class="glass panel"><h3>'+t("tasks")+'</h3>'+[['Confirm volunteer shifts','20 Jan 2027'],['Review event copy','21 Jan 2027'],['Prepare entry stations','22 Jan 2027']].map(x=>'<div class="list-item"><div class="avatar">☷</div><div class="list-main"><b>'+x[0]+'</b><span>'+x[1]+'</span></div><span class="badge warning">'+t("pending")+'</span></div>').join("")+'</div></div>';
 }
 if(path==="/organizer/events"){
  return pageHead(t("myEvents").toUpperCase(),t("myEvents"),t("organizerText"))+'<div class="event-grid">'+events.slice(0,3).map(eventCard).join("")+'</div>';
 }
 if(path==="/organizer/tasks"){
  return pageHead(t("tasks").toUpperCase(),t("tasks"),t("organizerText"))+'<div class="glass panel">'+table([t("tableName"),t("event"),t("tableDate"),t("status"),t("action")],[["Review event details","Winter Social","20 Jan 2027",'<span class="badge warning">'+t("pending")+'</span>','<button class="action-link" data-action="fake-action">'+t("open")+'</button>'],["Confirm station assignments","Winter Social","21 Jan 2027",'<span class="badge warning">'+t("pending")+'</span>','<button class="action-link" data-action="fake-action">'+t("open")+'</button>'],["Publish event recap","MedQuest","08 Feb 2027",'<span class="badge">'+t("draft")+'</span>','<button class="action-link" data-action="fake-action">'+t("edit")+'</button>']])+'</div>';
 }
 return pageHead(t("reports").toUpperCase(),t("reports"),t("analyticsText"))+'<div class="stats">'+statCard(t("registrationsCount"),"248","Assigned events","▤")+statCard(t("checkedIn"),"184","74% of approved registrations","✓")+statCard(t("volunteersCount"),"18","Across assigned events","♙")+statCard(t("capacity"),"68%","Average utilization","◫")+'</div><div class="glass panel"><h3>'+t("reports")+'</h3><div class="chart">'+[55,72,48,90,66,79,61].map((v,i)=>'<div class="bar-col"><div class="bar" style="height:'+v+'%"></div><span>'+["M","T","W","T","F","S","S"][i]+'</span></div>').join("")+'</div></div>';
}

function workspaceAdmin(path){
 const empty=(message)=>'<div class="glass panel"><p class="muted">'+safeText(message)+'</p></div>';
 const events=Array.isArray(state.adminEvents)?state.adminEvents:[];
 const regs=Array.isArray(state.adminRegistrations)?state.adminRegistrations:[];
 const roles=Array.isArray(state.adminRoles)?state.adminRoles:[];
 const money=(n)=>Number.isFinite(Number(n))?String(n):"—";
 if(path==="/admin/email-templates"){
  if(!hasWebRole("super_admin"))return emptyPanel("Primary Owner permission required for global email templates.");
  const rows=(state.emailTemplates||[]).filter(x=>x.scope_event_id==null);
  const selected=rows.find(x=>x.id===state.emailTemplateEditId)||null;
  const draft=state.emailTemplateDraft||selected||{template_key:"registration_confirmation",subject_en:"EventHub · Registration received",subject_ru:"EventHub · Регистрация получена",heading_en:"Registration received",heading_ru:"Регистрация получена",body_en:"Hello {{name}}, your registration for {{eventTitle}} has been received.",body_ru:"Здравствуйте, {{name}}, ваша регистрация на событие {{eventTitle}} получена.",cta_label_en:"Open EventHub",cta_label_ru:"Открыть EventHub",cta_route:"notifications"};
  return pageHead("EMAIL OPERATIONS","Email templates","Create bilingual, versioned templates. Authentication and password-reset emails remain locked system messages.")+'<div class="split"><form class="glass panel" data-form="email-template" data-template-id="'+safeText(draft.id||"")+'"><h3>'+(draft.id?"Edit draft":"New template version")+'</h3><div class="field"><label>Message type</label><select class="select" name="template_key">'+["registration_confirmation","registration_update","registration_cancelled","event_reminder","feedback_invite","feedback_reminder","admin_new_registration"].map(k=>'<option value="'+k+'" '+(draft.template_key===k?"selected":"")+'>'+k.replace(/_/g," ")+'</option>').join("")+'</select></div><div class="field-row"><div class="field"><label>Subject (English)</label><input class="input" name="subject_en" maxlength="180" required value="'+safeText(draft.subject_en||"")+'"></div><div class="field"><label>Тема (Русский)</label><input class="input" name="subject_ru" maxlength="180" required value="'+safeText(draft.subject_ru||"")+'"></div></div><div class="field-row"><div class="field"><label>Heading (English)</label><input class="input" name="heading_en" maxlength="180" required value="'+safeText(draft.heading_en||"")+'"></div><div class="field"><label>Заголовок (Русский)</label><input class="input" name="heading_ru" maxlength="180" required value="'+safeText(draft.heading_ru||"")+'"></div></div><div class="field-row"><div class="field"><label>Body (English)</label><textarea class="textarea" name="body_en" required>'+safeText(draft.body_en||"")+'</textarea></div><div class="field"><label>Текст (Русский)</label><textarea class="textarea" name="body_ru" required>'+safeText(draft.body_ru||"")+'</textarea></div></div><div class="field-row"><div class="field"><label>Button label (English)</label><input class="input" name="cta_label_en" maxlength="80" value="'+safeText(draft.cta_label_en||"")+'"></div><div class="field"><label>Текст кнопки (Русский)</label><input class="input" name="cta_label_ru" maxlength="80" value="'+safeText(draft.cta_label_ru||"")+'"></div></div><div class="field"><label>Button destination</label><select class="select" name="cta_route">'+["notifications","event","feedback","support"].map(k=>'<option value="'+k+'" '+(draft.cta_route===k?"selected":"")+'>'+k+'</option>').join("")+'</select></div><p class="tiny">Allowed placeholders: {{name}}, {{eventTitle}}, {{eventDate}}, {{eventTime}}, {{venue}}, {{status}}. HTML is not accepted.</p><button class="btn btn-primary" type="submit">Save draft</button></form><article class="glass panel"><h3>Template versions</h3>'+(rows.length?rows.map(x=>'<div class="list-item"><div class="list-main"><b>'+safeText(x.template_(key==="emergency_lockdown"?"Emergency write lockdown":"Pause new registrations"))+' · v'+x.version+'</b><span>'+safeText(x.status)+(x.scope_event_id?" · event "+x.scope_event_id:" · global")+'</span></div>'+'<button class="action-link" data-action="email-template-test" data-id="'+safeText(x.id)+'">Send test to owner</button>'+(x.status==="draft"?'<button class="action-link" data-action="email-template-edit" data-id="'+safeText(x.id)+'">Edit</button> <button class="action-link" data-action="email-template-publish" data-id="'+safeText(x.id)+'">Publish</button>':"")+'</div>').join(""):'<p class="muted">No custom templates yet. Existing code-managed templates remain active until a custom version is published.</p>')+'</article></div>';
 }
 if(path==="/admin/media"){
  const selected=String(state.eventMediaEventId||events[0]?.id||"");
  const eventOptions=events.filter(e=>e.status!=="archived").map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===selected?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
  const photos=state.adminEventMedia||[];
  const cards=photos.map(m=>'<article class="glass panel"><img src="'+safeText(m.previewUrl||"")+'" alt="'+safeText(state.lang==="ru"?m.alt_ru:m.alt_en)+'" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px" loading="lazy"><div class="list-item"><div class="list-main"><b>'+safeText(m.original_filename||"Event photo")+'</b><span>'+safeText(m.content_type)+' · '+Math.ceil(Number(m.size_bytes||0)/1024)+' KB '+(m.is_cover?"· Cover":"")+'</span></div></div><form data-form="event-media-edit" data-id="'+safeText(m.id)+'"><div class="field"><label>Gallery order</label><input class="input" type="number" name="sort_order" min="0" max="19" value="'+safeText(m.sort_order)+'" required></div><div class="field-row"><div class="field"><label>Alt text (English)</label><input class="input" name="alt_en" maxlength="250" value="'+safeText(m.alt_en||"")+'" required></div><div class="field"><label>Alt text (Russian)</label><input class="input" name="alt_ru" maxlength="250" value="'+safeText(m.alt_ru||"")+'" required></div></div><div class="field-row"><div class="field"><label>Caption (English)</label><input class="input" name="caption_en" maxlength="500" value="'+safeText(m.caption_en||"")+'"></div><div class="field"><label>Caption (Russian)</label><input class="input" name="caption_ru" maxlength="500" value="'+safeText(m.caption_ru||"")+'"></div></div><label><input type="checkbox" name="is_cover" value="true" '+(m.is_cover?"checked":"")+'> Event cover</label><div class="toolbar"><button class="btn btn-ghost btn-small" type="submit">Save photo details</button><button class="btn btn-ghost btn-small" type="button" data-action="event-media-delete" data-id="'+safeText(m.id)+'">Remove</button></div></form></article>').join("");
  return pageHead("EVENT MEDIA","Event photos","Manage event cover images and photo galleries. Images are stored privately and served through Cloudflare.")+'<article class="glass panel"><div class="field"><label>Choose event</label><select class="select" id="event-media-event">'+eventOptions+'</select></div><button class="btn btn-ghost btn-small" data-action="load-event-media" '+(!selected?"disabled":"")+'>Load gallery</button></article>'+(selected?'<form class="glass panel" data-form="event-media-upload" data-event-id="'+safeText(selected)+'"><h3>Upload photos</h3><div class="field"><label>Image (JPEG, PNG or WebP · up to 10 MB)</label><input class="input" type="file" name="file" accept="image/jpeg,image/png,image/webp" required></div><div class="field-row"><div class="field"><label>Accessibility description (English)</label><input class="input" name="alt_en" maxlength="250" required></div><div class="field"><label>Описание изображения (Русский)</label><input class="input" name="alt_ru" maxlength="250" required></div></div><div class="field-row"><div class="field"><label>Caption (English)</label><input class="input" name="caption_en" maxlength="500"></div><div class="field"><label>Подпись (Русский)</label><input class="input" name="caption_ru" maxlength="500"></div></div><label><input type="checkbox" name="is_cover" value="true"> Set as event cover</label><p class="tiny">Maximum 20 images per event. Draft event photos are private to authorized event managers.</p><button class="btn btn-primary" type="submit">Upload photo</button></form>':"")+'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px">'+(cards||'<div class="glass panel">No photos loaded for this event yet.</div>')+'</div>';
 }
 if(path==="/admin/storage"){
  if(!hasWebRole("super_admin"))return emptyPanel("Super Admin permission required.");
  const backupId=state.storageBackupId||"",output=state.storageOutput?'<pre style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:260px;overflow:auto;padding:14px;border-radius:12px;background:var(--panel);font-size:11px">'+safeText(state.storageOutput)+'</pre>':"";
  return pageHead("PRODUCTION OPERATIONS","Storage & encrypted backups","Create and verify encrypted production backups; restore rehearsals target the isolated database only.")+'<div class="stack"><article class="glass panel"><h3>Backblaze B2 connectivity</h3><button class="btn btn-primary" data-action="storage-provider-check" '+(state.storageBusy?"disabled":"")+'>Run B2 round-trip test</button></article><article class="glass panel"><h3>Encrypted production backup</h3><button class="btn btn-primary" data-action="storage-create-backup" '+(state.storageBusy?"disabled":"")+'>Create encrypted backup</button></article><article class="glass panel"><h3>Verify and rehearse isolated restore</h3><input id="storage-backup-id" class="input" style="width:100%;margin:8px 0 12px" value="'+safeText(backupId)+'" placeholder="Backup ID" autocomplete="off"><div class="toolbar"><button class="btn btn-ghost" data-action="storage-verify-backup" '+(state.storageBusy?"disabled":"")+'>Verify backup</button><button class="btn btn-ghost" data-action="storage-restore-test" '+(state.storageBusy?"disabled":"")+'>Restore rehearsal</button></div></article>'+output+'</div>';
 }
 if(path==="/admin/audit"){
  const rows=(state.adminAudit||[]).map(a=>[safeText(a.full_name||a.email||"Administrator"),safeText(a.action),safeText((a.target_type||"")+" #"+(a.target_id||"")),safeText(JSON.stringify(a.details||{})),displayDateTime(a.created_at)]);
  return pageHead("ADMINISTRATION","Audit log","Recent administrator and system actions recorded by the production API.")+'<div class="glass panel">'+(rows.length?table(["Actor","Action","Target","Details","Date"],rows):emptyPanel("No audit entries have been recorded yet."))+'</div>';
 }
 if(path==="/admin"){
  const m=state.adminSummary||{};
  return pageHead("ADMINISTRATION","Admin overview","Live counts from the production Cloudflare API.")+'<div class="stats">'+statCard("Events",formatNumber(m.events),"Production records","◫")+statCard("Registrations",formatNumber(m.registrations),"Production records","▤")+statCard("Checked in",formatNumber(m.checkedIn),"Verified attendance records","✓")+statCard("Volunteers",formatNumber(m.volunteers),"Active volunteer accounts","♙")+'</div><div class="split"><article class="glass panel"><div class="panel-head"><h3>Recent events</h3><a class="text-link" href="#/admin/events" data-route="/admin/events">All events</a></div>'+(events.length?events.slice(0,6).map(e=>'<div class="list-item"><div class="list-main"><b>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</b><span>'+safeText([e.event_date,e.event_time,e.venue].filter(Boolean).join(" · "))+'</span></div><span class="badge">'+safeText(e.status||"unknown")+'</span></div>').join(""):empty("No event records returned."))+'</article><article class="glass panel"><div class="panel-head"><h3>Pending registrations</h3><a class="text-link" href="#/admin/registrations" data-route="/admin/registrations">Review</a></div>'+((regs.filter(r=>r.status==="pending"||r.status==="waitlisted").slice(0,6).map(r=>'<div class="list-item"><div class="list-main"><b>'+safeText(r.full_name||r.email||"Guest")+'</b><span>'+safeText(r.name||("Event #"+r.event_id))+'</span></div><span class="badge warning">'+safeText(r.status)+'</span></div>').join(""))||empty("No pending registrations."))+'</article></div>';
 }
 if(path==="/admin/events"){
  return pageHead("EVENT MANAGEMENT","Events","Production event records returned by Cloudflare D1.",'<a class="btn btn-primary btn-small" href="#/admin/events/new" data-route="/admin/events/new">Create event</a>')+'<div class="glass panel">'+(events.length?table(["Event","Date","Venue","Status","Registration"],events.map(e=>[safeText(e.title_en||e.name||("Event #"+e.id)),safeText(e.event_date||"—"),safeText(e.venue||"—"),safeText(e.status||"—"),e.registration_open?"Open":"Closed"])):empty("No event records returned by the production API."))+'</div>';
 }
 if(path==="/admin/events/new"){
  return pageHead("EVENT MANAGEMENT","Create event","Create a bilingual draft event. Publication requires the configured approval workflow.")+'<form class="glass panel" data-form="event-editor"><div class="field-row"><div class="field"><label>Title (English)</label><input class="input" name="titleEn" required maxlength="160"></div><div class="field"><label>Title (Russian)</label><input class="input" name="titleRu" required maxlength="160"></div></div><div class="field-row"><div class="field"><label>Description (English)</label><textarea class="textarea" name="descriptionEn" required></textarea></div><div class="field"><label>Description (Russian)</label><textarea class="textarea" name="descriptionRu" required></textarea></div></div><div class="field-row"><div class="field"><label>Date and time</label><input class="input" name="dateTime" type="datetime-local" required></div><div class="field"><label>Venue</label><input class="input" name="venue" required></div></div><div class="field-row"><div class="field"><label>Category</label><select class="select" name="category"><option value="social">Social</option><option value="sports">Sports</option><option value="cultural">Cultural</option><option value="workshops">Workshops</option><option value="academic">Academic</option><option value="other">Other</option></select></div><div class="field"><label>Capacity (blank = unlimited)</label><input class="input" name="capacity" type="number" min="1" max="50000"></div></div><input type="hidden" name="registrationSchema" value="[]"><input type="hidden" name="registrationOpen" value="true"><input type="hidden" name="paymentMode" value="free"><input type="hidden" name="entryEnabled" value="true"><input type="hidden" name="proofEnabled" value="false"><input type="hidden" name="exitEnabled" value="false"><div class="notice">New events are saved as drafts and must be approved before publication. Online payments are not enabled.</div><button class="btn btn-primary" type="submit">Save draft</button></form>';
 }
 if(path==="/admin/registrations"){
  const rows=regs.map(r=>[safeText(r.full_name||"Guest"),safeText(r.email||""),safeText(r.name||("Event #"+r.event_id)),safeText(r.created_at||""),'<span class="badge">'+safeText(r.status)+'</span>',["pending","waitlisted"].includes(r.status)?'<button class="action-link" data-action="registration-decision" data-id="'+safeText(r.id)+'" data-decision="approve">Approve</button> <button class="action-link" data-action="registration-decision" data-id="'+safeText(r.id)+'" data-decision="reject">Reject</button>':"—"]);
  return pageHead("REGISTRATIONS","Registration management","Live guest registrations from production D1.")+'<div class="glass panel">'+(rows.length?table(["Guest","Email","Event","Submitted","Status","Decision"],rows):empty("No registrations returned by the production API."))+'</div>';
 }
 if(path==="/admin/team"){
  const rows=roles.map(r=>[safeText(r.full_name||"Account"),safeText(r.email||""),safeText(r.role),safeText(r.event_name||"Platform"),r.active?"Active":"Inactive"]);
  const volunteers=roles.filter(r=>r.role==="volunteer"&&r.active);
  const eventOptions=events.map(e=>'<option value="'+safeText(e.id)+'">'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
  const volunteerOptions=volunteers.map(v=>'<option value="'+safeText(v.account_id)+'">'+safeText(v.full_name||v.email||v.account_id)+' · '+safeText(v.event_name||("Event #"+v.event_id))+'</option>').join("");
  const grantPermissionOptions=[
   ["attendance.view","View attendance"],
   ["qr.entry","QR entry check-in"],
   ["qr.proof","QR proof check-in"],
   ["qr.exit","QR exit check-in"],
   ["shift.view","View assigned shifts"]
  ];
  const defaultVolunteerExpiry=new Date(Date.now()+30*86400000);
  const defaultVolunteerExpiryLocal=new Date(defaultVolunteerExpiry.getTime()-defaultVolunteerExpiry.getTimezoneOffset()*60000).toISOString().slice(0,16);
  const grantFields='<fieldset class="field"><legend>Volunteer permissions</legend><div class="stack">'+grantPermissionOptions.map(([key,label])=>'<label class="check-row"><input type="checkbox" name="permissions" value="'+key+'" checked><span><b>'+label+'</b></span></label>').join("")+'</div></fieldset><div class="field"><label>Assignment starts (optional)</label><input class="input" type="datetime-local" name="startsAt"></div><div class="field"><label>Assignment expires</label><input class="input" type="datetime-local" name="expiresAt" value="'+defaultVolunteerExpiryLocal+'" required><p class="tiny">Default is 30 days. The assignment never becomes permanent by accident.</p></div>';
  const invitePanel='<div class="glass panel"><h3>Invite a Volunteer</h3><form data-form="staff-invitation"><div class="field"><label>Event</label><select class="select" name="eventId" required><option value="">Select event</option>'+eventOptions+'</select></div><div class="field"><label>Email</label><input class="input" type="email" name="email" required></div><input type="hidden" name="role" value="volunteer">'+grantFields+'<button class="btn btn-primary" type="submit" '+(!events.length?"disabled":"")+' >Create invitation</button></form></div>';
  const assignVolunteerPanel='<div class="glass panel"><h3>Assign an existing Volunteer</h3><form data-form="role-assignment"><div class="field"><label>Existing active account email</label><input class="input" type="email" name="email" required></div><div class="field"><label>Event</label><select class="select" name="eventId" required><option value="">Select event</option>'+eventOptions+'</select></div><input type="hidden" name="role" value="volunteer">'+grantFields+'<button class="btn btn-primary" type="submit" '+(!events.length?"disabled":"")+' >Assign Volunteer</button></form></div>';
  const staffInvitationNotice=state.staffInvitation?'<div class="notice success"><b>Volunteer invitation email sent</b><p>Sent to '+safeText(state.staffInvitation.email)+'. The one-time invitation link expires '+displayDateTime(state.staffInvitation.expiresAt)+'. Volunteer access expires '+displayDateTime(state.staffInvitation.assignmentExpiresAt)+'.</p></div>':"";
  const loadPermissions='<div class="glass panel"><h3>Volunteer access</h3><p class="tiny">Review and manage the event-scoped permissions of an assigned Volunteer. Changes are audited and must have an expiry.</p><form data-form="volunteer-permissions-load"><div class="field"><label>Event</label><select class="select" name="eventId" required><option value="">Select event</option>'+eventOptions+'</select></div><div class="field"><label>Assigned Volunteer</label><select class="select" name="volunteerAccountId" required><option value="">Select Volunteer</option>'+volunteerOptions+'</select></div><button class="btn btn-ghost" type="submit" '+(!volunteers.length?"disabled":"")+'>Load current access</button></form></div>';
  const editor=state.volunteerPermissionEditor;
  const toDateTimeLocal=value=>{if(!value)return "";const date=new Date(value);return Number.isNaN(date.getTime())?"":new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);};
  const permissionDefinitions=[
   ["attendance.view","View attendance","View attendee names and verified check-in records for this event."],
   ["qr.entry","QR entry check-in","Verify and record entry checkpoint scans."],
   ["qr.proof","QR proof check-in","Verify and record proof/storage checkpoint scans."],
   ["qr.exit","QR exit check-in","Verify and record exit checkpoint scans."],
   ["shift.view","View assigned shifts","View shift times and assigned stations."]
  ];
  const currentPermissions=editor?.permissions||[];
  const savePermissions=editor?'<div class="glass panel"><div class="panel-head"><h3>Access for '+safeText(editor.staff.full_name||editor.staff.email)+'</h3><span class="badge">Event #'+safeText(editor.eventId)+'</span></div><form data-form="volunteer-permissions-save"><input type="hidden" name="eventId" value="'+safeText(editor.eventId)+'"><input type="hidden" name="volunteerAccountId" value="'+safeText(editor.accountId)+'"><div class="stack">'+permissionDefinitions.map(([key,label,description])=>'<label class="check-row"><input type="checkbox" name="permissions" value="'+key+'" '+(currentPermissions.includes(key)?"checked":"")+'><span><b>'+label+'</b><small>'+description+'</small></span></label>').join("")+'</div><div class="field"><label>Assignment starts (optional; blank means immediately)</label><input class="input" type="datetime-local" name="startsAt" value="'+toDateTimeLocal(editor.staff.starts_at)+'"></div><div class="field"><label>Assignment expires (required)</label><input class="input" type="datetime-local" name="expiresAt" value="'+toDateTimeLocal(editor.staff.expires_at)+'" required></div><div class="field"><label>Reason for change</label><textarea class="textarea" name="reason" minlength="5" maxlength="300" required placeholder="Explain the event duty or access review reason"></textarea></div><p class="tiny">Start may be immediate or scheduled. Expiry is required and limited to 366 days. Unchecked permissions are removed.</p><button class="btn btn-primary" type="submit">Save Volunteer access</button></form></div>':"";
  return pageHead("TEAM & ROLES","Team and permissions","Active role grants and event-scoped Volunteer access from production D1.")+'<div class="stack"><div class="glass panel">'+(rows.length?table(["Account","Email","Role","Scope","Status"],rows):empty("No active role grants returned."))+'</div>'+invitePanel+staffInvitationNotice+assignVolunteerPanel+loadPermissions+savePermissions+'</div>';
 }
 if(path==="/admin/analytics"){
  const a=state.adminAnalytics||{},days=Array.isArray(a.byDay)?a.byDay:[],max=Math.max(1,...days.map(x=>Number(x.total)||0));
  return pageHead("ANALYTICS","Production analytics","Counts and daily registration activity returned by Cloudflare. No estimated or sample figures.")+'<div class="stats">'+statCard("Registrations",formatNumber(a.registrations?.total??0),"All records","▤")+statCard("Participants",formatNumber(a.registrations?.participants??0),"Distinct accounts","♙")+statCard("Attendance scans",formatNumber((a.attendance||[]).reduce((n,x)=>n+Number(x.scans||0),0)),"Recorded scans","✓")+'</div><div class="glass panel"><h3>Registrations by day</h3>'+(days.length?'<div class="chart">'+days.map(d=>'<div class="bar-col"><div class="bar" style="height:'+Math.max(3,Number(d.total||0)/max*100)+'%"></div><span>'+safeText(d.day)+'</span></div>').join("")+'</div>':empty("No daily registration data yet."))+'</div><div class="glass panel"><h3>Registration status</h3>'+((a.byStatus||[]).length?table(["Status","Count"],a.byStatus.map(x=>[safeText(x.status),formatNumber(x.total)])):empty("No registration status data."))+'</div>';
 }
 if(path==="/admin/communications"){
  const items=state.adminAnnouncements||[];
  return pageHead("ANNOUNCEMENTS","Announcements","Create bilingual announcements using the production API.")+'<div class="split"><form class="glass panel" data-form="announcement"><div class="field-row"><div class="field"><label>Title (English)</label><input class="input" name="titleEn" required></div><div class="field"><label>Title (Russian)</label><input class="input" name="titleRu" required></div></div><div class="field-row"><div class="field"><label>Message (English)</label><textarea class="textarea" name="bodyEn" required></textarea></div><div class="field"><label>Message (Russian)</label><textarea class="textarea" name="bodyRu" required></textarea></div></div><button class="btn btn-primary" type="submit">Publish announcement</button></form><article class="glass panel"><h3>Existing announcements</h3>'+(items.length?items.map(a=>'<div class="list-item"><div class="list-main"><b>'+safeText(a.title_en||a.title||"Announcement")+'</b><span>'+safeText(a.status||"")+'</span></div></div>').join(""):empty("No announcements returned."))+'</article></div>';
 }
 return pageHead("ADMINISTRATION",roleTitle("admin",path),"This workspace section does not yet have a verified production API. No sample records are displayed.")+empty("This function is not yet available in production. Existing records and permissions are unchanged.");
}

function renderWorkspace(path,role){
 const content=role==="participant"?workspaceParticipant(path):role==="volunteer"?workspaceVolunteer(path):role==="organizer"?workspaceOrganizer(path):workspaceAdmin(path);
 return workspaceLayout(role,path,content);
}
function renderCertificate(code){
 return pageShell('<div class="glass panel" style="max-width:650px;margin:30px auto;text-align:center;padding:32px"><div class="eyebrow" style="justify-content:center">KSMU HOSTEL 5 · '+t("certificates")+'</div><div style="font-size:40px;margin:20px">✧</div><span class="badge warning">DEMO · NOT VERIFIED</span><h2 style="margin-top:18px">'+(state.lang==="en"?"Certificate preview":"Предпросмотр сертификата")+'</h2><p class="lead" style="margin:0 auto 18px">'+(state.lang==="en"?"This is a sample verification page. It does not confirm a real certificate or reveal personal information.":"Это демонстрационная страница проверки. Она не подтверждает подлинность настоящего сертификата и не раскрывает личные данные.")+'</p><div class="callout">Code: <strong>'+safeText(code||"H5-DEMO-2027")+'</strong><br>'+t("noLiveData")+'</div><a class="btn btn-primary" style="margin-top:19px" href="#/" data-route="/">'+t("goHome")+'</a></div>');
}
function renderTerms(){
 return pageShell(pageHead(t("terms").toUpperCase(),t("termsTitle"),t("demoOnly"))+'<div class="glass panel"><h3>Preview and privacy</h3><p class="muted" style="font-size:12px;line-height:1.8">This preview is a visual and interaction prototype. It uses illustrative sample data and stores optional draft preferences in this browser only. It does not create real accounts, submit registrations, process payments, send notifications, publish content or record attendance.</p><h3 style="margin-top:22px">Live service</h3><p class="muted" style="font-size:12px;line-height:1.8">The production VK Mini App and Cloudflare Worker remain separate from this preview. A production launch requires reviewed identity, permissions, data protection, payment and integration work.</p></div>');
}
function renderSystem(path){
 const en=state.lang!=="ru";
 const item=path==="/system/offline"
  ?[en?"You're offline":"Нет подключения",en?"Public pages and previously cached assets may remain available. Account actions, registrations and attendance require a connection.":"Публичные страницы и ранее сохранённые ресурсы могут быть доступны. Для входа, регистрации и отметки посещения требуется подключение."]
  :path==="/system/expired"
  ?[en?"Your session has expired":"Сеанс завершён",en?"Sign in again to continue to your account.":"Войдите снова, чтобы продолжить работу с аккаунтом."]
  :path==="/system/maintenance"
  ?[en?"Maintenance in progress":"Техническое обслуживание",en?"The service is temporarily unavailable. Please try again later.":"Сервис временно недоступен. Попробуйте позже."]
  :[en?"Access restricted":"Доступ ограничен",en?"Your account does not have permission to open this page. Contact an administrator if you believe this is incorrect.":"У вашей учётной записи нет доступа к этой странице. Обратитесь к администратору, если считаете это ошибкой."];
 const action=path==="/system/offline"
  ?'<button class="btn btn-primary" type="button" data-action="system-retry">'+(en?"Try again":"Повторить")+'</button>'
  :path==="/system/expired"
  ?'<a class="btn btn-primary" href="#/login" data-route="/login">'+(en?"Sign in":"Войти")+'</a>'
  :'<a class="btn btn-primary" href="#/" data-route="/">'+t("goHome")+'</a>';
 return pageShell('<div class="glass panel" style="max-width:620px;margin:40px auto;text-align:center;padding:32px"><div style="font-size:42px;margin-bottom:16px">◈</div><div class="eyebrow" style="justify-content:center">KSMU HOSTEL 5 · EVENTHUB</div><h2>'+item[0]+'</h2><p class="lead" style="margin:0 auto 21px">'+item[1]+'</p><div class="toolbar" style="justify-content:center">'+action+' <a class="btn btn-ghost" href="#/" data-route="/">'+t("goHome")+'</a></div></div>');
}
function renderRoute(path){
 if(path==="/")return renderHome();
 if(path==="/events")return renderEventsPage();
 if(path==="/calendar")return renderCalendar();
 if(path==="/announcements")return renderAnnouncements();
 if(path==="/about")return renderAbout();
 if(path==="/help")return renderHelp();
 if(path==="/login")return renderAuth("login");
 if(path==="/signup")return renderAuth("signup");
 if(path==="/forgot-password"||path==="/reset-password")return renderAuth("forgot");
 if(path==="/verify-email")return renderAuth("verify");
 if(path==="/terms"||path==="/privacy"||path==="/contacts")return renderLegal(path);
 if(path.startsWith("/verify/"))return renderCertificate(decodeURIComponent(path.split("/")[2]||""));
 if(path.startsWith("/events/")&&path.endsWith("/register"))return renderRegistration(path.split("/")[2]);
 if(path.startsWith("/events/")&&path.endsWith("/community"))return renderCommunity(path.split("/")[2]);
 if(path.startsWith("/events/"))return renderEventDetail(path.split("/")[2]);
 if(path.startsWith("/system/"))return renderSystem(path);
 if(path.startsWith("/me")){state.role="participant";return renderWorkspace(path,"participant");}
 if(path.startsWith("/volunteer")){state.role="volunteer";return renderWorkspace(path,"volunteer");}
 if(path.startsWith("/organizer")){state.role="organizer";return renderWorkspace(path,"organizer");}
 if(path.startsWith("/admin")){state.role="admin";if(!state.account)return authGate();if(!hasWebRole("admin"))return renderSystem("/system/denied");return renderWorkspace(path,"admin");}
 return pageShell('<div class="glass panel" style="max-width:580px;margin:50px auto;text-align:center"><div style="font-size:38px">⌕</div><h2>'+t("notFound")+'</h2><a class="btn btn-primary" href="#/" data-route="/">'+t("goHome")+'</a></div>');
}

function toast(message){
 const stack=$("#toast-stack");if(!stack)return;
 const item=document.createElement("div");item.className="toast";item.textContent=message;stack.appendChild(item);
 window.setTimeout(()=>item.remove(),4300);
}
function openModal(title,body){
 $("#modal-root").innerHTML='<div class="modal-backdrop" data-action="close-modal"><section class="modal" role="dialog" aria-modal="true" aria-label="'+safeText(title)+'"><div class="modal-head"><div><div class="eyebrow">'+t("brand")+'</div><h3>'+safeText(title)+'</h3></div><button class="modal-x" data-action="close-modal" aria-label="Close">×</button></div>'+body+'</section></div>';
}
function showRoleModal(){
 const roles=[["participant","◎","/me",state.lang==="en"?"Registrations, tickets and your profile":"Регистрации, билеты и профиль"],["volunteer","▦","/volunteer",state.lang==="en"?"Shifts, scanner and attendance":"Смены, сканер и посещаемость"],["organizer","◫","/organizer",state.lang==="en"?"Assigned events, tasks and reports":"События, задачи и отчёты"],["admin","⚙","/admin",state.lang==="en"?"Platform operations and management":"Управление платформой и событиями"]];
 const body='<p class="muted" style="font-size:11px;margin-bottom:16px">'+t("previewModeText")+'</p><div class="stack">'+roles.map(r=>'<button class="glass panel" style="display:flex;align-items:center;gap:14px;text-align:left;color:var(--ink);width:100%" data-action="role-choice" data-role="'+r[0]+'"><span class="stat-icon" style="width:42px;height:42px;font-size:17px">'+r[1]+'</span><span style="flex:1"><b style="display:block;font-size:12px">'+t(r[0])+'</b><small class="muted" style="font-size:9px">'+r[3]+'</small></span><span style="color:var(--cyan)">↗</span></button>').join("")+'</div><div class="notice warning" style="margin-top:15px">'+t("demoOnly")+'</div>';
 openModal(t("switchRole"),body);
}
function openInviteModal(){
 openModal(t("invite"),'<form data-form="invite"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required></div><div class="field"><label>'+t("tableRole")+'</label><select class="select"><option>'+t("volunteer")+'</option><option>'+t("organizer")+'</option></select></div><div class="field"><label>'+t("event")+'</label><select class="select">'+events.map(e=>'<option>'+safeText(local(e.name))+'</option>').join("")+'</select></div><button class="btn btn-primary" type="submit">'+t("invite")+'</button></form><div class="notice warning" style="margin-top:15px">'+t("demoOnly")+'</div>');
}
function openStationModal(){
 openModal(t("addStation"),'<form data-form="station"><div class="field"><label>'+t("tableName")+'</label><input class="input" required placeholder="North entrance"></div><div class="field"><label>'+t("event")+'</label><select class="select">'+events.map(e=>'<option>'+safeText(local(e.name))+'</option>').join("")+'</select></div><button class="btn btn-primary" type="submit">'+t("create")+'</button></form><div class="notice warning" style="margin-top:15px">'+t("demoOnly")+'</div>');
}
function closeModal(){ $("#modal-root").innerHTML=""; }
function stopCamera(){
 state.cameraLoop=false;
 if(state.cameraStream){state.cameraStream.getTracks().forEach(track=>track.stop());state.cameraStream=null;}
 const video=$("#camera-video");if(video)video.srcObject=null;
 const note=$("#camera-note");if(note)note.textContent=state.lang==="en"?"Camera stopped.":"Камера остановлена.";
}
async function startCamera(){
 const note=$("#camera-note");
 try{
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error("camera unavailable");
  state.cameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
  const video=$("#camera-video");video.srcObject=state.cameraStream;await video.play();
  if(note)note.textContent=t("scanReady");
  if("BarcodeDetector" in window){
   const detector=new BarcodeDetector({formats:["qr_code"]});state.cameraLoop=true;
   const tick=async()=>{
    if(!state.cameraLoop||!state.cameraStream)return;
    try{const hits=await detector.detect(video);if(hits&&hits[0]){
     const field=$('#manual-scan input[name="token"]');if(field)field.value=hits[0].rawValue||"DECODED-DEMO";
     const result=$("#scan-result");if(result)result.innerHTML='<div class="notice warning">'+t("scanDecoded")+'</div>';
     toast(t("scanDecoded"));stopCamera();return;
    }}catch{}
    if(state.cameraLoop)window.setTimeout(tick,420);
   };tick();
  }else if(note){note.textContent=state.lang==="en"?"Camera is open. QR decoding is not supported by this browser; use manual entry.":"Камера включена. Браузер не поддерживает распознавание QR; используйте ручной ввод.";}
 }catch(e){if(note)note.textContent=t("cameraDenied");toast(t("cameraDenied"));}
}

const EVENTHUB_AUTH_API="https://eventhub-vk.ksmu.workers.dev/auth";
function beginTelegramLogin(){window.location.assign("https://eventhub-web-api.ksmu.workers.dev/auth/oauth/telegram/start");}
function beginGoogleLogin(){window.location.assign("https://eventhub-web-api.ksmu.workers.dev/auth/oauth/google/start");}
async function accountRequest(path,data){
 const endpoint=EVENTHUB_AUTH_API+"/"+String(path||"").replace(/^\/+|\/+$/g,"");
 const response=await fetch(endpoint,{method:data?"POST":"GET",credentials:"include",headers:{"Accept":"application/json",...(data?{"Content-Type":"application/json"}:{})},...(data?{body:JSON.stringify(data)}:{})});
 const payload=await response.json().catch(()=>({}));
 if(!response.ok||payload.ok===false)throw new Error(payload.message||"The request could not be completed.");
 return payload;
}
function authNotice(message,kind="success"){
 const card=$(".auth-card");if(!card)return;
 let node=card.querySelector("[data-auth-result]");if(!node){node=document.createElement("div");node.dataset.authResult="true";card.insertBefore(node,card.children[2]||null);}
 node.className="notice "+(kind==="error"?"warning":"success");node.textContent=message;
}
async function loadTelegramSession(){
 if(currentRoute()!=="/login")return;
 const query=location.hash.includes("?")?location.hash.slice(location.hash.indexOf("?")+1):"";
 const status=new URLSearchParams(query).get("telegram");
 if(!status)return;
 const card=$(".auth-card");if(!card||card.querySelector("[data-telegram-session]"))return;
 const messages={cancelled:"Telegram sign-in was cancelled.", "state-error":"Telegram sign-in expired or failed its security check. Please try again.", "verification-failed":"Telegram identity verification failed. Please try again.", "not-configured":"Telegram sign-in is not configured for this preview."};
 if(status!=="verified"){
  const banner=document.createElement("div");banner.className="notice warning";banner.dataset.telegramSession="true";banner.textContent=messages[status]||"Telegram sign-in could not be completed.";
  card.insertBefore(banner,card.firstChild);return;
 }
 try{
  const response=await fetch("https://eventhub-telegram-auth-preview.ksmu.workers.dev/auth/telegram/session",{credentials:"include",headers:{"Accept":"application/json"}});
  if(!response.ok)throw new Error("No verified Telegram session was found.");
  const session=await response.json();
  const safeName=safeText(session.name||session.username||"Telegram user");
  const username=session.username?(" · @"+safeText(session.username)):"";
  const banner=document.createElement("div");banner.className="notice success";banner.dataset.telegramSession="true";
  banner.innerHTML="<strong>Telegram identity verified</strong><br>"+safeName+username+"<br><small>Account linking and application permissions are not enabled in this preview.</small>";
  card.insertBefore(banner,card.firstChild);
 }catch(error){
  const banner=document.createElement("div");banner.className="notice warning";banner.dataset.telegramSession="true";banner.textContent=error.message;
  card.insertBefore(banner,card.firstChild);
 }
}

async function loadPublicEvents(){
 try{
  const response=await fetch(EVENTHUB_WEB_API+"/api/public/events",{headers:{Accept:"application/json"},cache:"no-store"});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok||payload.ok===false)throw new Error(payload.message||("HTTP "+response.status));
  const rows=Array.isArray(payload.events)?payload.events:[];
  events=rows.filter(row=>row&&row.id!=null&&(row.title_en||row.name)).map(row=>({
   id:String(row.id),
   name:{en:String(row.title_en||row.name),ru:String(row.title_ru||row.title_en||row.name)},
   desc:{en:String(row.description_en||""),ru:String(row.description_ru||row.description_en||"")},
   event_date:row.event_date||"",time:row.event_time||"",venue:row.venue||"",status:row.status||"",
   category:row.category||"community",registration_open:row.registration_open===true,
   registration_schema:Array.isArray(row.registration_schema)?row.registration_schema:[],
   capacity:row.capacity==null?null:Number(row.capacity),payment_mode:row.payment_mode||"free",
   payment_instructions_en:row.payment_instructions_en||"",payment_instructions_ru:row.payment_instructions_ru||""
  })).sort((a,b)=>(a.event_date||"").localeCompare(b.event_date||""));
  eventsLoadState="ready";eventsLoadError="";
 }catch(error){events=[];eventsLoadState="error";eventsLoadError=error.message||"Catalogue unavailable";}
 const path=currentRoute();
 if(["/","/events","/calendar"].includes(path))render();
}
function render(){
 const path=currentRoute();
 if(path.startsWith("/me"))state.role="guest";
 else if(path.startsWith("/volunteer"))state.role="volunteer";
 else if(path.startsWith("/organizer"))state.role="organizer";
 else if(path.startsWith("/admin"))state.role="admin";
 const useLight=state.theme==="light"||(state.theme==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches);
 document.body.classList.toggle("light-mode",!!useLight);
 $("#site-header").innerHTML=header();
 $("#app").innerHTML=renderRoute(path);
 $("#mobile-bottom").innerHTML=mobileNav();
 loadTelegramSession();
 document.documentElement.lang=state.lang;
 document.title=(path==="/"?"KSMU Hostel 5 — Events & Community":roleTitle(state.role,path)+" · KSMU Hostel 5");
 if(!path.startsWith("/volunteer/scan"))stopCamera();
}
function setLanguage(){
 state.lang=state.lang==="en"?"ru":"en";savePref("hostel5-lang",state.lang);render();
}
function setTheme(){
 state.theme=state.theme==="system"?"light":state.theme==="light"?"dark":"system";savePref("hostel5-theme",state.theme);render();
}
document.addEventListener("click",async ev=>{
 const routeEl=ev.target.closest("[data-route]");
 if(routeEl){ev.preventDefault();const path=routeEl.getAttribute("data-route");go(path);return;}
 const actionEl=ev.target.closest("[data-action]");
 if(!actionEl)return;
 const action=actionEl.dataset.action;
 // Later capture-phase production handlers own these actions. Do not execute
 // them a second time from this older bubble-phase handler.
 if(["download-pass","support-attachment-download","notification-read","logout","submit-event-approval","approve-event","reject-event","publish-event","registration-decision","request-recovery","copy-transfer-token","toggle-ticket-transfer","print-certificate","export-analytics","print-analytics"].includes(action))return;
 if(action==="download-pass"){
  const pass=(state.passes||[]).find(item=>String(item.id)===String(actionEl.dataset.id||""));
  if(!pass||!pass.qrToken||!window.createHostel5QR){toast("This signed pass is not available. Refresh and try again.");return;}
  try{
   const source=window.createHostel5QR(pass.qrToken);
   const response=await fetch(source,{cache:"no-store"});
   if(!response.ok)throw new Error("QR image could not be prepared.");
   const blob=await response.blob();
   const objectUrl=URL.createObjectURL(blob);
   const link=document.createElement("a");
   link.href=objectUrl;
   link.download="KSMU-Hostel-5-pass-"+String(pass.passCode||"event").replace(/[^A-Za-z0-9_-]/g,"")+".png";
   document.body.appendChild(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);
  }catch(error){toast(error?.message||"Unable to download the QR pass.");}
  return;
 }
 if(action==="storage-provider-check"||action==="storage-create-backup"||action==="storage-verify-backup"||action==="storage-restore-test"||action==="storage-full-acceptance"){
  if(state.storageBusy)return;
  const backupInput=$("#storage-backup-id");
  const backupId=String(backupInput?.value||state.storageBackupId||"").trim();
  if((action==="storage-verify-backup"||action==="storage-restore-test")&&!/^[0-9a-f-]{36}$/i.test(backupId)){toast("Enter a valid backup ID first.");return;}
  if(action==="storage-create-backup"&&!window.confirm("Create an encrypted backup containing production database records? Store the recovery key safely offline."))return;
  if(action==="storage-restore-test"&&!window.confirm("Restore this backup into the isolated rehearsal database only? Production D1 will not be changed."))return;
  if(action==="storage-full-acceptance"&&!window.confirm("Run the complete acceptance sequence? This performs a live private B2 round-trip, creates an encrypted backup of production D1, verifies it, and restores it only into the isolated rehearsal database. A temporary profile-image test object will be deleted. Production records will not be overwritten. Continue?"))return;
  state.storageBusy=true;state.storageOutput="";render();
  let fullChecks={};
  try{
   let result;
   if(action==="storage-full-acceptance"){
    const checks=fullChecks;
    const publishChecks=()=>{state.storageOutput=JSON.stringify({checks},null,2);};
    checks.providerCheck=await apiRequest("/api/admin/storage/provider-check",{method:"POST",body:{}});
    publishChecks();

    const png=Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jXioAAAAASUVORK5CYII="),c=>c.charCodeAt(0));
    let testObjectId="";
    const objectPathFor=id=>"/api/storage/objects/"+encodeURIComponent(id);
    try{
     const intent=await apiRequest("/api/storage/uploads",{method:"POST",body:{purpose:"profile_image",filename:"eventhub-storage-acceptance.png",contentType:"image/png",sizeBytes:png.byteLength}});
     testObjectId=String(intent.upload?.id||"");
     if(!/^[0-9a-f-]{36}$/i.test(testObjectId)||intent.upload?.method!=="PUT")throw new Error("The authenticated upload-intent response was invalid.");
     const objectPath=objectPathFor(testObjectId);
     const authHeaders={"Authorization":"Bearer "+sessionToken(),"Content-Type":"image/png"};
     const put=await fetch(EVENTHUB_WEB_API+objectPath,{method:"PUT",headers:authHeaders,body:png,cache:"no-store"});
     const putResult=await put.json().catch(()=>({ok:false,message:"Upload returned an invalid response."}));
     if(!put.ok||putResult.ok===false){checks.authenticatedFileLifecycleFailure={status:put.status,response:putResult};publishChecks();const detail=putResult.verification?" Verification: "+JSON.stringify(putResult.verification):" Response: "+JSON.stringify(putResult);throw new Error("Authenticated B2 upload failed: "+(putResult.message||put.status)+detail);}
     const get=await fetch(EVENTHUB_WEB_API+objectPath,{method:"GET",headers:{"Authorization":"Bearer "+sessionToken(),"Accept":"image/png"},cache:"no-store"});
     if(!get.ok)throw new Error("Authenticated B2 download failed with HTTP "+get.status);
     const downloaded=new Uint8Array(await get.arrayBuffer());
     const exact=downloaded.length===png.length&&downloaded.every((value,index)=>value===png[index]);
     if(!exact)throw new Error("Downloaded test object did not match the uploaded bytes.");
     const remove=await fetch(EVENTHUB_WEB_API+objectPath,{method:"DELETE",headers:{"Authorization":"Bearer "+sessionToken(),"Accept":"application/json"},cache:"no-store"});
     const removeResult=await remove.json().catch(()=>({ok:false,message:"Delete returned an invalid response."}));
     if(!remove.ok||removeResult.ok===false||removeResult.status!=="deleted")throw new Error("Authenticated test-object delete failed: "+(removeResult.message||remove.status));
     testObjectId="";
     checks.authenticatedFileLifecycle={upload:true,download:true,byteForByteMatch:true,delete:true,sizeBytes:png.byteLength,temporaryObjectRemoved:true};
     publishChecks();
    }finally{
     if(testObjectId){
      try{
       const cleanup=await fetch(EVENTHUB_WEB_API+objectPathFor(testObjectId),{method:"DELETE",headers:{"Authorization":"Bearer "+sessionToken(),"Accept":"application/json"},cache:"no-store"});
       const cleanupResult=await cleanup.json().catch(()=>({ok:false}));
       checks.failedTestObjectCleanup=!!(cleanup.ok&&cleanupResult.ok!==false);
      }catch{checks.failedTestObjectCleanup=false;}
      publishChecks();
     }
    }

    const created=await apiRequest("/api/admin/storage/backups",{method:"POST",body:{}});
    const newBackupId=String(created.backup?.id||"");
    if(!/^[0-9a-f-]{36}$/i.test(newBackupId))throw new Error("Backup creation did not return a valid backup ID.");
    state.storageBackupId=newBackupId;
    checks.encryptedBackup={created:true,id:newBackupId,encrypted:created.backup?.encrypted===true,tableCount:created.backup?.tableCount,rowCount:created.backup?.rowCount,sizeBytes:created.backup?.sizeBytes};
    publishChecks();

    checks.backupVerification=await apiRequest("/api/admin/storage/backups/"+encodeURIComponent(newBackupId)+"/verify");
    publishChecks();
    checks.isolatedRestore=await apiRequest("/api/admin/storage/backups/"+encodeURIComponent(newBackupId)+"/restore-test",{method:"POST",body:{}});
    publishChecks();
    result={ok:true,checks};
   }else if(action==="storage-provider-check")result=await apiRequest("/api/admin/storage/provider-check",{method:"POST",body:{}});
   else if(action==="storage-create-backup"){result=await apiRequest("/api/admin/storage/backups",{method:"POST",body:{}});state.storageBackupId=String(result.backup?.id||"");}
   else if(action==="storage-verify-backup")result=await apiRequest("/api/admin/storage/backups/"+encodeURIComponent(backupId)+"/verify");
   else result=await apiRequest("/api/admin/storage/backups/"+encodeURIComponent(backupId)+"/restore-test",{method:"POST",body:{}});
   state.storageOutput=JSON.stringify(result,null,2);toast("Storage operation completed.");
  }catch(error){
   state.storageOutput=action==="storage-full-acceptance"?JSON.stringify({ok:false,checks:fullChecks,error:error.message||"Unknown error"},null,2):"Operation failed: "+(error.message||"Unknown error");
   toast(error.message||"Storage operation failed.");
  }
  finally{state.storageBusy=false;render();}
  return;
 }
 if(action==="language"){setLanguage();return;}
 if(action==="theme"){setTheme();return;}

 if(action==="close-modal"){const modal=ev.target.closest(".modal");if(modal&&!modal.contains(actionEl))return;closeModal();return;}
 if(action==="role-choice"){const role=actionEl.dataset.role;state.role=role;closeModal();go(roleHome[role]||"/me");return;}
 if(action==="open-event"){state.selectedEvent=actionEl.dataset.id;go("/events/"+state.selectedEvent);return;}
 if(action==="load-event-media"){const eventId=$("#event-media-event")?.value||"";if(!eventId)return;state.eventMediaEventId=eventId;state.adminEventMedia=[];state.workspaceLoaded.adminMedia=false;loadWorkspaceData("/admin/media");render();return;}
 if(action==="event-media-cover"){const item=state.adminEventMedia.find(x=>x.id===actionEl.dataset.id);if(!item)return;await apiRequest("/api/admin/event-media/"+encodeURIComponent(item.id),{method:"PATCH",body:{sort_order:Number(item.sort_order||0),is_cover:true,alt_en:item.alt_en,alt_ru:item.alt_ru,caption_en:item.caption_en,caption_ru:item.caption_ru}});state.workspaceLoaded.adminMedia=false;loadWorkspaceData("/admin/media");render();toast("Event cover updated.");return;}
 if(action==="email-template-edit"){const item=state.emailTemplates.find(x=>x.id===actionEl.dataset.id);if(!item)return;state.emailTemplateEditId=item.id;state.emailTemplateDraft={...item};render();return;}
 if(action==="email-template-test"){if(!confirm("Send a sample email to the verified Primary Owner address only?"))return;const result=await apiRequest("/api/admin/email-templates/"+encodeURIComponent(actionEl.dataset.id)+"/test",{method:"POST",body:{}});toast(result.message||"Mail provider accepted the test email. Inbox delivery is not confirmed.");return;}
 if(action==="email-template-publish"){if(!confirm("Publish this bilingual email template version?"))return;await apiRequest("/api/admin/email-templates/"+encodeURIComponent(actionEl.dataset.id)+"/publish",{method:"POST",body:{}});state.workspaceLoaded.emailTemplates=false;loadWorkspaceData("/admin/email-templates");render();toast("Email template published.");return;}
 if(action==="event-media-delete"){const item=state.adminEventMedia.find(x=>x.id===actionEl.dataset.id);if(!item||!confirm("Remove this event photo?"))return;await apiRequest("/api/admin/event-media/"+encodeURIComponent(item.id),{method:"DELETE"});state.workspaceLoaded.adminMedia=false;loadWorkspaceData("/admin/media");render();toast("Event photo removed.");return;}

 if(action==="register-event"){const eventId=actionEl.dataset.id;if(!sessionToken()){try{sessionStorage.setItem("eventhub-return-to","/events/"+eventId+"/register");}catch{}go("/login");render();}else go("/events/"+eventId+"/register");return;}
 if(action==="category-go"){state.category=actionEl.dataset.category;state.query="";go("/events");return;}
 if(action==="filter-category"){state.category=actionEl.dataset.category;render();return;}
 if(action==="clear-filters"){state.category="All";state.query="";state.eventDateFilter="all";state.eventAvailabilityFilter="all";render();return;}
 if(action==="share"){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(location.href).then(()=>toast(state.lang==="en"?"Link copied":"Ссылка скопирована")).catch(()=>toast(location.href));}else toast(location.href);return;}
 if(action==="calendar-prev"){state.calendarMonth=Math.max(0,state.calendarMonth-1);render();return;}
 if(action==="calendar-next"){state.calendarMonth=Math.min(2,state.calendarMonth+1);render();return;}
 if(action==="fake-action"){toast(t("demoOnly"));return;}
 if(action==="telegram-login"){beginTelegramLogin();return;}
 if(action==="google-login"){beginGoogleLogin();return;}
 if(action==="moderate-community"){actionEl.disabled=true;try{await apiRequest("/api/admin/community/moderate",{method:"POST",body:{itemType:actionEl.dataset.type,itemId:actionEl.dataset.id,status:actionEl.dataset.status}});refreshWorkspaceCache();render();toast("Community moderation updated.");}catch(error){toast(error.message);actionEl.disabled=false;}return;}
 if(action==="toggle-ticket-transfer"){state.ticketTransferOpen=state.ticketTransferOpen===actionEl.dataset.id?"":actionEl.dataset.id;render();return;}
 if(action==="copy-transfer-token"){const token=String(actionEl.dataset.token||"");if(token&&navigator.clipboard?.writeText){navigator.clipboard.writeText(token).then(()=>toast("Token copied.")).catch(()=>toast("Copy the token manually."));}else toast("Copy the token manually.");return;}

 if(action==="print-certificate"){window.print();return;}
 if(action==="export-analytics"){const a=state.adminAnalytics||{},rows=[["Metric","Value"],["Registrations",a.registrations?.total??0],["Unique participants",a.registrations?.participants??0],...(a.byStatus||[]).map(x=>["Status: "+x.status,x.total]),...(a.byDay||[]).map(x=>["Day: "+x.day,x.total]),...(a.attendance||[]).map(x=>["Checkpoint: "+x.checkpoint,x.scans])];const csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n");const blob=new Blob(["\\ufeff",csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="eventhub-analytics.csv";link.click();URL.revokeObjectURL(url);return;}
 if(action==="print-analytics"){window.print();return;}
 if(action==="cancel-registration"){
  ev.preventDefault();ev.stopImmediatePropagation();
  if(!window.confirm(state.lang==="en"?"Cancel this event registration?":"Отменить эту регистрацию?"))return;
  actionEl.disabled=true;
  try{await apiRequest("/api/me/registrations/"+encodeURIComponent(actionEl.dataset.id)+"/cancel",{method:"POST",body:{}});refreshWorkspaceCache();await refreshSession();render();toast(state.lang==="en"?"Registration cancelled.":"Регистрация отменена.");}
  catch(error){toast(error.message);actionEl.disabled=false;}return;
 }
 if(action==="request-recovery"){const form=actionEl.closest("form");const email=form?.elements.email?.value?.trim();if(!email){toast(state.lang==="en"?"Enter your email first.":"Сначала укажите электронную почту.");return;}try{await accountRequest("recovery/request",{email});authNotice(state.lang==="en"?"If the address belongs to an account, recovery instructions will be sent. Check your inbox.":"Если аккаунт существует, инструкция отправлена на почту. Проверьте входящие.");}catch(error){authNotice(error.message,"error");}return;}
 if(action==="camera-start"){startCamera();return;}
 if(action==="camera-stop"){stopCamera();return;}
 if(action==="invite-demo"){openInviteModal();return;}
 if(action==="add-station"){openStationModal();return;}
 if(action==="certificate-demo"){toast(t("demoOnly"));return;}
 if(action==="save-settings"){
  const l=$("#settings-language"),th=$("#settings-theme");if(l){state.lang=l.value;savePref("hostel5-lang",state.lang);}if(th){state.theme=th.value;savePref("hostel5-theme",state.theme);}render();toast(t("demoSaved"));return;
 }
 if(action==="download-demo"){
  const data=new Blob(["KSMU HOSTEL 5 — SAMPLE PASS ONLY\nDEMO-H5-2027\nNOT VALID FOR EVENT ENTRY"],{type:"text/plain"});
  const link=document.createElement("a");link.href=URL.createObjectURL(data);link.download="sample-event-pass.txt";link.click();URL.revokeObjectURL(link.href);return;
 }
});
document.addEventListener("input",ev=>{
 if(ev.target.id==="event-search"){
  state.query=ev.target.value;
  const list=filteredPublicEvents();
  const results=$("#event-results");if(results)results.innerHTML=renderEventResults(list);
  const count=$("#event-count");if(count)count.textContent=list.length+" "+t("results");
 }
});
document.addEventListener("change",ev=>{
 if(ev.target.id==="event-date-filter"){state.eventDateFilter=ev.target.value;render();}
 if(ev.target.id==="event-availability-filter"){state.eventAvailabilityFilter=ev.target.value;render();}
 if(ev.target.id==="settings-language"){state.lang=ev.target.value;savePref("hostel5-lang",state.lang);render();}
 if(ev.target.id==="settings-theme"){state.theme=ev.target.value;savePref("hostel5-theme",state.theme);render();}
});
// Live EventHub integration. All protected decisions are made by the Cloudflare API.
// Storage acceptance diagnostics use the production Worker; do not cache API responses in the app shell.
const EVENTHUB_WEB_API = "https://eventhub-web-api.ksmu.workers.dev";
Object.assign(state, {
  account: null, roles: [], registrations: [], passes: [],
  adminEvents: [], adminRegistrations: [], adminRoles: [],
  superAdminOverview: null, superAdminUsers: [], superAdminSecurityEvents: [], superAdminIncidents: [], superAdminOperations: null, superAdminSettings: [], superAdminReviews: [],
  volunteerEvents: [], organizerEvents: [], adminSummary: null,
  workspaceLoaded: {}, workspaceLoading: {}, workspaceErrors: {}
});
function sessionToken(){ try{return sessionStorage.getItem("eventhub-access-token")||"";}catch{return "";} }
function consumeReturnTo(){
 try{const path=sessionStorage.getItem("eventhub-return-to")||"";sessionStorage.removeItem("eventhub-return-to");return /^\/events\/[^/]+\/register$/.test(path)||/^\/invite\?token=[A-Za-z0-9_-]{40,60}$/.test(path)?path:"/me";}catch{return "/me";}
}
function saveSessionToken(value){try{if(value)sessionStorage.setItem("eventhub-access-token",value);else sessionStorage.removeItem("eventhub-access-token");}catch{}}
async function accountRequest(path,data){
 const endpoint=EVENTHUB_WEB_API+"/auth/"+String(path||"").replace(/^\/+|\/+$/g,"");
 const response=await fetch(endpoint,{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json"},body:JSON.stringify(data||{})});
 const payload=await response.json().catch(()=>({ok:false,message:"Invalid authentication response."}));
 if(!response.ok||payload.ok===false)throw new Error(payload.message||"Authentication could not be completed.");
 if(payload.accessToken)saveSessionToken(payload.accessToken);
 return payload;
}
async function handleOwnerMfaGate(payload){
 if(payload?.mfaRequired){
  state.mfaChallenge={token:String(payload.challengeToken||""),email:String(payload.account?.email||state.authEmail||"")};
  state.mfaSetup=null;state.mfaRecoveryCodes=null;
  if(state.mfaChallenge.email)state.authEmail=state.mfaChallenge.email;
  history.replaceState(null,"",location.pathname+"#/login");go("/login");render();
  authNotice(state.lang==="en"?"Enter the code from your authenticator app.":"Введите код из приложения-аутентификатора.");
  return true;
 }
 if(payload?.mfaSetupRequired){
  const setup=await accountRequest("mfa/enroll/start",{setupToken:payload.setupToken});
  state.mfaChallenge=null;state.mfaRecoveryCodes=null;
  state.mfaSetup={setupToken:String(payload.setupToken||""),secret:String(setup.secret||""),otpauthUri:String(setup.otpauthUri||""),email:String(setup.account||payload.account?.email||"")};
  if(state.mfaSetup.email)state.authEmail=state.mfaSetup.email;
  history.replaceState(null,"",location.pathname+"#/login");go("/login");render();
  authNotice(state.lang==="en"?"Set up your authenticator app, then enter its six-digit code.":"Настройте приложение-аутентификатор и введите шестизначный код.");
  return true;
 }
 return false;
}
async function apiRequest(path,options={},stepUpRetry=false){
 const isFormData=typeof FormData!=="undefined"&&options.body instanceof FormData;
 const headers={"Accept":"application/json",...(options.body&&!isFormData?{"Content-Type":"application/json"}:{}),...(sessionToken()?{"Authorization":"Bearer "+sessionToken()}:{}),...(options.headers||{})};
 const response=await fetch(EVENTHUB_WEB_API+path,{method:options.method||"GET",headers,...(options.body?{body:isFormData?options.body:JSON.stringify(options.body)}:{}),cache:"no-store"});
 const payload=await response.json().catch(()=>({ok:false,message:"The server returned an invalid response."}));
 if(response.status===428&&payload.code==="MFA_STEP_UP_REQUIRED"&&!stepUpRetry){
  const challenge=await apiRequest("/auth/mfa/step-up/start",{method:"POST",body:{}});
  const code=window.prompt(state.lang==="en"?"Confirm this sensitive action with your six-digit authenticator code. You may also enter a one-time recovery code.":"Подтвердите действие шестизначным кодом приложения-аутентификатора или одноразовым кодом восстановления.");
  if(!code||!String(code).trim())throw new Error("MFA verification was cancelled. No change was made.");
  await apiRequest("/auth/mfa/step-up/verify",{method:"POST",body:{challengeToken:challenge.challengeToken,code:String(code).trim()}});
  return apiRequest(path,options,true);
 }
 if(response.status===401){saveSessionToken("");state.account=null;state.roles=[];}
 if(!response.ok||payload.ok===false)throw new Error(payload.message||"The request could not be completed.");
 return payload;
}
function hasWebRole(role){
 if(role==="organizer")return false;
 return state.roles.some(item=>{
  const globalGrant=item.event_id==null;
  if(role==="super_admin")return item.role==="super_admin"&&globalGrant;
  if(role==="admin")return globalGrant&&(item.role==="admin"||item.role==="super_admin");
  return item.role===role||(item.role==="super_admin"&&globalGrant)||(item.role==="admin"&&globalGrant&&role!=="super_admin");
 });
}
function statusLabel(status){
 const map={pending:t("pending"),approved:t("approved"),rejected:t("cancelled"),waitlisted:t("waitlisted"),cancelled:t("cancelled"),active:t("open"),draft:t("draft"),archived:t("archived")};
 return map[status]||status||"—";
}
function authGate(){
 return pageShell('<div class="glass panel" style="max-width:620px;margin:40px auto;text-align:center;padding:32px"><div class="eyebrow">'+t("brand")+'</div><h2>'+t("loginTitle")+'</h2><p class="lead">'+(state.lang==="en"?"Sign in to access your registrations and assigned workspace.":"Войдите, чтобы открыть регистрации и доступные кабинеты.")+'</p><a class="btn btn-primary" href="#/login" data-route="/login">'+t("signIn")+'</a></div>');
}
function noPermission(){
 return pageShell('<div class="glass panel" style="max-width:620px;margin:40px auto;text-align:center;padding:32px"><div class="eyebrow">'+t("brand")+'</div><h2>'+t("denied")+'</h2><p class="lead">'+(state.lang==="en"?"This account has not been assigned the required role for this workspace.":"Этой учётной записи не назначена роль для данного кабинета.")+'</p><a class="btn btn-primary" href="#/me" data-route="/me">'+t("myHub")+'</a></div>');
}
async function refreshSession(){
 const token=sessionToken();if(!token){state.account=null;state.roles=[];return false;}
 try{const p=await apiRequest("/api/me");state.account=p.account;state.roles=p.roles||[];return true;}
 catch{state.account=null;state.roles=[];saveSessionToken("");return false;}
}
function loadWorkspaceData(path){
 let key="",job=null;
 if(path.startsWith("/me")){
  key="participant:"+path;
  job=async()=>{const [p,inbox]=await Promise.all([apiRequest("/api/me/registrations"),apiRequest("/api/me/inbox")]);state.registrations=p.registrations||[];state.inbox=inbox.notifications||[];if(path==="/me/pass"){const passRows=[];for(const r of state.registrations.filter(x=>x.status==="approved")){try{passRows.push((await apiRequest("/api/me/pass/"+r.id)).pass);}catch{}}state.passes=passRows;}if(path==="/me/sessions"){const s=await apiRequest("/api/me/sessions");state.sessions=s.sessions||[];}};
 }else if(path.startsWith("/volunteer")){
  key="volunteer";job=async()=>{const p=await apiRequest("/api/volunteer/events");state.volunteerEvents=p.events||[];if(path==="/volunteer/attendance"&&state.volunteerEvents[0]){const eventId=new URLSearchParams(location.hash.split("?")[1]||"").get("eventId")||state.volunteerEvents[0].id;const a=await apiRequest("/api/volunteer/attendance?eventId="+encodeURIComponent(eventId));state.volunteerAttendance=a.attendance||[];}};
 }else if(path.startsWith("/organizer")){
  key="organizer";job=async()=>{const p=await apiRequest("/api/organizer/events");state.organizerEvents=p.events||[];};
 }else if(path.startsWith("/admin")){
  key=path==="/admin"?"adminSummary":path==="/admin/control-centre"?"superAdminControl":path.startsWith("/admin/events")?"adminEvents":path==="/admin/registrations"?"adminRegistrations":path==="/admin/team"?"adminRoles":path==="/admin/communications"?"announcements":path==="/admin/media"?"adminMedia":path==="/admin/email-templates"?"emailTemplates":path==="/admin/analytics"?"adminAnalytics":path==="/admin/audit"?"adminAudit":path==="/admin/shifts"?"adminShifts":path==="/admin/attendance"?"adminAttendance":"";
  const jobs={
   superAdmin:async()=>{
    const [overview,users,providers,invitations,securityEvents,incidents,operations,settings,reviews]=await Promise.all([
     apiRequest("/api/super-admin/overview"),
     apiRequest("/api/super-admin/users?limit=100"),
     apiRequest("/api/super-admin/providers"),
     apiRequest("/api/super-admin/invitations"),
     apiRequest("/api/super-admin/security/events"),
     apiRequest("/api/super-admin/security/incidents"),
     apiRequest("/api/super-admin/operations"),
     apiRequest("/api/super-admin/settings"),
     apiRequest("/api/super-admin/access-reviews")
    ]);
    state.superAdminOverview=overview.overview||{};
    state.superAdminUsers=users.users||[];
    state.superAdminProviders=providers.providers||[];
    state.superAdminInvitations=invitations.invitations||[];
    state.superAdminInvitationEvents=invitations.events||[];
    state.superAdminSecurityEvents=securityEvents.events||[];
    state.superAdminIncidents=incidents.incidents||[];
    state.superAdminOperations={alerts:operations.alerts||[],runs:operations.runs||[],backups:operations.backups||[]};
    state.superAdminSettings=settings.settings||[];
    state.superAdminReviews=reviews.reviews||[];
   },
   adminSummary:async()=>{const [a,e,r]=await Promise.all([apiRequest("/api/admin/summary"),apiRequest("/api/admin/events"),apiRequest("/api/admin/registrations")]);state.adminSummary=a.summary;state.adminEvents=e.events||[];state.adminRegistrations=r.registrations||[];},
   adminMedia:async()=>{
    const p=await apiRequest("/api/admin/events");state.adminEvents=p.events||[];
    const eventId=state.eventMediaEventId||String(state.adminEvents.find(e=>e.status!=="archived")?.id||"");state.eventMediaEventId=eventId;
    if(eventId){const media=await apiRequest("/api/admin/events/"+encodeURIComponent(eventId)+"/media");state.adminEventMedia=media.media||[];
     await Promise.all(state.adminEventMedia.map(async item=>{try{const response=await fetch(EVENTHUB_WEB_API+"/api/admin/event-media/"+encodeURIComponent(item.id)+"/file",{headers:{"Authorization":"Bearer "+sessionToken()}});if(response.ok)item.previewUrl=URL.createObjectURL(await response.blob());}catch{}}));
    }
   },
   emailTemplates:async()=>{const p=await apiRequest("/api/admin/email-templates");state.emailTemplates=p.templates||[];},
   adminEvents:async()=>{const p=await apiRequest("/api/admin/events");state.adminEvents=p.events||[];},
   adminRegistrations:async()=>{const p=await apiRequest("/api/admin/registrations");state.adminRegistrations=p.registrations||[];},
   adminRoles:async()=>{const [p,e]=await Promise.all([apiRequest("/api/admin/roles"),apiRequest("/api/admin/events")]);state.adminRoles=p.roles||[];state.adminEvents=e.events||[];},
   announcements:async()=>{const [p,e]=await Promise.all([apiRequest("/api/admin/announcements"),apiRequest("/api/admin/events")]);state.adminAnnouncements=p.announcements||[];state.adminEvents=e.events||[];},adminAnalytics:async()=>{const p=await apiRequest("/api/admin/analytics");state.adminAnalytics=p.analytics||{};},adminAudit:async()=>{const p=await apiRequest("/api/admin/audit");state.adminAudit=p.audit||[];},adminShifts:async()=>{const [r,e,sh]=await Promise.all([apiRequest("/api/admin/roles"),apiRequest("/api/admin/events"),apiRequest("/api/admin/shifts")]);state.adminRoles=r.roles||[];state.adminEvents=e.events||[];state.volunteerShifts=sh.shifts||[];},superAdminControl:async()=>{const [o,u,se,si,op,st,rv,pv,iv]=await Promise.all([apiRequest("/api/super-admin/overview"),apiRequest("/api/super-admin/users"),apiRequest("/api/super-admin/security/events"),apiRequest("/api/super-admin/security/incidents"),apiRequest("/api/super-admin/operations"),apiRequest("/api/super-admin/settings"),apiRequest("/api/super-admin/access-reviews"),apiRequest("/api/super-admin/providers").catch(()=>({providers:[]})),apiRequest("/api/super-admin/invitations").catch(()=>({invitations:[],events:[]}))]);state.superAdminOverview=o.overview;state.superAdminUsers=u.users||[];state.superAdminSecurityEvents=se.events||[];state.superAdminIncidents=si.incidents||[];state.superAdminOperations={alerts:op.alerts||[],runs:op.runs||[],backups:op.backups||[]};state.superAdminSettings=st.settings||[];state.superAdminReviews=rv.reviews||[];state.superAdminProviders=pv.providers||[];state.superAdminInvitations=iv.invitations||[];state.superAdminInvitationEvents=iv.events||[];},adminAttendance:async()=>{const q=new URLSearchParams(location.hash.split("?")[1]||"");const eventId=q.get("eventId");const p=await apiRequest("/api/admin/attendance"+(eventId?"?eventId="+encodeURIComponent(eventId):""));state.adminAttendance=p.attendance||[];}
  };
  job=jobs[key];
 }
 if(!key||!job||state.workspaceLoaded[key]||state.workspaceLoading[key])return;
 state.workspaceLoading[key]=true;
 job().then(()=>{state.workspaceLoaded[key]=true;delete state.workspaceErrors[key];})
 .catch(error=>{state.workspaceErrors[key]=error.message||"Unable to load workspace data.";})
 .finally(()=>{state.workspaceLoading[key]=false;if(currentRoute()===path)render();});
}
function header(){
 const path=currentRoute(), roles=[];
 if(state.account){
  roles.push('<a class="btn btn-ghost btn-small" href="#/me" data-route="/me">'+t("myHub")+'</a>');
  if(hasWebRole("volunteer"))roles.push('<a class="btn btn-ghost btn-small" href="#/volunteer" data-route="/volunteer">'+t("volunteer")+'</a>');
  if(hasWebRole("organizer"))roles.push('<a class="btn btn-ghost btn-small" href="#/organizer" data-route="/organizer">'+t("organizer")+'</a>');
  if(hasWebRole("admin"))roles.push('<a class="btn btn-ghost btn-small" href="#/admin" data-route="/admin">'+t("admin")+'</a>');
 }
 const links=[["/","home"],["/events","events"],["/calendar","calendar"],["/announcements","news"],["/about","about"]];
 return '<header class="topbar"><div class="topbar-inner"><a class="brand" href="#/" data-route="/" aria-label="'+t("brand")+'"><span class="brand-mark"><img src="/assets/hostel5-brand.webp" alt="" aria-hidden="true" loading="eager"></span><span><span class="brand-title">'+t("brand")+'</span><span class="brand-sub">'+t("sub")+'</span></span></a><nav class="topnav" aria-label="Main navigation">'+links.map(x=>'<a href="#'+x[0]+'" data-route="'+x[0]+'" class="'+(path===x[0]?'active':'')+'">'+t(x[1])+'</a>').join("")+'</nav><div class="header-actions"><button class="lang-btn" data-action="language">'+(state.lang==="en"?"EN":"RU")+'</button><button class="theme-btn" data-action="theme">'+(state.theme==="light"?"☼":state.theme==="dark"?"☾":"◐")+'</button>'+roles.join("")+(state.account?'<span class="muted" style="font-size:10px;max-width:130px;overflow:hidden;text-overflow:ellipsis">'+safeText(state.account.email)+'</span><button class="btn btn-ghost btn-small" data-action="logout">'+(state.lang==="en"?"Sign out":"Выйти")+'</button>':'<a class="btn btn-primary btn-small" href="#/login" data-route="/login">'+t("signIn")+'</a>')+'</div></div></header>';
}
function workspaceLayout(role,path,content){
 const desc=role==="participant"?(state.lang==="en"?"Your registrations, passes and account details.":"Ваши регистрации, пропуска и данные аккаунта."):role==="volunteer"?t("volunteerText"):role==="organizer"?t("organizerText"):t("adminText");
 return '<div class="container page"><div class="workspace">'+roleSidebar(role,path)+'<div class="workspace-main"><div class="workspace-head"><div><div class="eyebrow">'+safeText(state.account?.email||"")+' · '+t(role)+'</div><h2>'+roleTitle(role,path)+'</h2><p>'+desc+'</p></div></div>'+content+'</div></div></div>'+footer();
}
function renderStaffInviteAccept(){
 if(!state.account){try{sessionStorage.setItem("eventhub-return-to",location.hash.slice(1)||"/invite");}catch{}return authGate();}
 const token=new URLSearchParams(location.hash.split("?")[1]||"").get("token")||"";
 return pageShell(pageHead("STAFF INVITATION","Accept an event staff invitation","Sign in using the invited email address, then enter the one-time invitation token.")+'<form class="glass panel" style="max-width:620px" data-form="staff-invitation-accept"><div class="field"><label>Invitation token</label><input class="input" name="token" value="'+safeText(token)+'" required minlength="40" maxlength="60" autocomplete="off"></div><button class="btn btn-primary" type="submit">Accept invitation</button></form>');
}
function renderCommunity(eventId){
 const key=String(eventId||""),event=eventById(key);
 if(!Number.isSafeInteger(Number(key))||Number(key)<=0||!event)return pageShell('<div class="glass panel"><h2>'+safeText(t("notFound"))+'</h2><a class="text-link" href="#/events" data-route="/events">'+safeText(t("backEvents"))+'</a></div>');
 state.communityCache=state.communityCache||{};
 let model=state.communityCache[key];
 if(!model){
  model={loading:true,error:"",discussions:[],comments:[],polls:[],pollResults:[]};
  state.communityCache[key]=model;
  Promise.all([
   apiRequest("/api/events/discussions?eventId="+encodeURIComponent(key)),
   apiRequest("/api/events/discussion-comments?eventId="+encodeURIComponent(key)),
   apiRequest("/api/events/polls?eventId="+encodeURIComponent(key)),
   apiRequest("/api/events/poll-results?eventId="+encodeURIComponent(key))
  ]).then(([discussions,comments,polls,results])=>{
   model.discussions=discussions.discussions||[];
   model.comments=comments.comments||[];
   model.polls=polls.polls||[];
   model.pollResults=results.polls||[];
  }).catch(error=>{model.error=error.message||"Community content could not be loaded.";})
   .finally(()=>{model.loading=false;if(currentRoute()==="/events/"+key+"/community")render();});
 }
 const title=local(event.name),en=state.lang!=="ru";
 if(model.loading)return pageShell(pageHead(t("community").toUpperCase(),title,en?"Event discussions, comments and polls.":"Обсуждения, комментарии и опросы мероприятия.")+emptyPanel(en?"Loading the event community…":"Загрузка сообщества мероприятия…"));
 if(model.error)return pageShell(pageHead(t("community").toUpperCase(),title,en?"Event discussions and polls.":"Обсуждения и опросы мероприятия.")+'<div class="notice error">'+safeText(model.error)+'</div><button class="btn btn-ghost" data-action="community-retry" data-id="'+safeText(key)+'">'+(en?"Try again":"Повторить")+'</button>');
 const commentsByDiscussion=new Map();
 (model.comments||[]).forEach(comment=>{const id=String(comment.discussion_id||"");if(!commentsByDiscussion.has(id))commentsByDiscussion.set(id,[]);commentsByDiscussion.get(id).push(comment);});
 const discussions=(model.discussions||[]).map(discussion=>{
  const id=String(discussion.id||""),comments=commentsByDiscussion.get(id)||[];
  const commentList=comments.map(comment=>'<article class="list-item"><div class="list-main"><b>'+safeText(comment.full_name|| (en?"Community member":"Участник сообщества"))+'</b><span>'+safeText(comment.body)+'</span><span class="tiny">'+displayDateTime(comment.created_at)+'</span></div></article>').join("");
  const form=state.account?'<form class="stack" data-form="community-comment" data-discussion-id="'+safeText(id)+'"><div class="field"><label>'+(en?"Add a comment":"Добавить комментарий")+'</label><textarea class="textarea" name="body" rows="2" minlength="2" maxlength="2000" required></textarea></div><button class="btn btn-ghost btn-small" type="submit">'+(en?"Post comment":"Отправить комментарий")+'</button></form>':'<p class="tiny">'+(en?"Sign in to comment.":"Войдите, чтобы оставить комментарий.")+' <a class="text-link" href="#/login" data-route="/login">'+(en?"Sign in":"Войти")+'</a></p>';
  return '<article class="glass panel"><div class="panel-head"><div><h3>'+safeText(discussion.title)+'</h3><span class="tiny">'+safeText(discussion.full_name|| (en?"Community member":"Участник сообщества"))+' · '+displayDateTime(discussion.created_at)+'</span></div></div><p class="muted" style="white-space:pre-wrap">'+safeText(discussion.body)+'</p><div class="stack"><h4>'+(en?"Comments ("+comments.length+")":"Комментарии ("+comments.length+")")+'</h4>'+(commentList||'<p class="tiny muted">'+(en?"No comments yet.":"Комментариев пока нет.")+'</p>')+form+'</div></article>';
 }).join("");
 const resultsByPoll=new Map((model.pollResults||[]).map(poll=>[String(poll.id),poll]));
 const polls=(model.polls||[]).map(poll=>{
  const id=String(poll.id||""),result=resultsByPoll.get(id),options=poll.options||[],closed=!!(poll.closes_at&&Date.parse(poll.closes_at)<=Date.now());
  const total=Number(result?.totalVotes||0);
  const optionRows=options.map((option,index)=>{
   const label=typeof option==="string"?option:String(option?.label||"");
   const votes=Number(result?.options?.[index]?.votes||0),percentage=total?Math.round(votes/total*100):0;
   return '<div class="stack" style="gap:5px"><div class="panel-head"><span>'+safeText(label)+'</span><span class="tiny">'+votes+' · '+percentage+'%</span></div><div class="progress-track"><div class="progress-bar" style="width:'+percentage+'%"></div></div></div>';
  }).join("");
  const voteForm=state.account&&!closed?'<form class="stack" data-form="community-poll-vote"><input type="hidden" name="pollId" value="'+safeText(id)+'"><div class="stack">'+options.map((option,index)=>'<label class="choice"><input type="radio" name="optionIndex" value="'+index+'" required> '+safeText(typeof option==="string"?option:option?.label||"")+'</label>').join("")+'</div><button class="btn btn-primary btn-small" type="submit">'+(en?"Vote":"Голосовать")+'</button><p class="tiny">'+(en?"One vote per account.":"Один голос от аккаунта.")+'</p></form>':closed?'<p class="tiny">'+(en?"This poll is closed.":"Опрос завершён.")+'</p>':'<p class="tiny">'+(en?"Sign in to vote.":"Войдите, чтобы проголосовать.")+' <a class="text-link" href="#/login" data-route="/login">'+(en?"Sign in":"Войти")+'</a></p>';
  return '<article class="glass panel"><div class="panel-head"><div><h3>'+safeText(poll.question)+'</h3><span class="tiny">'+(poll.closes_at?(en?"Closes ":"Закрывается ")+displayDateTime(poll.closes_at):(en?"Open poll":"Открытый опрос"))+'</span></div><span class="badge">'+total+' '+(en?"votes":"голосов")+'</span></div><div class="stack">'+optionRows+'</div>'+voteForm+'</article>';
 }).join("");
 const createDiscussion=state.account?'<section class="glass panel"><h3>'+(en?"Start a discussion":"Начать обсуждение")+'</h3><form class="stack" data-form="community-discussion"><input type="hidden" name="eventId" value="'+safeText(key)+'"><div class="field"><label>'+(en?"Discussion title":"Тема обсуждения")+'</label><input class="input" name="title" minlength="3" maxlength="160" required></div><div class="field"><label>'+(en?"Message":"Сообщение")+'</label><textarea class="textarea" name="body" rows="4" minlength="2" maxlength="5000" required></textarea></div><button class="btn btn-primary" type="submit">'+(en?"Publish discussion":"Опубликовать обсуждение")+'</button></form></section>':'<section class="notice">'+(en?"Sign in to start a discussion or comment.":"Войдите, чтобы начать обсуждение или комментировать.")+' <a class="text-link" href="#/login" data-route="/login">'+(en?"Sign in":"Войти")+'</a></section>';
 return pageShell('<div class="panel-head"><a class="text-link" href="#/events/'+safeText(key)+'" data-route="/events/'+safeText(key)+'">← '+safeText(en?"Back to event":"К мероприятию")+'</a><a class="text-link" href="#/events" data-route="/events">'+safeText(t("backEvents"))+'</a></div>'+pageHead(t("community").toUpperCase(),title,en?"Meet attendees, discuss the event and take part in polls.":"Общайтесь с участниками, обсуждайте мероприятие и участвуйте в опросах.")+'<div class="stack">'+createDiscussion+'<section class="stack"><h3>'+(en?"Event polls":"Опросы мероприятия")+'</h3>'+(polls||emptyPanel(en?"There are no active polls for this event.":"Для этого мероприятия пока нет активных опросов."))+'</section><section class="stack"><h3>'+(en?"Discussions":"Обсуждения")+'</h3>'+(discussions||emptyPanel(en?"No discussions have been started yet.":"Обсуждений пока нет."))+'</section></div>');
}

function renderRoute(path){
 if(path==="/")return renderHome();
 if(path==="/events")return renderEventsPage();
 if(path==="/calendar")return renderCalendar();
 if(path==="/announcements")return renderAnnouncements();
 if(path==="/about")return renderAbout();
 if(path==="/help")return renderHelp();
 if(path==="/login")return renderAuth("login");
 if(path==="/signup")return renderAuth("signup");
 if(path==="/forgot-password"||path==="/reset-password")return renderAuth("forgot");
 if(path==="/verify-email")return renderAuth("verify");
 if(path==="/terms"||path==="/privacy"||path==="/contacts")return renderLegal(path);
 if(path==="/invite")return renderStaffInviteAccept();
 if(path.startsWith("/verify/"))return renderCertificate(decodeURIComponent(path.split("/")[2]||""));
 if(path.startsWith("/events/")&&path.endsWith("/community"))return renderCommunity(path.split("/")[2]);
 if(path.startsWith("/events/")&&path.endsWith("/register")){if(!state.account){try{sessionStorage.setItem("eventhub-return-to",path);}catch{}return authGate();}return renderRegistration(path.split("/")[2]);}
 if(path.startsWith("/events/"))return renderEventDetail(path.split("/")[2]);
 if(path.startsWith("/system/"))return renderSystem(path);
 if(path.startsWith("/me")){if(!state.account)return authGate();state.role="guest";return renderWorkspace(path,"guest");}
 if(path.startsWith("/volunteer")){if(!state.account)return authGate();if(!hasWebRole("volunteer"))return noPermission();state.role="volunteer";return renderWorkspace(path,"volunteer");}
 if(path.startsWith("/admin")){if(!state.account)return authGate();if(!hasWebRole("admin"))return noPermission();state.role="admin";return renderWorkspace(path,"admin");}
 return pageShell('<div class="glass panel" style="max-width:580px;margin:50px auto;text-align:center"><div style="font-size:38px">⌕</div><h2>'+t("notFound")+'</h2><a class="btn btn-primary" href="#/" data-route="/">'+t("goHome")+'</a></div>');
}
function render(){
 const path=currentRoute();
 if(path.startsWith("/me"))state.role="guest";else if(path.startsWith("/volunteer"))state.role="volunteer";else if(path.startsWith("/organizer"))state.role="organizer";else if(path.startsWith("/admin"))state.role="admin";
 const useLight=state.theme==="light"||(state.theme==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches);
 document.body.classList.toggle("light-mode",!!useLight);
 $("#site-header").innerHTML=header();$("#app").innerHTML=renderRoute(path);$("#mobile-bottom").innerHTML=mobileNav();
 document.documentElement.lang=state.lang;
 document.title=(path==="/"?"KSMU Hostel 5 — Events & Community":roleTitle(state.role,path)+" · KSMU Hostel 5");
 if(state.account&&(path.startsWith("/me")||path.startsWith("/volunteer")||path.startsWith("/admin")))loadWorkspaceData(path);
 if(!path.startsWith("/volunteer/scan"))stopCamera();
}
function renderAuth(kind){
 const isSignup=kind==="signup",isVerify=kind==="verify",isForgot=kind==="forgot";
 const telegramPendingToken=new URLSearchParams(location.search).get("telegram_pending")||"";
 const isTelegramPending=!!telegramPendingToken;
 const isMfaChallenge=!!state.mfaChallenge,isMfaSetup=!!state.mfaSetup,isMfaRecovery=Array.isArray(state.mfaRecoveryCodes);
 const heading=isMfaRecovery?"Save your recovery codes":isMfaSetup?"Protect your Super Admin account":isMfaChallenge?"Verify your identity":isTelegramPending?"Finish Telegram sign-in":isSignup?t("signUpTitle"):isForgot?t("forgotTitle"):isVerify?t("verifyTitle"):t("loginTitle");
 const desc=isMfaRecovery?"Store these one-time recovery codes somewhere private and secure.":isMfaSetup?"The Primary Owner must enrol an authenticator before using privileged administration.":isMfaChallenge?"Enter a current six-digit authenticator code or an unused recovery code.":isTelegramPending?"Verify your email address to finish creating your EventHub account.":isSignup?t("signUpText"):isForgot?t("forgotText"):isVerify?t("verifyText"):t("loginText");
 let form="";
 if(isMfaRecovery){
  form='<div class="notice warning">These codes are shown once. Each code can be used one time if your authenticator is unavailable.</div><div class="glass panel" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:16px 0">'+state.mfaRecoveryCodes.map(code=>'<code style="font-size:13px;font-weight:700;letter-spacing:1px">'+safeText(code)+'</code>').join("")+'</div><form data-form="mfa-recovery-saved"><button class="btn btn-primary" style="width:100%" type="submit">I have saved my recovery codes</button></form>';
 }else if(isMfaSetup){
  form='<div class="notice">Open your authenticator app, add a new account, and enter this setup key manually.</div><div class="glass panel" style="margin:14px 0;text-align:center"><div class="eyebrow">One-time setup key</div><code style="font-size:18px;font-weight:800;letter-spacing:2px;word-break:break-all">'+safeText(state.mfaSetup.secret)+'</code><p class="muted" style="font-size:11px;margin-top:12px">Account: '+safeText(state.mfaSetup.email||"Primary Owner")+' · EventHub · 30-second codes</p></div><form data-form="mfa-enroll-confirm"><div class="field"><label>Six-digit authenticator code</label><input class="input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></div><button class="btn btn-primary" style="width:100%" type="submit">Confirm and enable MFA</button></form>';
 }else if(isMfaChallenge){
  form='<form data-form="mfa-challenge"><div class="field"><label>Authenticator or recovery code</label><input class="input" name="code" type="text" minlength="6" maxlength="40" autocomplete="one-time-code" autocapitalize="characters" required></div><button class="btn btn-primary" style="width:100%" type="submit">Verify and sign in</button></form>';
 }else if(isTelegramPending){
  form=state.telegramEmailRequested
   ? '<form data-form="telegram-verify"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="email" value="'+safeText(state.authEmail)+'"></div><div class="field"><label>6-digit email code</label><input class="input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></div><button class="btn btn-primary" style="width:100%" type="submit">Verify email and finish Telegram sign-in</button></form>'
   : '<form data-form="telegram-email"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="email"></div><button class="btn btn-primary" style="width:100%" type="submit">Continue with verified email</button></form>';
 }else if(isSignup){
  form='<form data-form="signup"><div class="field"><label>'+t("name")+'</label><input class="input" name="name" required minlength="2" autocomplete="name"></div><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="email"></div><div class="field"><label>'+t("phone")+' (+country code)</label><input class="input" type="tel" name="phone" required autocomplete="tel" placeholder="+7 900 000 00 00"></div><div class="field"><label>'+t("password")+'</label><input class="input" type="password" name="password" minlength="8" required autocomplete="new-password"></div><div class="field"><label>'+t("confirmPassword")+'</label><input class="input" type="password" name="confirm" minlength="8" required></div><div class="field"><label><input type="checkbox" required> '+t("acceptTerms")+'</label></div><button class="btn btn-primary" style="width:100%" type="submit">'+t("createAccount")+'</button></form>';
  form+='<div class="provider-row" style="margin-top:16px"><button class="provider-btn" data-action="google-login">G&nbsp; '+t("continueGoogle")+'</button><button class="provider-btn telegram-provider" data-action="telegram-login">➤&nbsp; '+t("continueTelegram")+'</button></div>';
 }else if(isVerify){
  form='<form data-form="verify"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required value="'+safeText(state.authEmail)+'"></div><div class="field"><label>6-digit verification code</label><input class="input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></div><button class="btn btn-primary" style="width:100%" type="submit">'+t("verifyTitle")+'</button></form>';
 }else if(isForgot){
  form='<form data-form="forgot"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required></div><div class="field"><label>6-digit recovery code</label><input class="input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></div><div class="field"><label>'+t("password")+' (new)</label><input class="input" type="password" name="password" minlength="8" required></div><button class="btn btn-ghost" type="button" data-action="request-recovery">'+(state.lang==="en"?"Send recovery code":"Отправить код восстановления")+'</button><button class="btn btn-primary" style="width:100%;margin-top:10px" type="submit">'+(state.lang==="en"?"Reset password":"Сбросить пароль")+'</button></form>';
 }else{
  form='<form data-form="login"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="username"></div><div class="field"><label>'+t("password")+'</label><input class="input" type="password" name="password" required autocomplete="current-password"></div><div style="display:flex;justify-content:flex-end;margin:-3px 0 14px"><a class="text-link" href="#/forgot-password" data-route="/forgot-password">'+t("forgot")+'</a></div><button class="btn btn-primary" style="width:100%" type="submit">'+t("signIn")+' ↗</button></form>';
  form+='<div class="provider-row" style="margin-top:16px"><button class="provider-btn" data-action="google-login">G&nbsp; '+t("continueGoogle")+'</button><button class="provider-btn telegram-provider" data-action="telegram-login">➤&nbsp; '+t("continueTelegram")+'</button></div>';
 }
 return pageShell('<div class="auth-layout"><div class="auth-story"><div class="eyebrow">'+t("brand")+'</div><h1>'+heading+'</h1><p class="lead">'+desc+'</p><div class="auth-extra callout" style="margin-top:22px">'+(state.lang==="en"?"Your account is protected by verified email and secure sessions.":"Ваша учётная запись защищена подтверждением почты и безопасной сессией.")+'</div></div><section class="auth-card glass"><div class="eyebrow">'+t("workspace")+'</div><h2 style="font-size:27px;margin:8px 0 9px">'+heading+'</h2><p class="muted" style="font-size:11px;margin-bottom:22px">'+desc+'</p>'+form+((isTelegramPending||isMfaChallenge||isMfaSetup||isMfaRecovery)?"":'<p class="muted" style="font-size:10px;text-align:center;margin:18px 0 0">'+(isSignup?t("alreadyAccount"):t("noAccount"))+' <a class="text-link" href="#/'+(isSignup?"login":"signup")+'" data-route="/'+(isSignup?"login":"signup")+'">'+(isSignup?t("signInLink"):t("createAccount"))+'</a></p>')+'</section></div>');
}
function renderEventDetail(id){
 const e=eventById(id);if(!e)return pageShell('<div class="glass panel" style="max-width:620px;margin:35px auto;text-align:center"><h2>'+t("notFound")+'</h2><p class="muted">'+(state.lang==="en"?"This event is not in the published catalogue.":"Этого события нет в опубликованной афише.")+'</p><a class="btn btn-primary" href="#/events" data-route="/events">'+t("backEvents")+'</a></div>');
 const canRegister=e.registration_open===true;
 return pageShell('<div style="margin-bottom:18px"><a class="text-link" href="#/events" data-route="/events">← '+t("backEvents")+'</a></div><div class="hero" style="padding:0 0 28px;grid-template-columns:1fr .8fr"><div><span class="badge '+(canRegister?"success":"warning")+'">● '+(canRegister?t("open"):t("closed"))+'</span><div class="eyebrow" style="margin-top:16px">'+t("events")+'</div><h1>'+safeText(local(e.name))+'</h1><p class="lead">'+safeText(local(e.desc))+'</p><div class="hero-actions"><a class="btn btn-primary" href="#/events/'+safeText(e.id)+'/register" data-route="/events/'+safeText(e.id)+'/register" '+(canRegister?"":"aria-disabled=\"true\"")+'>'+t("register")+' ↗</a></div></div><div class="featured-card glass" style="transform:none;width:100%"><div class="featured-cover cover-2" style="height:250px"><span class="cover-label">'+t("featured")+'</span></div><div class="featured-info"><div class="featured-topline"><span>'+safeText(e.event_date)+'</span><span>'+safeText(e.time||"")+'</span></div><h3>'+safeText(local(e.name))+'</h3></div></div></div><div class="split"><div class="stack"><article class="glass panel"><h3>'+t("eventAbout")+'</h3><p class="muted" style="font-size:12px;line-height:1.8">'+safeText(local(e.desc))+'</p></article></div><aside class="glass panel"><h3>'+t("whatToKnow")+'</h3>'+detailRow("◷",t("date"),e.event_date+" · "+e.time)+detailRow("⌖",t("venue"),e.venue)+detailRow("♧",t("status"),canRegister?t("open"):t("closed"))+'</aside></div>');
}
function renderRegistration(id){
 const e=eventById(id||state.selectedEvent);
 if(!e)return pageShell('<div class="empty">'+t("notFound")+'</div>');
 if(!state.account)return authGate();
 if(e.registration_open!==true)return pageShell('<div class="glass panel" style="max-width:680px;margin:34px auto"><div class="notice warning">'+(state.lang==="en"?"Registration is closed for this event.":"Регистрация на это событие закрыта.")+'</div><a class="text-link" href="#/events/'+safeText(e.id)+'" data-route="/events/'+safeText(e.id)+'">← '+t("backEvents")+'</a></div>');
 const schema=Array.isArray(e.registration_schema)&&e.registration_schema.length?e.registration_schema:[{key:"full_name",label:t("fullName"),type:"text",required:true,maxLength:100},{key:"phone",label:t("phone"),type:"tel",required:true,maxLength:30}];
 const fields=schema.map(field=>{
  const key=safeText(field.key||"field"),label=safeText(field.label||field.key||"Field"),required=field.required?"required":"",maxLength=Number.isInteger(field.maxLength)&&field.maxLength>0?' maxlength="'+field.maxLength+'"':"";
  if(field.type==="checkbox")return '<div class="field"><label><input type="checkbox" name="'+key+'" value="accepted" '+required+'> '+label+(field.required?" *":"")+'</label></div>';
  if(field.type==="select")return '<div class="field"><label>'+label+(field.required?" *":"")+'</label><select class="select" name="'+key+'" '+required+'><option value="">—</option>'+(Array.isArray(field.options)?field.options:[]).map(v=>'<option value="'+safeText(v)+'">'+safeText(v)+'</option>').join("")+'</select></div>';
  if(field.type==="textarea")return '<div class="field"><label>'+label+(field.required?" *":"")+'</label><textarea class="textarea" name="'+key+'" '+required+maxLength+'></textarea></div>';
  const type=["text","tel","email","number","date"].includes(field.type)?field.type:"text";
  return '<div class="field"><label>'+label+(field.required?" *":"")+'</label><input class="input" name="'+key+'" type="'+type+'" '+required+maxLength+'></div>';
 }).join("");
 return pageShell('<div style="margin-bottom:18px"><a class="text-link" href="#/events/'+safeText(e.id)+'" data-route="/events/'+safeText(e.id)+'">← '+t("back")+'</a></div>'+pageHead(t("register").toUpperCase(),t("registerTitle"),state.lang==="en"?"Submit your details to request a place. The organiser will review your registration.":"Укажите данные для регистрации. Организатор проверит заявку.")+'<div class="split"><section class="glass panel"><div class="eyebrow">'+t("event")+'</div><h3>'+safeText(local(e.name))+'</h3><p class="muted">'+safeText(e.event_date+" · "+e.time+" · "+e.venue)+'</p><p class="muted">'+safeText(state.account.email)+'</p><form id="registration-form" data-event-id="'+safeText(e.id)+'" style="margin-top:22px">'+fields+'<div class="field"><label><input type="checkbox" name="consent" value="accepted" required> '+t("consent")+'</label></div><button class="btn btn-primary" type="submit">'+(state.lang==="en"?"Submit registration":"Отправить заявку")+' ↗</button><div id="registration-result" aria-live="polite"></div></form></section><aside class="glass panel"><h3>'+t("registrationSteps")+'</h3><p class="muted">'+(state.lang==="en"?"Your registration is saved in EventHub. The organiser will review it. Approved registrations receive a secure QR pass in My Hub.":"Заявка будет сохранена в EventHub. Организатор проверит её. После одобрения QR-пропуск появится в личном кабинете.")+'</p></aside></div>');
}
function publicStatus(status){return '<span class="badge '+(status==="approved"?"success":status==="rejected"?"warning":"")+'">'+safeText(statusLabel(status))+'</span>';}
function workspaceParticipant(path){
 const rows=state.registrations||[];
 if(path==="/me"||path==="/me/registrations"){
  const list=rows.length?rows.map(r=>'<div class="list-item"><div class="row"><b>'+safeText(r.title_en||r.event_name||("Event #"+r.event_id))+'</b>'+publicStatus(r.status)+'</div><div class="sub">'+safeText(r.event_date||"")+' · '+safeText(r.event_time||"")+' · '+safeText(r.venue||"")+'</div>'+(r.status==="approved"?'<a class="text-link" href="#/me/pass" data-route="/me/pass">'+t("myPass")+' →</a>':"")+(["pending","waitlisted","approved"].includes(r.status)?'<button class="action-link" data-action="cancel-registration" data-id="'+safeText(r.id)+'">'+(state.lang==="en"?"Cancel registration":"Отменить заявку")+'</button>':"")+'</div>').join(""):'<div class="empty">'+(state.lang==="en"?"You have no registrations yet. Browse published events to get started.":"У вас пока нет регистраций. Откройте афишу, чтобы выбрать событие.")+'</div>';
  if(path==="/me/registrations")return pageHead(t("registrations").toUpperCase(),t("registrations"),t("upcomingRegistrations"))+'<div class="glass panel stack">'+list+'</div>';
  return '<div class="stats">'+statCard(t("registrations"),String(rows.length),t("myHub"),"▤")+statCard(t("pending"),String(rows.filter(r=>r.status==="pending").length),"Awaiting organiser review","◷")+statCard(t("myPass"),String(rows.filter(r=>r.status==="approved").length),"Approved registrations","▦")+statCard(t("notifications"),String(announcements.length),"Public updates","♧")+'</div><div class="split"><div class="glass panel"><div class="panel-head"><h3>'+t("upcomingRegistrations")+'</h3><a class="text-link" href="#/me/registrations" data-route="/me/registrations">'+t("seeAll")+' →</a></div>'+list+'</div><div class="glass panel"><h3>'+t("quickActions")+'</h3><div class="stack"><a class="side-link" href="#/events" data-route="/events">＋ '+t("explore")+'</a><a class="side-link" href="#/me/pass" data-route="/me/pass">▦ '+t("myPass")+'</a><a class="side-link" href="#/me/profile" data-route="/me/profile">◎ '+t("profile")+'</a></div></div></div>';
 }
 if(path==="/me/pass"){
  const pass=state.passes||[];
  return pageHead(t("myPass").toUpperCase(),t("passTitle"),state.lang==="en"?"Approved registrations with their verifiable QR entry passes.":"Подтверждённые регистрации и QR-пропуска для входа.")+(pass.length?'<div class="stack">'+pass.map(p=>'<article class="glass panel"><div class="pass-preview"><div><span class="badge success">'+t("approved")+'</span><h2>'+safeText(state.lang==="ru"?(p.title_ru||p.title_en):p.title_en)+'</h2><p class="muted">'+safeText(p.event_date+" · "+p.event_time+" · "+p.venue)+'</p><b>'+safeText(p.passCode)+'</b><p class="tiny">'+(state.lang==="en"?"Present this QR code at the assigned entry point.":"Покажите этот QR-код на входе.")+'</p></div><div class="qr-placeholder">'+(window.createHostel5QR?'<img alt="Verified event pass QR code" width="190" height="190" src="'+window.createHostel5QR(p.qrToken)+'">':'<code>'+safeText(p.qrToken.slice(0,18))+'…</code>')+'</div></div></article>').join("")+'</div>':'<div class="glass panel"><div class="empty">'+(state.lang==="en"?"No approved passes yet. A QR pass appears after an organiser approves your registration.":"Пока нет подтверждённых пропусков. QR-код появится после одобрения заявки организатором.")+'</div></div>');
 }
 if(path==="/me/payments")return pageHead(t("payments").toUpperCase(),t("payments"),state.lang==="en"?"This website currently accepts free-event registrations only. Online payment processing has not been connected.":"Сейчас сайт поддерживает регистрацию на бесплатные события. Онлайн-оплата не подключена.")+'<div class="notice warning">'+(state.lang==="en"?"Do not send money through this website. Paid registration will remain unavailable until a payment provider is securely integrated.":"Не переводите деньги через этот сайт. Платная регистрация будет недоступна до подключения платёжного провайдера.")+'</div>';
 if(path==="/me/notifications")return pageHead(t("notifications").toUpperCase(),t("notifications"),t("announcementText"))+'<div class="glass panel stack">'+announcements.map(announcementCard).join("")+'</div>';
 if(path==="/me/profile")return pageHead(t("profile").toUpperCase(),t("profileTitle"),t("profileText"))+'<form class="glass panel" data-form="profile"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" value="'+safeText(state.account?.email||"")+'" readonly></div><div class="field"><label>'+t("fullName")+'</label><input class="input" name="fullName" value="'+safeText(state.account?.fullName||"")+'" minlength="2" maxlength="100" required autocomplete="name"></div><div class="field"><label>'+t("phone")+'</label><input class="input" name="phone" type="tel" value="'+safeText(state.account?.phone||"")+'" placeholder="+7 900 000 00 00" autocomplete="tel"></div><p class="muted">'+(state.lang==="en"?"Changing your phone number clears its verification status.":"При изменении номера телефона статус его подтверждения сбрасывается.")+'</p><button class="btn btn-primary" type="submit">'+t("save")+'</button></form>';
 return pageHead(t("feedback").toUpperCase(),t("feedbackTitle"),state.lang==="en"?"Feedback forms will be enabled once the event survey service is added.":"Формы отзывов будут доступны после подключения сервиса опросов.")+'<div class="notice">'+t("noData")+'</div>';
}
function workspaceVolunteer(path){
 const assigned=state.volunteerEvents||[];
 if(path==="/volunteer")return pageHead(t("volunteerHome").toUpperCase(),t("volunteerTitle"),t("volunteerText"))+'<div class="glass panel stack">'+(assigned.length?assigned.map(e=>'<div class="list-item"><b>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</b><span class="sub">'+safeText(e.event_date+" · "+e.event_time+" · "+e.venue)+'</span><a class="text-link" href="#/volunteer/scan?eventId='+e.id+'" data-route="/volunteer/scan?eventId='+e.id+'">'+t("scanner")+' →</a></div>').join(""):'<div class="empty">'+(state.lang==="en"?"No volunteer assignments yet. An administrator must assign you to an event.":"Пока нет назначений волонтёра. Администратор должен назначить вас на событие.")+'</div>')+'</div>';
 if(path==="/volunteer/scan"){
  const selected=new URLSearchParams(location.hash.split("?")[1]||"").get("eventId")||assigned[0]?.id||"";
  return pageHead(t("scanner").toUpperCase(),t("scanner"),state.lang==="en"?"Scan a valid approved pass at your assigned event.":"Сканируйте действительный подтверждённый пропуск на назначенном событии.")+'<div class="scanner-layout"><div class="stack"><div class="camera-box" id="camera-box"><video id="camera-video" autoplay muted playsinline></video><div class="scan-frame"></div><div class="camera-note" id="camera-note">'+t("cameraDenied")+'</div></div><div class="toolbar"><button class="btn btn-primary" data-action="camera-start">◉ '+t("startScan")+'</button><button class="btn btn-ghost" data-action="camera-stop">'+t("stopScan")+'</button></div></div><div class="stack"><div class="glass panel"><h3>'+t("event")+'</h3><select class="select" id="scan-event">'+assigned.map(e=>'<option value="'+e.id+'" '+(String(e.id)===String(selected)?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("")+'</select><h3 style="margin-top:16px">'+t("manualToken")+'</h3><form id="manual-scan"><input type="hidden" name="eventId" value="'+selected+'"><div class="field"><label>'+t("scanToken")+'</label><input class="input" name="token" autocomplete="off" required></div><button class="btn btn-primary" type="submit">'+t("verifyScan")+'</button></form><div id="scan-result"></div></div></div></div>';
 }
 const attendance=state.volunteerAttendance||[];
 return pageHead(t("attendance").toUpperCase(),t("attendanceTitle"),t("attendanceText"))+'<div class="glass panel"><label>'+t("event")+'</label><select class="select" id="attendance-event">'+assigned.map(e=>'<option value="'+e.id+'">'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("")+'</select><div class="stack" style="margin-top:15px">'+(attendance.length?attendance.map(a=>'<div class="list-item"><b>'+safeText(a.full_name||a.email||a.pass_code)+'</b><span class="sub">'+safeText(a.checkpoint+" · "+a.scanned_at)+'</span></div>').join(""):'<div class="empty">'+t("noData")+'</div>')+'</div></div>';
}
function workspaceOrganizer(path){
 const assigned=state.organizerEvents||[];
 return pageHead(t("organizerHome").toUpperCase(),t("organizerTitle"),t("organizerText"))+'<div class="glass panel stack">'+(assigned.length?assigned.map(e=>'<div class="list-item"><b>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</b><span class="sub">'+safeText(e.event_date+" · "+e.event_time+" · "+e.venue)+'</span>'+publicStatus(e.status)+'</div>').join(""):'<div class="empty">'+(state.lang==="en"?"No events are assigned to your organiser account yet.":"Вам пока не назначены события как организатору.")+'</div>')+'</div><div class="notice">'+(state.lang==="en"?"Event-level publishing and participant decisions are managed by the platform administrator.":"Публикацией событий и заявками участников управляет администратор платформы.")+'</div>';
}
function workspaceAdmin(path){
 const summary=state.adminSummary||{events:0,registrations:0,checkedIn:0,volunteers:0};
 if(path==="/admin")return '<div class="stats">'+statCard(t("totalEvents"),String(summary.events),"Live database","◫")+statCard(t("registrationsCount"),String(summary.registrations),"Website registrations","▤")+statCard(t("checkedIn"),String(summary.checkedIn),"Verified QR scans","✓")+statCard(t("volunteersCount"),String(summary.volunteers),"Assigned volunteers","♙")+'</div><div class="glass panel"><h3>'+t("quickActions")+'</h3><div class="stack"><a class="side-link" href="#/admin/events" data-route="/admin/events">＋ '+t("manageEvents")+'</a><a class="side-link" href="#/admin/registrations" data-route="/admin/registrations">▤ '+t("adminRegistrations")+'</a><a class="side-link" href="#/admin/team" data-route="/admin/team">♙ '+t("team")+'</a><a class="side-link" href="#/admin/communications" data-route="/admin/communications">✉ '+t("communications")+'</a></div></div>';
 if(path==="/admin/events/new")return pageHead(t("eventEditor").toUpperCase(),t("eventEditor"),state.lang==="en"?"Create a bilingual event draft. Publish it when the details are complete.":"Создайте двуязычное событие. Опубликуйте его после заполнения данных.")+'<form class="glass panel" data-form="event-editor"><div class="field-row"><div class="field"><label>'+t("titleEn")+'</label><input class="input" name="titleEn" required minlength="3"></div><div class="field"><label>'+t("titleRu")+'</label><input class="input" name="titleRu" required minlength="3"></div></div><div class="field-row"><div class="field"><label>'+t("descriptionEn")+'</label><textarea class="textarea" name="descriptionEn" required></textarea></div><div class="field"><label>'+t("descriptionRu")+'</label><textarea class="textarea" name="descriptionRu" required></textarea></div></div><div class="field"><label>'+t("dateTime")+'</label><input class="input" name="dateTime" type="datetime-local" required></div><div class="field"><label>'+t("location")+'</label><input class="input" name="venue" required></div><div class="field-row"><div class="field"><label>'+t("category")+'</label><select class="select" name="category"><option value="social">Social</option><option value="learning">Learning</option><option value="culture">Culture</option><option value="sports">Sports</option><option value="community">Community</option></select></div><div class="field"><label>'+t("capacity")+'</label><input class="input" name="capacity" type="number" min="1" value="100" required></div></div><div class="callout">'+(state.lang==="en"?"Only free events can be published. Payment processing is not configured.":"Можно публиковать только бесплатные события. Платёжная система не подключена.")+'</div><button class="btn btn-primary" type="submit">'+t("saveDraft")+'</button></form>';
 if(path==="/admin/events")return pageHead(t("manageEvents").toUpperCase(),t("manageEvents"),t("eventEditorText"),'<a class="btn btn-primary btn-small" href="#/admin/events/new" data-route="/admin/events/new">＋ '+t("createEvent")+'</a>')+'<div class="glass panel stack">'+(state.adminEvents.length?state.adminEvents.map(e=>'<div class="list-item"><div class="row"><b>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</b>'+publicStatus(e.status)+'</div><span class="sub">'+safeText(e.event_date+" · "+e.event_time+" · "+e.venue)+'</span><div class="toolbar">'+(e.status==="draft"?'<button class="btn btn-primary btn-small" data-action="publish-event" data-id="'+e.id+'">'+t("publish")+'</button>':"")+'</div></div>').join(""):'<div class="empty">'+(state.lang==="en"?"No events yet. Create your first event draft.":"Событий пока нет. Создайте первое событие.")+'</div>')+'</div>';
 if(path==="/admin/registrations")return pageHead(t("adminRegistrations").toUpperCase(),t("adminRegistrations"),t("upcomingRegistrations"))+'<div class="glass panel stack">'+(state.adminRegistrations.length?state.adminRegistrations.map(r=>'<div class="list-item"><div class="row"><b>'+safeText(r.full_name||r.email)+'</b>'+publicStatus(r.status)+'</div><span class="sub">'+safeText(r.name+" · "+r.event_date+" · "+r.email)+'</span><p class="muted">'+safeText(JSON.stringify(r.form_data||{}))+'</p>'+(r.status==="pending"||r.status==="waitlisted"?'<div class="toolbar"><button class="btn btn-primary btn-small" data-action="registration-decision" data-id="'+r.id+'" data-decision="approve">'+t("approve")+'</button><button class="btn btn-ghost btn-small" data-action="registration-decision" data-id="'+r.id+'" data-decision="reject">'+t("reject")+'</button></div>':"")+'</div>').join(""):'<div class="empty">'+(state.lang==="en"?"No website registrations yet.":"Регистраций на сайте пока нет.")+'</div>')+'</div>';
 if(path==="/admin/team")return pageHead(t("team").toUpperCase(),t("teamTitle"),t("teamText"))+'<div class="split"><form class="glass panel" data-form="role-assignment"><h3>'+t("invite")+'</h3><div class="field"><label>'+t("email")+'</label><input class="input" name="email" type="email" required></div><div class="field"><label>'+t("tableRole")+'</label><select class="select" name="role"><option value="organizer">Organizer</option><option value="volunteer">Volunteer</option><option value="admin">Admin</option></select></div><div class="field"><label>'+t("event")+'</label><select class="select" name="eventId"><option value="">Platform access / choose event</option>'+state.adminEvents.map(e=>'<option value="'+e.id+'">'+safeText(e.title_en||e.name)+'</option>').join("")+'</select></div><button class="btn btn-primary" type="submit">'+t("invite")+'</button></form><div class="glass panel"><h3>'+t("team")+'</h3><div class="stack">'+(state.adminRoles||[]).map(r=>'<div class="list-item"><b>'+safeText(r.full_name||r.email)+'</b><span class="sub">'+safeText(r.role+" · "+(r.event_name||"Platform"))+'</span></div>').join("")+'</div></div></div>';
 if(path==="/admin/communications")return pageHead(t("communications").toUpperCase(),t("communicationTitle"),t("communicationText"))+'<div class="split"><form class="glass panel" data-form="announcement"><div class="field-row"><div class="field"><label>'+t("titleEn")+'</label><input class="input" name="title_en" required></div><div class="field"><label>'+t("titleRu")+'</label><input class="input" name="title_ru"></div></div><div class="field-row"><div class="field"><label>'+t("descriptionEn")+'</label><textarea class="textarea" name="body_en" required></textarea></div><div class="field"><label>'+t("descriptionRu")+'</label><textarea class="textarea" name="body_ru"></textarea></div></div><button class="btn btn-primary" type="submit">'+t("publish")+'</button></form><div class="glass panel"><h3>'+t("publicNotices")+'</h3>'+announcements.map(announcementCard).join("")+'</div></div>';
 return pageHead(t("settings").toUpperCase(),roleTitle("admin",path),state.lang==="en"?"This management module is not connected yet. Only the live tools shown in Events, Registrations, Team and Communications are enabled.":"Этот модуль управления ещё не подключён. Доступны только разделы События, Регистрации, Команда и Объявления.")+'<div class="notice warning">'+(state.lang==="en"?"Payments, certificates, media, surveys and advanced reporting remain disabled until their providers and workflows are integrated.":"Оплата, сертификаты, медиа, опросы и расширенная аналитика отключены до интеграции соответствующих сервисов.")+'</div>';
}
function renderAnnouncements(){
 return pageShell(pageHead(t("news").toUpperCase(),t("announcementsTitle"),t("announcementText"))+'<div class="stack">'+(announcements.length?announcements.map(announcementCard).join(""):'<div class="glass panel empty">'+(state.lang==="en"?"No public announcements yet.":"Публичных объявлений пока нет.")+'</div>')+'</div>');
}
function renderTerms(){
 return pageShell(pageHead(t("terms").toUpperCase(),t("termsTitle"),"KSMU Hostel 5 EventHub")+'<div class="glass panel"><h3>Account and event data</h3><p class="muted">Event registrations, account data and attendance are processed by the EventHub service. Only submit information requested by the event registration form. QR passes are personal and must not be shared.</p><h3>Payments</h3><p class="muted">Online payments are not currently enabled on this website. Free-event registration is available when an organiser publishes an event.</p></div>');
}
function absoluteEventMediaUrl(url){
 const value=String(url||"").trim();
 if(!value)return "";
 if(/^https?:\/\//i.test(value))return value;
 return EVENTHUB_WEB_API+(value.startsWith("/")?value:"/"+value);
}
function mapEventMedia(list){
 return (Array.isArray(list)?list:[]).filter(item=>item&&item.url).map(item=>({
  id:item.id,url:absoluteEventMediaUrl(item.url),sort_order:Number(item.sort_order)||0,is_cover:!!item.is_cover,
  alt_en:item.alt_en||"",alt_ru:item.alt_ru||"",caption_en:item.caption_en||"",caption_ru:item.caption_ru||"",
  content_type:item.content_type||"",size_bytes:Number(item.size_bytes)||0
 })).sort((a,b)=>a.sort_order-b.sort_order);
}
async function loadPublicEvents(){
 try{
  const p=await apiRequest("/api/public/events");
  const rows=Array.isArray(p.events)?p.events:[];
  events=rows.map(row=>{const media=mapEventMedia(row.media);return {id:String(row.id),name:{en:String(row.title_en||row.name||""),ru:String(row.title_ru||row.name||"")},desc:{en:String(row.description_en||row.description||""),ru:String(row.description_ru||row.description||"")},event_date:row.event_date||"",date:row.event_date||"",time:row.event_time||"",venue:row.venue||"",category:row.category||"community",status:row.status||"",registration_open:row.registration_open===true,registration_schema:row.registration_schema||[],price:row.payment_mode==="free"?"Free":"Manual payment",capacity:row.capacity||null,sessions:["Main session"],media,cover_image_url:absoluteEventMediaUrl(row.cover_image_url)||((media.find(item=>item.is_cover)||{}).url||"")};});
  eventsLoadState="ready";eventsLoadError="";
 }catch(error){events=[];eventsLoadState="error";eventsLoadError=error.message||"Catalogue unavailable";}
 if(["/","/events","/calendar"].includes(currentRoute()))render();
}
async function loadPublicAnnouncements(){
 try{
  const p=await apiRequest("/api/public/announcements");
  announcements=(p.announcements||[]).map(a=>({date:new Date(a.created_at).toLocaleDateString(state.lang==="ru"?"ru-RU":"en-US"),tag:"Community update",title:{en:a.title_en,ru:a.title_ru||a.title_en},body:{en:a.body_en,ru:a.body_ru||a.body_en}}));
 }catch{announcements=[];}
}
function announcementCard(a){return '<article class="glass panel"><div class="event-meta-line"><span>◷ '+safeText(a.date||"")+'</span><span class="badge">'+t("noticeTag")+'</span></div><h3 style="margin:12px 0 8px">'+safeText(local(a.title))+'</h3><p class="muted" style="font-size:11px;line-height:1.75;margin:0">'+safeText(local(a.body))+'</p></article>';}
function beginGoogleLogin(){window.location.assign("https://eventhub-web-api.ksmu.workers.dev/auth/oauth/google/start");}
function beginTelegramLogin(){window.location.assign("https://eventhub-web-api.ksmu.workers.dev/auth/oauth/telegram/start");}
function loadTelegramSession(){}
function showRoleModal(){toast(state.lang==="en"?"Workspace permissions are assigned by an administrator.":"Права доступа назначаются администратором.");}
async function startCamera(){
 const note=$("#camera-note"),video=$("#camera-video");
 if(!note||!video)return;
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw new Error("Camera access is not available in this browser. Use manual token entry.");
  stopCamera();
  state.cameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
  video.srcObject=state.cameraStream;
  await video.play();
  if(note)note.textContent=t("scanReady");
  let nativeDetector=null,decodeFallback=null;
  if("BarcodeDetector" in window){
   try{nativeDetector=new BarcodeDetector({formats:["qr_code"]});}catch{nativeDetector=null;}
  }
  if(!nativeDetector)decodeFallback=await loadEventHubQrDecoder();
  const canvas=document.createElement("canvas"),context=canvas.getContext("2d",{willReadFrequently:true});
  if(!nativeDetector&&(!context||typeof decodeFallback!=="function"))throw new Error("QR decoding is unavailable. Use manual token entry.");
  state.cameraLoop=true;
  const tick=async()=>{
   if(!state.cameraLoop||!state.cameraStream)return;
   try{
    let rawValue="";
    if(nativeDetector){
     const hits=await nativeDetector.detect(video);
     rawValue=String(hits?.[0]?.rawValue||"");
    }else if(video.readyState>=HTMLMediaElement.HAVE_CURRENT_DATA&&video.videoWidth>0&&video.videoHeight>0){
     const scale=Math.min(1,720/Math.max(video.videoWidth,video.videoHeight));
     canvas.width=Math.max(1,Math.round(video.videoWidth*scale));
     canvas.height=Math.max(1,Math.round(video.videoHeight*scale));
     context.drawImage(video,0,0,canvas.width,canvas.height);
     const image=context.getImageData(0,0,canvas.width,canvas.height);
     const result=decodeFallback(image.data,image.width,image.height,{inversionAttempts:"attemptBoth"});
     rawValue=String(result?.data||"");
    }
    if(rawValue){
     const input=$("#manual-scan input[name='token']");
     if(input)input.value=rawValue;
     stopCamera();
     await submitScannedPass(rawValue);
     return;
    }
   }catch(error){
    if(!state.cameraLoop)return;
    if(note&&error?.name!=="NotFoundException")note.textContent="Scanning… hold the QR code steady.";
   }
   if(state.cameraLoop)window.setTimeout(tick,nativeDetector?300:450);
  };
  tick();
 }catch(error){
  stopCamera();
  if(note)note.textContent=error?.message||t("cameraDenied");
  toast(error?.message||t("cameraDenied"));
 }
}
let eventHubQrDecoderPromise=null;
async function loadEventHubQrDecoder(){
 if(typeof window.jsQR==="function")return window.jsQR;
 if(!eventHubQrDecoderPromise){
  eventHubQrDecoderPromise=new Promise((resolve,reject)=>{
   const existing=document.querySelector('script[data-eventhub-jsqr]');
   const script=existing||document.createElement("script");
   const loaded=()=>{cleanup();typeof window.jsQR==="function"?resolve(window.jsQR):reject(new Error("QR decoder did not initialise."));};
   const failed=()=>{cleanup();reject(new Error("QR decoder could not be loaded. Use manual token entry."));};
   const cleanup=()=>{script.removeEventListener("load",loaded);script.removeEventListener("error",failed);};
   script.addEventListener("load",loaded,{once:true});
   script.addEventListener("error",failed,{once:true});
   if(!existing){script.src="/assets/jsQR.js";script.async=true;script.dataset.eventhubJsqr="true";document.head.appendChild(script);}
   else if(typeof window.jsQR==="function")loaded();
  }).catch(error=>{eventHubQrDecoderPromise=null;throw error;});
 }
 return eventHubQrDecoderPromise;
}
function syncVolunteerCheckpointOptions(eventId){
 const select=$("#scan-checkpoint");
 if(!select)return;
 const event=(state.volunteerEvents||[]).find(item=>String(item.id)===String(eventId));
 if(!event)return;
 const enabled=value=>value!==false&&value!==0&&value!=="0"&&value!=="false";
 const choices=[["entry","Entry",event.entry_enabled],["proof","Proof",event.proof_storage_enabled],["exit","Exit",event.exit_enabled]].filter(([, ,value])=>enabled(value));
 const previous=select.value;
 select.innerHTML=choices.length?choices.map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join(""):'<option value="">No enabled checkpoints</option>';
 select.disabled=choices.length===0;
 if(choices.some(([value])=>value===previous))select.value=previous;
 else if(choices.length)select.value=choices[0][0];
}
const OFFLINE_SCAN_DB="eventhub-offline-scans-v1";
function offlineScanStore(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(OFFLINE_SCAN_DB,1);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains("scans"))db.createObjectStore("scans",{keyPath:"clientScanId"});};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
}
async function queueOfflineScan(scan){
 const accountId=String(state.account?.id||"");
 if(!accountId)throw new Error("Sign in is required to queue an offline scan.");
 const db=await offlineScanStore();
 await new Promise((resolve,reject)=>{
  const tx=db.transaction("scans","readwrite");
  tx.objectStore("scans").put({...scan,accountId});
  tx.oncomplete=resolve;
  tx.onerror=()=>reject(tx.error);
 });
 db.close();
}
let offlineSyncInProgress=false;
async function flushOfflineScans(){
 const accountId=String(state.account?.id||"");
 if(!navigator.onLine||!accountId||!hasWebRole("volunteer")||offlineSyncInProgress)return;
 offlineSyncInProgress=true;
 let db=null;
 try{
  db=await offlineScanStore();
  const allScans=await new Promise((resolve,reject)=>{
   const tx=db.transaction("scans","readonly"),req=tx.objectStore("scans").getAll();
   req.onsuccess=()=>resolve(req.result||[]);
   req.onerror=()=>reject(req.error);
  });
  const owned=allScans.filter(scan=>String(scan.accountId||"")===accountId);
  const unowned=allScans.length-owned.length;
  if(!owned.length){
   state.offlineScanSyncMessage=unowned?"Older offline captures without an owner are kept on this device and were not uploaded.":"";
   const status=$("#offline-sync-status")||$("#scan-result");if(status)status.textContent=state.offlineScanSyncMessage;
   return;
  }
  let acceptedCount=0,failedCount=0,requestFailed=false;
  // The backend deliberately caps a sync request at 100 scans.
  for(let offset=0;offset<owned.length;offset+=100){
   const batch=owned.slice(offset,offset+100);
   const payloadScans=batch.map(scan=>({
    clientScanId:String(scan.clientScanId||""),eventId:Number(scan.eventId),
    token:String(scan.token||""),checkpoint:String(scan.checkpoint||""),
    scannedAt:String(scan.scannedAt||"")
   }));
   let result;
   try{result=await apiRequest("/api/volunteer/scan/sync",{method:"POST",body:{scans:payloadScans}});}
   catch(error){failedCount+=owned.length-offset;requestFailed=true;state.offlineScanSyncMessage="Offline scan sync is pending: "+(error.message||"server verification unavailable")+". The remaining captures are retained on this device.";break;}
   const accepted=(result.results||[]).filter(item=>item.ok).map(item=>String(item.clientScanId||""));
   if(accepted.length){
    await new Promise((resolve,reject)=>{
     const tx=db.transaction("scans","readwrite"),store=tx.objectStore("scans");
     accepted.forEach(scanId=>{
      const record=batch.find(scan=>String(scan.clientScanId)===scanId);
      if(record&&String(record.accountId||"")===accountId)store.delete(scanId);
     });
     tx.oncomplete=resolve;
     tx.onerror=()=>reject(tx.error);
    });
    acceptedCount+=accepted.length;
   }
   failedCount+=batch.length-accepted.length;
   if(accepted.length!==batch.length)break;
  }
  if(!requestFailed){
   const parts=[];
   if(acceptedCount)parts.push(acceptedCount+" offline scan(s) were confirmed by the server.");
   if(failedCount)parts.push(failedCount+" scan(s) remain pending server review.");
   if(unowned)parts.push(unowned+" older offline capture(s) without an owner were retained locally and not sent.");
   state.offlineScanSyncMessage=parts.join(" ");
  }
  const status=$("#offline-sync-status")||$("#scan-result");if(status)status.textContent=state.offlineScanSyncMessage;
 }catch(error){
  state.offlineScanSyncMessage="Offline scan sync is pending: "+(error.message||"server verification unavailable")+".";
  const status=$("#offline-sync-status")||$("#scan-result");if(status)status.textContent=state.offlineScanSyncMessage;
  console.warn("Offline scan sync deferred",error?.message||"");
 }finally{
  if(db)db.close();
  offlineSyncInProgress=false;
 }
}

window.addEventListener("online",()=>flushOfflineScans());
async function submitScannedPass(raw){
 const eventId=Number($("#scan-event")?.value||$("#manual-scan input[name='eventId']")?.value);
 const checkpoint=$("#scan-checkpoint")?.value||"";
 const token=String(raw||"").trim();
 const n=$("#scan-result");
 if(!Number.isInteger(eventId)||eventId<=0){if(n)n.innerHTML='<div class="notice error">Select an assigned event before scanning.</div>';return;}
 if(!token){if(n)n.innerHTML='<div class="notice error">Enter or scan a QR pass token.</div>';return;}
 if(!["entry","proof","exit"].includes(checkpoint)){if(n)n.innerHTML='<div class="notice error">This event has no enabled checkpoint available for scanning.</div>';return;}
 if(!navigator.onLine){
  try{const clientScanId=crypto.randomUUID();await queueOfflineScan({clientScanId,eventId,token,checkpoint,scannedAt:new Date().toISOString()});if(n)n.innerHTML='<div class="notice warning">Saved offline on this device. This is not recorded attendance until server verification.</div>';return;}
  catch{if(n)n.innerHTML='<div class="notice error">Offline storage is unavailable. No attendance was recorded.</div>';return;}
 }
 try{const p=await apiRequest("/api/volunteer/scan",{method:"POST",body:{eventId,token,checkpoint}});if(n)n.innerHTML='<div class="notice success">'+t("verified")+' · '+safeText(p.passCode)+'</div>';toast(state.lang==="en"?"Attendance recorded.":"Посещение записано.");}
 catch(error){if(n)n.innerHTML='<div class="notice error">'+safeText(error.message)+'</div>';}
}
function renderCertificate(verificationCode){
 const code=String(verificationCode||"").trim(),en=state.lang!=="ru";
 if(!code)return pageShell('<div class="glass panel"><h2>'+(en?"Certificate not found":"Сертификат не найден")+'</h2></div>');
 state.certificateLookups=state.certificateLookups||{};
 let lookup=state.certificateLookups[code];
 if(!lookup){
  lookup={loading:true,error:"",certificate:null};
  state.certificateLookups[code]=lookup;
  apiRequest("/api/public/certificates/"+encodeURIComponent(code)).then(result=>{lookup.certificate=result.certificate||null;})
   .catch(error=>{lookup.error=error.message||"Certificate verification is unavailable.";})
   .finally(()=>{lookup.loading=false;if(currentRoute()==="/verify/"+code)render();});
 }
 if(lookup.loading)return pageShell('<div class="glass panel" style="max-width:680px;margin:30px auto;text-align:center;padding:32px"><div class="eyebrow">KSMU HOSTEL 5 · EVENTHUB</div><h2>'+(en?"Verifying certificate…":"Проверка сертификата…")+'</h2><p class="muted">'+safeText(code)+'</p></div>');
 if(lookup.error||!lookup.certificate?.valid){
  return pageShell('<div class="glass panel" style="max-width:680px;margin:30px auto;text-align:center;padding:32px"><span class="badge warning">'+(en?"NOT VERIFIED":"НЕ ПОДТВЕРЖДЁН")+'</span><h2>'+(en?"Certificate not valid":"Сертификат недействителен")+'</h2><p class="muted">'+safeText(lookup.error|| (en?"This certificate could not be found or has been revoked.":"Сертификат не найден или отозван."))+'</p><p class="tiny">'+safeText(code)+'</p><button class="btn btn-ghost" data-action="certificate-retry" data-id="'+safeText(code)+'">'+(en?"Try again":"Повторить")+'</button> <a class="btn btn-primary" href="#/" data-route="/">'+safeText(t("goHome"))+'</a></div>');
 }
 const certificate=lookup.certificate;
 return pageShell('<div class="glass panel" style="max-width:760px;margin:30px auto;padding:32px;text-align:center"><span class="badge success">'+(en?"VALID CERTIFICATE":"ПОДЛИННЫЙ СЕРТИФИКАТ")+'</span><div class="eyebrow" style="justify-content:center;margin-top:18px">KSMU HOSTEL 5 · EVENTHUB</div><h1 style="margin:18px 0">'+(en?"Certificate verified":"Сертификат подтверждён")+'</h1><p class="lead">'+(en?"This certificate was issued by EventHub and has not been revoked.":"Этот сертификат выдан EventHub и не был отозван.")+'</p><div class="stack" style="max-width:520px;margin:24px auto;text-align:left"><div class="list-item"><div class="list-main"><span>'+(en?"Participant":"Участник")+'</span><b>'+safeText(certificate.participant||"")+'</b></div></div><div class="list-item"><div class="list-main"><span>'+(en?"Event":"Мероприятие")+'</span><b>'+safeText(certificate.event||"")+'</b></div></div><div class="list-item"><div class="list-main"><span>'+(en?"Issued":"Дата выдачи")+'</span><b>'+safeText(displayDateTime(certificate.issuedAt))+'</b></div></div><div class="list-item"><div class="list-main"><span>'+(en?"Verification code":"Код проверки")+'</span><b>'+safeText(certificate.verificationCode||code)+'</b></div></div></div><a class="btn btn-ghost" href="#/" data-route="/">'+safeText(t("goHome"))+'</a></div>');
}
function renderWorkspace(path,role){return workspaceLayout(role,path,role==="participant"?workspaceParticipant(path):role==="volunteer"?workspaceVolunteer(path):role==="organizer"?workspaceOrganizer(path):workspaceAdmin(path));}
function refreshWorkspaceCache(){state.workspaceLoaded={};state.workspaceLoading={};state.workspaceErrors={};}
document.addEventListener("click",async ev=>{
 const b=ev.target.closest("[data-action]");if(!b)return;
 const action=b.dataset.action;

 if(action==="support-attachment-download"){
  ev.preventDefault();
  const threadId=encodeURIComponent(b.dataset.threadId||""),attachmentId=encodeURIComponent(b.dataset.attachmentId||"");
  const audience=b.dataset.audience==="admin"?"admin":"me";
  try{
   const response=await fetch(EVENTHUB_WEB_API+"/api/"+audience+(audience==="admin"?"/support/":"/support/")+threadId+"/attachments/"+attachmentId,{headers:{"Accept":"application/octet-stream",...(sessionToken()?{"Authorization":"Bearer "+sessionToken()}:{})},cache:"no-store"});
   if(!response.ok){const payload=await response.json().catch(()=>({}));throw new Error(payload.message||"Unable to download this attachment.");}
   const blob=await response.blob(),url=URL.createObjectURL(blob),link=document.createElement("a");
   link.href=url;link.download=b.dataset.fileName||"support-attachment";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }catch(error){toast(error.message||"Attachment download failed.");}
  return;
 }
 if(action==="notification-read"){
  ev.preventDefault();ev.stopImmediatePropagation();b.disabled=true;
  try{await apiRequest("/api/me/inbox/read",{method:"POST",body:{id:b.dataset.id}});refreshWorkspaceCache();render();}
  catch(error){toast(error.message);b.disabled=false;}return;
 }
 if(action==="logout"){
  ev.preventDefault();ev.stopImmediatePropagation();
  try{await apiRequest("/api/logout",{method:"POST",body:{}});}catch{}
  saveSessionToken("");state.account=null;state.roles=[];refreshWorkspaceCache();go("/");render();return;
 }
 if(action==="submit-event-approval"){
  ev.preventDefault();ev.stopImmediatePropagation();b.disabled=true;
  try{await apiRequest("/api/admin/events/"+encodeURIComponent(b.dataset.id)+"/submit-for-approval",{method:"POST",body:{}});refreshWorkspaceCache();render();toast(state.lang==="en"?"Event submitted for Super Admin approval.":"Событие отправлено Супер-администратору на утверждение.");}
  catch(error){toast(error.message);b.disabled=false;}return;
 }
 if(action==="approve-event"||action==="reject-event"){
  ev.preventDefault();ev.stopImmediatePropagation();
  const decision=action==="approve-event"?"approve":"reject";
  const reason=decision==="reject"?window.prompt(state.lang==="en"?"Enter the reason for rejecting this event (at least 5 characters):":"Укажите причину отклонения события (не менее 5 символов):"):"";
  if(decision==="reject"&&(reason===null||reason.trim().length<5)){if(reason!==null)toast(state.lang==="en"?"A rejection reason is required.":"Необходимо указать причину отклонения.");return;}
  b.disabled=true;
  try{await apiRequest("/api/admin/events/"+encodeURIComponent(b.dataset.id)+"/approval",{method:"POST",body:{decision,...(decision==="reject"?{reason:reason.trim()}:{})}});refreshWorkspaceCache();render();toast(decision==="approve"?(state.lang==="en"?"Event approved for publication.":"Событие одобрено к публикации."):(state.lang==="en"?"Event rejected with a recorded reason.":"Событие отклонено, причина сохранена."));}
  catch(error){toast(error.message);b.disabled=false;}return;
 }
 if(action==="publish-event"){
  ev.preventDefault();ev.stopImmediatePropagation();b.disabled=true;
  try{await apiRequest("/api/admin/events/"+b.dataset.id+"/publish",{method:"POST",body:{}});refreshWorkspaceCache();await loadPublicEvents();toast(state.lang==="en"?"Event published.":"Событие опубликовано.");render();}
  catch(error){toast(error.message);b.disabled=false;}return;
 }
 if(action==="registration-decision"){
  ev.preventDefault();ev.stopImmediatePropagation();b.disabled=true;
  try{await apiRequest("/api/admin/registrations/"+b.dataset.id+"/decision",{method:"POST",body:{decision:b.dataset.decision}});refreshWorkspaceCache();render();toast(state.lang==="en"?"Registration updated.":"Заявка обновлена.");}
  catch(error){toast(error.message);b.disabled=false;}return;
 }
 if(action==="request-recovery"){
  ev.preventDefault();ev.stopImmediatePropagation();const email=$(".auth-card input[name='email']")?.value?.trim();
  if(!email){authNotice(state.lang==="en"?"Enter your email first.":"Сначала укажите почту.","error");return;}
  try{await accountRequest("recovery/request",{email});authNotice(state.lang==="en"?"If the account exists, a recovery code has been sent.":"Если аккаунт существует, код восстановления отправлен.");}
  catch(error){authNotice(error.message,"error");}return;
 }
},true);
async function uploadEventImageObject(eventId,file){
 let uploadFile=file;
 try{
  if(typeof createImageBitmap==="function"&&typeof document.createElement("canvas").toBlob==="function"){
   const bitmap=await createImageBitmap(file),scale=Math.min(1,2560/Math.max(bitmap.width,bitmap.height));
   if(scale<1||file.type!=="image/webp"){
    const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext("2d");context.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",0.86));
    if(blob&&blob.type==="image/webp")uploadFile=new File([blob],file.name.replace(/\.[^.]+$/,"")+".webp",{type:"image/webp"});
   }else bitmap.close?.();
  }
 }catch{}
 const intent=await apiRequest("/api/storage/uploads",{method:"POST",body:{purpose:"event_image",eventId:Number(eventId),filename:uploadFile.name,contentType:uploadFile.type,sizeBytes:uploadFile.size}});
 const uploadTarget=String(intent.upload?.url||""),direct=/^https:\/\//i.test(uploadTarget);
 const uploaded=await fetch(direct?uploadTarget:EVENTHUB_WEB_API+uploadTarget,{method:"PUT",headers:direct?{"Content-Type":uploadFile.type}:{"Authorization":"Bearer "+sessionToken(),"Content-Type":uploadFile.type},body:await uploadFile.arrayBuffer()});
 const result=direct?{ok:uploaded.ok}:await uploaded.json().catch(()=>({ok:false,message:"Image upload returned an invalid response."}));
 if(!uploaded.ok||!result.ok)throw new Error(result.message||"Image upload failed.");
 if(direct)await apiRequest(String(intent.upload.completeUrl||""),{method:"POST",body:{}});
 return String(intent.upload?.id||"");
}
document.addEventListener("submit",async ev=>{
 const form=ev.target;if(!(form instanceof HTMLFormElement))return;
 const kind=form.dataset.form;
 if(form.id!=="registration-form"&&form.id!=="manual-scan"&&!kind)return;
 ev.preventDefault();ev.stopImmediatePropagation();
 if(form.id==="registration-form"){
  if(!form.reportValidity())return;
  const fd=new FormData(form),eventId=Number(form.dataset.eventId),catalog=state.registrationCatalogs?.[String(eventId)]||{sessions:[],tickets:[]};
  const sessionIds=fd.getAll("sessionIds").map(String);
  const ticketSelections=sessionIds.map(sessionId=>({sessionId,ticketTypeId:String(fd.get("ticketType_"+sessionId)||"")}));
  if(catalog.sessions?.length&&!sessionIds.length){$("#registration-result").innerHTML='<div class="notice error">Choose at least one session.</div>';return;}
  if(ticketSelections.some(x=>!x.ticketTypeId)){$("#registration-result").innerHTML='<div class="notice error">Choose a ticket for each selected session.</div>';return;}
  const generalTicket=String(fd.get("ticketTypeId")||"");
  if(!sessionIds.length&&catalog.tickets?.length&&!generalTicket){$("#registration-result").innerHTML='<div class="notice error">Choose a ticket type.</div>';return;}
  const data=Object.fromEntries([...fd.entries()].filter(([key])=>key!=="consent"&&key!=="sessionIds"&&key!=="ticketTypeId"&&!key.startsWith("ticketType_")));
  const body={eventId,formData:data};if(ticketSelections.length)body.ticketSelections=ticketSelections;else if(generalTicket)body.ticketTypeId=generalTicket;
  const button=form.querySelector("button[type=submit]");if(button)button.disabled=true;
  try{
   const p=await apiRequest("/api/register",{method:"POST",body});
   $("#registration-result").innerHTML='<div class="notice success">'+safeText(p.message||"Registration submitted.")+'<br>'+(p.registration?.ticketIds?.length?"Your ticket selection has been saved. ":"")+'<a class="text-link" href="#/me/registrations" data-route="/me/registrations">View registration status</a> · <a class="text-link" href="#/me/tickets" data-route="/me/tickets">My tickets</a></div>';
   toast(state.lang==="en"?"Registration submitted.":"Заявка отправлена.");
  }catch(error){$("#registration-result").innerHTML='<div class="notice error">'+safeText(error.message)+'</div>';if(button)button.disabled=false;}return;
 }
if(form.id==="manual-scan"){
  const data=new FormData(form);const eventId=$("#scan-event")?.value||data.get("eventId");await submitScannedPass(String(data.get("token")||""));return;
 }
 const fd=new FormData(form),email=String(fd.get("email")||"").trim().toLowerCase();
 try{
  if(kind==="event-feedback"||kind==="event-feedback-edit"){
   const button=form.querySelector('button[type="submit"]');if(button)button.disabled=true;
   const body={eventId:Number(fd.get("eventId")),rating:Number(fd.get("rating")),comment:String(fd.get("comment")||""),suggestion:String(fd.get("suggestion")||""),visibility:String(fd.get("visibility")||"private"),anonymous:fd.has("anonymous")};
   if(kind==="event-feedback-edit"){
    const feedbackId=String(fd.get("feedbackId")||"");await apiRequest("/api/me/feedback/"+encodeURIComponent(feedbackId),{method:"PUT",body});
    state.feedbackEditId="";refreshWorkspaceCache();render();toast(state.lang==="en"?"Your feedback was updated.":"Ваш отзыв обновлён.");return;
   }
   await apiRequest("/api/me/feedback",{method:"POST",body});
   refreshWorkspaceCache();render();toast(state.lang==="en"?"Your feedback was submitted.":"Ваш отзыв отправлен.");return;
  }
  if(kind==="community-discussion"){
   const eventId=Number(fd.get("eventId"));
   await apiRequest("/api/events/discussions",{method:"POST",body:{eventId,title:String(fd.get("title")||"").trim(),body:String(fd.get("body")||"").trim()}});
   delete state.communityCache?.[String(eventId)];render();toast(state.lang==="en"?"Discussion published.":"Обсуждение опубликовано.");return;
  }
  if(kind==="community-comment"){
   const discussionId=String(form.dataset.discussionId||"");
   await apiRequest("/api/events/discussion-comments",{method:"POST",body:{discussionId,body:String(fd.get("body")||"").trim()}});
   const current=String(currentRoute().split("/")[2]||"");delete state.communityCache?.[current];render();toast(state.lang==="en"?"Comment published.":"Комментарий опубликован.");return;
  }
  if(kind==="community-poll-vote"){
   const pollId=String(fd.get("pollId")||""),optionIndex=Number(fd.get("optionIndex"));
   await apiRequest("/api/events/polls/vote",{method:"POST",body:{pollId,optionIndex}});
   const current=String(currentRoute().split("/")[2]||"");delete state.communityCache?.[current];render();toast(state.lang==="en"?"Your vote has been recorded.":"Ваш голос учтён.");return;
  }
  if(kind==="support-create"){
   const p=await apiRequest("/api/me/support",{method:"POST",body:{subject:String(fd.get("subject")||""),category:String(fd.get("category")||"other"),priority:String(fd.get("priority")||"normal"),message:String(fd.get("message")||"")}});
   refreshWorkspaceCache();go("/me/support/"+p.thread.id);render();toast(state.lang==="en"?"Your support request has been created.":"Обращение создано.");return;
  }

  if(kind==="support-attachment"||kind==="admin-support-attachment"){
   const threadId=String(form.dataset.threadId||""),file=fd.get("file");
   if(!file||!file.size){toast(state.lang==="en"?"Choose a file first.":"Сначала выберите файл.");return;}
   const upload=new FormData();upload.append("file",file,file.name);
   if(kind==="admin-support-attachment"&&fd.has("internalOnly"))upload.append("internalOnly","true");
   const audience=kind==="admin-support-attachment"?"admin":"me";
   await apiRequest("/api/"+audience+"/support/"+encodeURIComponent(threadId)+"/attachments",{method:"POST",body:upload});
   refreshWorkspaceCache();render();toast(state.lang==="en"?"Attachment uploaded privately.":"Файл загружен в приватное хранилище.");return;
  }
  if(kind==="support-reply"){
   const threadId=String(form.dataset.threadId||"");
   await apiRequest("/api/me/support/"+encodeURIComponent(threadId)+"/reply",{method:"POST",body:{message:String(fd.get("message")||"")}});
   refreshWorkspaceCache();render();toast(state.lang==="en"?"Reply sent.":"Ответ отправлен.");return;
  }
  if(kind==="support-rating"){
   const threadId=String(form.dataset.threadId||"");
   await apiRequest("/api/me/support/"+encodeURIComponent(threadId)+"/rating",{method:"POST",body:{rating:Number(fd.get("rating")),feedback:String(fd.get("feedback")||"")}});
   refreshWorkspaceCache();render();toast(state.lang==="en"?"Thank you for your feedback.":"Спасибо за отзыв.");return;
  }
  if(kind==="admin-support-reply"){
   const threadId=String(form.dataset.threadId||"");
   await apiRequest("/api/admin/support/"+encodeURIComponent(threadId)+"/reply",{method:"POST",body:{message:String(fd.get("message")||""),internalOnly:fd.has("internalOnly")}});
   refreshWorkspaceCache();render();toast(state.lang==="en"?"Support message saved.":"Сообщение поддержки сохранено.");return;
  }
  if(kind==="admin-support-assign"){
   const threadId=String(form.dataset.threadId||""),accountId=String(fd.get("accountId")||"");
   await apiRequest("/api/admin/support/"+encodeURIComponent(threadId)+"/assign",{method:"POST",body:{...(accountId?{accountId}:{}),reason:String(fd.get("reason")||"")}});
   refreshWorkspaceCache();render();toast(state.lang==="en"?"Support request assigned.":"Обращение назначено.");return;
  }
  if(kind==="admin-support-status"){
   const threadId=String(form.dataset.threadId||"");
   await apiRequest("/api/admin/support/"+encodeURIComponent(threadId)+"/status",{method:"PATCH",body:{status:String(fd.get("status")||""),priority:String(fd.get("priority")||"normal")}});
   refreshWorkspaceCache();render();toast(state.lang==="en"?"Support request updated.":"Обращение обновлено.");return;
  }
  if(kind==="admin-support-settings"){
   let businessHours,closures;
   try{businessHours=JSON.parse(String(fd.get("business_hours_json")||""));closures=JSON.parse(String(fd.get("closures_json")||"[]"));}catch{toast(state.lang==="en"?"Business hours and closures must be valid JSON.":"Рабочие часы и выходные должны быть корректным JSON.");return;}
   await apiRequest("/api/admin/support/settings",{method:"PATCH",body:{normal_sla_hours:Number(fd.get("normal_sla_hours")),important_sla_hours:Number(fd.get("important_sla_hours")),urgent_sla_hours:Number(fd.get("urgent_sla_hours")),support_timezone:String(fd.get("support_timezone")||"Europe/Moscow"),business_hours_json:JSON.stringify(businessHours),closures_json:JSON.stringify(closures)}});
   refreshWorkspaceCache();render();toast(state.lang==="en"?"Support targets and calendar updated.":"Цели SLA и календарь поддержки обновлены.");return;
  }
  if(kind==="targeted-announcement"){
   const eventId=String(fd.get("eventId")||"");
   const result=await apiRequest("/api/admin/announcements/targeted",{method:"POST",body:{eventId:eventId?Number(eventId):null,audience:String(fd.get("audience")||""),title_en:String(fd.get("title_en")||""),title_ru:String(fd.get("title_ru")||""),body_en:String(fd.get("body_en")||""),body_ru:String(fd.get("body_ru")||"")}});
   refreshWorkspaceCache();render();toast("Queued "+String(result.inboxDelivered||0)+" inbox messages and "+String(result.emailQueued||0)+" emails.");return;
  }
  if(kind==="notification-preferences"){
   await apiRequest("/api/me/notification-preferences",{method:"PATCH",body:{email_enabled:fd.has("email_enabled"),inbox_enabled:fd.has("inbox_enabled"),reminders_enabled:fd.has("reminders_enabled")}});
   refreshWorkspaceCache();render();toast("Notification preferences saved.");return;
  }
  if(kind==="profile"){
   await apiRequest("/api/me/profile",{method:"PATCH",body:{fullName:String(fd.get("fullName")||""),phone:String(fd.get("phone")||"")}});
   const ok=await refreshSession();if(!ok)throw new Error("The updated profile could not be reloaded.");
   render();toast(state.lang==="en"?"Profile updated.":"Профиль обновлён.");return;
  }
  if(kind==="mfa-challenge"){
   const result=await accountRequest("mfa/verify",{challengeToken:state.mfaChallenge?.token||"",code:String(fd.get("code")||"")});
   state.mfaChallenge=null;const ok=await refreshSession();if(!ok)throw new Error("The verified session could not be loaded.");
   refreshWorkspaceCache();go(consumeReturnTo());render();toast(result.recoveryCodesRemaining<=3?"Signed in. Consider rotating your recovery codes.":(state.lang==="en"?"Signed in securely.":"Вход выполнен."));return;
  }
  if(kind==="mfa-enroll-confirm"){
   const result=await accountRequest("mfa/enroll/confirm",{setupToken:state.mfaSetup?.setupToken||"",code:String(fd.get("code")||"")});
   state.mfaSetup=null;state.mfaChallenge=null;state.mfaRecoveryCodes=Array.isArray(result.recoveryCodes)?result.recoveryCodes:[];
   render();authNotice(state.lang==="en"?"MFA is enabled. Save the recovery codes before continuing.":"MFA включена. Сохраните резервные коды перед продолжением.");return;
  }
  if(kind==="mfa-recovery-saved"){
   state.mfaRecoveryCodes=null;state.mfaSetup=null;state.mfaChallenge=null;go("/login");render();
   authNotice(state.lang==="en"?"Recovery codes acknowledged. Sign in again with your authenticator.":"Резервные коды сохранены. Войдите снова с помощью аутентификатора.");return;
  }
  if(kind==="login"){
   const result=await accountRequest("login",{email,password:String(fd.get("password")||""),remember:true});
   if(await handleOwnerMfaGate(result))return;
   const ok=await refreshSession();if(!ok)throw new Error("The session could not be verified.");
   refreshWorkspaceCache();go(consumeReturnTo());render();toast(state.lang==="en"?"Signed in securely.":"Вход выполнен.");return;
  }
  if(kind==="signup"){
   if(fd.get("password")!==fd.get("confirm"))throw new Error(state.lang==="en"?"Passwords do not match.":"Пароли не совпадают.");
   await accountRequest("register",{email,password:String(fd.get("password")),confirmPassword:String(fd.get("confirm")),fullName:String(fd.get("name")||""),phone:String(fd.get("phone")||"")});
   state.authEmail=email;go("/verify-email");render();authNotice(state.lang==="en"?"A verification code has been sent to your email.":"Код подтверждения отправлен на вашу почту.");return;
  }
  if(kind==="verify"){
   await accountRequest("verify-email",{email,code:String(fd.get("code")||"")});state.authEmail=email;go("/login");render();authNotice(state.lang==="en"?"Email verified. You can now sign in.":"Почта подтверждена. Теперь вы можете войти.");return;
  }
  if(kind==="telegram-email"){
   const pendingToken=new URLSearchParams(location.search).get("telegram_pending")||"";
   if(!pendingToken)throw new Error("Telegram sign-in expired. Start again.");
   await accountRequest("oauth/telegram/email",{pendingToken,email});
   state.authEmail=email;state.telegramEmailRequested=true;render();
   authNotice(state.lang==="en"?"A verification code has been sent to your email.":"Код подтверждения отправлен на вашу почту.");return;
  }
  if(kind==="telegram-verify"){
   const pendingToken=new URLSearchParams(location.search).get("telegram_pending")||"";
   if(!pendingToken)throw new Error("Telegram sign-in expired. Start again.");
   const authResult=await accountRequest("oauth/telegram/verify",{pendingToken,email,code:String(fd.get("code")||"")});
   state.telegramEmailRequested=false;
   if(await handleOwnerMfaGate(authResult))return;
   const ok=await refreshSession();if(!ok)throw new Error("The Telegram session could not be verified.");
   history.replaceState(null,"",location.pathname);
   refreshWorkspaceCache();go(consumeReturnTo());render();toast(state.lang==="en"?"Telegram sign-in complete.":"Вход через Telegram выполнен.");return;
  }
  if(kind==="forgot"){
   await accountRequest("recovery/complete",{email,code:String(fd.get("code")||""),password:String(fd.get("password")||"")});go("/login");render();authNotice(state.lang==="en"?"Password updated. Sign in with your new password.":"Пароль обновлён. Войдите с новым паролем.");return;
  }
  if(kind==="super-admin-user-status"){
   const accountId=String(fd.get("accountId")||""),status=String(fd.get("status")||"");
   await apiRequest("/api/super-admin/users/"+encodeURIComponent(accountId)+"/status",{method:"PATCH",body:{status}});
   refreshWorkspaceCache();render();toast("Account status updated.");return;
  }
  if(kind==="super-admin-incident"){
   await apiRequest("/api/super-admin/security/incidents",{method:"POST",body:{title:String(fd.get("title")||""),severity:String(fd.get("severity")||"medium"),summary:String(fd.get("summary")||"")}});
   refreshWorkspaceCache();render();toast("Security incident opened.");return;
  }
  if(kind==="super-admin-setting"){
   const key=String(fd.get("key")||""),raw=String(fd.get("value")||"");
   const value=key==="public_banner"?raw:raw==="true";
   if(key==="emergency_lockdown"&&!window.confirm(value?"Enable emergency write lockdown? This blocks non-owner write operations across EventHub. Sign-in and Owner recovery remain available.":"Disable emergency write lockdown and resume normal write operations?"))return;
   await apiRequest("/api/super-admin/settings",{method:"PATCH",body:{key,value}});
   refreshWorkspaceCache();render();toast("Platform setting saved.");return;
  }
  if(kind==="super-admin-global-search"){
   const query=String(fd.get("q")||"").trim();
   if(query.length<2)throw new Error("Enter at least two characters to search.");
   const result=await apiRequest("/api/super-admin/search?q="+encodeURIComponent(query));
   state.superAdminSearchQuery=query;state.superAdminSearchResults=result.results||{accounts:[],events:[],registrations:[],incidents:[]};
   render();return;
  }
  if(kind==="super-admin-invitation"){
   const email=String(fd.get("email")||"").trim().toLowerCase(),role=String(fd.get("role")||""),eventValue=String(fd.get("eventId")||"");
   if(role==="volunteer"&&!eventValue)throw new Error("Choose an event for the Volunteer invitation.");
   await apiRequest("/api/super-admin/invitations",{method:"POST",body:{email,role,eventId:eventValue?Number(eventValue):null,permissions:fd.getAll("permissions").map(String),startsAt:String(fd.get("startsAt")||""),expiresAt:String(fd.get("expiresAt")||"")}});
   refreshWorkspaceCache();render();toast("Invitation email sent.");return;
  }
  if(kind==="super-admin-invitation-revoke"){
   const invitationId=String(fd.get("invitationId")||"");
   await apiRequest("/api/super-admin/invitations/"+encodeURIComponent(invitationId)+"/revoke",{method:"POST"});
   refreshWorkspaceCache();render();toast("Invitation revoked.");return;
  }
  if(kind==="super-admin-access-review"){
   await apiRequest("/api/super-admin/access-reviews",{method:"POST",body:{subjectAccountId:String(fd.get("subjectAccountId")||""),period:String(fd.get("period")||""),decision:String(fd.get("decision")||"pending"),notes:String(fd.get("notes")||"")}});
   refreshWorkspaceCache();render();toast("Access review saved.");return;
  }
  if(kind==="admin-registration-filter"){
   state.adminRegistrationQuery=String(fd.get("query")||"");
   state.adminRegistrationStatus=String(fd.get("status")||"");
   render();return;
  }
  if(kind==="ticket-event-filter"){
   state.ticketEventId=String(fd.get("eventId")||"");
   const p=state.ticketEventId?await apiRequest("/api/admin/ticket-types?eventId="+encodeURIComponent(state.ticketEventId)):{ticketTypes:[]};
   state.adminTicketTypes=p.ticketTypes||[];state.workspaceLoaded.adminTickets=true;render();return;
  }
  if(kind==="ticket-type"){
   const price=Number(fd.get("price"));if(!Number.isFinite(price)||price<0||!Number.isSafeInteger(Math.round(price*100)))throw new Error("Enter a valid non-negative ticket price.");
   const quantityRaw=String(fd.get("quantity")||"").trim(),quantity=quantityRaw===""?null:Number(quantityRaw);
   if(quantity!==null&&(!Number.isInteger(quantity)||quantity<0))throw new Error("Quantity must be a non-negative whole number or blank.");
   const eventId=String(fd.get("eventId")||"");
   await apiRequest("/api/admin/ticket-types",{method:"POST",body:{eventId:Number(eventId),name:String(fd.get("name")||"").trim(),description:String(fd.get("description")||""),priceMinor:Math.round(price*100),currency:String(fd.get("currency")||"RUB").trim().toUpperCase(),quantity}});
   state.adminTicketTypes=(await apiRequest("/api/admin/ticket-types?eventId="+encodeURIComponent(eventId))).ticketTypes||[];state.workspaceLoaded.adminTickets=true;render();toast("Ticket type created.");return;
  }
  if(kind==="email-template"){
   const body=Object.fromEntries(["template_key","subject_en","subject_ru","heading_en","heading_ru","body_en","body_ru","cta_label_en","cta_label_ru","cta_route"].map(k=>[k,String(fd.get(k)||"")]));
   const templateId=String(form.dataset.templateId||"");
   if(templateId)await apiRequest("/api/admin/email-templates/"+encodeURIComponent(templateId),{method:"PATCH",body});
   else await apiRequest("/api/admin/email-templates",{method:"POST",body});
   state.emailTemplateEditId="";state.emailTemplateDraft=null;state.workspaceLoaded.emailTemplates=false;loadWorkspaceData("/admin/email-templates");render();toast("Email template draft saved.");return;
  }
  if(kind==="event-media-edit"){
   const id=String(form.dataset.id||""),body={sort_order:Number(fd.get("sort_order")),alt_en:String(fd.get("alt_en")||""),alt_ru:String(fd.get("alt_ru")||""),caption_en:String(fd.get("caption_en")||""),caption_ru:String(fd.get("caption_ru")||""),is_cover:fd.has("is_cover")};
   await apiRequest("/api/admin/event-media/"+encodeURIComponent(id),{method:"PATCH",body});
   state.workspaceLoaded.adminMedia=false;loadWorkspaceData("/admin/media");render();toast("Photo details saved.");return;
  }
  if(kind==="event-media-upload"){
   const eventId=String(form.dataset.eventId||""),file=fd.get("file");
   if(!eventId||!file||!file.size)throw new Error("Choose an event and image first.");
   if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>10*1024*1024)throw new Error("Use a JPEG, PNG or WebP image up to 10 MB.");
   const objectId=await uploadEventImageObject(eventId,file);
   await apiRequest("/api/admin/events/"+encodeURIComponent(eventId)+"/media",{method:"POST",body:{objectId,alt_en:String(fd.get("alt_en")||""),alt_ru:String(fd.get("alt_ru")||""),caption_en:String(fd.get("caption_en")||""),caption_ru:String(fd.get("caption_ru")||""),is_cover:fd.has("is_cover")}});
   state.eventMediaEventId=eventId;state.workspaceLoaded.adminMedia=false;loadWorkspaceData("/admin/media");render();toast("Event photo uploaded and verified.");return;
  }
  if(kind==="event-editor"){
   const dt=String(fd.get("dateTime")||""),[event_date,event_time]=dt.split("T");
   let schema;try{schema=JSON.parse(String(fd.get("registrationSchema")||"[]"));}catch{throw new Error("Registration schema must be valid JSON.");}
   if(!Array.isArray(schema))throw new Error("Registration schema must be a JSON array.");
   const body={title_en:fd.get("titleEn"),title_ru:fd.get("titleRu"),description_en:fd.get("descriptionEn"),description_ru:fd.get("descriptionRu"),event_date,event_time,venue:fd.get("venue"),category:fd.get("category"),capacity:fd.get("capacity"),payment_mode:fd.get("paymentMode"),registration_open:fd.get("registrationOpen")==="true",registration_schema:schema,entry_enabled:fd.get("entryEnabled")==="true",proof_storage_enabled:fd.get("proofEnabled")==="true",exit_enabled:fd.get("exitEnabled")==="true",payment_instructions_en:fd.get("paymentEn"),payment_instructions_ru:fd.get("paymentRu")};
   const eventId=form.dataset.id;
   const coverFile=fd.get("coverFile"),hasCover=!!coverFile&&typeof coverFile==="object"&&Number(coverFile.size)>0;
   if(hasCover&&(!["image/jpeg","image/png","image/webp"].includes(coverFile.type)||coverFile.size>10*1024*1024))throw new Error("Use a JPEG, PNG or WebP cover photo up to 10 MB.");
   const p=eventId?await apiRequest("/api/admin/events/"+encodeURIComponent(eventId),{method:"PATCH",body}):await apiRequest("/api/admin/events",{method:"POST",body});
   const savedId=String(eventId||p.eventId||"");
   let coverError="";
   if(hasCover&&savedId){
    try{
     const titleEn=String(fd.get("titleEn")||"").trim(),titleRu=String(fd.get("titleRu")||"").trim()||titleEn;
     const objectId=await uploadEventImageObject(savedId,coverFile);
     await apiRequest("/api/admin/events/"+encodeURIComponent(savedId)+"/media",{method:"POST",body:{objectId,alt_en:String(fd.get("coverAltEn")||"").trim()||("Cover photo of "+(titleEn||"the event")),alt_ru:String(fd.get("coverAltRu")||"").trim()||("Фото события "+(titleRu||"общежития № 5")),caption_en:"",caption_ru:"",is_cover:true}});
    }catch(error){coverError=error.message||"Cover photo upload failed.";}
   }
   refreshWorkspaceCache();go("/admin/events");render();
   if(coverError)toast("Event saved, but the cover photo upload failed: "+coverError);
   else if(hasCover&&!eventId)toast("Event draft created with cover photo. ID: "+savedId);
   else toast(eventId?(hasCover?"Event changes saved with the new cover photo.":"Event changes saved."):"Event draft created. ID: "+p.eventId);
   return;
  }
  if(kind==="ticket-transfer"){
   const ticketId=String(form.dataset.ticketId||"");
   const result=await apiRequest("/api/me/tickets/transfer",{method:"POST",body:{ticketId,toEmail:String(fd.get("toEmail")||"")}});
   state.ticketTransferOpen=ticketId;state.ticketTransferResult={ticketId,token:result.transfer.acceptanceToken,toEmail:result.transfer.toEmail,expiresAt:result.transfer.expiresAt};
   render();toast("Secure ticket transfer created. Share the token privately.");return;
  }
  if(kind==="ticket-transfer-accept"){
   await apiRequest("/api/me/tickets/transfer/accept",{method:"POST",body:{token:String(fd.get("token")||"")}});
   state.ticketTransferOpen="";state.ticketTransferResult=null;refreshWorkspaceCache();render();toast("Ticket transfer accepted.");return;
  }
  if(kind==="volunteer-permissions-load"){
   const eventId=Number(fd.get("eventId")),accountId=String(fd.get("volunteerAccountId")||"");
   if(!Number.isInteger(eventId)||!accountId)throw new Error("Choose an event and an assigned Volunteer.");
   const result=await apiRequest("/api/admin/staff/permissions?eventId="+encodeURIComponent(eventId));
   const staff=(result.staff||[]).find(row=>row.account_id===accountId);
   if(!staff)throw new Error("The selected Volunteer is not actively assigned to this event.");
   let permissions=[];try{permissions=JSON.parse(staff.permissions_json||"[]");}catch{throw new Error("The stored Volunteer permissions could not be read safely.");}
   state.volunteerPermissionEditor={eventId,accountId,staff,permissions};
   render();return;
  }
  if(kind==="volunteer-permissions-save"){
   const eventId=Number(fd.get("eventId")),accountId=String(fd.get("volunteerAccountId")||""),permissions=fd.getAll("permissions").map(String);
   const expiresRaw=String(fd.get("expiresAt")||""),startsRaw=String(fd.get("startsAt")||"");
   const expires=new Date(expiresRaw),starts=startsRaw?new Date(startsRaw):null;
   if(!Number.isFinite(expires.getTime())||(startsRaw&&!Number.isFinite(starts.getTime())))throw new Error("Enter a valid assignment start and expiry.");
   if(!window.confirm("Save these event-scoped Volunteer permissions? Unchecked access will be removed and the assignment will expire at the selected time."))return;
   await apiRequest("/api/admin/staff/permissions",{method:"POST",body:{
    eventId,volunteerAccountId:accountId,permissions,
    startsAt:starts?starts.toISOString():null,expiresAt:expires.toISOString(),
    reason:String(fd.get("reason")||"").trim()
   }});
   state.volunteerPermissionEditor=null;refreshWorkspaceCache();render();toast("Volunteer permissions and expiry saved.");return;
  }
  if(kind==="staff-invitation"){
   const result=await apiRequest("/api/admin/staff/invitations",{method:"POST",body:{eventId:Number(fd.get("eventId")),email,role:String(fd.get("role")||"volunteer"),permissions:fd.getAll("permissions").map(String),startsAt:String(fd.get("startsAt")||""),expiresAt:String(fd.get("expiresAt")||"")}});
   state.staffInvitation={email:result.invitation.email,role:result.invitation.role,eventId:result.invitation.eventId,expiresAt:result.invitation.expiresAt,assignmentExpiresAt:result.invitation.assignmentExpiresAt};
   refreshWorkspaceCache();render();toast("Volunteer invitation email sent.");return;
  }
  if(kind==="staff-invitation-accept"){
   await apiRequest("/api/staff/invitations/accept",{method:"POST",body:{token:String(fd.get("token")||"")}});
   await refreshSession();refreshWorkspaceCache();go("/me");render();toast("Staff invitation accepted. Your event role is active.");return;
  }
  if(kind==="volunteer-shift"){
   const result=await apiRequest("/api/admin/shifts",{method:"POST",body:{eventId:Number(fd.get("eventId")),volunteerAccountId:String(fd.get("volunteerAccountId")||""),title:String(fd.get("title")||""),startsAt:String(fd.get("startsAt")||""),endsAt:String(fd.get("endsAt")||""),station:String(fd.get("station")||"")}});
   refreshWorkspaceCache();render();toast("Volunteer shift created: "+String(result.shift?.id||""));return;
  }
  if(kind==="role-assignment"){
   await apiRequest("/api/admin/roles",{method:"POST",body:{email,role:fd.get("role"),eventId:fd.get("eventId")?Number(fd.get("eventId")):null,permissions:fd.getAll("permissions").map(String),startsAt:String(fd.get("startsAt")||""),expiresAt:String(fd.get("expiresAt")||"")}});
   refreshWorkspaceCache();render();toast(state.lang==="en"?"Role assigned.":"Роль назначена.");return;
  }
  if(kind==="announcement"){
   await apiRequest("/api/admin/announcements",{method:"POST",body:Object.fromEntries(fd.entries())});await loadPublicAnnouncements();refreshWorkspaceCache();render();toast(state.lang==="en"?"Announcement published.":"Объявление опубликовано.");return;
  }
 }catch(error){authNotice(error.message||"Request failed.","error");}
},true);
window.addEventListener("change",ev=>{
 if(ev.target.matches("[data-session-select]")){
  const selectedId=ev.target.dataset.sessionSelect;
  const select=[...document.querySelectorAll("[data-ticket-for]")].find(x=>x.dataset.ticketFor===selectedId);
  if(select){select.disabled=!ev.target.checked;select.required=!!ev.target.checked;if(!ev.target.checked)select.value="";}
 }
 
 if(ev.target.id==="scan-event"){
  const hidden=$("#manual-scan input[name='eventId']");
  if(hidden)hidden.value=ev.target.value;
  syncVolunteerCheckpointOptions(ev.target.value);
 }
 if(ev.target.id==="attendance-event"){const id=ev.target.value;location.hash="/volunteer/attendance?eventId="+id;refreshWorkspaceCache();}
});
window.addEventListener("hashchange",()=>{render();});
window.addEventListener("beforeunload",stopCamera);
window.addEventListener("keydown",ev=>{if(ev.key==="Escape")closeModal();});

function displayDate(value){
 if(!value)return "—";
 const d=new Date(value+"T00:00:00");
 return Number.isNaN(d.getTime())?safeText(value):d.toLocaleDateString(state.lang==="ru"?"ru-RU":"en-US",{year:"numeric",month:"short",day:"numeric"});
}
function formatNumber(value,maximumFractionDigits=0){
 const number=Number(value??0);
 if(!Number.isFinite(number))return "—";
 return new Intl.NumberFormat(state.lang==="ru"?"ru-RU":"en-US",{maximumFractionDigits}).format(number);
}
function displayDateTime(value){
 if(!value)return "—";
 const d=new Date(value);
 return Number.isNaN(d.getTime())?safeText(value):d.toLocaleString(state.lang==="ru"?"ru-RU":"en-US",{dateStyle:"medium",timeStyle:"short"});
}
function eventRecordName(event){
 const localized=(value)=>{
  if(value&&typeof value==="object")return value[state.lang]||value.en||value.ru||value.title||"";
  return typeof value==="string"||typeof value==="number"?String(value):"";
 };
 const title=state.lang==="ru"
  ?(localized(event.title_ru)||localized(event.name)||localized(event.title_en))
  :(localized(event.title_en)||localized(event.name)||localized(event.title_ru));
 return title||"Event";
}
function registrationEventName(reg){
 const found=(state.adminEvents||[]).find(e=>String(e.id)===String(reg.event_id))||(events||[]).find(e=>String(e.id)===String(reg.event_id));
 return found?eventRecordName(found):(reg.title_en||reg.name||reg.event_title||("Event #"+reg.event_id));
}
function registrationName(reg){
 const data=reg.form_data||{};
 return reg.full_name||reg.participant_name||data.full_name||data.name||reg.email||"Participant";
}
function liveStatus(status){
 const cls=status==="approved"||status==="active"?"success":status==="rejected"||status==="cancelled"||status==="archived"?"warning":"";
 return '<span class="badge '+cls+'">'+safeText(statusLabel(status))+'</span>';
}
function emptyPanel(message){
 return '<div class="empty" style="grid-column:1/-1"><div class="empty-icon">◇</div><b>'+safeText(message)+'</b></div>';
}
function loadingPanel(){
 return '<div class="notice">Loading live data…</div>';
}
function dataError(key){
 const message=state.workspaceErrors?.[key];
 return message?'<div class="notice error">'+safeText(message)+'</div>':"";
}
function roleSidebar(role,path){
 const groups={
  guest:[["/me","⌂","dashboard"],["/me/registrations","▤","registrations"],["/me/tickets","▣","tickets"],["/me/pass","▦","myPass"],["/me/support","✉","support"],["/me/feedback","✧","feedback"],["/me/notifications","♧","notifications"],["/me/profile","◎","profile"]],
  volunteer:[["/volunteer","⌂","volunteerHome"],["/volunteer/shifts","▦","shifts"],["/volunteer/scan","▣","scanner"],["/volunteer/attendance","▤","attendance"]],
  admin:[["/admin","⌂","adminHome"],["/admin/support","✉","support"],["/admin/feedback","✧","feedback"],["/admin/events","◫","manageEvents"],["/admin/registrations","▤","adminRegistrations"],["/admin/tickets","▣","tickets"],["/admin/team","♙","team"],["/admin/media","▧","media"],["/admin/shifts","▦","shifts"],["/admin/analytics","▥","analytics"],["/admin/attendance","✓","attendance"],["/admin/audit","◷","auditLog"],["/admin/communications","✉","communications"],["/admin/storage","▣","Storage & backups"],]
 };
 const items=[...(groups[role]||groups.guest)];
 if(role==="admin"&&hasWebRole("super_admin"))items.unshift(["/admin/control-centre","⚙","Super Admin Control Centre"]);
 const visible=items.filter(item=>item[0]!=="/admin/storage"||hasWebRole("super_admin"));
 return '<aside class="sidebar glass"><div class="side-label">'+t("workspace")+'</div>'+visible.map(item=>'<a class="side-link '+(path===item[0]?"active":"")+'" href="#'+item[0]+'" data-route="'+item[0]+'"><span class="side-ico">'+item[1]+'</span>'+t(item[2])+'</a>').join("")+'</aside>';
}
function accountRoleIdentity(accountEmail){
 if(!state.account)return '<div class="account-identity"><span class="badge warning">Not signed in</span></div>';
 const labels={super_admin:"Super Admin",admin:"Admin",volunteer:"Volunteer",participant:"Participant"};
 const grants=Array.isArray(state.roles)?state.roles:[];
 const globalSuperAdmin=hasWebRole("super_admin");
 const visibleRoles=[];
 if(globalSuperAdmin)visibleRoles.push("Super Admin");
 else if(hasWebRole("admin"))visibleRoles.push("Admin");
 if(!globalSuperAdmin&&!hasWebRole("admin")&&hasWebRole("volunteer"))visibleRoles.push("Volunteer");
 for(const grant of grants){
  if(!grant||!grant.role||grant.role==="super_admin"&&globalSuperAdmin)continue;
  if(grant.role==="admin"&&hasWebRole("admin")||grant.role==="volunteer"&&hasWebRole("volunteer")){
   const label=labels[grant.role]||safeText(grant.role);
   const scoped=grant.event_id!=null?" · event "+safeText(grant.event_id):"";
   const value=label+scoped;
   if(!visibleRoles.includes(value))visibleRoles.push(value);
  }
 }
 if(!visibleRoles.length)visibleRoles.push("Participant");
 return '<div class="account-identity"><span class="tiny">SIGNED IN</span><b>'+safeText(accountEmail||state.account.email||state.account.full_name||"Verified account")+'</b><div class="toolbar">'+visibleRoles.map(label=>'<span class="badge">'+safeText(label)+'</span>').join("")+'</div></div>';
}
function workspaceLayout(role,path,content){
 const accountEmail=state.account?.email||"";
 const desc=role==="guest"?"Your registrations, passes and account details.":role==="volunteer"?"Assigned duties, shifts, QR check-in and attendance.":"Manage events, registrations, tickets, volunteers and platform operations.";
 const isOwnerControlCentre=role==="admin"&&path==="/admin/control-centre";
 const workspaceHead=isOwnerControlCentre?"":'<div class="workspace-head"><div><div class="eyebrow">'+safeText(t(role))+'</div><h2>'+safeText(roleTitle(role,path))+'</h2><p>'+desc+'</p></div><div class="toolbar">'+accountRoleIdentity(accountEmail)+'<button class="btn btn-ghost btn-small" data-action="logout">'+t("logout")+'</button></div></div>';
 return '<div class="container page"><div class="workspace">'+roleSidebar(role,path)+'<div class="workspace-main">'+workspaceHead+content+'</div></div></div>'+footer();
}
function loadWorkspaceData(path){
 let key="",job=null;
 if(path.startsWith("/me")){
  key=path.startsWith("/me/support")?"guestSupport":"guest";
  job=async()=>{
   const p=await apiRequest("/api/me/registrations");state.registrations=p.registrations||[];
   if(path==="/me/tickets"){const t=await apiRequest("/api/me/tickets");state.tickets=t.tickets||[];}
   if(path==="/me/certificates"){const c=await apiRequest("/api/me/certificates");state.certificates=c.certificates||[];}
   if(path==="/me/notifications"){
    const [inbox,prefs]=await Promise.all([apiRequest("/api/me/inbox"),apiRequest("/api/me/notification-preferences")]);
    state.inbox=inbox.notifications||[];state.notificationPreferences=prefs.preferences||{email_enabled:1,inbox_enabled:1,reminders_enabled:1};
   }
   if(path==="/me/feedback"){
    const feedback=await apiRequest("/api/me/feedback");state.feedbackEvents=feedback.events||[];
   }
   if(path.startsWith("/me/support")){
    const p=await apiRequest("/api/me/support");state.supportThreads=p.threads||[];
    const parts=path.split("/").filter(Boolean);state.supportThread=null;state.supportMessages=[];state.supportAttachments=[];
    if(parts.length===3&&/^[0-9a-f-]{36}$/i.test(parts[2])){const d=await apiRequest("/api/me/support/"+encodeURIComponent(parts[2]));state.supportThread=d.thread;state.supportMessages=d.messages||[];state.supportAttachments=d.attachments||[];}
   }
   if(path==="/me/pass"){
    const rows=[];
    for(const reg of state.registrations.filter(x=>x.status==="approved")){
     try{rows.push((await apiRequest("/api/me/pass/"+encodeURIComponent(reg.id))).pass);}catch{}
    }
    state.passes=rows;
   }
  };
 }else if(path.startsWith("/volunteer")){
  key="volunteer";
  job=async()=>{
   const p=await apiRequest("/api/volunteer/events");state.volunteerEvents=p.events||[];
   if(navigator.onLine)await flushOfflineScans();
   if(path==="/volunteer"||path==="/volunteer/shifts"){const shifts=await apiRequest("/api/volunteer/shifts");state.volunteerShifts=shifts.shifts||[];}
   if(path==="/volunteer/attendance"&&state.volunteerEvents.length){
    const params=new URLSearchParams(location.hash.split("?")[1]||"");
    const eventId=params.get("eventId")||state.volunteerEvents[0].id;
    const a=await apiRequest("/api/volunteer/attendance?eventId="+encodeURIComponent(eventId));
    state.volunteerAttendance=a.attendance||[];state.volunteerAttendanceEventId=String(eventId);
   }
  };
 }else if(path.startsWith("/admin")){
  key=path==="/admin/control-centre"?"superAdmin":path.startsWith("/admin/support")?"adminSupport":path==="/admin/feedback"?"adminFeedback":path==="/admin"?"adminSummary":path.startsWith("/admin/events")?"adminEvents":path==="/admin/registrations"?"adminRegistrations":path==="/admin/tickets"?"adminTickets":path==="/admin/team"?"adminRoles":path==="/admin/shifts"?"adminShifts":path==="/admin/analytics"?"adminAnalytics":path==="/admin/communications"?"announcements":path==="/admin/media"?"adminMedia":path==="/admin/email-templates"?"emailTemplates":path==="/admin/attendance"?"adminAttendance":path==="/admin/audit"?"adminAudit":"";
  const jobs={
   superAdmin:async()=>{
    const specs=[
     ["overview","/api/super-admin/overview"],["users","/api/super-admin/users?limit=100"],
     ["invitations","/api/super-admin/invitations"],["securityEvents","/api/super-admin/security/events"],
     ["incidents","/api/super-admin/security/incidents"],["operations","/api/super-admin/operations"],
     ["settings","/api/super-admin/settings"],["reviews","/api/super-admin/access-reviews"]
    ];
    const requestWithTimeout=(endpoint,milliseconds)=>new Promise((resolve,reject)=>{
     const timer=window.setTimeout(()=>reject(new Error("Request timed out after "+Math.round(milliseconds/1000)+" seconds.")),milliseconds);
     apiRequest(endpoint).then(value=>{window.clearTimeout(timer);resolve(value);},error=>{window.clearTimeout(timer);reject(error);});
    });
    state.superAdminLoadErrors=[];
    state.superAdminProviders=[];
    state.superAdminProvidersLoading=true;
    state.superAdminProvidersError="";
    // Provider readiness performs external B2, GitHub and Workers AI probes.
    // Keep it off the critical path so the Owner control centre opens promptly.
    void requestWithTimeout("/api/super-admin/providers",20000)
     .then(result=>{state.superAdminProviders=result.providers||[];})
     .catch(error=>{state.superAdminProvidersError=error.message||"Provider inventory could not be loaded.";})
     .finally(()=>{state.superAdminProvidersLoading=false;if(currentRoute()===path)render();});
    const results=await Promise.allSettled(specs.map(([,endpoint])=>requestWithTimeout(endpoint,8000)));
    const values={},errors=[];
    results.forEach((result,index)=>{
     const [key,endpoint]=specs[index];
     if(result.status==="fulfilled")values[key]=result.value;
     else{values[key]={};errors.push({section:key,path:endpoint,message:result.reason?.message||"Request failed"});}
    });
    state.superAdminLoadErrors=errors;
    const overview=values.overview||{},users=values.users||{},invitations=values.invitations||{},
     securityEvents=values.securityEvents||{},incidents=values.incidents||{},operations=values.operations||{},
     settings=values.settings||{},reviews=values.reviews||{};
    state.superAdminOverview=overview.overview||{};
    state.superAdminUsers=users.users||[];
    state.superAdminInvitations=invitations.invitations||[];
    state.superAdminInvitationEvents=invitations.events||[];
    state.superAdminSecurityEvents=securityEvents.events||[];
    state.superAdminIncidents=incidents.incidents||[];
    state.superAdminOperations={alerts:operations.alerts||[],runs:operations.runs||[],backups:operations.backups||[]};
    state.superAdminSettings=settings.settings||[];
    state.superAdminReviews=reviews.reviews||[];
   },   adminSummary:async()=>{
    const [a,e,r]=await Promise.all([apiRequest("/api/admin/summary"),apiRequest("/api/admin/events"),apiRequest("/api/admin/registrations")]);
    state.adminSummary=a.summary;state.adminEvents=e.events||[];state.adminRegistrations=r.registrations||[];
   },
   adminFeedback:async()=>{
    const [f,e]=await Promise.all([apiRequest("/api/admin/feedback"),apiRequest("/api/admin/events")]);
    state.adminFeedback=f.feedback||[];state.adminFeedbackSummaries=f.summaries||[];state.adminEvents=e.events||[];
   },
   adminEvents:async()=>{const p=await apiRequest("/api/admin/events");state.adminEvents=p.events||[];},
   adminRegistrations:async()=>{const p=await apiRequest("/api/admin/registrations");state.adminRegistrations=p.registrations||[];},
   adminTickets:async()=>{const [e]=await Promise.all([apiRequest("/api/admin/events")]);state.adminEvents=e.events||[];const eventId=state.ticketEventId||String(state.adminEvents[0]?.id||"");state.ticketEventId=eventId;state.adminTicketTypes=eventId?(await apiRequest("/api/admin/ticket-types?eventId="+encodeURIComponent(eventId))).ticketTypes||[]:[];},
   adminRoles:async()=>{const [r,e]=await Promise.all([apiRequest("/api/admin/roles"),apiRequest("/api/admin/events")]);state.adminRoles=r.roles||[];state.adminEvents=e.events||[];},
   adminShifts:async()=>{const [r,e,sh]=await Promise.all([apiRequest("/api/admin/roles"),apiRequest("/api/admin/events"),apiRequest("/api/admin/shifts")]);state.adminRoles=r.roles||[];state.adminEvents=e.events||[];state.volunteerShifts=sh.shifts||[];},
   adminAnalytics:async()=>{const p=await apiRequest("/api/admin/analytics");state.adminAnalytics=p.analytics||{};},
   announcements:async()=>{const [p,t]=await Promise.all([apiRequest("/api/admin/announcements"),apiRequest("/api/admin/announcements/targeted")]);state.adminAnnouncements=p.announcements||[];state.targetedAnnouncements=t.announcements||[];},
   adminAttendance:async()=>{
    const q=new URLSearchParams(location.hash.split("?")[1]||"");
    const eventId=q.get("eventId");
    const p=await apiRequest("/api/admin/attendance"+(eventId?"?eventId="+encodeURIComponent(eventId):""));
    state.adminAttendance=p.attendance||[];
   },
   adminAudit:async()=>{const p=await apiRequest("/api/admin/audit");state.adminAudit=p.audit||[];},
   emailTemplates:async()=>{const p=await apiRequest("/api/admin/email-templates");state.emailTemplates=p.templates||[];},
   adminMedia:async()=>{
    const p=await apiRequest("/api/admin/events");state.adminEvents=p.events||[];
    const eventId=state.eventMediaEventId||String(state.adminEvents.find(e=>e.status!=="archived")?.id||"");state.eventMediaEventId=eventId;
    state.adminEventMedia=[];
    if(eventId){const media=await apiRequest("/api/admin/events/"+encodeURIComponent(eventId)+"/media");state.adminEventMedia=media.media||[];
     await Promise.all(state.adminEventMedia.map(async item=>{try{const response=await fetch(EVENTHUB_WEB_API+"/api/admin/event-media/"+encodeURIComponent(item.id)+"/file",{headers:{"Authorization":"Bearer "+sessionToken()}});if(response.ok)item.previewUrl=URL.createObjectURL(await response.blob());}catch{}}));
    }
   },
   adminSupport:async()=>{
    const [queue,roles,settings]=await Promise.all([apiRequest("/api/admin/support"),apiRequest("/api/admin/roles"),hasWebRole("super_admin")?apiRequest("/api/admin/support/settings"):Promise.resolve({settings:null})]);
    state.adminSupportThreads=queue.threads||[];state.adminRoles=roles.roles||[];state.adminSupportSettings=settings.settings||null;
    const parts=path.split("/").filter(Boolean);state.adminSupportThread=null;state.adminSupportMessages=[];state.adminSupportAssignmentHistory=[];state.adminSupportAttachments=[];
    if(parts.length===3&&/^[0-9a-f-]{36}$/i.test(parts[2])){const d=await apiRequest("/api/admin/support/"+encodeURIComponent(parts[2]));state.adminSupportThread=d.thread;state.adminSupportMessages=d.messages||[];state.adminSupportAssignmentHistory=d.assignmentHistory||[];state.adminSupportAttachments=d.attachments||[];}
   }
  };
  job=jobs[key];
 }
 if(!key||!job||state.workspaceLoaded[key]||state.workspaceLoading[key]||state.workspaceErrors[key])return;
 state.workspaceLoading[key]=true;
 job().then(()=>{state.workspaceLoaded[key]=true;delete state.workspaceErrors[key];})
 .catch(error=>{state.workspaceErrors[key]=error.message||"Unable to load live workspace data.";})
 .finally(()=>{state.workspaceLoading[key]=false;if(currentRoute()===path)render();});
}
function renderSuperAdminControlCentre(){
 const en=state.lang!=="ru",o=state.superAdminOverview||{},users=state.superAdminUsers||[],events=state.superAdminSecurityEvents||[],incidents=state.superAdminIncidents||[],providers=state.superAdminProviders||[],invitations=state.superAdminInvitations||[],invitationEvents=state.superAdminInvitationEvents||[],searchResults=state.superAdminSearchResults,ops=state.superAdminOperations||{alerts:[],runs:[],backups:[]};
 const userRows=users.map(user=>[safeText(user.full_name||"—"),safeText(user.email),safeText(user.status),safeText((user.roles||[]).filter(r=>r.active).map(r=>r.role+(r.event_id?" · event "+r.event_id:"")).join(", ")||"Participant"),'<form data-form="super-admin-user-status" class="toolbar"><input type="hidden" name="accountId" value="'+safeText(user.id)+'"><select class="select" name="status"><option value="active" '+(user.status==="active"?"selected":"")+'>Active</option><option value="locked" '+(user.status==="locked"?"selected":"")+'>Locked</option><option value="disabled" '+(user.status==="disabled"?"selected":"")+'>Disabled</option></select><button class="btn btn-ghost btn-small" type="submit">Save</button></form>']);
 const eventRows=events.slice(0,12).map(e=>[safeText(e.category),safeText(e.severity),safeText(e.actor_email||"System"),safeText(e.subject_email||"—"),displayDateTime(e.created_at)]);
 const incidentRows=incidents.map(x=>[safeText(x.title),safeText(x.severity),safeText(x.status),displayDateTime(x.updated_at)]);
 const alertRows=(ops.alerts||[]).map(x=>[safeText(x.title),safeText(x.severity),safeText(x.status),displayDateTime(x.created_at)]);
 const backup=ops.backups?.[0]||o.latestBackup||null;
 const invitationDefaultExpiry=new Date(Date.now()+30*86400000),invitationDefaultExpiryLocal=new Date(invitationDefaultExpiry.getTime()-invitationDefaultExpiry.getTimezoneOffset()*60000).toISOString().slice(0,16);
 const ownerVolunteerPermissions=["attendance.view","qr.entry","qr.proof","qr.exit","shift.view"];

 const searchGroups=searchResults?([
  (searchResults.accounts||[]).length?'<h4>Accounts</h4>'+table(["Name","Email","Status"],searchResults.accounts.map(x=>[safeText(x.full_name||"—"),safeText(x.email),safeText(x.status)])):"",
  (searchResults.events||[]).length?'<h4>Events</h4>'+table(["Event","Date","Status"],searchResults.events.map(x=>[safeText(x.name),safeText(x.event_date||"—"),safeText(x.status)])):"",
  (searchResults.registrations||[]).length?'<h4>Registrations</h4>'+table(["Participant","Email","Event","Status","Created"],searchResults.registrations.map(x=>[safeText(x.full_name||"—"),safeText(x.email),safeText(x.event_name),safeText(x.status),displayDateTime(x.created_at)])):"",
  (searchResults.incidents||[]).length?'<h4>Security incidents</h4>'+table(["Incident","Severity","Status","Updated"],searchResults.incidents.map(x=>[safeText(x.title),safeText(x.severity),safeText(x.status),displayDateTime(x.updated_at)])):""
 ].filter(Boolean).join("")||'<p class="muted">No matching records found.</p>'):'<p class="muted">Search across accounts, events, registrations and security incidents. Enter at least two characters.</p>';


 const invitationRows=invitations.map(inv=>{
  const status=inv.accepted_at?"Accepted":inv.revoked_at?"Revoked":Date.parse(inv.expires_at)<=Date.now()?"Expired":"Pending";
  const action=status==="Pending"?'<form data-form="super-admin-invitation-revoke" class="toolbar"><input type="hidden" name="invitationId" value="'+safeText(inv.id)+'"><button class="btn btn-ghost btn-small" type="submit">Revoke</button></form>':"—";
  return [safeText(inv.email),safeText(inv.role),safeText(inv.event_name||"All events"),safeText(status),displayDateTime(inv.created_at),displayDateTime(inv.expires_at),action];
 });
 return pageHead("PRIMARY OWNER","Super Admin Control Centre","One secure workspace for identity, access reviews, security incidents, platform operations and global settings.",accountRoleIdentity(state.account?.email||"")+'<button class="btn btn-ghost btn-small" data-action="logout">'+t("logout")+'</button>')+(state.superAdminLoadErrors?.length?'<div class="notice error"><b>Some sections could not load.</b><ul>'+state.superAdminLoadErrors.map(x=>'<li>'+safeText(x.section)+': '+safeText(x.message)+'</li>').join('')+'</ul></div>':'')+
 '<div class="stats">'+statCard("Accounts",formatNumber(o.accounts||0),"Registered identities","♙")+statCard("Assigned users",formatNumber(o.assignedUsers||0),"Users with roles","◎")+statCard("Open incidents",formatNumber(o.openIncidents||0),"Security cases","⚑")+statCard("Open alerts",formatNumber(o.openAlerts||0),"Operations alerts","◷")+'</div>'+

 '<section class="glass panel"><div class="panel-head"><h3>Global search</h3><span class="badge">Primary Owner only</span></div>'+
 '<form data-form="super-admin-global-search" class="field-row"><div class="field"><label>Search the platform</label><input class="input" type="search" name="q" minlength="2" maxlength="100" value="'+safeText(state.superAdminSearchQuery||"")+'" placeholder="Email, name, event, registration or incident" required></div><button class="btn btn-primary" type="submit">Search</button></form>'+
 '<div class="stack">'+searchGroups+'</div><p class="tiny">Results are limited per category. Search activity is audited without storing the search text.</p></section>'+


 '<section class="glass panel"><div class="panel-head"><h3>Admin invitations</h3><span class="badge">Primary Owner only</span></div>'+
 '<p class="tiny">Invite an Admin for global event management or a Volunteer for one selected event. The recipient must sign in with the invited, verified email address. Invitation links are single-use and expire after 7 days.</p>'+
 '<form data-form="super-admin-invitation" class="field-row">'+
 '<div class="field"><label>Invitee email</label><input class="input" type="email" name="email" maxlength="254" required autocomplete="email"></div>'+
 '<div class="field"><label>Role</label><select class="select" name="role"><option value="admin">Admin · all events</option><option value="volunteer">Volunteer · selected event</option></select></div>'+
 '<div class="field"><label>Event scope (Volunteer only)</label><select class="select" name="eventId"><option value="">Choose an event</option>'+invitationEvents.map(e=>'<option value="'+safeText(e.id)+'">'+safeText(e.name)+' · '+safeText(e.status)+'</option>').join("")+'</select></div>'+
 '<fieldset class="field"><legend>Volunteer permissions</legend><div class="stack">'+ownerVolunteerPermissions.map(key=>'<label class="check-row"><input type="checkbox" name="permissions" value="'+key+'" checked><span><b>'+key+'</b></span></label>').join("")+'</div></fieldset>'+
 '<div class="field"><label>Volunteer assignment starts (optional)</label><input class="input" type="datetime-local" name="startsAt"></div>'+
 '<div class="field"><label>Volunteer assignment expires</label><input class="input" type="datetime-local" name="expiresAt" value="'+invitationDefaultExpiryLocal+'" required><p class="tiny">Default is 30 days. Invitation links still expire after 7 days.</p></div>'+
 '<button class="btn btn-primary" type="submit">Send invitation</button></form>'+
 (invitationRows.length?table(["Email","Role","Scope","Status","Created","Expires","Action"],invitationRows):'<p class="muted">No Admin or Volunteer invitations have been created.</p>')+
 '<p class="tiny">Organizer invitations are not enabled in the current production role schema; this form only grants the verified Admin and event-scoped Volunteer roles.</p></section>'+

 '<section class="glass panel"><div class="panel-head"><h3>Provider readiness</h3><span class="badge">Live · read-only</span></div>'+(state.superAdminProvidersLoading?'<p class="muted">Checking provider health in the background. Core controls remain available.</p>':state.superAdminProvidersError?'<div class="notice error">'+safeText(state.superAdminProvidersError)+'</div>':providers.length?table(["Provider","Status","Details"],providers.map(p=>[safeText(p.label),safeText(p.status),safeText(p.detail)+(p.latencyMs==null?"":" · "+formatNumber(p.latencyMs,1)+" ms")])):'<p class="muted">Provider inventory is not available.</p>')+'<p class="tiny">This view reports configured bindings and safe connectivity checks only. It never displays credentials or changes provider settings.</p></section>'+
 '<div class="split"><section class="glass panel"><div class="panel-head"><h3>Identity & access</h3><span class="badge">Owner only</span></div>'+ (users.length?table(["Name","Email","Status","Roles","Account action"],userRows):'<p class="muted">No accounts found.</p>')+'</section><aside class="stack"><article class="glass panel"><h3>Latest backup</h3>'+(backup?'<p><b>'+safeText(backup.status)+'</b></p><p class="muted">'+safeText(backup.id||"")+' · '+safeText(backup.size_bytes||"")+' bytes</p><p class="muted">'+displayDateTime(backup.completed_at||backup.created_at)+'</p>':'<p class="muted">No backup record is available.</p>')+'</article><article class="glass panel"><h3>Global settings</h3>'+['registration_paused','emergency_lockdown'].map(key=>{const item=(state.superAdminSettings||[]).find(x=>x.setting_key===key),value=item?.value;return '<form data-form="super-admin-setting" class="field"><input type="hidden" name="key" value="'+key+'"><label>'+(key==="emergency_lockdown"?"Emergency write lockdown":"Pause new registrations")+'</label>'+(key==="public_banner"?'<input class="input" name="value" maxlength="240" value="'+safeText(typeof value==="string"?value:"")+'">':'<select class="select" name="value"><option value="false" '+(value===true?"":"selected")+'>Off</option><option value="true" '+(value===true?"selected":"")+'>On</option></select>')+'<p class="tiny">'+(key==="emergency_lockdown"?"Blocks non-owner write operations during an incident while preserving sign-in, Owner recovery controls and isolated restore tests.":"Temporarily prevents new event registrations.")+'</p><button class="btn btn-ghost btn-small" type="submit">Save</button></form>';}).join("")+'</article></aside></div>'+
 '<div class="split"><section class="glass panel"><h3>Security incidents</h3><form data-form="super-admin-incident" class="stack"><div class="field"><label>Incident title</label><input class="input" name="title" minlength="4" maxlength="160" required></div><div class="field"><label>Severity</label><select class="select" name="severity"><option>low</option><option selected>medium</option><option>high</option><option>critical</option></select></div><div class="field"><label>Summary</label><textarea class="textarea" name="summary" maxlength="4000"></textarea></div><button class="btn btn-primary" type="submit">Open incident</button></form>'+(incidentRows.length?table(["Incident","Severity","Status","Updated"],incidentRows):'<p class="muted">No incidents recorded.</p>')+'</section><section class="glass panel"><h3>Operations alerts</h3>'+(alertRows.length?table(["Alert","Severity","Status","Created"],alertRows):'<p class="muted">No operations alerts recorded.</p>')+'<h3 style="margin-top:22px">Recent automation runs</h3>'+((ops.runs||[]).length?table(["Automation","Status","Started"],ops.runs.slice(0,8).map(x=>[safeText(x.automation_key),safeText(x.status),displayDateTime(x.started_at)])):'<p class="muted">No automation runs recorded.</p>')+'</section></div>'+
 '<section class="glass panel"><h3>Security event timeline</h3>'+(eventRows.length?table(["Event","Severity","Actor","Subject","Date"],eventRows):'<p class="muted">No security events recorded.</p>')+'</section>'+
 '<section class="glass panel"><h3>Access review</h3><form data-form="super-admin-access-review" class="field-row"><div class="field"><label>Account</label><select class="select" name="subjectAccountId" required><option value="">Select account</option>'+users.map(x=>'<option value="'+safeText(x.id)+'">'+safeText(x.email)+'</option>').join("")+'</select></div><div class="field"><label>Review period</label><input class="input" name="period" type="month" required></div><div class="field"><label>Decision</label><select class="select" name="decision"><option value="retain">Retain</option><option value="modify">Modify</option><option value="revoke">Revoke access</option><option value="pending">Pending</option></select></div><div class="field"><label>Notes</label><input class="input" name="notes" maxlength="2000"></div><button class="btn btn-primary" type="submit">Save review</button></form>'+(state.superAdminReviews?.length?table(["Period","Account","Decision","Reviewer","Reviewed"],state.superAdminReviews.slice(0,10).map(x=>[safeText(x.review_period),safeText(x.subject_email),safeText(x.decision),safeText(x.reviewer_email),displayDateTime(x.reviewed_at)])):'<p class="muted">No access reviews recorded.</p>')+'</section>';
}

function renderWorkspace(path,role){
 if(!state.account)return authGate();
 if(role==="guest"&&!state.account)return authGate();
 if(role==="volunteer"&&!hasWebRole("volunteer")&&!hasWebRole("admin"))return noPermission();
  if(role==="admin"&&!hasWebRole("admin"))return noPermission();
  if(path==="/admin/control-centre"&&!hasWebRole("super_admin"))return noPermission();
 loadWorkspaceData(path);
 const key=role==="guest"?(path.startsWith("/me/support")?"guestSupport":"guest"):role==="volunteer"?"volunteer":path==="/admin/control-centre"?"superAdmin":path.startsWith("/admin/support")?"adminSupport":path==="/admin/feedback"?"adminFeedback":path==="/admin"?"adminSummary":path.startsWith("/admin/events")?"adminEvents":path==="/admin/registrations"?"adminRegistrations":path==="/admin/tickets"?"adminTickets":path==="/admin/team"?"adminRoles":path==="/admin/shifts"?"adminShifts":path==="/admin/analytics"?"adminAnalytics":path==="/admin/communications"?"announcements":path==="/admin/media"?"adminMedia":path==="/admin/email-templates"?"emailTemplates":path==="/admin/attendance"?"adminAttendance":path==="/admin/audit"?"adminAudit":"";
 const loading=key&&!state.workspaceLoaded[key]&&!state.workspaceErrors[key];
 const content=loading?loadingPanel():dataError(key)+(path==="/admin/control-centre"?renderSuperAdminControlCentre():role==="guest"?workspaceParticipant(path):role==="volunteer"?workspaceVolunteer(path):workspaceAdmin(path));
 return workspaceLayout(role,path,content);
}

function renderGuestSupport(path){
 const en=state.lang!=="ru";
 if(path==="/me/support"){
  const threads=state.supportThreads||[];
  const rows=threads.map(x=>[safeText(x.reference_code),safeText(x.subject),safeText(x.priority),liveStatus(x.status),displayDateTime(x.updated_at),'<a class="text-link" href="#/me/support/'+safeText(x.id)+'" data-route="/me/support/'+safeText(x.id)+'">'+(en?"Open":"Открыть")+' →</a>']);
  const form='<form class="glass panel" data-form="support-create"><h3>'+(en?"Create a support request":"Создать обращение")+'</h3><div class="field"><label>'+(en?"Subject":"Тема")+'</label><input class="input" name="subject" required minlength="5" maxlength="160"></div><div class="field-row"><div class="field"><label>'+(en?"Category":"Категория")+'</label><select class="select" name="category">'+
   (en?'<option value="other">General</option><option value="account">Account</option><option value="registration">Registration</option><option value="ticket">Tickets</option><option value="attendance">Attendance</option><option value="event">Event</option><option value="privacy">Privacy</option><option value="technical">Technical issue</option>':'<option value="other">Общий вопрос</option><option value="account">Аккаунт</option><option value="registration">Регистрация</option><option value="ticket">Билеты</option><option value="attendance">Посещение</option><option value="event">Событие</option><option value="privacy">Конфиденциальность</option><option value="technical">Техническая проблема</option>')+'</select></div><div class="field"><label>'+(en?"Priority":"Приоритет")+'</label><select class="select" name="priority"><option value="normal">'+(en?"Normal":"Обычный")+'</option><option value="important">'+(en?"Important":"Важный")+'</option><option value="urgent">'+(en?"Urgent":"Срочный")+'</option></select></div></div><div class="field"><label>'+(en?"Message":"Сообщение")+'</label><textarea class="textarea" name="message" minlength="10" maxlength="5000" rows="5" required></textarea></div><p class="tiny">'+(en?"Response targets: Normal 24h · Important 8h · Urgent 1h.":"Целевые сроки ответа: обычный — 24 ч · важный — 8 ч · срочный — 1 ч.")+'</p><button class="btn btn-primary" type="submit">'+(en?"Submit request":"Отправить")+'</button></form>';
  return pageHead(en?"SUPPORT":"ПОДДЕРЖКА",en?"My support requests":"Мои обращения",en?"Track requests and continue a private conversation with support.":"Отслеживайте обращения и продолжайте личный диалог со службой поддержки.")+'<div class="split"><section class="glass panel"><h3>'+(en?"Request history":"История обращений")+'</h3>'+(rows.length?table([en?"Reference":"Номер",en?"Subject":"Тема",en?"Priority":"Приоритет",en?"Status":"Статус",en?"Updated":"Обновлено",""],rows):emptyPanel(en?"No support requests yet.":"Обращений пока нет."))+'<p class="tiny">'+(en?"Only you and authorized administrators can see these conversations.":"Переписку видите только вы и уполномоченные администраторы.")+'</p></section><div>'+form+'</div></div>';
 }
 const parts=path.split("/").filter(Boolean),thread=state.supportThread;
 if(parts.length!==3||!thread)return emptyPanel(en?"Support request not found. Return to My Support and refresh.":"Обращение не найдено. Вернитесь в поддержку.");
 const messages=(state.supportMessages||[]).map(m=>'<article class="glass panel"><div class="panel-head"><b>'+safeText(m.sender_name||(m.sender_kind==="admin"?(en?"KSMU Hostel 5 Support":"Поддержка КГМУ"):(en?"You":"Вы")))+'</b><span class="tiny">'+displayDateTime(m.created_at)+'</span></div><p style="white-space:pre-wrap">'+safeText(m.body)+'</p></article>').join("");
 const attachments=(state.supportAttachments||[]).map(x=>'<div class="list-item"><div class="list-main"><b>'+safeText(x.file_name)+'</b><span class="tiny">'+Math.max(1,Math.ceil(Number(x.size_bytes||0)/1024))+' KB · '+safeText(x.mime_type)+'</span></div><button class="btn btn-ghost btn-small" type="button" data-action="support-attachment-download" data-audience="guest" data-thread-id="'+safeText(thread.id)+'" data-attachment-id="'+safeText(x.id)+'" data-file-name="'+safeText(x.file_name)+'">'+(en?"Download":"Скачать")+'</button></div>').join("");
 const attachmentPanel='<section class="glass panel"><h3>'+(en?"Attachments":"Вложения")+'</h3>'+(attachments||'<p class="muted">'+(en?"No attachments yet.":"Вложений пока нет.")+'</p>')+(thread.status==="closed"?"":'<form class="stack" style="margin-top:14px" data-form="support-attachment" data-thread-id="'+safeText(thread.id)+'"><div class="field"><label>'+(en?"Add a file":"Добавить файл")+'</label><input class="input" type="file" name="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,application/pdf,image/jpeg,image/png,image/webp,text/plain" required></div><p class="tiny">'+(en?"PDF, JPEG, PNG, WebP or UTF-8 text · up to 10 MB. Files are private, but are not antivirus-scanned. Do not upload passwords or payment-card data.":"PDF, JPEG, PNG, WebP или текст UTF-8 · до 10 МБ. Файлы приватные, но не проверяются антивирусом. Не загружайте пароли или данные банковских карт.")+'</p><button class="btn btn-secondary" type="submit">'+(en?"Upload attachment":"Загрузить файл")+'</button></form>')+'</section>';
 const reply=thread.status==="closed"?"":'<form class="glass panel" data-form="support-reply" data-thread-id="'+safeText(thread.id)+'"><div class="field"><label>'+(en?"Your reply":"Ваш ответ")+'</label><textarea class="textarea" name="message" rows="4" maxlength="5000" required></textarea></div><button class="btn btn-primary" type="submit">'+(en?"Send reply":"Отправить ответ")+'</button></form>';
 const rating=["resolved","closed"].includes(thread.status)&&thread.guest_rating==null?'<form class="glass panel" data-form="support-rating" data-thread-id="'+safeText(thread.id)+'"><h3>'+(en?"Rate this support request":"Оцените поддержку")+'</h3><div class="field"><label>'+(en?"Rating (1–5)":"Оценка (1–5)")+'</label><select class="select" name="rating" required><option value="">—</option><option value="5">5 — '+(en?"Excellent":"Отлично")+'</option><option value="4">4</option><option value="3">3</option><option value="2">2</option><option value="1">1 — '+(en?"Poor":"Плохо")+'</option></select></div><div class="field"><label>'+(en?"Optional comment":"Комментарий (необязательно)")+'</label><textarea class="textarea" name="feedback" maxlength="1000"></textarea></div><button class="btn btn-primary" type="submit">'+(en?"Submit rating":"Отправить оценку")+'</button></form>':"";
 return pageHead(safeText(thread.reference_code),safeText(thread.subject),en?"Your private support conversation.":"Ваша личная переписка со службой поддержки.",'<a class="btn btn-ghost btn-small" href="#/me/support" data-route="/me/support">← '+(en?"All requests":"Все обращения")+'</a>')+'<div class="split"><section class="stack"><div class="glass panel"><div class="toolbar">'+liveStatus(thread.status)+' <span class="badge">'+safeText(thread.priority)+'</span></div><p class="muted">'+(en?"Category":"Категория")+': '+safeText(thread.category)+'</p><p class="tiny">'+(en?"Response target":"Срок ответа")+': '+displayDateTime(thread.sla_due_at)+'</p></div>'+(messages||emptyPanel(en?"No replies yet.":"Ответов пока нет."))+attachmentPanel+reply+rating+'</section><aside class="glass panel"><h3>'+(en?"Request details":"Данные обращения")+'</h3><p><b>'+safeText(thread.reference_code)+'</b></p><p class="tiny">'+(en?"Only you and authorized administrators can access this conversation.":"Доступ к переписке есть только у вас и уполномоченных администраторов.")+'</p></aside></div>';
}

function eventFeedbackForm(item,en,editing=false){
 const rating=Number(item?.rating||0),visibility=item?.visibility==="public"?"public":"private";
 const ratingOptions=[5,4,3,2,1].map(n=>'<option value="'+n+'"'+(rating===n?" selected":"")+'>'+n+' / 5</option>').join("");
 return '<form class="stack" data-form="'+(editing?"event-feedback-edit":"event-feedback")+'"><input type="hidden" name="eventId" value="'+safeText(item.event_id)+'">'+(editing?'<input type="hidden" name="feedbackId" value="'+safeText(item.feedback_id)+'">':"")+
  '<div class="field"><label>'+(en?"Event rating (1–5)":"Оценка мероприятия (1–5)")+'</label><select class="select" name="rating" required><option value="">'+(en?"Choose a rating":"Выберите оценку")+'</option>'+ratingOptions+'</select></div>'+
  '<div class="field"><label>'+(en?"What did you think?":"Ваш отзыв")+'</label><textarea class="textarea" name="comment" rows="3" maxlength="2000" placeholder="'+(en?"Share your experience (optional)":"Поделитесь впечатлениями (необязательно)")+'">'+safeText(item.comment||"")+'</textarea></div>'+
  '<div class="field"><label>'+(en?"Suggestions for next time":"Предложения на будущее")+'</label><textarea class="textarea" name="suggestion" rows="3" maxlength="2000" placeholder="'+(en?"What could we improve?":"Что можно улучшить?")+'">'+safeText(item.suggestion||"")+'</textarea></div>'+
  '<div class="field"><label>'+(en?"Display preference":"Параметры публикации")+'</label><select class="select" name="visibility"><option value="private"'+(visibility==="private"?" selected":"")+'>'+(en?"Private — only you and administrators":"Лично — только вы и администрация")+'</option><option value="public"'+(visibility==="public"?" selected":"")+'>'+(en?"Public review — after moderation":"Публичный отзыв — после модерации")+'</option></select></div>'+
  '<label class="tiny"><input type="checkbox" name="anonymous" value="true"'+(Number(item.anonymous)===1?" checked":"")+'> '+(en?"Show my public review anonymously":"Опубликовать отзыв анонимно")+'</label>'+
  '<div class="toolbar"><button class="btn btn-primary" type="submit">'+(editing?(en?"Save changes":"Сохранить изменения"):(en?"Submit feedback":"Отправить отзыв"))+'</button>'+(editing?'<button class="btn btn-ghost" type="button" data-action="feedback-edit-cancel">'+(en?"Cancel":"Отмена")+'</button>':"")+'</div>'+
  '<p class="tiny">'+(en?"Only verified attendees can submit one review per event. Public reviews need moderation.":"Оставить отзыв могут только подтверждённые посетители, один раз на мероприятие. Публичные отзывы проходят модерацию.")+'</p></form>';
}
function workspaceParticipant(path){
 if(path.startsWith("/me/support"))return renderGuestSupport(path);
 const regs=state.registrations||[];
 const countStatus=s=>regs.filter(r=>r.status===s).length;
 if(path==="/me"){
  const recent=regs.slice(0,5);
  const rows=recent.map(r=>[safeText(registrationEventName(r)),displayDate(r.event_date),liveStatus(r.status),r.status==="approved"?'<a class="text-link" href="#/me/pass" data-route="/me/pass">View pass</a>':"—"]);
  return '<div class="stats">'+statCard(t("registrations"),String(regs.length),"Saved to your account","▤")+statCard(t("pending"),String(countStatus("pending")),"Awaiting event team review","◷")+statCard(t("approved"),String(countStatus("approved")),"Passes available after approval","▦")+statCard(t("waitlisted"),String(countStatus("waitlisted")),"When event capacity is reached","⌁")+'</div><div class="glass panel"><div class="panel-head"><h3>'+t("upcomingRegistrations")+'</h3><a class="text-link" href="#/me/registrations" data-route="/me/registrations">View all →</a></div>'+(rows.length?table([t("event"),t("tableDate"),t("status"),t("action")],rows):emptyPanel("You have no event registrations yet."))+'</div>';
 }
 if(path==="/me/registrations"){
  const rows=regs.map(r=>[safeText(registrationEventName(r)),displayDate(r.event_date),safeText(registrationName(r)),liveStatus(r.status),(["pending","waitlisted","approved"].includes(r.status)?'<button class="action-link" data-action="cancel-registration" data-id="'+safeText(r.id)+'">Cancel</button>':"—")+(r.status==="approved"?' <a class="text-link" href="#/me/pass" data-route="/me/pass">Pass</a>':"")]);
  return pageHead(t("registrations").toUpperCase(),t("registrations"),"Real registration records associated with your account.")+'<div class="glass panel">'+(rows.length?table([t("event"),t("tableDate"),t("tableName"),t("status"),t("action")],rows):emptyPanel("No registrations yet. Discover an event to get started."))+'</div>';
 }
 if(path==="/me/pass"){
  const passes=state.passes||[];
  const items=passes.map(pass=>{
   const title=state.lang==="ru"?(pass.title_ru||pass.title_en):(pass.title_en||pass.title_ru);
   const qr=window.createHostel5QR?window.createHostel5QR(pass.qrToken):"";
   return '<article class="glass panel pass-preview"><div><span class="badge success">Approved</span><h2>'+safeText(title||"Event pass")+'</h2><p class="muted">'+displayDate(pass.event_date)+' · '+safeText(pass.event_time||"")+' · '+safeText(pass.venue||"")+'</p><strong>'+safeText(pass.passCode||"")+'</strong><p class="tiny">This QR pass is personal. Present it to the event check-in team.</p><button class="btn btn-ghost btn-small" data-action="download-pass" data-id="'+safeText(pass.id)+'">Download QR pass</button></div><div class="qr-placeholder">'+(qr?'<img alt="Secure event entry QR code" src="'+qr+'" style="width:190px;height:190px;border-radius:8px">':'<div class="notice warning">QR rendering is unavailable in this browser session. Refresh the page to retry.</div>')+'</div></article>';
  });
  return pageHead(t("myPass").toUpperCase(),t("myPass"),"Only approved registrations have a valid, server-verified QR pass.")+(items.length?'<div class="stack">'+items.join("")+'</div>':emptyPanel("No approved passes are available yet."));
 }
 if(path==="/me/profile"){
  const account=state.account||{};
  return pageHead(t("profile").toUpperCase(),t("profile"),"Update the name and phone number attached to your account.")+'<form class="glass panel" data-form="profile" style="max-width:760px"><div class="field"><label>'+t("fullName")+'</label><input class="input" name="fullName" required minlength="2" maxlength="100" value="'+safeText(account.fullName||"")+'"></div><div class="field"><label>'+t("email")+'</label><input class="input" type="email" value="'+safeText(account.email||"")+'" readonly></div><div class="field"><label>'+t("phone")+' (+country code)</label><input class="input" name="phone" type="tel" value="'+safeText(account.phone||"")+'" placeholder="+7 900 000 00 00"></div><button class="btn btn-primary" type="submit">'+t("save")+'</button></form>';
 }
 if(path==="/me/tickets"){
  const tickets=state.tickets||[];
  const items=tickets.map(ticket=>{
   const canTransfer=ticket.registration_status==="approved"&&ticket.is_holder,open=state.ticketTransferOpen===ticket.id;
   const transferResult=state.ticketTransferResult?.ticketId===ticket.id?state.ticketTransferResult:null;
   return '<article class="glass panel"><div class="panel-head"><div><span class="badge '+(ticket.registration_status==="approved"?"success":"warning")+'">'+safeText(ticket.registration_status)+'</span><h3 style="margin-top:10px">'+safeText(ticket.ticket_type_name||"Event ticket")+'</h3></div><span class="tiny">'+safeText(ticket.currency||"")+' '+(Number(ticket.unit_price_minor||0)/100).toFixed(2)+'</span></div><p class="muted">'+safeText(ticket.event_name||("Event #"+ticket.event_id))+' · '+displayDate(ticket.event_date)+'</p><p class="tiny">'+safeText(ticket.session_title||"General admission")+(ticket.starts_at?" · "+displayDateTime(ticket.starts_at):"")+'</p>'+(ticket.transfer_status==="pending"?'<div class="notice">A transfer is awaiting acceptance.</div>':"")+(canTransfer?'<button class="btn btn-ghost btn-small" data-action="toggle-ticket-transfer" data-id="'+safeText(ticket.id)+'">'+(open?"Close transfer":"Transfer ticket")+'</button>':"")+(open?'<form class="stack" data-form="ticket-transfer" data-ticket-id="'+safeText(ticket.id)+'" style="margin-top:14px"><div class="field"><label>Recipient EventHub account email</label><input class="input" type="email" name="toEmail" required maxlength="254"></div><button class="btn btn-primary btn-small" type="submit">Create secure transfer</button><p class="tiny">The transfer is single-use, expires after 48 hours and can only be accepted by the recipient account matching this email. You must share the generated token privately.</p></form>':"")+(transferResult?'<div class="notice success" style="margin-top:12px">Transfer created. Share this token with '+safeText(transferResult.toEmail)+':<p><code>'+safeText(transferResult.token)+'</code></p><button class="btn btn-ghost btn-small" data-action="copy-transfer-token" data-token="'+safeText(transferResult.token)+'">Copy token</button></div>':"")+'</article>';
  });
  return pageHead("PARTICIPANT","My tickets","Tickets currently held by your EventHub account. Transfers require the recipient to sign in with the invited email.",'<a class="btn btn-ghost btn-small" href="#/me/tickets/accept" data-route="/me/tickets/accept">Accept a transfer</a>')+(items.length?'<div class="grid-cards">'+items.join("")+'</div>':'<div class="glass panel"><p class="muted">You do not currently hold any tickets. Approved registrations with a ticket selection will appear here.</p></div>');
 }
 if(path==="/me/tickets/accept"){
  return pageHead("TICKET TRANSFER","Accept a ticket","Enter the one-time token shared by the current ticket holder. You must be signed in with the recipient email address.")+'<form class="glass panel" style="max-width:620px" data-form="ticket-transfer-accept"><div class="field"><label>One-time acceptance token</label><input class="input" name="token" required minlength="40" maxlength="60" autocomplete="off"></div><button class="btn btn-primary" type="submit">Accept ticket</button></form>';
 }
 if(path==="/me/certificates"){
  const certs=state.certificates||[];
  const rows=certs.map(c=>[safeText(c.event_name||("Event #"+c.event_id)),displayDate(c.event_date),displayDateTime(c.issued_at),c.revoked_at?'<span class="badge warning">Revoked</span>':'<span class="badge success">Valid</span>','<a class="text-link" href="#/verify/'+encodeURIComponent(c.verification_code)+'" data-route="/verify/'+encodeURIComponent(c.verification_code)+'">Verify</a> '+(!c.revoked_at?'<button class="action-link" data-action="print-certificate" data-id="'+safeText(c.id)+'">Print / Save PDF</button>':"")]);
  return pageHead("PARTICIPANT","My certificates","Official certificates issued for your approved EventHub registrations.")+'<div class="glass panel">'+(rows.length?table(["Event","Date","Issued","Status",""],rows):'<p class="muted">No certificates have been issued to this account yet.</p>')+'</div>';
 }
 if(path==="/me/notifications"){
  const rows=(state.inbox||[]).map(n=>'<article class="glass panel"><div class="panel-head"><div><span class="badge '+(n.read_at?"":"success")+'">'+safeText(n.read_at?"Read":"New")+'</span><h3 style="margin-top:9px">'+safeText(n.title)+'</h3></div><span class="tiny">'+displayDateTime(n.created_at)+'</span></div><p class="muted">'+safeText(n.body||"")+'</p>'+(n.read_at?"":'<button class="action-link" data-action="notification-read" data-id="'+safeText(n.id)+'">Mark as read</button>')+'</article>').join("");
  const pref=state.notificationPreferences||{email_enabled:1,inbox_enabled:1,reminders_enabled:1};
  const prefs='<form class="glass panel" data-form="notification-preferences"><h3>Notification preferences</h3>'+[["email_enabled","Email notifications"],["inbox_enabled","In-app inbox"],["reminders_enabled","Event reminders"]].map(([key,label])=>'<div class="field"><label><input type="checkbox" name="'+key+'" value="true" '+(Number(pref[key])===1?"checked":"")+'> '+label+'</label></div>').join("")+'<button class="btn btn-primary" type="submit">Save preferences</button></form>';
  return pageHead(t("notifications").toUpperCase(),t("notifications"),"Personal notifications and delivery preferences.")+'<div class="split"><div class="stack">'+(rows||emptyPanel("Your inbox is empty. Event updates will appear here."))+'</div>'+prefs+'</div>';
 }
 if(path==="/me/feedback"){
  const en=state.lang!=="ru",items=state.feedbackEvents||[];
  const cards=items.map(item=>{
   const title=safeText(item.event_name||("Event #"+item.event_id)),date=displayDate(item.event_date);
   if(item.feedback_id){
    const status=item.status==="published"?(en?"Published publicly":"Опубликован публично"):item.status==="pending"?(en?"Awaiting moderation":"Ожидает модерации"):item.status==="hidden"?(en?"Hidden by moderation":"Скрыт модератором"):item.status==="withdrawn"?(en?"Withdrawn":"Отозван"):(en?"Private":"Личный отзыв");
    if(state.feedbackEditId===item.feedback_id)return '<article class="glass panel"><h3>'+title+'</h3>'+eventFeedbackForm(item,en,true)+'</article>';
    return '<article class="glass panel"><div class="panel-head"><div><h3>'+title+'</h3><span class="tiny">'+date+'</span></div><span class="badge">'+status+'</span></div><p><strong>'+(en?"Your rating: ":"Ваша оценка: ")+safeText(item.rating)+'/5</strong></p>'+(item.comment?'<p class="muted">'+safeText(item.comment)+'</p>':"")+(item.suggestion?'<p class="tiny">'+(en?"Your private suggestion: ":"Ваше личное предложение: ")+safeText(item.suggestion)+'</p>':"")+'<p class="tiny">'+(item.visibility==="public"?(en?"You consented to public display.":"Вы разрешили публичную публикацию."): (en?"Visible only to you and authorized administrators.":"Видно только вам и уполномоченным администраторам."))+'</p><div class="toolbar"><button class="action-link" data-action="feedback-edit" data-id="'+safeText(item.feedback_id)+'">'+(en?"Edit":"Изменить")+'</button><button class="action-link" data-action="feedback-withdraw" data-id="'+safeText(item.feedback_id)+'">'+(en?"Withdraw review":"Отозвать отзыв")+'</button></div></article>';
   }
   return '<article class="glass panel"><div class="panel-head"><div><h3>'+title+'</h3><span class="tiny">'+date+' · '+safeText(item.venue||"")+'</span></div><span class="badge success">'+(en?"Verified attendance":"Посещение подтверждено")+'</span></div>'+eventFeedbackForm(item,en,false)+'</article>';
  });
  return pageHead(t("feedback").toUpperCase(),t("feedback"),en?"Rate events you attended, edit or withdraw your review, and help improve future activities.":"Оцените посещённые мероприятия, редактируйте или отзывайте отзыв и помогайте улучшать будущие события.")+'<div class="stack">'+(cards.length?cards.join(""):emptyPanel(en?"No completed event with a verified check-in is ready for feedback yet. Feedback opens after the event ends.":"Пока нет завершённых мероприятий с подтверждённым посещением. Отзывы открываются после окончания мероприятия."))+'</div>';
 }
 if(path==="/me/payments"){
  return pageHead(t("payments").toUpperCase(),t("payments"),"Online payments are not enabled for production accounts.")+'<div class="notice warning">Online payment processing is not currently enabled.</div>';
 }
 return pageHead(t("workspace"),t("workspace"),"Choose an option from the account menu.");
}
function workspaceVolunteer(path){
 const assigned=state.volunteerEvents||[];
 const scannable=assigned.filter(e=>e.status==="active"&&e.active!==0&&!e.archived_at);
 const selectedId=new URLSearchParams(location.hash.split("?")[1]||"").get("eventId")||String(scannable[0]?.id||"");
 const selected=scannable.find(e=>String(e.id)===String(selectedId))||scannable[0];
 if(path==="/volunteer"){
  const rows=assigned.map(e=>[safeText(state.lang==="ru"?(e.title_ru||e.title_en||e.name):(e.title_en||e.name)),displayDate(e.event_date),safeText(e.event_time||""),safeText(e.venue||"")]);
  const shifts=state.volunteerShifts||[];
  const shiftPreview=shifts.slice(0,4).map(shift=>'<div class="list-item"><div class="list-main"><b>'+safeText(shift.title||"Volunteer shift")+'</b><span>'+displayDateTime(shift.starts_at)+' – '+displayDateTime(shift.ends_at)+'</span><span class="tiny">'+safeText(shift.station||"No station assigned")+'</span></div>'+liveStatus(shift.status)+'</div>').join("");
  return '<div class="stack"><section class="glass panel"><div class="panel-head"><h3>'+t("volunteerTitle")+'</h3><span class="badge">'+assigned.length+' assigned</span></div><p class="tiny">Event access is assigned by an administrator. Offline scans stay pending on this device until the server confirms synchronization.</p><p class="tiny" id="offline-sync-status">'+safeText(state.offlineScanSyncMessage||"")+'</p>'+(rows.length?table([t("event"),t("tableDate"),"Time",t("venue")],rows):emptyPanel("No volunteer event assignments are active for this account."))+'<div class="toolbar" style="margin-top:16px"><a class="btn btn-primary" href="#/volunteer/scan" data-route="/volunteer/scan">Open QR scanner</a><a class="btn btn-ghost" href="#/volunteer/attendance" data-route="/volunteer/attendance">Attendance log</a><a class="btn btn-ghost" href="#/volunteer/shifts" data-route="/volunteer/shifts">My shifts ('+shifts.length+')</a></div></section><section class="glass panel"><div class="panel-head"><h3>Upcoming shifts</h3><span class="badge">'+shifts.length+'</span></div>'+(shiftPreview||emptyPanel("No volunteer shifts are assigned yet."))+'</section></div>';
 }
 if(path==="/volunteer/scan"){
  if(!scannable.length||!selected)return pageHead(t("scanner"),t("scanner"),"QR check-in for active events assigned by an administrator.")+emptyPanel("No active assigned event is available for check-in.");
  const opts=scannable.map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===String(selectedId)?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
  return pageHead(t("scanner").toUpperCase(),t("scanner"),"Scan the signed QR token issued with an approved registration.")+'<div class="scanner-layout"><div class="stack"><div class="field"><label>Assigned event</label><select class="select" id="scan-event">'+opts+'</select></div><div class="field"><label>Checkpoint</label><select class="select" id="scan-checkpoint">'+(selected.entry_enabled!==0?'<option value="entry">Entry</option>':"")+(selected.proof_storage_enabled!==0?'<option value="proof">Proof</option>':"")+(selected.exit_enabled!==0?'<option value="exit">Exit</option>':"")+'</select></div><div class="camera-box" id="camera-box"><video id="camera-video" autoplay muted playsinline></video><div class="scan-frame"></div><div class="camera-note" id="camera-note">Use the camera or paste a valid pass token.</div></div><div class="toolbar"><button class="btn btn-primary" data-action="camera-start">Start camera</button><button class="btn btn-ghost" data-action="camera-stop">Stop camera</button></div></div><div class="glass panel"><h3>Manual check-in</h3><form id="manual-scan"><input type="hidden" name="eventId" value="'+safeText(selected.id)+'"><div class="field"><label>QR pass token</label><input class="input" name="token" autocomplete="off" required minlength="20" maxlength="200" placeholder="Paste the QR token"></div><button class="btn btn-primary" type="submit">Verify and record attendance</button></form><div id="scan-result" style="margin-top:12px"></div><p class="tiny">The Worker verifies the signed pass, event assignment, approval status, enabled checkpoint and duplicate-scan rule. When offline, a scan is stored on this device and remains pending; attendance is counted only after the server confirms it on reconnection.</p></div></div>';
 }
 if(path==="/volunteer/attendance"){
  const rows=(state.volunteerAttendance||[]).map(a=>[safeText(a.full_name||a.email||"Participant"),safeText(a.pass_code||"—"),safeText(a.checkpoint||"entry"),displayDateTime(a.scanned_at)]);
  const opts=assigned.map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===String(selectedId)?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
  return pageHead(t("attendance").toUpperCase(),t("attendance"),"Server-confirmed check-ins for your assigned event.")+(assigned.length?'<div class="field" style="max-width:420px"><label>Event</label><select class="select" id="attendance-event">'+opts+'</select></div><div class="glass panel">'+(rows.length?table([t("tableName"),t("passCode"),"Checkpoint","Scanned at"],rows):emptyPanel("No check-ins recorded for this event yet."))+'</div>':emptyPanel("No assigned events are available."));
 }
 if(path==="/volunteer/shifts"){
  const shifts=state.volunteerShifts||[],grouped={};
  for(const shift of shifts){const day=String(shift.starts_at||"").slice(0,10)||"Unscheduled";(grouped[day]||(grouped[day]=[])).push(shift);}
  const days=Object.keys(grouped).sort().map(day=>'<section class="glass panel"><div class="panel-head"><h3>'+displayDate(day)+'</h3><span class="badge">'+grouped[day].length+' shift(s)</span></div>'+grouped[day].map(shift=>'<div class="list-item"><div class="list-main"><b>'+safeText(shift.title)+'</b><span>'+displayDateTime(shift.starts_at)+' – '+displayDateTime(shift.ends_at)+'</span><span class="tiny">'+safeText(shift.station||"No station assigned")+' · Event #'+safeText(shift.event_id)+'</span></div>'+liveStatus(shift.status)+'</div>').join("")+'</section>').join("");
  return pageHead("VOLUNTEER SCHEDULE","My shifts","Your assignments are confirmed by the event Admin. Review your shift time, location and duties.")+(days||'<div class="glass panel"><p class="muted">No volunteer shifts have been assigned yet.</p></div>');
 }
 return pageHead(t("workspace"),t("workspace"),"No volunteer workspace page is configured here.");
}
function workspaceOrganizer(path){
 const assigned=state.organizerEvents||[];
 if(path==="/organizer/shifts"){
  const shifts=state.volunteerShifts||[];
  const byDay={};for(const item of shifts){const day=String(item.starts_at||"").slice(0,10)||"Unscheduled";(byDay[day]||(byDay[day]=[])).push(item);}
  const panels=Object.keys(byDay).sort().map(day=>'<section class="glass panel"><div class="panel-head"><h3>'+displayDate(day)+'</h3><span class="badge">'+byDay[day].length+' shift(s)</span></div>'+byDay[day].map(item=>'<div class="list-item"><div class="list-main"><b>'+safeText(item.title)+'</b><span>'+safeText(item.full_name||item.email||"Assigned volunteer")+' · '+safeText(item.event_name||("Event #"+item.event_id))+'</span><span class="tiny">'+displayDateTime(item.starts_at)+' – '+displayDateTime(item.ends_at)+' · '+safeText(item.station||"No station")+'</span></div>'+liveStatus(item.status)+'</div>').join("")+'</section>').join("");
  return pageHead("OPERATIONS","Volunteer shift schedule","The assigned shifts for events under your organizer permissions.")+(panels||'<div class="glass panel"><p class="muted">No volunteer shifts have been scheduled for your events yet.</p></div>');
 }
 if(path==="/organizer"||path==="/organizer/events"){
  const rows=assigned.map(e=>[safeText(state.lang==="ru"?(e.title_ru||e.title_en||e.name):(e.title_en||e.name)),displayDate(e.event_date),safeText(e.event_time||""),safeText(e.status||""),'<button class="action-link" data-action="organizer-event-registrations" data-id="'+safeText(e.id)+'">View registrations</button> <button class="action-link" data-action="export-organizer" data-id="'+safeText(e.id)+'">Export CSV</button>']);
  let selectedHtml="";
  if(state.organizerSelectedEvent){
   const regs=state.organizerRegistrations||[];
   selectedHtml='<section class="glass panel"><div class="panel-head"><h3>Registrations · '+safeText(state.organizerSelectedTitle||"Event")+'</h3><button class="btn btn-ghost btn-small" data-action="close-organizer-registrations">Close</button></div>'+(regs.length?table([t("tableName"),t("email"),t("status"),"Created"],regs.map(r=>[safeText(registrationName(r)),safeText(r.email||""),liveStatus(r.status),displayDateTime(r.created_at)])):emptyPanel("No registrations are recorded for this event yet."))+'</section>';
  }
  return pageHead(t("myEvents").toUpperCase(),t("myEvents"),"Events assigned to your organizer role.")+'<div class="glass panel">'+(rows.length?table([t("event"),t("tableDate"),"Time",t("tableState"),t("action")],rows):emptyPanel("No organizer event assignments are active."))+'</div>'+selectedHtml;
 }
 return pageHead(t("reports"),t("reports"),"Organizer reporting is limited to the events assigned to your account.")+'<div class="notice">Select an assigned event and open its registrations to view live records or export a CSV.</div>';
}
function eventEditorForm(event){
 const editing=!!event;
 const dt=event?(String(event.event_date||"")+"T"+String(event.event_time||"").slice(0,5)):"";
 const schema=event?.registration_schema||[
  {key:"full_name",label:"Full name",type:"text",required:true,maxLength:100},
  {key:"phone",label:"Phone number",type:"tel",required:false,maxLength:24}
 ];
 const body='<form class="glass panel" data-form="event-editor" data-id="'+safeText(event?.id||"")+'"><div class="field-row"><div class="field"><label>Title (English)</label><input class="input" name="titleEn" required minlength="3" maxlength="160" value="'+safeText(event?.title_en||event?.name||"")+'"></div><div class="field"><label>Title (Russian)</label><input class="input" name="titleRu" maxlength="160" value="'+safeText(event?.title_ru||"")+'"></div></div><div class="field-row"><div class="field"><label>Description (English)</label><textarea class="textarea" name="descriptionEn" maxlength="12000">'+safeText(event?.description_en||"")+'</textarea></div><div class="field"><label>Description (Russian)</label><textarea class="textarea" name="descriptionRu" maxlength="12000">'+safeText(event?.description_ru||"")+'</textarea></div></div><div class="field-row"><div class="field"><label>Date and time</label><input class="input" name="dateTime" type="datetime-local" required value="'+safeText(dt)+'"></div><div class="field"><label>Venue</label><input class="input" name="venue" required maxlength="250" value="'+safeText(event?.venue||"")+'"></div></div><div class="field-row"><div class="field"><label>Category</label><select class="select" name="category">'+["social","sports","cultural","workshops","academic","other"].map(v=>'<option value="'+v+'" '+((["social","sports","cultural","workshops","academic","other"].includes(String(event?.category||"").toLowerCase())?String(event.category).toLowerCase():"other")===v?"selected":"")+'>'+t(v)+'</option>').join("")+'</select></div><div class="field"><label>Capacity (leave blank for unlimited)</label><input class="input" name="capacity" type="number" min="1" max="50000" value="'+safeText(event?.capacity??"")+'"></div></div><div class="field-row"><div class="field"><label>Registration policy</label><select class="select" name="registrationOpen"><option value="true" '+(event?.registration_open!==false?"selected":"")+'>Open</option><option value="false" '+(event?.registration_open===false?"selected":"")+'>Closed</option></select><p class="tiny">Registrations are submitted as pending for administrator review. Waitlist is automatic when capacity is reached.</p></div><div class="field"><label>Payment policy</label><select class="select" name="paymentMode"><option value="free" '+((event?.payment_mode||"free")==="free"?"selected":"")+'>Free</option><option value="manual" '+(event?.payment_mode==="manual"?"selected":"")+'>Manual payment instructions</option></select><p class="tiny">Online payments and refunds are not configured.</p></div></div><div class="field-row"><div class="field"><label>Entry checkpoint</label><select class="select" name="entryEnabled"><option value="true" '+(event?.entry_enabled!==false?"selected":"")+' >Enabled</option><option value="false" '+(event?.entry_enabled===false?"selected":"")+' >Disabled</option></select></div><div class="field"><label>Proof checkpoint</label><select class="select" name="proofEnabled"><option value="true" '+(event?.proof_storage_enabled!==false?"selected":"")+' >Enabled</option><option value="false" '+(event?.proof_storage_enabled===false?"selected":"")+' >Disabled</option></select></div><div class="field"><label>Exit checkpoint</label><select class="select" name="exitEnabled"><option value="true" '+(event?.exit_enabled!==false?"selected":"")+' >Enabled</option><option value="false" '+(event?.exit_enabled===false?"selected":"")+' >Disabled</option></select></div></div><p class="tiny">Disabled checkpoints are removed from the volunteer scanner and rejected by the Worker.</p><div class="field"><label>Registration form schema (JSON)</label><textarea class="textarea" name="registrationSchema" rows="8" spellcheck="false">'+safeText(JSON.stringify(schema,null,2))+'</textarea><p class="tiny">Each field needs a unique key, label and type (text, email, tel, number, select, textarea or date). Optional: required, maxLength and options.</p></div><div class="field-row"><div class="field"><label>Payment instructions (English)</label><textarea class="textarea" name="paymentEn" maxlength="2000">'+safeText(event?.payment_instructions_en||"")+'</textarea></div><div class="field"><label>Payment instructions (Russian)</label><textarea class="textarea" name="paymentRu" maxlength="2000">'+safeText(event?.payment_instructions_ru||"")+'</textarea></div></div><div class="field"><label>Cover photo (optional) — JPEG, PNG or WebP up to 10 MB</label><input class="input" type="file" name="coverFile" accept="image/jpeg,image/png,image/webp"><p class="tiny">The photo shows on event cards and on the event page. It uploads when you save. Leave it empty to keep the current photo.</p></div><div class="field-row"><div class="field"><label>Photo description (English)</label><input class="input" name="coverAltEn" maxlength="250" placeholder="Uses the event title if empty"></div><div class="field"><label>Описание фото (Русский)</label><input class="input" name="coverAltRu" maxlength="250" placeholder="Название события, если пусто"></div></div><div class="toolbar"><button class="btn btn-primary" type="submit">'+(editing?"Save changes":"Save draft")+'</button><a class="btn btn-ghost" href="#/admin/events" data-route="/admin/events">Cancel</a></div></form>';
 return pageHead(t("eventEditor").toUpperCase(),editing?"Edit event":"Create event",state.lang==="en"?"Save bilingual event details and the registration fields used by the live API. Drafts must be submitted for Super Admin approval before publication.":"Сохраните двуязычные сведения и поля регистрации. Черновики отправляются на утверждение Супер-администратору до публикации.")+body;
}

function renderAdminSupport(path){
 const en=state.lang!=="ru",threads=state.adminSupportThreads||[];
 if(path==="/admin/support"){
  const rows=threads.map(x=>[safeText(x.reference_code),safeText(x.subject),safeText(x.guest_name||x.guest_email||"Guest"),safeText(x.priority),liveStatus(x.status),safeText(x.assignee_name||x.assignee_email||(en?"Unassigned":"Не назначено")),displayDateTime(x.sla_due_at),'<a class="text-link" href="#/admin/support/'+safeText(x.id)+'" data-route="/admin/support/'+safeText(x.id)+'">'+(en?"Open":"Открыть")+' →</a>']);
  const settings=hasWebRole("super_admin")?'<form class="glass panel" data-form="admin-support-settings"><h3>'+(en?"Support SLA settings":"Настройки SLA")+'</h3>'+[
   ["normal_sla_hours",en?"Normal response target (hours)":"Обычный срок ответа (часы)",24],["important_sla_hours",en?"Important response target (hours)":"Важный срок ответа (часы)",8],["urgent_sla_hours",en?"Urgent response target (hours)":"Срочный срок ответа (часы)",1]
  ].map(([key,label,fallback])=>'<div class="field"><label>'+label+'</label><input class="input" type="number" min="1" max="720" name="'+key+'" value="'+safeText(state.adminSupportSettings?.[key]??fallback)+'" required></div>').join("")+'<div class="field"><label>Timezone</label><input class="input" name="support_timezone" value="'+safeText(state.adminSupportSettings?.support_timezone||"Europe/Moscow")+'" required></div>'+
   '<div class="field"><label>'+(en?"Weekly business hours JSON (weekday 1=Monday … 7=Sunday)":"Рабочие часы по дням (JSON; 1=понедельник … 7=воскресенье)")+'</label><textarea class="textarea" name="business_hours_json" rows="8" spellcheck="false">'+safeText(state.adminSupportSettings?.business_hours_json||'{"1":{"open":"09:00","close":"18:00"},"2":{"open":"09:00","close":"18:00"},"3":{"open":"09:00","close":"18:00"},"4":{"open":"09:00","close":"18:00"},"5":{"open":"09:00","close":"18:00"},"6":null,"7":null}')+'</textarea><p class="tiny">'+(en?"Use null for a closed day and HH:MM 24-hour times.":"Используйте null для выходного дня и формат времени ЧЧ:ММ.")+'</p></div>'+
   '<div class="field"><label>'+(en?"Holiday/closure dates (JSON array, YYYY-MM-DD)":"Праздничные/нерабочие даты (JSON-массив, ГГГГ-ММ-ДД)")+'</label><textarea class="textarea" name="closures_json" rows="3" spellcheck="false">'+safeText(state.adminSupportSettings?.closures_json||"[]")+'</textarea></div>'+
   '<button class="btn btn-primary" type="submit">'+(en?"Save support settings":"Сохранить")+'</button></form>':"";
  return pageHead("SUPPORT OPERATIONS",en?"Support Inbox":"Входящие обращения",en?"Review requests, assign responsibility, reply securely and monitor response targets.":"Просматривайте обращения, назначайте ответственных, отвечайте и контролируйте сроки.")+'<div class="glass panel"><div class="panel-head"><h3>'+(en?"Open and recent requests":"Новые и недавние обращения")+'</h3><span class="badge">'+threads.length+'</span></div>'+(rows.length?table([en?"Reference":"Номер",en?"Subject":"Тема",en?"Guest":"Гость",en?"Priority":"Приоритет",en?"Status":"Статус",en?"Assignee":"Ответственный",en?"SLA due":"Срок ответа",""],rows):emptyPanel(en?"No support requests have been submitted.":"Обращений пока нет."))+'<p class="tiny">'+(en?"Normal 24h · Important 8h · Urgent 1h. SLA pauses while waiting for a Guest reply. Maileroo email notifications use the configured delivery queue and retry path. Telegram bot notifications require a bot token and verified bot-chat mapping, which are not configured.":"Обычный — 24 ч · важный — 8 ч · срочный — 1 ч. Срок приостанавливается в ожидании гостя. Почта и Telegram-бот пока не подключены.")+'</p></div>'+settings;
 }
 const parts=path.split("/").filter(Boolean),thread=state.adminSupportThread;
 if(parts.length!==3||!thread)return emptyPanel(en?"Support request not found.":"Обращение не найдено.");
 const msgs=(state.adminSupportMessages||[]).map(m=>'<article class="glass panel"><div class="panel-head"><b>'+safeText(m.sender_name||m.sender_email||(m.sender_kind==="guest"?"Guest":"KSMU Hostel 5 Support"))+'</b><span class="tiny">'+displayDateTime(m.created_at)+'</span></div>'+(m.internal_only?'<span class="badge warning">INTERNAL NOTE</span>':"")+'<p style="white-space:pre-wrap">'+safeText(m.body)+'</p></article>').join("");
 const attachments=(state.adminSupportAttachments||[]).map(x=>'<div class="list-item"><div class="list-main"><b>'+safeText(x.file_name)+'</b><span class="tiny">'+Math.max(1,Math.ceil(Number(x.size_bytes||0)/1024))+' KB · '+safeText(x.mime_type)+' · '+safeText(x.uploaded_by_name||"")+'</span>'+(x.internal_only?'<span class="badge warning">INTERNAL ONLY</span>':"")+'<span class="tiny">'+(en?"Antivirus scan not configured":"Антивирусная проверка не настроена")+'</span></div><button class="btn btn-ghost btn-small" type="button" data-action="support-attachment-download" data-audience="admin" data-thread-id="'+safeText(thread.id)+'" data-attachment-id="'+safeText(x.id)+'" data-file-name="'+safeText(x.file_name)+'">'+(en?"Download":"Скачать")+'</button></div>').join("");
 const attachmentPanel='<section class="glass panel"><h3>'+(en?"Attachments":"Вложения")+'</h3>'+(attachments||'<p class="muted">'+(en?"No attachments yet.":"Вложений пока нет.")+'</p>')+'<form class="stack" style="margin-top:14px" data-form="admin-support-attachment" data-thread-id="'+safeText(thread.id)+'"><div class="field"><label>'+(en?"Add a file":"Добавить файл")+'</label><input class="input" type="file" name="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,application/pdf,image/jpeg,image/png,image/webp,text/plain" required></div><label><input type="checkbox" name="internalOnly" value="true"> '+(en?"Internal only (Guest cannot see this file)":"Только для команды (гость не увидит файл)")+'</label><p class="tiny">'+(en?"PDF, JPEG, PNG, WebP or UTF-8 text · up to 10 MB. Private B2 storage; no antivirus scanning is configured.":"PDF, JPEG, PNG, WebP или текст UTF-8 · до 10 МБ. Приватное хранилище B2; антивирусная проверка не настроена.")+'</p><button class="btn btn-secondary" type="submit">'+(en?"Upload attachment":"Загрузить файл")+'</button></form></section>';
 const roles=(state.adminRoles||[]).filter(r=>["admin","super_admin"].includes(r.role)&&r.event_id==null);
 const assign='<form class="glass panel" data-form="admin-support-assign" data-thread-id="'+safeText(thread.id)+'"><h3>'+(en?"Assign to an administrator":"Назначить администратора")+'</h3><div class="field"><label>'+(en?"Responsible administrator":"Ответственный администратор")+'</label><select class="select" name="accountId"><option value="">'+(en?"Assign to myself":"Назначить себе")+'</option>'+roles.map(r=>'<option value="'+safeText(r.account_id)+'" '+(String(r.account_id)===String(thread.assigned_to||"")?"selected":"")+'>'+safeText(r.full_name||r.email)+' · '+safeText(r.role)+'</option>').join("")+'</select></div><div class="field"><label>'+(en?"Reason (optional)":"Причина (необязательно)")+'</label><input class="input" name="reason" maxlength="300"></div><button class="btn btn-primary" type="submit">'+(en?"Save assignment":"Сохранить назначение")+'</button><p class="tiny">'+(en?"Only a Super Admin can assign to another administrator.":"Только Супер-администратор может назначить обращение другому администратору.")+'</p></form>';
 const reply='<form class="glass panel" data-form="admin-support-reply" data-thread-id="'+safeText(thread.id)+'"><h3>'+(en?"Reply or add an internal note":"Ответить или добавить внутреннюю заметку")+'</h3><div class="field"><label>'+(en?"Message":"Сообщение")+'</label><textarea class="textarea" name="message" maxlength="5000" rows="4" required></textarea></div><div class="field"><label><input type="checkbox" name="internalOnly" value="true"> '+(en?"Internal note only (Guest cannot see this)":"Только внутренняя заметка (гость её не увидит)")+'</label></div><button class="btn btn-primary" type="submit">'+(en?"Send":"Отправить")+'</button></form>';
 const status='<form class="glass panel" data-form="admin-support-status" data-thread-id="'+safeText(thread.id)+'"><h3>'+(en?"Update request":"Изменить обращение")+'</h3><div class="field"><label>'+(en?"Status":"Статус")+'</label><select class="select" name="status">'+["open","in_progress","waiting_guest","resolved","closed"].map(v=>'<option value="'+v+'" '+(thread.status===v?"selected":"")+'>'+v.replace("_"," ")+'</option>').join("")+'</select></div><div class="field"><label>'+(en?"Priority":"Приоритет")+'</label><select class="select" name="priority">'+["normal","important","urgent"].map(v=>'<option value="'+v+'" '+(thread.priority===v?"selected":"")+'>'+v+'</option>').join("")+'</select></div><button class="btn btn-primary" type="submit">'+(en?"Save status":"Сохранить статус")+'</button></form>';
 const history=(state.adminSupportAssignmentHistory||[]).map(h=>'<div class="list-item"><div class="list-main"><b>'+safeText(h.changed_by_name||"Admin")+'</b><span>'+safeText(h.previous_email||"Unassigned")+' → '+safeText(h.new_email||"Unassigned")+'</span><span class="tiny">'+safeText(h.reason||"")+' · '+displayDateTime(h.created_at)+'</span></div></div>').join("");
 return pageHead(safeText(thread.reference_code),safeText(thread.subject),safeText(thread.guest_name||thread.guest_email||"Guest"),'<a class="btn btn-ghost btn-small" href="#/admin/support" data-route="/admin/support">← '+(en?"Inbox":"Входящие")+'</a>')+'<div class="split"><section class="stack"><div class="glass panel"><div class="toolbar">'+liveStatus(thread.status)+' <span class="badge">'+safeText(thread.priority)+'</span></div><p class="muted">'+safeText(thread.guest_email||"")+'</p><p class="tiny">SLA due: '+displayDateTime(thread.sla_due_at)+(thread.sla_paused_at?" · Paused while waiting for Guest":"")+'</p></div>'+(msgs||emptyPanel("No messages."))+attachmentPanel+reply+'</section><aside class="stack">'+assign+status+'<section class="glass panel"><h3>Assignment history</h3>'+(history||'<p class="muted">No assignment history.</p>')+'</section></aside></div>';
}

function workspaceAdmin(path){
 if(path.startsWith("/admin/support"))return renderAdminSupport(path);
 if(path==="/admin/feedback"){
  const en=state.lang!=="ru",rows=(state.adminFeedback||[]).map(item=>{
   const canPublish=item.visibility==="public"&&item.status!=="published";
   const actions=item.visibility!=="public"?"Private — not publishable":item.status==="published"?'<button class="action-link" data-action="feedback-moderate" data-status="hidden" data-id="'+safeText(item.id)+'">Hide</button>':'<button class="action-link" data-action="feedback-moderate" data-status="published" data-id="'+safeText(item.id)+'">Publish</button>';
   const identity=item.anonymous? (en?"Anonymous attendee":"Анонимный посетитель") : safeText(item.participant_name||item.participant_email||"Participant");
   return [safeText(item.event_name||("Event #"+item.event_id)),displayDate(item.event_date),safeText(item.rating)+"/5",identity,safeText(item.comment||"—"),safeText(item.suggestion||"—"),safeText(item.visibility)+" · "+safeText(item.status),actions];
  });
  const summaries=(state.adminFeedbackSummaries||[]).map(item=>'<div class="list-item"><div class="list-main"><b>Event #'+safeText(item.event_id)+'</b><span>'+safeText(item.responses)+' '+(en?"responses":"ответов")+'</span></div><strong>'+safeText(item.average_rating||"—")+'/5</strong></div>').join("");
  return pageHead(en?"EVENT FEEDBACK":"ОТЗЫВЫ О МЕРОПРИЯТИЯХ",en?"Feedback & reviews":"Отзывы и оценки",en?"Review verified attendee feedback. Private submissions remain private; only public submissions can be published after moderation.":"Модерация отзывов подтверждённых посетителей. Личные отзывы остаются закрытыми; публиковать можно только отзывы с согласием на публичный показ.")+'<div class="stack"><section class="glass panel"><h3>'+(en?"Event rating summaries":"Сводка оценок")+'</h3>'+(summaries||emptyPanel(en?"No feedback has been submitted.":"Пока нет отзывов."))+'</section><section class="glass panel"><h3>'+(en?"Submitted feedback":"Отправленные отзывы")+'</h3><div class="table-wrap">'+(rows.length?table([en?"Event":"Мероприятие",en?"Date":"Дата",en?"Rating":"Оценка",en?"Participant":"Участник",en?"Comment":"Отзыв",en?"Suggestion":"Предложение",en?"Visibility / status":"Видимость / статус",en?"Moderation":"Модерация"],rows):emptyPanel(en?"No feedback to moderate yet.":"Пока нечего модерировать."))+'</div></section></div>';
 }
 const summary=state.adminSummary||{},events=state.adminEvents||[];
 if(path==="/admin/email-templates"){
  if(!hasWebRole("super_admin"))return emptyPanel("Primary Owner permission required for global email templates.");
  const rows=(state.emailTemplates||[]).filter(x=>x.scope_event_id==null);
  const selected=rows.find(x=>x.id===state.emailTemplateEditId)||null;
  const draft=state.emailTemplateDraft||selected||{template_key:"registration_confirmation",subject_en:"EventHub · Registration received",subject_ru:"EventHub · Регистрация получена",heading_en:"Registration received",heading_ru:"Регистрация получена",body_en:"Hello {{name}}, your registration for {{eventTitle}} has been received.",body_ru:"Здравствуйте, {{name}}, ваша регистрация на событие {{eventTitle}} получена.",cta_label_en:"Open EventHub",cta_label_ru:"Открыть EventHub",cta_route:"notifications"};
  return pageHead("EMAIL OPERATIONS","Email templates","Create bilingual, versioned templates. Authentication and password-reset emails remain locked system messages.")+'<div class="split"><form class="glass panel" data-form="email-template" data-template-id="'+safeText(draft.id||"")+'"><h3>'+(draft.id?"Edit draft":"New template version")+'</h3><div class="field"><label>Message type</label><select class="select" name="template_key">'+["registration_confirmation","registration_update","registration_cancelled","event_reminder","feedback_invite","feedback_reminder","admin_new_registration"].map(k=>'<option value="'+k+'" '+(draft.template_key===k?"selected":"")+'>'+k.replace(/_/g," ")+'</option>').join("")+'</select></div><div class="field-row"><div class="field"><label>Subject (English)</label><input class="input" name="subject_en" maxlength="180" required value="'+safeText(draft.subject_en||"")+'"></div><div class="field"><label>Тема (Русский)</label><input class="input" name="subject_ru" maxlength="180" required value="'+safeText(draft.subject_ru||"")+'"></div></div><div class="field-row"><div class="field"><label>Heading (English)</label><input class="input" name="heading_en" maxlength="180" required value="'+safeText(draft.heading_en||"")+'"></div><div class="field"><label>Заголовок (Русский)</label><input class="input" name="heading_ru" maxlength="180" required value="'+safeText(draft.heading_ru||"")+'"></div></div><div class="field-row"><div class="field"><label>Body (English)</label><textarea class="textarea" name="body_en" required>'+safeText(draft.body_en||"")+'</textarea></div><div class="field"><label>Текст (Русский)</label><textarea class="textarea" name="body_ru" required>'+safeText(draft.body_ru||"")+'</textarea></div></div><div class="field-row"><div class="field"><label>Button label (English)</label><input class="input" name="cta_label_en" maxlength="80" value="'+safeText(draft.cta_label_en||"")+'"></div><div class="field"><label>Текст кнопки (Русский)</label><input class="input" name="cta_label_ru" maxlength="80" value="'+safeText(draft.cta_label_ru||"")+'"></div></div><div class="field"><label>Button destination</label><select class="select" name="cta_route">'+["notifications","event","feedback","support"].map(k=>'<option value="'+k+'" '+(draft.cta_route===k?"selected":"")+'>'+k+'</option>').join("")+'</select></div><p class="tiny">Allowed placeholders: {{name}}, {{eventTitle}}, {{eventDate}}, {{eventTime}}, {{venue}}, {{status}}. HTML is not accepted.</p><button class="btn btn-primary" type="submit">Save draft</button></form><article class="glass panel"><h3>Template versions</h3>'+(rows.length?rows.map(x=>'<div class="list-item"><div class="list-main"><b>'+safeText(String(x.template_key||"").replace(/_/g," "))+' · v'+x.version+'</b><span>'+safeText(x.status)+(x.scope_event_id?" · event "+x.scope_event_id:" · global")+'</span></div>'+'<button class="action-link" data-action="email-template-test" data-id="'+safeText(x.id)+'">Send test to owner</button>'+(x.status==="draft"?'<button class="action-link" data-action="email-template-edit" data-id="'+safeText(x.id)+'">Edit</button> <button class="action-link" data-action="email-template-publish" data-id="'+safeText(x.id)+'">Publish</button>':"")+'</div>').join(""):'<p class="muted">No custom templates yet. Existing code-managed templates remain active until a custom version is published.</p>')+'</article></div>';
 }
 if(path==="/admin/media"){
  const selected=String(state.eventMediaEventId||events[0]?.id||"");
  const eventOptions=events.filter(e=>e.status!=="archived").map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===selected?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
  const photos=state.adminEventMedia||[];
  const cards=photos.map(m=>'<article class="glass panel"><img src="'+safeText(m.previewUrl||"")+'" alt="'+safeText(state.lang==="ru"?m.alt_ru:m.alt_en)+'" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px" loading="lazy"><div class="list-item"><div class="list-main"><b>'+safeText(m.original_filename||"Event photo")+'</b><span>'+safeText(m.content_type)+' · '+Math.ceil(Number(m.size_bytes||0)/1024)+' KB '+(m.is_cover?"· Cover":"")+'</span></div></div><form data-form="event-media-edit" data-id="'+safeText(m.id)+'"><div class="field"><label>Gallery order</label><input class="input" type="number" name="sort_order" min="0" max="19" value="'+safeText(m.sort_order)+'" required></div><div class="field-row"><div class="field"><label>Alt text (English)</label><input class="input" name="alt_en" maxlength="250" value="'+safeText(m.alt_en||"")+'" required></div><div class="field"><label>Alt text (Russian)</label><input class="input" name="alt_ru" maxlength="250" value="'+safeText(m.alt_ru||"")+'" required></div></div><div class="field-row"><div class="field"><label>Caption (English)</label><input class="input" name="caption_en" maxlength="500" value="'+safeText(m.caption_en||"")+'"></div><div class="field"><label>Caption (Russian)</label><input class="input" name="caption_ru" maxlength="500" value="'+safeText(m.caption_ru||"")+'"></div></div><label><input type="checkbox" name="is_cover" value="true" '+(m.is_cover?"checked":"")+'> Event cover</label><div class="toolbar"><button class="btn btn-ghost btn-small" type="submit">Save photo details</button><button class="btn btn-ghost btn-small" type="button" data-action="event-media-delete" data-id="'+safeText(m.id)+'">Remove</button></div></form></article>').join("");
  return pageHead("EVENT MEDIA","Event photos","Manage event cover images and photo galleries. Images are stored privately and served through Cloudflare.")+'<article class="glass panel"><div class="field"><label>Choose event</label><select class="select" id="event-media-event">'+eventOptions+'</select></div><button class="btn btn-ghost btn-small" data-action="load-event-media" '+(!selected?"disabled":"")+'>Load gallery</button></article>'+(selected?'<form class="glass panel" data-form="event-media-upload" data-event-id="'+safeText(selected)+'"><h3>Upload photos</h3><div class="field"><label>Image (JPEG, PNG or WebP · up to 10 MB)</label><input class="input" type="file" name="file" accept="image/jpeg,image/png,image/webp" required></div><div class="field-row"><div class="field"><label>Accessibility description (English)</label><input class="input" name="alt_en" maxlength="250" required></div><div class="field"><label>Описание изображения (Русский)</label><input class="input" name="alt_ru" maxlength="250" required></div></div><div class="field-row"><div class="field"><label>Caption (English)</label><input class="input" name="caption_en" maxlength="500"></div><div class="field"><label>Подпись (Русский)</label><input class="input" name="caption_ru" maxlength="500"></div></div><label><input type="checkbox" name="is_cover" value="true"> Set as event cover</label><p class="tiny">Maximum 20 images per event. Draft event photos are private to authorized event managers.</p><button class="btn btn-primary" type="submit">Upload photo</button></form>':"")+'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px">'+(cards||'<div class="glass panel">No photos loaded for this event yet.</div>')+'</div>';
 }
 if(path==="/admin/storage"){
  if(!hasWebRole("super_admin"))return emptyPanel("Super Admin permission required.");
  const backupId=state.storageBackupId||"";
  const output=state.storageOutput?'<pre style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:320px;overflow:auto;padding:14px;border-radius:12px;background:var(--panel);font-size:11px">'+safeText(state.storageOutput)+'</pre>':"";
  return pageHead("PRODUCTION OPERATIONS","Storage & encrypted backups","Private Backblaze B2 storage, authenticated file lifecycle tests and encrypted database recovery.")+
   '<div class="stack"><article class="glass panel"><div class="panel-head"><h3>Complete storage acceptance</h3><span class="badge warning">Super Admin only</span></div><p class="muted">Runs a temporary B2 provider PUT/HEAD/GET/DELETE check; creates an authenticated test image, downloads and deletes it; creates an encrypted production D1 backup; verifies its integrity; then restores it into the isolated DB_RESTORE_TEST database.</p><p class="tiny">The backup contains production account and event data and is retained encrypted in the private B2 bucket. The restore step does not modify production D1. The test image is deleted at the end.</p><button class="btn btn-primary" data-action="storage-full-acceptance" '+(state.storageBusy?"disabled":"")+'>Run all storage and backup checks</button></article>'+
   '<div class="split"><article class="glass panel"><h3>Run individual checks</h3><div class="stack"><button class="btn btn-ghost" data-action="storage-provider-check" '+(state.storageBusy?"disabled":"")+'>B2 provider round-trip</button><button class="btn btn-ghost" data-action="storage-create-backup" '+(state.storageBusy?"disabled":"")+'>Create encrypted backup</button><label for="storage-backup-id">Backup ID</label><input id="storage-backup-id" class="input" style="width:100%" value="'+safeText(backupId)+'" placeholder="Backup UUID" autocomplete="off"><div class="toolbar"><button class="btn btn-ghost btn-small" data-action="storage-verify-backup" '+(state.storageBusy?"disabled":"")+'>Verify</button><button class="btn btn-ghost btn-small" data-action="storage-restore-test" '+(state.storageBusy?"disabled":"")+'>Restore rehearsal</button></div></div></article><article class="glass panel"><h3>Production safety</h3><p class="muted">The API uses the authenticated account session. B2 keys stay in Cloudflare Worker secrets. Files are private by default, and D1 stores metadata only.</p><p class="muted">R2 is not used. Restore tests use only the isolated rehearsal database.</p><p class="tiny">Save the recovery key offline, separately from Cloudflare and B2. Without that key, an encrypted archive cannot be recovered.</p></article></div>'+output+'</div>';
 }
 if(path==="/admin"){
  return '<div class="stats">'+statCard(t("totalEvents"),String(summary.events??0),"Active and draft, excluding archived","◫")+statCard(t("registrationsCount"),String(summary.registrations??0),"All saved registrations","▤")+statCard(t("checkedIn"),String(summary.checkedIn??0),"Server-verified attendance records","✓")+statCard(t("volunteersCount"),String(summary.volunteers??0),"Accounts assigned to volunteer roles","♙")+'</div><div class="split"><div class="glass panel"><div class="panel-head"><h3>'+t("manageEvents")+'</h3><a class="text-link" href="#/admin/events" data-route="/admin/events">View all →</a></div>'+(state.adminEvents||[]).slice(0,6).map(e=>'<div class="list-item"><div class="list-main"><b>'+safeText(e.title_en||e.name)+'</b><span>'+displayDate(e.event_date)+' · '+safeText(e.event_time||"")+'</span></div>'+liveStatus(e.status)+'</div>').join("")+((state.adminEvents||[]).length?"":emptyPanel("No events have been created yet."))+'</div><div class="glass panel"><h3>Administration</h3><a class="side-link" href="#/admin/events/new" data-route="/admin/events/new">＋ Create event</a><a class="side-link" href="#/admin/registrations" data-route="/admin/registrations">Review registrations</a><a class="side-link" href="#/admin/team" data-route="/admin/team">Manage roles</a><a class="side-link" href="#/admin/attendance" data-route="/admin/attendance">Attendance log</a><a class="side-link" href="#/admin/communications" data-route="/admin/communications">Publish announcement</a></div></div>';
 }
 if(path==="/admin/events/new")return eventEditorForm(null);
 const editMatch=path.match(/^\/admin\/events\/edit\/(\d+)$/);
 if(editMatch){
  const event=(state.adminEvents||[]).find(e=>String(e.id)===editMatch[1]);
  return event?eventEditorForm(event):emptyPanel("Event not found in the current administrator event list.");
 }
 if(path==="/admin/events"){
  const canApproveEvent=hasWebRole("super_admin");
  const rows=(state.adminEvents||[]).map(e=>{
   const approval=e.approval_status||"draft";
   const submit=e.status==="draft"&&approval!=="submitted"&&approval!=="approved"?'<button class="action-link" data-action="submit-event-approval" data-id="'+safeText(e.id)+'">Submit for approval</button>':"";
   const decide=e.status==="draft"&&approval==="submitted"&&canApproveEvent?'<button class="action-link" data-action="approve-event" data-id="'+safeText(e.id)+'">Approve</button> <button class="action-link" data-action="reject-event" data-id="'+safeText(e.id)+'">Reject</button>':"";
   const awaiting=e.status==="draft"&&approval==="submitted"&&!canApproveEvent?(state.lang==="en"?"Awaiting Super Admin approval":"Ожидает утверждения Супер-администратором"):"";
   const publish=e.status==="draft"&&approval==="approved"?'<button class="action-link" data-action="publish-event" data-id="'+safeText(e.id)+'">Publish</button>':"";
   const archive=e.status!=="archived"?'<button class="action-link" data-action="archive-event" data-id="'+safeText(e.id)+'">Archive</button>':"";
   const stateText=e.status==="draft"?(approval==="submitted"?(state.lang==="en"?"Draft · Awaiting approval":"Черновик · ожидает утверждения"):approval==="approved"?(state.lang==="en"?"Draft · Approved":"Черновик · утверждён"):approval==="rejected"?(state.lang==="en"?"Draft · Rejected":"Черновик · отклонён"):(state.lang==="en"?"Draft":"Черновик")):e.status==="active"&&approval==="reapproval_required"?(state.lang==="en"?"Published · review required":"Опубликовано · требуется проверка"):safeText(e.status);
   const actions='<a class="action-link" href="#/admin/events/edit/'+e.id+'" data-route="/admin/events/edit/'+e.id+'">Edit</a> '+submit+decide+awaiting+publish+archive;
   return [safeText(e.title_en||e.name),displayDate(e.event_date),safeText(e.category||""),e.capacity==null?"Unlimited":String(e.capacity),safeText(stateText),actions];
  });
  return pageHead(t("manageEvents").toUpperCase(),t("manageEvents"),state.lang==="en"?"Create and edit events, submit drafts for Super Admin approval, then publish approved events.":"Создавайте и редактируйте события, отправляйте черновики Супер-администратору на утверждение и публикуйте одобренные события.",'<a class="btn btn-primary btn-small" href="#/admin/events/new" data-route="/admin/events/new">＋ Create event</a>')+'<div class="glass panel">'+(rows.length?table([t("event"),t("tableDate"),t("category"),t("capacity"),t("tableState"),t("action")],rows):emptyPanel("No events have been created yet."))+'</div>';
 }
 if(path==="/admin/registrations"){
  const query=String(state.adminRegistrationQuery||"").trim().toLowerCase(),statusFilter=String(state.adminRegistrationStatus||"");
  const filtered=(state.adminRegistrations||[]).filter(r=>{const haystack=[registrationName(r),r.email||"",registrationEventName(r),JSON.stringify(r.form_data||{})].join(" ").toLowerCase();return (!query||haystack.includes(query))&&(!statusFilter||r.status===statusFilter);});
  const rows=filtered.map(r=>{
   const actions=r.status==="pending"||r.status==="waitlisted"?'<button class="action-link" data-action="registration-decision" data-decision="approve" data-id="'+safeText(r.id)+'">Approve</button> <button class="action-link" data-action="registration-decision" data-decision="reject" data-id="'+safeText(r.id)+'">Reject</button>':r.status==="approved"?'<button class="action-link" data-action="revoke-pass" data-id="'+safeText(r.id)+'">Revoke pass</button>':"—";
   return [safeText(registrationName(r)),safeText(r.email||""),safeText(registrationEventName(r)),displayDate(r.event_date),liveStatus(r.status),actions];
  });
  return pageHead(t("adminRegistrations").toUpperCase(),t("adminRegistrations"),"Review real registration records, issue QR passes or revoke an approved pass.",'<button class="btn btn-ghost btn-small" data-action="export-admin">Export all CSV</button>')+'<form class="glass panel" data-form="admin-registration-filter" style="margin-bottom:14px"><div class="field-row"><div class="field"><label>Search name, email or event</label><input class="input" name="query" type="search" value="'+safeText(state.adminRegistrationQuery||"")+'" placeholder="Search registrations"></div><div class="field"><label>Registration status</label><select class="select" name="status"><option value="">All statuses</option>'+["pending","approved","waitlisted","rejected","cancelled"].map(x=>'<option value="'+x+'" '+(statusFilter===x?"selected":"")+' >'+safeText(statusLabel(x))+'</option>').join("")+'</select></div></div><button class="btn btn-primary btn-small" type="submit">Apply filters</button><span class="tiny" style="margin-left:10px">'+filtered.length+' matching records</span></form><div class="glass panel">'+(rows.length?table([t("tableName"),t("email"),t("event"),t("tableDate"),t("status"),t("action")],rows):emptyPanel("No registrations match these filters."))+'</div>';
 }
 if(path==="/admin/tickets"){
  const selected=String(state.ticketEventId||state.adminEvents?.[0]?.id||"");
  const eventOptions=(state.adminEvents||[]).map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===selected?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+' · '+safeText(e.event_date||"")+'</option>').join("");
  const types=Array.isArray(state.adminTicketTypes)?state.adminTicketTypes:[];
  const rows=types.map(t=>[safeText(t.name),safeText(t.description||"—"),(Number(t.price_minor||0)/100).toFixed(2)+" "+safeText(t.currency||""),t.quantity==null?"Unlimited":safeText(t.quantity),t.active?"Active":"Inactive",safeText(t.sales_start||"—")+" → "+safeText(t.sales_end||"—")]);
  return pageHead("EVENT INVENTORY","Ticket types","Configure ticket options for an event. Creating a ticket type does not publish the event or issue tickets.")+
   '<div class="glass panel"><form data-form="ticket-event-filter" class="field-row"><div class="field"><label>Event</label><select class="select" name="eventId" required>'+(eventOptions||'<option value="">No events available</option>')+'</select></div><div class="field" style="align-self:end"><button class="btn btn-ghost" type="submit">Load ticket types</button></div></form></div>'+
   (selected?'<div class="glass panel"><h3>Create ticket type</h3><form data-form="ticket-type"><input type="hidden" name="eventId" value="'+safeText(selected)+'"><div class="field-row"><div class="field"><label>Ticket name</label><input class="input" name="name" required minlength="2" maxlength="100" placeholder="General admission"></div><div class="field"><label>Description</label><input class="input" name="description" maxlength="500" placeholder="Optional details"></div></div><div class="field-row"><div class="field"><label>Price (major currency units)</label><input class="input" name="price" type="number" min="0" step="0.01" value="0" required></div><div class="field"><label>Currency</label><input class="input" name="currency" value="RUB" minlength="3" maxlength="3" required></div><div class="field"><label>Quantity (blank = unlimited)</label><input class="input" name="quantity" type="number" min="0" step="1"></div></div><div class="notice">Prices are stored in minor units. Blank quantity means unlimited inventory. Online payment is not configured.</div><button class="btn btn-primary" type="submit">Create ticket type</button></form></div>':emptyPanel("Create an event before configuring tickets."))+
   '<div class="glass panel"><h3>Configured ticket types</h3>'+(rows.length?table(["Name","Description","Price","Quantity","Status","Sales window"],rows):emptyPanel("No ticket types are configured for this event."))+'</div>';
 }
 if(path==="/admin/team"){
  const canManageAdminRoles=hasWebRole("super_admin");
  const adminRoleOption=canManageAdminRoles?'<option value="admin">Administrator</option>':"";
  const eventOptions=(state.adminEvents||[]).map(e=>'<option value="'+safeText(e.id)+'">'+safeText(e.title_en||e.name)+'</option>').join("");
  const form='<form class="glass panel" data-form="staff-invitation"><h3>Invite event staff</h3><div class="field"><label>Staff email</label><input class="input" type="email" name="email" required maxlength="254"></div><div class="field"><label>Event</label><select class="select" name="eventId" required><option value="">Select event</option>'+eventOptions+'</select></div><div class="field"><label>Role</label><select class="select" name="role"><option value="volunteer">Volunteer</option></select></div><button class="btn btn-primary" type="submit">Create invitation</button><p class="tiny">A single-use invitation token is generated for the specified email and expires after seven days. The recipient must sign in with that email to accept.</p></form><form class="glass panel" data-form="role-assignment"><h3>Assign an existing active account</h3><div class="field"><label>Account email</label><input class="input" type="email" name="email" required></div><div class="field"><label>Role</label><select class="select" name="role"><option value="volunteer">Volunteer</option>'+adminRoleOption+'</select></div><div class="field"><label>Event (required for Volunteer; Admin is platform-wide)</label><select class="select" name="eventId"><option value="">Select event</option>'+eventOptions+'</select></div><button class="btn btn-primary" type="submit">Assign role</button></form>'+(state.staffInvitation?'<div class="notice success"><b>Invitation created</b><p>Send this one-time token to '+safeText(state.staffInvitation.email)+':</p><code>'+safeText(state.staffInvitation.token)+'</code><p><button class="btn btn-ghost btn-small" data-action="copy-transfer-token" data-token="'+safeText(state.staffInvitation.token)+'">Copy invitation token</button> <a class="text-link" href="#/invite" data-route="/invite">Open acceptance screen</a></p><p class="tiny">Delivery is manual because the deployed API currently returns a secure token and does not send staff invitation emails.</p></div>':"");
  const rows=(state.adminRoles||[]).map(r=>[safeText(r.email||""),safeText(r.role),safeText(r.event_name||"Platform-wide"),liveStatus("active"),(r.role==="admin"||r.role==="super_admin")&&!canManageAdminRoles?'<span class="tiny">Protected</span>':'<button class="action-link" data-action="revoke-role" data-id="'+safeText(r.id)+'">Revoke</button>']);
  return pageHead(t("team").toUpperCase(),t("team"),"Invite staff members, assign existing accounts and revoke event-scoped permissions.")+'<div class="split"><div>'+form+'</div><div class="glass panel">'+(rows.length?table([t("email"),t("tableRole"),t("event"),t("tableState"),t("action")],rows):emptyPanel("No active staff role grants are present."))+'</div></div>';
 }
 if(path==="/admin/shifts"){
  const eventsList=state.adminEvents||[],volunteers=(state.adminRoles||[]).filter(r=>r.role==="volunteer");
  const eventOptions=eventsList.map(e=>'<option value="'+safeText(e.id)+'">'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
  const volunteerOptions=volunteers.map(v=>'<option value="'+safeText(v.account_id)+'">'+safeText(v.full_name||v.email||v.account_id)+' · '+safeText(v.event_name||("Event #"+v.event_id))+'</option>').join("");
  const form='<form class="glass panel" data-form="volunteer-shift"><h3>Schedule a volunteer shift</h3><div class="field"><label>Event</label><select class="select" name="eventId" required><option value="">Select event</option>'+eventOptions+'</select></div><div class="field"><label>Assigned volunteer</label><select class="select" name="volunteerAccountId" required><option value="">Select volunteer</option>'+volunteerOptions+'</select><p class="tiny">Only accounts already assigned as volunteers for the selected event are accepted by the API.</p></div><div class="field"><label>Shift title</label><input class="input" name="title" required maxlength="120" placeholder="Registration desk"></div><div class="field-row"><div class="field"><label>Starts</label><input class="input" type="datetime-local" name="startsAt" required></div><div class="field"><label>Ends</label><input class="input" type="datetime-local" name="endsAt" required></div></div><div class="field"><label>Station</label><input class="input" name="station" maxlength="120" placeholder="Main entrance"></div><button class="btn btn-primary" type="submit">Create shift</button></form>';
  const assigned=(state.volunteerShifts||[]).map(item=>[safeText(item.event_name||("Event #"+item.event_id)),safeText(item.title),safeText(item.full_name||item.email||"Volunteer"),displayDateTime(item.starts_at),displayDateTime(item.ends_at),safeText(item.station||""),liveStatus(item.status)]);
  return pageHead("OPERATIONS","Volunteer shift planner","Assignments are automatically confirmed when an Admin schedules a volunteer.")+'<div class="stack">'+form+(volunteers.length?"":'<div class="notice warning">No volunteer role assignments are available. Invite or assign volunteers in Team first.</div>')+'<section class="glass panel"><h3>Scheduled shifts</h3>'+(assigned.length?table(["Event","Shift","Volunteer","Starts","Ends","Station","Status"],assigned):emptyPanel("No shifts have been scheduled yet."))+'</section></div>';
 }
 if(path==="/admin/communications"){
  const eventOptions=(state.adminEvents||[]).map(e=>'<option value="'+safeText(e.id)+'">'+safeText(e.title_en||e.name)+'</option>').join("");
  const form='<form class="glass panel" data-form="announcement"><h3>Public announcement</h3><div class="field"><label>Event (optional)</label><select class="select" name="eventId"><option value="">All visitors</option>'+eventOptions+'</select></div><div class="field-row"><div class="field"><label>Title (English)</label><input class="input" name="title_en" required maxlength="160"></div><div class="field"><label>Title (Russian)</label><input class="input" name="title_ru" maxlength="160"></div></div><div class="field-row"><div class="field"><label>Message (English)</label><textarea class="textarea" name="body_en" required maxlength="5000"></textarea></div><div class="field"><label>Message (Russian)</label><textarea class="textarea" name="body_ru" maxlength="5000"></textarea></div></div><button class="btn btn-primary" type="submit">Publish announcement</button><p class="tiny">This publishes information for all visitors. Use the targeted campaign below for selected account audiences.</p></form>';
  const targeted='<form class="glass panel" data-form="targeted-announcement"><h3>Targeted community announcement</h3><div class="field"><label>Audience</label><select class="select" name="audience"><option value="participants">Registered participants</option><option value="volunteers">Event volunteers</option><option value="all">All active accounts</option></select></div><div class="field"><label>Event scope (optional)</label><select class="select" name="eventId"><option value="">All matching events</option>'+eventOptions+'</select></div><div class="field-row"><div class="field"><label>Title (English)</label><input class="input" name="title_en" required maxlength="160"></div><div class="field"><label>Title (Russian)</label><input class="input" name="title_ru" required maxlength="160"></div></div><div class="field-row"><div class="field"><label>Message (English)</label><textarea class="textarea" name="body_en" required maxlength="3000"></textarea></div><div class="field"><label>Message (Russian)</label><textarea class="textarea" name="body_ru" required maxlength="3000"></textarea></div></div><button class="btn btn-primary" type="submit">Queue in-app + email</button><p class="tiny">Sends localized in-app notifications and queues Maileroo email for up to 500 matching accounts. Recipient notification preferences are respected; email delivery is retried automatically.</p></form>';
  const notices=(state.adminAnnouncements||[]).map(a=>'<article class="list-item"><div class="list-main"><b>'+safeText(a.title_en)+'</b><span>'+displayDateTime(a.created_at)+' · '+safeText(a.event_name||"Public")+'</span></div></article>').join("");
  const campaignHistory=(state.targetedAnnouncements||[]).map(a=>'<article class="list-item"><div class="list-main"><b>'+safeText(a.title_en||"Targeted announcement")+'</b><span>'+safeText(a.audience)+' · '+displayDateTime(a.created_at)+' · '+safeText(a.recipient_count)+' recipients</span><span>Email: '+safeText(a.email_sent||0)+' sent · '+safeText(a.email_pending||0)+' queued · '+safeText(a.email_failed||0)+' failed · '+safeText(a.email_skipped||0)+' skipped</span></div></article>').join("");
  return pageHead(t("communications").toUpperCase(),t("communications"),"Publish public updates or targeted bilingual campaigns with delivery tracking.")+'<div class="stack"><div class="split"><div>'+form+targeted+'</div><div class="glass panel"><h3>Published announcements</h3>'+(notices||emptyPanel("No announcements have been published."))+'</div></div><section class="glass panel"><h3>Targeted campaign delivery history</h3>'+(campaignHistory||emptyPanel("No targeted campaigns have been sent."))+'</section></div>';
 }
 if(path==="/admin/attendance"){
  const rows=(state.adminAttendance||[]).map(a=>[safeText(a.full_name||a.email||"Participant"),safeText(a.event_title||("Event #"+a.event_id)),safeText(a.checkpoint),displayDateTime(a.scanned_at)]);
  return pageHead(t("attendance").toUpperCase(),t("attendance"),"All server-verified attendance records.",'<button class="btn btn-ghost btn-small" data-action="export-attendance">Export CSV</button>')+'<div class="glass panel">'+(rows.length?table([t("tableName"),t("event"),"Checkpoint","Scanned at"],rows):emptyPanel("No check-ins have been recorded."))+'</div>';
 }
 if(path==="/admin/audit"){
  const rows=(state.adminAudit||[]).map(a=>[safeText(a.full_name||a.email||"Administrator"),safeText(a.action),safeText((a.target_type||"")+" #"+(a.target_id||"")),safeText(JSON.stringify(a.details||{})),displayDateTime(a.created_at)]);
  return pageHead("ADMINISTRATION","Audit log","Recent administrator and system actions recorded by the production API.")+'<div class="glass panel">'+(rows.length?table(["Actor","Action","Target","Details","Date"],rows):emptyPanel("No audit entries have been recorded yet."))+'</div>';
 }
 if(path==="/admin/payments"){
  return pageHead(t("adminPayments").toUpperCase(),t("adminPayments"),"Payment processing is not currently configured.")+'<div class="notice warning">No payment provider credentials or webhook configuration are installed. Online payments, refunds and transaction records are disabled; the website will not claim a payment succeeded.</div>';
 }
 if(path==="/admin/analytics"){
  const a=state.adminAnalytics||{},r=a.registrations||{},statusRows=(a.byStatus||[]).map(x=>[safeText(x.status),String(x.total)]),attendanceRows=(a.attendance||[]).map(x=>[safeText(x.checkpoint),String(x.scans)]),dayRows=(a.byDay||[]).map(x=>[displayDate(x.day),String(x.total)]);
  return pageHead(t("analytics").toUpperCase(),"Production analytics","Live counts and daily registration trends from the Cloudflare database.",'<button class="btn btn-ghost btn-small" data-action="export-analytics">Export Excel-compatible CSV</button><button class="btn btn-primary btn-small" data-action="print-analytics">Print / Save PDF</button>')+'<div class="stats">'+statCard("Registrations",String(r.total??0),"All event registrations","▤")+statCard("Unique participants",String(r.participants??0),"Distinct account IDs","♙")+statCard("Attendance scans",String((a.attendance||[]).reduce((n,x)=>n+Number(x.scans||0),0)),"Server-verified scans","✓")+statCard("Status groups",String((a.byStatus||[]).length),"Registration status categories","◷")+'</div><div class="split"><section class="glass panel"><h3>Registration status</h3>'+(statusRows.length?table(["Status","Total"],statusRows):emptyPanel("No registration records are available."))+'</section><section class="glass panel"><h3>Attendance checkpoints</h3>'+(attendanceRows.length?table(["Checkpoint","Scans"],attendanceRows):emptyPanel("No attendance scans are available."))+'</section></div><section class="glass panel"><h3>Registrations by day</h3>'+(dayRows.length?table(["Date","Registrations"],dayRows):emptyPanel("Daily registration history will appear here once registrations are submitted."))+'</section>';
 }
 return pageHead(t("workspace"),t("workspace"),"This workspace feature is not enabled for production data.")+'<div class="notice warning">This feature is not connected to a production API. No sample records or simulated actions are displayed.</div>';
}
function publicFeedbackSection(eventId){
 const key=String(eventId);state.publicFeedback=state.publicFeedback||{};
 let item=state.publicFeedback[key];
 if(!item){
  item={loading:true,error:"",summary:null,feedback:[]};state.publicFeedback[key]=item;
  apiRequest("/api/public/events/"+encodeURIComponent(key)+"/feedback").then(result=>{item.summary=result.summary||{responses:0,average_rating:null};item.feedback=result.feedback||[];})
   .catch(error=>{item.error=error.message||"Public reviews could not be loaded.";})
   .finally(()=>{item.loading=false;if(currentRoute()==="/events/"+key)render();});
 }
 if(item.loading)return '<section class="glass panel"><h3>Attendee reviews</h3><p class="muted">Loading published reviews…</p></section>';
 if(item.error)return '<section class="glass panel"><h3>Attendee reviews</h3><p class="tiny">Reviews are temporarily unavailable.</p></section>';
 const rows=(item.feedback||[]).map(review=>'<article class="list-item"><div class="list-main"><b>'+safeText(review.anonymous?"Anonymous":review.participant_name||"EventHub attendee")+' · '+safeText(review.rating)+'/5</b><span>'+safeText(review.comment||"")+'</span></div><span class="tiny">'+displayDate(review.created_at)+'</span></article>').join("");
 const summary=item.summary||{};
 return '<section class="glass panel"><div class="panel-head"><h3>Attendee reviews</h3><span class="badge">'+safeText(summary.responses||0)+' reviews</span></div><p class="lead">'+(summary.average_rating==null?"—":safeText(summary.average_rating))+' / 5 average rating</p>'+(rows||'<p class="muted">No public reviews yet.</p>')+'</section>';
}
function renderEventDetail(id){
 const e=eventById(id||state.selectedEvent);
 if(!e)return pageShell('<div class="glass panel" style="max-width:620px;margin:35px auto;text-align:center"><h2>'+t("notFound")+'</h2><p class="muted">This event is not in the published catalogue.</p><a class="btn btn-primary" href="#/events" data-route="/events">← '+t("backEvents")+'</a></div>');
 const canRegister=e.registration_open===true;
 const gallery=Array.isArray(e.media)?e.media:[];
 const cover=e.cover_image_url||"";
 const mediaText=(item,base)=>{const a=state.lang==="ru"?item[base+"_ru"]:item[base+"_en"];return a||item[base+"_en"]||item[base+"_ru"]||"";};
 const coverStyle=cover?"height:250px;background-image:linear-gradient(180deg,rgba(8,18,30,.08),rgba(8,18,30,.45)),url("+safeText(cover)+");background-size:cover;background-position:center":"height:250px";
 const galleryHtml=gallery.length?'<section class="glass panel" style="margin-top:18px"><h3>'+(state.lang==="ru"?"Фотографии события":"Event photos")+'</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">'+gallery.map(item=>'<figure style="margin:0"><img src="'+safeText(item.url)+'" alt="'+safeText(mediaText(item,"alt")||local(e.name))+'" loading="lazy" decoding="async" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px">'+(mediaText(item,"caption")?'<figcaption class="tiny">'+safeText(mediaText(item,"caption"))+'</figcaption>':"")+'</figure>').join("")+'</div></section>':"";
 return pageShell('<div style="margin-bottom:18px"><a class="text-link" href="#/events" data-route="/events">← '+t("backEvents")+'</a></div><div class="hero" style="padding:0 0 28px;grid-template-columns:1fr .8fr"><div><span class="badge '+(canRegister?"success":"warning")+'">● '+(canRegister?t("open"):t("closed"))+'</span><div class="eyebrow" style="margin-top:16px">'+t("events")+'</div><h1 style="font-size:clamp(34px,4.6vw,52px)">'+safeText(local(e.name))+'</h1><p class="lead">'+safeText(local(e.desc))+'</p><div class="hero-actions"><button class="btn btn-primary" data-action="register-event" data-id="'+safeText(e.id)+'" '+(canRegister?"":"disabled")+'>'+t("register")+' ↗</button><button class="btn btn-ghost" data-action="share">↗ Share</button></div></div><div class="featured-card glass" style="transform:none;width:100%"><div class="featured-cover cover-2" style="'+coverStyle+'"><span class="cover-label">'+t("featured")+'</span></div><div class="featured-info"><div class="featured-topline"><span>'+displayDate(e.event_date)+'</span><span>'+safeText(e.time||"")+'</span></div><h3>'+safeText(local(e.name))+'</h3></div></div></div><div class="split"><div class="stack"><article class="glass panel"><h3>'+t("eventAbout")+'</h3><p class="muted">'+safeText(local(e.desc))+'</p></article></div><aside class="glass panel"><h3>'+t("whatToKnow")+'</h3>'+detailRow("◷",t("date"),displayDate(e.event_date)+" · "+(e.time||""))+detailRow("⌖",t("venue"),e.venue||"")+detailRow("♧",t("status"),canRegister?t("open"):t("closed"))+'<p class="tiny">Registration requires an active EventHub account. An approved registration receives a signed QR pass.</p></aside></div>'+galleryHtml+publicFeedbackSection(e.id));
}
function loadRegistrationCatalog(eventId){
 state.registrationCatalogs=state.registrationCatalogs||{};
 const key=String(eventId);
 if(state.registrationCatalogs[key])return state.registrationCatalogs[key];
 const item={loading:true,error:"",sessions:[],tickets:[]};state.registrationCatalogs[key]=item;
 Promise.all([apiRequest("/api/public/events/"+encodeURIComponent(key)+"/sessions"),apiRequest("/api/public/events/"+encodeURIComponent(key)+"/tickets")])
 .then(([sessions,tickets])=>{item.sessions=sessions.sessions||[];item.tickets=tickets.tickets||[];})
 .catch(error=>{item.error=error.message||"Ticket options could not be loaded.";})
 .finally(()=>{item.loading=false;if(currentRoute()==="/events/"+key+"/register")render();});
 return item;
}
function registrationTicketPrice(ticket){
 const amount=Number(ticket.price_minor||0)/100,currency=String(ticket.currency||"RUB");
 try{return new Intl.NumberFormat(state.lang==="ru"?"ru-RU":"en-US",{style:"currency",currency}).format(amount);}catch{return amount.toFixed(2)+" "+currency;}
}
function renderRegistration(id){
 const e=eventById(id||state.selectedEvent);
 if(!e)return pageShell(emptyPanel("This event is not currently published."));
 if(!state.account){
  try{sessionStorage.setItem("eventhub-return-to","/events/"+e.id+"/register");}catch{}
  return pageShell('<div class="glass panel" style="max-width:620px;margin:35px auto"><h2>Sign in to register</h2><p class="muted">Create or sign in to an EventHub account, then return to this registration form.</p><a class="btn btn-primary" href="#/login" data-route="/login">Sign in</a></div>');
 }
 if(e.registration_open!==true)return pageShell(pageHead(t("register"),"Registration closed","Registration for this event is currently closed.")+'<a class="btn btn-ghost" href="#/events/'+safeText(e.id)+'" data-route="/events/'+safeText(e.id)+'">Back to event</a>');
 const catalog=loadRegistrationCatalog(e.id);
 const schema=Array.isArray(e.registration_schema)?e.registration_schema:[];
 const fields=schema.length?schema.map(field=>{
  const key=String(field.key||""),label=safeText(field.label||key),type=String(field.type||"text"),required=!!field.required,req=required?"required":"";
  const common='class="input" name="'+safeText(key)+'" '+req+' maxlength="'+Math.min(Number(field.maxLength)||1000,2000)+'"';
  if(type==="select")return '<div class="field"><label>'+label+(required?" *":"")+'</label><select class="select" name="'+safeText(key)+'" '+req+'><option value="">Choose…</option>'+((field.options||[]).map(v=>'<option value="'+safeText(v)+'">'+safeText(v)+'</option>').join(""))+'</select></div>';
  if(type==="textarea")return '<div class="field"><label>'+label+(required?" *":"")+'</label><textarea class="textarea" name="'+safeText(key)+'" '+req+' maxlength="'+Math.min(Number(field.maxLength)||2000,2000)+'"></textarea></div>';
  return '<div class="field"><label>'+label+(required?" *":"")+'</label><input '+common+' type="'+(type==="number"?"number":type==="date"?"date":type==="email"?"email":type==="tel"?"tel":"text")+'></div>';
 }).join(""):'<div class="field"><label>Full name</label><input class="input" name="full_name" value="'+safeText(state.account.fullName||"")+'" required maxlength="100"></div><div class="field"><label>Phone (optional)</label><input class="input" name="phone" value="'+safeText(state.account.phone||"")+'" maxlength="24"></div>';
 let selectionMarkup="";
 if(catalog.loading)selectionMarkup='<div class="notice">Loading available sessions and ticket types…</div>';
 else if(catalog.error)selectionMarkup='<div class="notice error">'+safeText(catalog.error)+' <button class="action-link" type="button" data-action="retry-registration-catalog" data-id="'+safeText(e.id)+'">Try again</button></div>';
 else if(catalog.sessions.length){
  const cards=catalog.sessions.map(session=>{
   const options=catalog.tickets.filter(ticket=>!ticket.session_id||String(ticket.session_id)===String(session.id));
   return '<div class="list-item session-choice"><div class="list-main"><label><input type="checkbox" name="sessionIds" value="'+safeText(session.id)+'" data-session-select="'+safeText(session.id)+'" '+(options.length?"":"disabled")+'> <b>'+safeText(session.title)+'</b></label><span>'+displayDateTime(session.starts_at)+' – '+displayDateTime(session.ends_at)+'</span></div><div style="min-width:190px"><select class="select" name="ticketType_'+safeText(session.id)+'" data-ticket-for="'+safeText(session.id)+'" disabled><option value="">Choose ticket</option>'+options.map(ticket=>'<option value="'+safeText(ticket.id)+'" '+(ticket.quantity_remaining!=null&&Number(ticket.quantity_remaining)===0?"disabled":"")+'>'+safeText(ticket.name)+' · '+registrationTicketPrice(ticket)+(ticket.quantity_remaining==null?"":" · "+safeText(ticket.quantity_remaining)+" left")+'</option>').join("")+'</select>'+(options.length?"":'<span class="tiny">No tickets are configured for this session.</span>')+'</div></div>';
  }).join("");
  selectionMarkup='<div class="field"><label>Choose one or more sessions</label><div class="stack">'+cards+'</div><p class="tiny">Select each session you will attend and choose its ticket. A registration can include up to 20 sessions.</p></div>';
 }else if(catalog.tickets.length){
  selectionMarkup='<div class="field"><label>Ticket type</label><select class="select" name="ticketTypeId" required><option value="">Choose ticket</option>'+catalog.tickets.map(ticket=>'<option value="'+safeText(ticket.id)+'" '+(ticket.quantity_remaining!=null&&Number(ticket.quantity_remaining)===0?"disabled":"")+'>'+safeText(ticket.name)+' · '+registrationTicketPrice(ticket)+(ticket.quantity_remaining==null?"":" · "+safeText(ticket.quantity_remaining)+" left")+'</option>').join("")+'</select></div>';
 }else selectionMarkup='<div class="notice">Ticket inventory has not been configured for this event. Registration is paused until an authorized event administrator adds a ticket type. <a class="text-link" href="#/help" data-route="/help">Help centre</a>.</div>';
 return pageShell('<div style="margin-bottom:18px"><a class="text-link" href="#/events/'+safeText(e.id)+'" data-route="/events/'+safeText(e.id)+'">← '+t("back")+'</a></div>'+pageHead(t("register").toUpperCase(),"Register for "+safeText(local(e.name)),"Choose sessions and tickets, then complete the participant details.")+'<div class="split"><section class="glass panel"><div class="eyebrow">'+t("event")+'</div><h3>'+safeText(local(e.name))+'</h3><p class="muted">'+displayDate(e.event_date)+' · '+safeText(e.time||"")+' · '+safeText(e.venue||"")+'</p><form id="registration-form" data-event-id="'+safeText(e.id)+'" style="margin-top:22px">'+selectionMarkup+fields+'<div class="field"><label style="display:flex;align-items:flex-start;gap:8px"><input type="checkbox" name="consent" value="yes" required style="width:16px;min-height:16px;margin:0"> I agree to the event terms and privacy notice.</label></div><div id="registration-result"></div><button class="btn btn-primary" type="submit" '+(catalog.loading||catalog.error||!catalog.tickets.length?"disabled":"")+' >Submit registration</button></form></section><aside class="stack"><div class="glass panel"><h3>What happens next?</h3><p class="muted">Your request is checked for duplicate registrations and capacity. Pending or waitlisted status appears in My Hub. A secure QR pass is issued only after approval. Tickets appear under My Tickets after registration.</p></div><div class="notice warning">Online card payments and refunds are not available. Any manual payment instructions are shown by the event organiser.</div></aside></div>');
}
function renderAuth(kind){
 const mfaHeading=Array.isArray(state.mfaRecoveryCodes)?"Save your recovery codes":state.mfaSetup?"Protect your Super Admin account":"Verify your identity";
 const mfaDescription=Array.isArray(state.mfaRecoveryCodes)?"Store these one-time codes somewhere private and secure.":state.mfaSetup?"Add EventHub to your authenticator app using the setup key below.":"Enter a current six-digit authenticator code or an unused recovery code.";
 if(Array.isArray(state.mfaRecoveryCodes))return pageShell('<div class="auth-layout"><section class="auth-card glass"><div class="eyebrow">'+t("workspace")+'</div><h2>'+mfaHeading+'</h2><p class="muted">'+mfaDescription+'</p><div class="notice warning">These recovery codes are shown once. Each code can be used one time if your authenticator is unavailable.</div><div class="glass panel" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:16px 0">'+state.mfaRecoveryCodes.map(code=>'<code style="font-size:13px;font-weight:700;letter-spacing:1px">'+safeText(code)+'</code>').join("")+'</div><form data-form="mfa-recovery-saved"><button class="btn btn-primary" style="width:100%" type="submit">I have saved my recovery codes</button></form></section></div>');
 if(state.mfaSetup)return pageShell('<div class="auth-layout"><section class="auth-card glass"><div class="eyebrow">'+t("workspace")+'</div><h2>'+mfaHeading+'</h2><p class="muted">'+mfaDescription+'</p><div class="notice">Open your authenticator app, add a new account, and enter this setup key manually.</div><div class="glass panel" style="margin:14px 0;text-align:center"><div class="eyebrow">One-time setup key</div><code style="font-size:18px;font-weight:800;letter-spacing:2px;word-break:break-all">'+safeText(state.mfaSetup.secret)+'</code><p class="muted" style="font-size:11px;margin-top:12px">Account: '+safeText(state.mfaSetup.email||"Primary Owner")+' · EventHub · 30-second codes</p></div><form data-form="mfa-enroll-confirm"><div class="field"><label>Six-digit authenticator code</label><input class="input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></div><button class="btn btn-primary" style="width:100%" type="submit">Confirm and enable MFA</button></form></section></div>');
 if(state.mfaChallenge)return pageShell('<div class="auth-layout"><section class="auth-card glass"><div class="eyebrow">'+t("workspace")+'</div><h2>'+mfaHeading+'</h2><p class="muted">'+mfaDescription+'</p><form data-form="mfa-challenge"><div class="field"><label>Authenticator or recovery code</label><input class="input" name="code" minlength="6" maxlength="40" autocomplete="one-time-code" autocapitalize="characters" required></div><button class="btn btn-primary" style="width:100%" type="submit">Verify and sign in</button></form></section></div>');

 const isSignup=kind==="signup",isForgot=kind==="forgot",isVerify=kind==="verify";
 const heading=isSignup?t("signUpTitle"):isForgot?t("forgotTitle"):isVerify?t("verifyTitle"):t("loginTitle");
 const desc=isSignup?"Create an account to register for events and access your passes.":isForgot?"Use the recovery code sent to your verified email.":isVerify?"Enter the six-digit code sent to your email.":"Sign in to manage your event registrations and assigned workspace.";
 let form="";
 if(isVerify)form='<form data-form="verify"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required value="'+safeText(state.authEmail||"")+'"></div><div class="field"><label>Six-digit verification code</label><input class="input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></div><button class="btn btn-primary" type="submit">Verify email</button></form>';
 else if(isSignup)form='<form data-form="signup"><div class="field"><label>'+t("name")+'</label><input class="input" name="name" required autocomplete="name"></div><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="email"></div><div class="field"><label>'+t("phone")+' (+country code)</label><input class="input" type="tel" name="phone" required autocomplete="tel"></div><div class="field"><label>'+t("password")+'</label><input class="input" type="password" name="password" minlength="8" required autocomplete="new-password"></div><div class="field"><label>'+t("confirmPassword")+'</label><input class="input" type="password" name="confirm" minlength="8" required></div><div class="field"><label><input type="checkbox" required> '+t("acceptTerms")+'</label></div><button class="btn btn-primary" type="submit">'+t("createAccount")+'</button></form>';
 else if(isForgot)form='<form data-form="forgot"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required></div><button class="btn btn-ghost" type="button" data-action="request-recovery">Send recovery code</button><div class="field"><label>Six-digit recovery code</label><input class="input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></div><div class="field"><label>New password</label><input class="input" type="password" name="password" minlength="8" required></div><button class="btn btn-primary" type="submit">Reset password</button></form>';
 else form='<form data-form="login"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required autocomplete="email"></div><div class="field"><label>'+t("password")+'</label><input class="input" type="password" name="password" required autocomplete="current-password"></div><div class="toolbar"><a class="text-link" href="#/forgot-password" data-route="/forgot-password">'+t("forgot")+'</a></div><button class="btn btn-primary" style="width:100%" type="submit">'+t("signIn")+'</button></form><div class="provider-row" style="margin-top:18px"><button class="provider-btn" data-action="google-login" type="button">Continue with Google</button><button class="provider-btn telegram-provider" data-action="telegram-login" type="button">Continue with Telegram</button></div>';
 if(isSignup)form+='<div class="provider-row" style="margin-top:12px"><button class="provider-btn" data-action="google-login" type="button">Continue with Google</button><button class="provider-btn telegram-provider" data-action="telegram-login" type="button">Continue with Telegram</button></div>';
 return pageShell('<div class="auth-layout"><div class="auth-story"><div class="eyebrow">'+t("brand")+'</div><h1>'+heading+'</h1><p class="lead">'+desc+'</p></div><section class="auth-card glass"><div class="eyebrow">'+t("workspace")+'</div><h2>'+heading+'</h2><p class="muted">'+desc+'</p>'+form+'<div style="margin-top:18px;text-align:center"><a class="text-link" href="#/'+(isSignup?"login":"signup")+'" data-route="/'+(isSignup?"login":"signup")+'">'+(isSignup?"Already have an account? Sign in":"New here? Create an account")+'</a></div></section></div>');
}
function renderLegal(path){
 const en=state.lang==="en";
 const head=(title,desc)=>pageHead(en?"LEGAL": "ДОКУМЕНТЫ",title,desc||"");
 if(path==="/terms"){
  return pageShell(head(en?"Terms of use":"Правила пользования","")+'<div class="glass panel"><h3>'+(en?"Account and registration data":"Данные аккаунта и регистраций")+'</h3><p class="muted">'+(en?"EventHub stores account details, event registrations and attendance records to run the service. Send only the data an event organiser asks for. Registrations and QR passes are visible only to the account owner and to authorised event staff.":"EventHub хранит данные аккаунта, заявки на события и отметки о посещении, чтобы сервис работал. Указывайте только те данные, которые запрашивает организатор события. Заявки и QR-пропуска видят только владелец аккаунта и уполномоченные сотрудники события.")+'</p><h3>'+(en?"Registration and approval":"Заявка и подтверждение")+'</h3><p class="muted">'+(en?"A registration is saved as pending. An administrator approves or rejects it. When an event is full, new registrations go to the waitlist. An administrator can cancel a registration that breaks these rules.":"Заявка сохраняется со статусом «ожидает». Администратор подтверждает или отклоняет её. Если мест нет, новые заявки попадают в список ожидания. Администратор может отменить заявку, которая нарушает правила.")+'</p><h3>'+(en?"QR passes":"QR-пропуска")+'</h3><p class="muted">'+(en?"An approved registration gets a signed QR pass. An administrator can revoke a pass. Do not share your pass.":"Подтверждённая заявка получает подписанный QR-пропуск. Администратор может отозвать пропуск. Не передавайте свой пропуск другим людям.")+'</p><h3>'+(en?"Payments":"Оплата")+'</h3><p class="muted">'+(en?"Online payments and refunds are not enabled. Any manual payment rules are set by the event organiser.":"Онлайн-оплата и возвраты не подключены. Правила ручной оплаты задаёт организатор события.")+'</p><h3>'+(en?"Photos":"Фотографии")+'</h3><p class="muted">'+(en?"Event organisers upload event photos. Photos may be used on the event card and event page. To ask for removal, contact support.":"Организаторы загружают фотографии событий. Фото могут показываться на карточке и странице события. Чтобы попросить удалить фото, напишите в поддержку.")+'</p><h3>'+(en?"Changes":"Изменения")+'</h3><p class="muted">'+(en?"The Hostel 5 administration can update these rules. The latest version is always on this page.":"Администрация общежития № 5 может обновлять эти правила. Актуальная версия всегда на этой странице.")+'</p></div>');
 }
 if(path==="/privacy"){
  return pageShell(head(en?"Privacy policy":"Политика конфиденциальности","")+'<div class="glass panel"><h3>'+(en?"Who processes your data":"Кто обрабатывает данные")+'</h3><p class="muted">'+(en?"EventHub is operated by the Hostel 5 administration of KSMU (Kazan). The administration decides how personal data is used.":"Сервис EventHub использует администрация общежития № 5 КГМУ (Казань). Администрация определяет цели и порядок обработки персональных данных.")+'</p><h3>'+(en?"What data we collect":"Какие данные мы собираем")+'</h3><p class="muted">'+(en?"Account details (name and email, plus phone if you enter it), event registrations and the answers you send in event forms, attendance records, and technical data needed for sign-in and security.":"Данные аккаунта (имя и email, а также телефон, если вы его укажете), заявки на события и ответы в формах событий, отметки о посещении и технические данные, нужные для входа и безопасности.")+'</p><h3>'+(en?"Why we use it":"Зачем мы используем данные")+'</h3><p class="muted">'+(en?"To register you for events, issue and check QR passes, send event notices, answer support requests and keep the service safe.":"Для записи на события, выпуска и проверки QR-пропусков, отправки уведомлений о событиях, ответов на обращения в поддержку и защиты сервиса.")+'</p><h3>'+(en?"Where it is stored":"Где хранятся данные")+'</h3><p class="muted">'+(en?"Data is stored in Cloudflare D1 and in a private Backblaze B2 store in the European Union. Photos and passes are kept private. Only authorised event staff can see registrations for their event.":"Данные хранятся в Cloudflare D1 и в приватном хранилище Backblaze B2 в Евросоюзе. Фото и пропуска закрыты. Заявки на событие видят только уполномоченные сотрудники этого события.")+'</p><h3>'+(en?"Your consent":"Ваше согласие")+'</h3><p class="muted">'+(en?"When you send a registration, you agree to the processing of your personal data for the stated purpose. You can withdraw your consent at any time.":"Отправляя заявку, вы соглашаетесь на обработку персональных данных для указанной цели. Согласие можно отозвать в любой момент.")+'</p><h3>'+(en?"Your rights":"Ваши права")+'</h3><p class="muted">'+(en?"You can ask to see, correct or delete your data, or withdraw your consent. Send a request to the Hostel 5 administration through the support form.":"Вы можете запросить доступ к своим данным, их исправление или удаление, а также отозвать согласие. Отправьте запрос администрации общежития № 5 через форму поддержки.")+'</p></div>');
 }
 return pageShell(head(en?"Contacts":"Контакты","")+'<div class="glass panel"><h3>'+(en?"Hostel 5 administration":"Администрация общежития № 5")+'</h3><p class="muted">'+(en?"KSMU Hostel 5, Kazan. Events take place at Hostel 5. The venue of each event is shown on its event page.":"Общежитие № 5 КГМУ, Казань. Мероприятия проходят в общежитии № 5. Место каждого события указано на его странице.")+'</p><h3>'+(en?"Questions and help":"Вопросы и помощь")+'</h3><p class="muted">'+(en?"Use the support form. Signed-in users can open their requests in My hub. Guests can send a request from the help page.":"Напишите через форму поддержки. Авторизованные пользователи видят свои обращения в личном кабинете. Гости могут отправить запрос со страницы помощи.")+'</p><div class="toolbar"><a class="btn btn-primary" href="#/help" data-route="/help">'+(en?"Open help and support":"Открыть помощь и поддержку")+'</a></div></div>');
}async function submitScannedPass(raw){
 const eventId=Number($("#scan-event")?.value||$("#manual-scan input[name='eventId']")?.value);
 const checkpoint=$("#scan-checkpoint")?.value||"";
 const token=String(raw||"").trim();
 const n=$("#scan-result");
 if(!Number.isInteger(eventId)||eventId<=0){if(n)n.innerHTML='<div class="notice error">Select an assigned event before scanning.</div>';return null;}
 if(!token){if(n)n.innerHTML='<div class="notice error">Enter or scan a QR pass token.</div>';return null;}
 if(!["entry","proof","exit"].includes(checkpoint)){if(n)n.innerHTML='<div class="notice error">This event has no enabled checkpoint available for scanning.</div>';return null;}
 const saveOffline=async()=>{
  const clientScanId=crypto.randomUUID();
  await queueOfflineScan({clientScanId,eventId,token,checkpoint,scannedAt:new Date().toISOString()});
  if(n)n.innerHTML='<div class="notice warning">Saved offline on this device. This is not recorded attendance until server verification.</div>';
  return {ok:false,offline:true,clientScanId};
 };
 if(!navigator.onLine){
  try{return await saveOffline();}
  catch(error){if(n)n.innerHTML='<div class="notice error">Offline storage is unavailable. No attendance was recorded.</div>';return null;}
 }
 try{
  const p=await apiRequest("/api/volunteer/scan",{method:"POST",body:{eventId,token,checkpoint}});
  if(n)n.innerHTML='<div class="notice success">'+t("verified")+' · '+safeText(p.passCode||"")+'</div>';
  toast(state.lang==="en"?"Attendance recorded.":"Посещение записано.");
  return p;
 }catch(error){
  if(error instanceof TypeError||!navigator.onLine){
   try{return await saveOffline();}
   catch(storageError){if(n)n.innerHTML='<div class="notice error">'+safeText(storageError.message||"The scan could not be saved offline.")+'</div>';return null;}
  }
  if(n)n.innerHTML='<div class="notice error">'+safeText(error.message)+'</div>';
  return null;
 }
}
function header(){
 const path=currentRoute(),items=[["/","home"],["/events","events"],["/announcements","news"],["/about","about"],["/help","help"]];
 const roleLinks=[];
 if(state.account){
  roleLinks.push('<a class="btn btn-ghost btn-small" href="#/me" data-route="/me">'+t("myHub")+'</a>');
  if(hasWebRole("volunteer"))roleLinks.push('<a class="btn btn-ghost btn-small" href="#/volunteer" data-route="/volunteer">'+t("volunteer")+'</a>');
  if(hasWebRole("admin"))roleLinks.push('<a class="btn btn-ghost btn-small" href="#/admin" data-route="/admin">'+t("admin")+'</a>');
 }
 return '<header class="topbar"><div class="topbar-inner"><a class="brand" href="#/" data-route="/" aria-label="KSMU Hostel 5"><span class="brand-mark"><img src="/assets/hostel5-brand.webp" alt="" aria-hidden="true" loading="eager"></span><span class="brand-copy"><span class="brand-title">KSMU HOSTEL 5</span><span class="brand-sub">'+(state.lang==="en"?"EVENTS & COMMUNITY":"СОБЫТИЯ И СООБЩЕСТВО")+'</span></span></a><nav class="topnav" aria-label="Main navigation">'+items.map(x=>'<a href="#'+x[0]+'" data-route="'+x[0]+'" class="'+(path===x[0]?"active":"")+'">'+t(x[1])+'</a>').join("")+'</nav><div class="header-actions"><button class="lang-btn" data-action="language" aria-label="Change language">'+(state.lang==="en"?"EN":"RU")+'</button><button class="theme-btn" data-action="theme" aria-label="Change theme">'+(state.theme==="light"?"☼":state.theme==="dark"?"☾":"◐")+'</button>'+(state.account?roleLinks.join("")+'<button class="btn btn-quiet btn-small" data-action="logout">'+(state.lang==="en"?"Sign out":"Выйти")+'</button>':'<a class="btn btn-ghost btn-small" href="#/signup" data-route="/signup">'+(state.lang==="en"?"Join the Community":"Присоединиться")+'</a><a class="btn btn-primary btn-small" href="#/login" data-route="/login">'+t("signIn")+'</a>')+'</div></div></header>';
}
document.addEventListener("click",async ev=>{
 const b=ev.target.closest("[data-action]");if(!b)return;
 const action=b.dataset.action,id=b.dataset.id;
 if(action==="copy-transfer-token"){
  const token=String(b.dataset.token||"");if(!token)return;
  try{await navigator.clipboard.writeText(token);toast("Token copied.");}catch{window.prompt("Copy this one-time token",token);}return;
 }
 if(action==="toggle-ticket-transfer"){state.ticketTransferOpen=state.ticketTransferOpen===id?"":id;state.ticketTransferResult=null;render();return;}
 if(action==="retry-registration-catalog"){delete state.registrationCatalogs[String(id)];render();return;}
 if(action==="community-retry"){delete state.communityCache[String(id)];render();return;}
 if(action==="certificate-retry"){delete state.certificateLookups[String(id)];render();return;}
 if(action==="system-retry"){location.reload();return;}
 if(action==="feedback-edit"){state.feedbackEditId=id;render();return;}
 if(action==="feedback-edit-cancel"){state.feedbackEditId="";render();return;}
 if(action==="feedback-withdraw"){
  const en=state.lang!=="ru";
  if(!window.confirm(en?"Withdraw this review? It will disappear from public pages. You can edit and submit it again later.":"Отозвать этот отзыв? Он исчезнет с публичных страниц. Позже вы сможете изменить его и отправить снова."))return;
  b.disabled=true;
  try{await apiRequest("/api/me/feedback/"+encodeURIComponent(id),{method:"DELETE"});state.feedbackEditId="";refreshWorkspaceCache();render();toast(en?"Your review was withdrawn.":"Ваш отзыв отозван.");}
  catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="feedback-moderate"){
  const status=String(b.dataset.status||"");b.disabled=true;
  try{await apiRequest("/api/admin/feedback/moderate",{method:"POST",body:{feedbackId:id,status}});refreshWorkspaceCache();render();toast(status==="published"?"Public review published.":"Public review hidden.");}
  catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="respond-shift"){
  b.disabled=true;try{await apiRequest("/api/volunteer/shifts/respond",{method:"POST",body:{shiftId:id,status:b.dataset.status}});refreshWorkspaceCache();render();toast("Shift response saved.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="issue-certificate"){
  b.disabled=true;try{const p=await apiRequest("/api/admin/certificates/issue",{method:"POST",body:{registrationId:id}});refreshWorkspaceCache();render();toast("Certificate issued: "+p.certificate.verificationCode);}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="print-certificate"){
  const cert=(state.certificates||[]).find(x=>String(x.id)===String(id));if(!cert)return;
  const win=window.open("","_blank");if(!win){toast("Allow pop-ups to print the certificate.");return;}
  win.document.write('<!doctype html><html><head><title>EventHub Certificate</title><style>body{font-family:Georgia,serif;padding:50px;color:#15233a}main{border:10px double #15233a;padding:50px;text-align:center;max-width:900px;margin:auto}h1{font-size:38px;letter-spacing:4px}p{font-size:18px}.code{margin-top:32px;font-family:monospace}</style></head><body><main><p>KSMU HOSTEL 5 · EVENTHUB</p><h1>CERTIFICATE</h1><p>This certificate confirms an EventHub award for</p><h2>'+safeText(state.account?.fullName||state.account?.email||"Participant")+'</h2><p>'+safeText(cert.event_name||"Event")+'</p><p>Issued '+safeText(displayDateTime(cert.issued_at))+'</p><div class="code">Verification code: '+safeText(cert.verification_code)+'</div></main></body></html>');win.document.close();win.addEventListener("load",()=>win.print());return;
 }
 if(action==="export-analytics"){
  const a=state.adminAnalytics||{},rows=[["Metric","Value"],["Registrations",a.registrations?.total??0],["Unique participants",a.registrations?.participants??0],["Checkpoint","Scans"],...(a.attendance||[]).map(x=>[x.checkpoint,x.scans]),["Registration status","Total"],...(a.byStatus||[]).map(x=>[x.status,x.total]),["Date","Registrations"],...(a.byDay||[]).map(x=>[x.day,x.total])];
  const csv="\uFEFF"+rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="eventhub-analytics.csv";document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);return;
 }
 if(action==="print-analytics"){window.print();return;}
 
 if(action==="download-pass"){
  const pass=(state.passes||[]).find(p=>String(p.id)===String(id));
  if(!pass){toast("Pass is no longer available. Refresh your passes.");return;}
  const qr=window.createHostel5QR?window.createHostel5QR(pass.qrToken):"";
  if(!qr){toast("QR image could not be generated.");return;}
  const link=document.createElement("a");link.href=qr;link.download="eventhub-pass-"+String(pass.passCode||pass.id)+".png";
  document.body.appendChild(link);link.click();link.remove();return;
 }
 if(action==="add-calendar"){
  const event=eventById(id);if(!event){toast("Event is not available in the published catalogue.");return;}
  const date=String(event.event_date||"").replace(/-/g,""),time=String(event.time||"00:00").replace(":","")+"00";
  const esc=v=>String(v||"").replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
  const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//EventHub//KSMU Hostel 5//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:eventhub-"+event.id+"@ksmuhostel5.cc.cd","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z"),"DTSTART;TZID=Europe/Moscow:"+date+"T"+time,"SUMMARY:"+esc(local(event.name)),"LOCATION:"+esc(event.venue),"DESCRIPTION:"+esc(local(event.desc)),"END:VEVENT","END:VCALENDAR"].join("\r\n");
  const blob=new Blob([ics],{type:"text/calendar;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download="eventhub-event-"+event.id+".ics";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
 }
 if(action==="mark-notification-read"){
  b.disabled=true;try{await apiRequest("/api/me/inbox/read",{method:"POST",body:{id}});state.workspaceLoaded={};render();}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="revoke-session"){
  if(!window.confirm("Revoke this session? The device will be signed out."))return;
  b.disabled=true;try{await apiRequest("/api/me/sessions/"+encodeURIComponent(id),{method:"DELETE"});state.workspaceLoaded={};await refreshSession();render();toast("Session revoked.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="revoke-other-sessions"){
  if(!window.confirm("Sign out all other devices?"))return;
  b.disabled=true;try{await apiRequest("/api/me/sessions/revoke-others",{method:"POST",body:{}});state.workspaceLoaded={};render();toast("Other sessions revoked.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="archive-event"){
  if(!window.confirm("Archive this event? Existing registrations and passes will be retained."))return;
  b.disabled=true;try{await apiRequest("/api/admin/events/"+encodeURIComponent(id)+"/archive",{method:"POST",body:{}});refreshWorkspaceCache();render();toast("Event archived.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="revoke-role"){
  if(!window.confirm("Revoke this role assignment?"))return;
  b.disabled=true;try{await apiRequest("/api/admin/roles/"+encodeURIComponent(id),{method:"DELETE"});refreshWorkspaceCache();render();toast("Role revoked.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="revoke-pass"){
  if(!window.confirm("Revoke this approved registration and its QR pass?"))return;
  b.disabled=true;try{await apiRequest("/api/admin/registrations/"+encodeURIComponent(id)+"/revoke",{method:"POST",body:{}});refreshWorkspaceCache();render();toast("Pass revoked.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="export-attendance"){
  b.disabled=true;try{const response=await fetch(EVENTHUB_WEB_API+"/api/admin/export/attendance.csv",{headers:{Authorization:"Bearer "+sessionToken()}});if(!response.ok)throw new Error("Attendance CSV export failed.");const blob=await response.blob(),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="eventhub-attendance.csv";link.click();URL.revokeObjectURL(url);}catch(error){toast(error.message);}finally{b.disabled=false;}return;
 }
 if(action==="export-admin"){
  b.disabled=true;try{const response=await fetch(EVENTHUB_WEB_API+"/api/admin/export/registrations.csv",{headers:{Authorization:"Bearer "+sessionToken()}});if(!response.ok)throw new Error("CSV export failed.");const blob=await response.blob(),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="eventhub-registrations.csv";link.click();URL.revokeObjectURL(url);}catch(error){toast(error.message);}finally{b.disabled=false;}return;
 }
 if(action==="organizer-event-registrations"){
  b.disabled=true;try{const p=await apiRequest("/api/organizer/registrations?eventId="+encodeURIComponent(id));state.organizerRegistrations=p.registrations||[];state.organizerSelectedEvent=String(id);const e=(state.organizerEvents||[]).find(x=>String(x.id)===String(id));state.organizerSelectedTitle=e?(e.title_en||e.name):"Event";render();}catch(error){toast(error.message);}finally{b.disabled=false;}return;
 }
 if(action==="close-organizer-registrations"){state.organizerSelectedEvent="";state.organizerRegistrations=[];render();return;}
 if(action==="export-organizer"){
  b.disabled=true;try{const response=await fetch(EVENTHUB_WEB_API+"/api/organizer/export/registrations.csv?eventId="+encodeURIComponent(id),{headers:{Authorization:"Bearer "+sessionToken()}});if(!response.ok)throw new Error("CSV export failed.");const blob=await response.blob(),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="eventhub-event-"+id+"-registrations.csv";link.click();URL.revokeObjectURL(url);}catch(error){toast(error.message);}finally{b.disabled=false;}return;
 }
},true);

document.addEventListener("input",ev=>{
 const input=ev.target.closest("[data-help-search]");if(!input)return;
 const query=String(input.value||"").trim().toLocaleLowerCase(state.lang==="ru"?"ru":"en");
 let visible=0;
 $("#help-articles [data-help-search-term]").forEach(card=>{const match=!query||String(card.dataset.helpSearchTerm||"").includes(query);card.hidden=!match;if(match)visible++;});
 const empty=$("#help-empty");if(empty)empty.hidden=visible>0;
});
async function restoreOAuthSession(){
 const params=new URLSearchParams(location.search);
 const code=params.get("oauth_code");
 const oauthError=params.get("oauth_error");
 if(oauthError){
  history.replaceState(null,"",location.pathname+"#/login");
  state.oauthError=oauthError==="cancelled"?"Sign-in was cancelled.":oauthError==="not_configured"?"This sign-in provider is not configured.":oauthError==="link_required"?"This email already has an EventHub account that is not verified yet. Sign in with email and password, verify your email, then try Google again.":oauthError==="inactive"?"This EventHub account is not active. Please contact the event team.":"Sign-in could not be completed. Please try again.";
  return false;
 }
 if(!code)return false;
 try{
  const authResult=await accountRequest("oauth/exchange",{code});
  history.replaceState(null,"",location.pathname+"#/login");
  state.oauthError="";
  if(await handleOwnerMfaGate(authResult))return false;
  return true;
 }catch(error){
  history.replaceState(null,"",location.pathname+"#/login");
  state.oauthError=error.message||"Sign-in could not be completed. Please try again.";
  return false;
 }
}
async function bootEventHub(){
 const oauthRestored=await restoreOAuthSession();
 await refreshSession();
 if(oauthRestored&&state.account)go(consumeReturnTo());
 await Promise.all([loadPublicEvents(),loadPublicAnnouncements()]);
 const path=currentRoute();
 if(path.startsWith("/me")||path.startsWith("/admin")||path.startsWith("/volunteer")||path.startsWith("/organizer"))refreshWorkspaceCache();
 render();
 if(state.oauthError)authNotice(state.oauthError,"error");
}
bootEventHub();

})();
