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
  cameraRequestId: 0,
  cameraStarting: false,
  authEmail: (()=>{try{return sessionStorage.getItem("eventhub-vk-registration-email")||"";}catch{return "";}})(),
  telegramEmailRequested: false,
  telegramPendingToken: "",
  oauthHandoffChannel: null,
  oauthFlowId: "",
  vkRegistrationToken: (()=>{try{return sessionStorage.getItem("eventhub-vk-registration-token")||"";}catch{return "";}})(),
  vkRegistrationName: (()=>{try{return sessionStorage.getItem("eventhub-vk-registration-name")||"";}catch{return "";}})(),
  vkLinkAfterLogin: (()=>{try{return sessionStorage.getItem("eventhub-vk-link-after-login")==="1";}catch{return false;}})(),
  mfaChallenge: null,
  mfaSetup: null,
  mfaRecoveryCodes: null,
  registrationCatalogs: {},
  certificates: [],
  adminScanEvents: [],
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
  publicFeedback: {},
  publicConfig: {turnstileSiteKey:""},
  doorMode: false,
  pwaInstallPrompt: null,
  pwaInstallDismissed: false,
  pwaIosHintDismissed: (()=>{try{return localStorage.getItem("hostel5-ios-install-dismissed")==="1";}catch{return false;}})(),
  recentScans: [],
  offlineRejectedScans: [],
  adminAttendanceEventId: "",
  adminAttendanceCheckpoint: "",
  adminAttendanceQuery: "",
  adminAttendanceSummary: null,
  adminAuditQuery: "",
  adminAuditAction: "",
  helpDeskQuery: "",
  helpDeskResults: null,
  helpDeskError: "",
  attendanceRefreshTimer: null
};
const copy = {
en: {
 brand:"KSMU HOSTEL 5", sub:"EVENTS & COMMUNITY", home:"Home", events:"Events", calendar:"Calendar", news:"Announcements", about:"About", signIn:"Sign in", preview:"Preview workspaces", explore:"Explore events", allEvents:"All events", discover:"Find your next moment", heroTitle:"Your campus. Your people. <span class='gradient-text'>Your moment.</span>", heroText:"A shared space for the events, stories and people that make Hostel 5 feel like home. Discover what's happening and be part of it.", featured:"FEATURED EVENT", sample:"SAMPLE", sampleData:"Preview data — no real registrations, payments or attendance are submitted.", featuredTitle:"Hostel 5 Winter Social", featuredDesc:"An evening of music, warm conversations and new connections.", openEvent:"View event", viewAll:"View all events", upcoming:"UPCOMING AT HOSTEL 5", upcomingTitle:"Something to look forward to", upcomingText:"Explore gatherings, workshops and community moments.", categories:"Find your kind of event", all:"All", social:"Social", learning:"Learning", culture:"Culture", cultural:"Cultural", workshops:"Workshops", academic:"Academic", other:"Other", sports:"Sports", community:"Community", calendarTitle:"Save the date", calendarText:"A quick look at the moments coming up.", announcementsTitle:"From the Hostel 5 community", announcementText:"Updates, notes and things worth knowing.", joinTitle:"Your next favourite memory starts here.", joinText:"Find an event, bring a friend and make Hostel 5 feel even more like home.", getStarted:"Get started", footerText:"A welcoming home for the people, ideas and events of KSMU Hostel 5.", discoverEvents:"Discover events", communityLinks:"Community", support:"Support", contact:"Contact", privacy:"Privacy", terms:"Terms", madeFor:"Made for the Hostel 5 community", pageEvents:"Discover events", pageEventsText:"Browse what is happening, find the right date and save a place at the moments that matter.", search:"Search events", date:"Date", availability:"Availability", format:"Format", clear:"Clear filters", results:"events found", empty:"No events match these filters.", clearTry:"Try changing your search or clearing the filters.", list:"List", grid:"Grid", month:"Month", day:"Day", time:"Time", venue:"Venue", category:"Category", organizer:"Organized by", seats:"Places available", free:"Free", from:"From", register:"Register", waitlist:"Join waitlist", closed:"Registration closed", soldOut:"Full", online:"Online", inPerson:"In person", hybrid:"Hybrid", eventAbout:"About this event", schedule:"Schedule", tickets:"Tickets", whatToKnow:"Good to know", cancellation:"Cancellation policy", accessibility:"Accessibility", community:"Community", backEvents:"Back to events", chooseSession:"Choose a session", chooseTicket:"Choose ticket type", quantity:"Quantity", continue:"Continue to registration", noRefund:"Refund policy is set by the organizer and will be shown before confirmation.", registerTitle:"Reserve your place", registerText:"This is a demo checkout. Your details stay in this browser and are not sent to a server.", fullName:"Full name", email:"Email address", phone:"Phone (optional)", hostel:"Hostel / room (optional)", selectSession:"Select a session", selectTicket:"Select a ticket", notes:"Anything the organizer should know? (optional)", consent:"I agree to the event terms and privacy notice.", submitDemo:"Review demo registration", back:"Back", loginTitle:"Welcome back.", loginText:"Sign in to keep your registrations, passes and community updates together.", emailPassword:"Email and password", password:"Password", forgot:"Forgot password?", noAccount:"New to Hostel 5 events?", createAccount:"Create an account", continueGoogle:"Continue with Google", continueTelegram:"Continue with Telegram", or:"OR", authNote:"Telegram identity is verified by a secure server callback when configured. Email/password and Google sessions and account linking remain preview-only.", signUpTitle:"Make yourself at home.", signUpText:"Create one account for your registrations, tickets and community updates.", name:"Your name", confirmPassword:"Confirm password", acceptTerms:"I accept the terms and privacy notice.", createDemo:"Create demo account", alreadyAccount:"Already have an account?", signInLink:"Sign in", forgotTitle:"Reset your password", forgotText:"Enter your email and we will show the recovery experience in preview mode.", sendDemo:"Continue", verifyTitle:"Check your inbox", verifyText:"A verification step would appear here after account creation. This preview does not send email.", resend:"Resend code", myHub:"My hub", workspace:"Workspace", dashboard:"Overview", registrations:"My registrations", myPass:"My passes", payments:"Payments", notifications:"Notifications", profile:"Profile & security", feedback:"Feedback & surveys", volunteerHome:"Volunteer home", scanner:"QR scanner", attendance:"Attendance", organizerHome:"Organizer home", myEvents:"My events", tasks:"Tasks", reports:"Reports", adminHome:"Admin overview", manageEvents:"Events", adminRegistrations:"Registrations", team:"Team & roles", stations:"Stations", adminPayments:"Payments & refunds", communications:"Communications", media:"Media library", certificates:"Certificates", adminFeedback:"Feedback", analytics:"Analytics", settings:"Platform settings", previewMode:"Preview workspace", previewModeText:"Switch between sample workspaces to review the redesigned pages. This does not grant real access.", participant:"Participant", guest:"Guest", volunteer:"Volunteer", organizer:"Organizer", admin:"Administrator", superAdmin:"Super Admin", demoRole:"DEMO VIEW", nextEvent:"Your next event", quickActions:"Quick actions", pending:"Pending", approved:"Approved", waitlisted:"Waitlisted", cancelled:"Cancelled", completed:"Completed", status:"Status", event:"Event", ticket:"Ticket", payment:"Payment", action:"Action", open:"Open", paid:"Paid", unpaid:"Unpaid", noPayments:"No payment activity yet.", noAlerts:"You're all caught up.", upcomingRegistrations:"Upcoming registrations", recentActivity:"Recent activity", passTitle:"Your event pass", passText:"Your QR pass appears after a real registration is approved and any required payment is confirmed.", samplePass:"SAMPLE QR — NOT VALID FOR ENTRY", passCode:"DEMO-H5-2027", download:"Download pass", showAtEntry:"Show this pass at your assigned entry point.", profileTitle:"Profile & security", profileText:"Manage the details associated with your event account.", savedLocally:"Demo changes are saved in this browser only.", volunteerTitle:"Your volunteer events", volunteerText:"Event assignments and station details for your volunteer role.", assigned:"Assigned", shift:"Shift", station:"Station", startScan:"Start camera", stopScan:"Stop camera", manualToken:"Or enter a QR token manually", scanToken:"Enter token", verifyScan:"Check demo token", scannerNotice:"Preview mode: camera decoding is local only. No attendance record is created or sent to the live system.", cameraDenied:"Camera access is not available. Use the manual token field instead.", scanReady:"Camera ready. Hold a QR code inside the frame.", scanDecoded:"QR decoded in preview. No check-in was recorded.", attendanceTitle:"Attendance overview", attendanceText:"A sample view of event attendance. Real attendance is only recorded after server verification.", pendingSync:"Pending sync", verified:"Verified", demoScan:"Demo scan", organizerTitle:"Your event workspace", organizerText:"A focused view of the events and tasks assigned to your team.", adminTitle:"Platform at a glance", adminText:"A role-scoped operations overview for Hostel 5 event administrators.", totalEvents:"Published events", registrationsCount:"Registrations", checkedIn:"Checked in", volunteersCount:"Volunteers", capacity:"Capacity", approvals:"Approvals to review", createEvent:"Create event", manage:"Manage", view:"View", edit:"Edit", export:"Export", invite:"Invite member", addStation:"Add station", publish:"Publish", draft:"Draft", archived:"Archived", eventEditor:"Event editor", eventEditorText:"Edit bilingual event details and the schedule in preview mode.", titleEn:"Event title (English)", titleRu:"Event title (Russian)", descriptionEn:"Description (English)", descriptionRu:"Description (Russian)", location:"Venue / location", dateTime:"Date and time", saveDraft:"Save demo draft", tableName:"Name", tableEvent:"Event", tableDate:"Date", tableState:"Status", tableRole:"Role", tableStation:"Station", tableAmount:"Amount", noData:"Nothing to show here yet.", teamTitle:"People who make it happen", teamText:"Sample role assignments. Invitations and permissions are not connected.", stationTitle:"Entry points & stations", stationText:"A view of event entrances, staffing and scan health.", paymentTitle:"Payment overview", communicationTitle:"Messages for your community", communicationText:"Compose public and event-specific announcements in both languages.", mediaTitle:"Event media", mediaText:"A preview of event covers and shared media assets.", certificateTitle:"Certificates", certificateText:"Create and verify participation, winner and volunteer certificates.", feedbackTitle:"Feedback & surveys", analyticsTitle:"Analytics overview", analyticsText:"Illustrative metrics based on sample preview data.", settingTitle:"Platform preferences", settingText:"Preview controls for language, theme, permissions and integrations.", save:"Save changes", cancel:"Cancel", send:"Send preview", create:"Create", details:"Details", viewDetails:"View details", sampleOnly:"Sample data", demoSaved:"Saved in this browser only.", notConnected:"Not connected in preview", connection:"Connection", integrations:"Integrations", security:"Security", language:"Language", theme:"Theme", dark:"Dark", light:"Light", system:"System", highContrast:"High contrast", reduceMotion:"Reduce motion", searchAll:"Search events and community", publicNotices:"Public notices", noticeDate:"Published", noticeTag:"Community update", aboutTitle:"Every moment worth celebrating.", aboutText:"Hostel 5 is home to wins, traditions and good times. Here we celebrate them together: contests, festivals, concerts, game nights and all the moments in between.", values:"What we celebrate", valueOne:"Wins and talents", valueOneText:"Applaud successes in contests, sports and study.", valueTwo:"Festivals and traditions", valueTwoText:"Join concerts, themed nights and holiday parties.", valueThree:"Memories that stay", valueThreeText:"Take photos, collect moments and turn every event into a story to tell.", notFound:"We couldn't find that page.", denied:"You don't have access to this page in the current preview role.", offline:"You're offline", expired:"Your session has expired", maintenance:"The platform is under maintenance", goHome:"Back to home", switchRole:"Choose demo workspace", demoOnly:"This is a visual and interaction preview. It does not create accounts, send messages, process payments, publish events or write attendance to the production system.", noLiveData:"Live account, event and attendance data are not connected to this preview.", faq:"Frequently asked questions", help:"Help centre", termsTitle:"Terms & privacy", seeAll:"See all", registrationSteps:"Your event journey", stepOne:"Discover an event", stepOneText:"Browse public events without signing in.", stepTwo:"Reserve your place", stepTwoText:"Sign in and complete the event-specific form.", stepThree:"Get your pass", stepThreeText:"Approved registrations receive a QR pass when eligible.", monthNames:"January,February,March,April,May,June,July,August,September,October,November,December"
},
ru: {
 brand:"ОБЩЕЖИТИЕ № 5 КГМУ", sub:"СОБЫТИЯ И СООБЩЕСТВО", home:"Главная", events:"События", calendar:"Календарь", news:"Объявления", about:"О нас", signIn:"Войти", preview:"Демо-кабинеты", explore:"Смотреть события", allEvents:"Все события", discover:"Найдите своё событие", heroTitle:"Ваш кампус. Ваши люди. <span class='gradient-text'>Ваш момент.</span>", heroText:"Общее пространство для событий, историй и людей, благодаря которым общежитие № 5 становится домом. Узнавайте о планах и участвуйте.", featured:"РЕКОМЕНДУЕМОЕ СОБЫТИЕ", sample:"ПРИМЕР", sampleData:"Демонстрационные данные — реальные регистрации, платежи и посещения не отправляются.", featuredTitle:"Зимняя встреча общежития № 5", featuredDesc:"Вечер музыки, тёплого общения и новых знакомств.", openEvent:"Подробнее", viewAll:"Все события", upcoming:"СКОРО В ОБЩЕЖИТИИ № 5", upcomingTitle:"Впереди много интересного", upcomingText:"Встречи, мастер-классы и события нашего сообщества.", categories:"Выберите событие по интересам", all:"Все", social:"Общение", learning:"Обучение", culture:"Культура", cultural:"Культурные", workshops:"Мастер-классы", academic:"Учебные", other:"Другое", sports:"Спорт", community:"Сообщество", calendarTitle:"Запланируйте дату", calendarText:"Ближайшие события в одном календаре.", announcementsTitle:"Новости сообщества общежития № 5", announcementText:"Обновления, важные заметки и полезная информация.", joinTitle:"Следующее яркое воспоминание начинается здесь.", joinText:"Найдите событие, пригласите друга и сделайте общежитие № 5 ещё уютнее.", getStarted:"Начать", footerText:"Дом для людей, идей и событий общежития № 5 КГМУ.", discoverEvents:"События", communityLinks:"Сообщество", support:"Поддержка", contact:"Контакты", privacy:"Конфиденциальность", terms:"Условия", madeFor:"Создано для сообщества общежития № 5", pageEvents:"Афиша событий", pageEventsText:"Выберите событие, удобную дату и присоединяйтесь к важным моментам.", search:"Поиск событий", date:"Дата", availability:"Наличие мест", format:"Формат", clear:"Сбросить фильтры", results:"событий найдено", empty:"По этим фильтрам событий не найдено.", clearTry:"Измените запрос или сбросьте фильтры.", list:"Список", grid:"Сетка", month:"Месяц", day:"День", time:"Время", venue:"Место", category:"Категория", organizer:"Организатор", seats:"Свободные места", free:"Бесплатно", from:"От", register:"Зарегистрироваться", waitlist:"Лист ожидания", closed:"Регистрация закрыта", soldOut:"Мест нет", online:"Онлайн", inPerson:"Очно", hybrid:"Гибридный формат", eventAbout:"О событии", schedule:"Расписание", tickets:"Билеты", whatToKnow:"Полезная информация", cancellation:"Условия отмены", accessibility:"Доступность", community:"Сообщество", backEvents:"К списку событий", chooseSession:"Выберите сеанс", chooseTicket:"Выберите тип билета", quantity:"Количество", continue:"Продолжить регистрацию", noRefund:"Условия возврата определяет организатор. Они будут показаны перед подтверждением.", registerTitle:"Забронировать место", registerText:"Это демонстрационная регистрация. Данные останутся в браузере и не отправятся на сервер.", fullName:"ФИО", email:"Электронная почта", phone:"Телефон (необязательно)", hostel:"Общежитие / комната (необязательно)", selectSession:"Выберите сеанс", selectTicket:"Выберите билет", notes:"Дополнительная информация организатору (необязательно)", consent:"Я принимаю правила события и уведомление о конфиденциальности.", submitDemo:"Проверить демо-регистрацию", back:"Назад", loginTitle:"С возвращением!", loginText:"Все ваши регистрации, пропуска и новости сообщества — в одном месте.", emailPassword:"Электронная почта и пароль", password:"Пароль", forgot:"Забыли пароль?", noAccount:"Впервые на сайте событий общежития № 5?", createAccount:"Создать аккаунт", continueGoogle:"Продолжить с Google", continueTelegram:"Продолжить с Telegram", or:"ИЛИ", authNote:"Telegram проверяет личность через защищённый серверный callback после настройки. Вход по почте, Google и привязка аккаунта пока доступны только в демо-режиме.", signUpTitle:"Добро пожаловать домой.", signUpText:"Создайте единый аккаунт для регистраций, билетов и новостей.", name:"Ваше имя", confirmPassword:"Повторите пароль", acceptTerms:"Я принимаю условия и уведомление о конфиденциальности.", createDemo:"Создать демо-аккаунт", alreadyAccount:"Уже есть аккаунт?", signInLink:"Войти", forgotTitle:"Восстановление пароля", forgotText:"Введите почту, чтобы посмотреть демонстрационный сценарий восстановления.", sendDemo:"Продолжить", verifyTitle:"Проверьте почту", verifyText:"После создания аккаунта здесь появится этап подтверждения. Демо не отправляет письма.", resend:"Отправить код повторно", myHub:"Мой кабинет", workspace:"Кабинет", dashboard:"Обзор", registrations:"Мои регистрации", myPass:"Мои пропуска", payments:"Платежи", notifications:"Уведомления", profile:"Профиль и безопасность", feedback:"Отзывы и опросы", volunteerHome:"Кабинет волонтёра", scanner:"QR-сканер", attendance:"Посещаемость", organizerHome:"Кабинет организатора", myEvents:"Мои события", tasks:"Задачи", reports:"Отчёты", adminHome:"Обзор администратора", manageEvents:"События", adminRegistrations:"Регистрации", team:"Команда и роли", stations:"Точки входа", adminPayments:"Платежи и возвраты", communications:"Коммуникации", media:"Медиатека", certificates:"Сертификаты", adminFeedback:"Отзывы", analytics:"Аналитика", settings:"Настройки платформы", previewMode:"Демо-кабинет", previewModeText:"Переключайтесь между демонстрационными ролями. Это не предоставляет реальных прав доступа.", participant:"Участник", guest:"Гость", volunteer:"Волонтёр", organizer:"Организатор", admin:"Администратор", superAdmin:"Суперадминистратор", demoRole:"ДЕМО-РЕЖИМ", nextEvent:"Ближайшее событие", quickActions:"Быстрые действия", pending:"На рассмотрении", approved:"Подтверждена", waitlisted:"Лист ожидания", cancelled:"Отменена", completed:"Завершена", status:"Статус", event:"Событие", ticket:"Билет", payment:"Оплата", action:"Действие", open:"Открыто", paid:"Оплачено", unpaid:"Не оплачено", noPayments:"Платежей пока нет.", noAlerts:"Новых уведомлений нет.", upcomingRegistrations:"Предстоящие регистрации", recentActivity:"Последняя активность", passTitle:"Ваш пропуск на событие", passText:"Настоящий QR-пропуск появится после подтверждения регистрации и необходимой оплаты.", samplePass:"ПРИМЕР QR — НЕ ДЕЙСТВУЕТ НА ВХОДЕ", passCode:"DEMO-H5-2027", download:"Скачать пропуск", showAtEntry:"Предъявите пропуск на назначенной точке входа.", profileTitle:"Профиль и безопасность", profileText:"Управляйте данными своего аккаунта событий.", savedLocally:"Демо-изменения сохраняются только в этом браузере.", volunteerTitle:"Ваши волонтёрские события", volunteerText:"Назначенные события, роли и точки работы.", assigned:"Назначено", shift:"Смена", station:"Точка", startScan:"Включить камеру", stopScan:"Остановить камеру", manualToken:"Или введите QR-токен вручную", scanToken:"Введите токен", verifyScan:"Проверить демо-токен", scannerNotice:"Демо-режим: камера распознаёт QR локально. Запись о посещении не создаётся и не отправляется в рабочую систему.", cameraDenied:"Нет доступа к камере. Используйте ручной ввод токена.", scanReady:"Камера готова. Поместите QR-код в рамку.", scanDecoded:"QR распознан в демо-режиме. Посещение не записано.", attendanceTitle:"Обзор посещаемости", attendanceText:"Пример отчёта. Реальное посещение фиксируется только после проверки сервером.", pendingSync:"Ожидает синхронизации", verified:"Проверено", demoScan:"Демо-сканирование", organizerTitle:"Рабочее пространство организатора", organizerText:"Назначенные события и задачи вашей команды.", adminTitle:"Состояние платформы", adminText:"Операционный обзор для администраторов событий общежития № 5.", totalEvents:"Опубликовано событий", registrationsCount:"Регистрации", checkedIn:"Прошли регистрацию входа", volunteersCount:"Волонтёры", capacity:"Вместимость", approvals:"Заявки на рассмотрении", createEvent:"Создать событие", manage:"Управлять", view:"Открыть", edit:"Изменить", export:"Экспорт", invite:"Пригласить участника", addStation:"Добавить точку", publish:"Опубликовать", draft:"Черновик", archived:"В архиве", eventEditor:"Редактор события", eventEditorText:"Редактирование описания на двух языках и расписания в демо-режиме.", titleEn:"Название события (английский)", titleRu:"Название события (русский)", descriptionEn:"Описание (английский)", descriptionRu:"Описание (русский)", location:"Место проведения", dateTime:"Дата и время", saveDraft:"Сохранить демо-черновик", tableName:"Имя", tableEvent:"Событие", tableDate:"Дата", tableState:"Статус", tableRole:"Роль", tableStation:"Точка", tableAmount:"Сумма", noData:"Пока нечего показать.", teamTitle:"Команда организаторов", teamText:"Примеры назначений. Приглашения и права не подключены.", stationTitle:"Точки входа", stationText:"Состояние входов, смен и сканеров.", paymentTitle:"Обзор платежей", communicationTitle:"Сообщения сообществу", communicationText:"Создавайте объявления для всех или участников конкретного события.", mediaTitle:"Материалы событий", mediaText:"Предпросмотр обложек событий и общих материалов.", certificateTitle:"Сертификаты", certificateText:"Сертификаты участника, победителя и волонтёра.", feedbackTitle:"Отзывы и опросы", analyticsTitle:"Обзор аналитики", analyticsText:"Иллюстративные показатели на основе демо-данных.", settingTitle:"Настройки платформы", settingText:"Настройки языка, темы, прав и интеграций в демо-режиме.", save:"Сохранить изменения", cancel:"Отмена", send:"Отправить демо", create:"Создать", details:"Подробности", viewDetails:"Подробнее", sampleOnly:"Демо-данные", demoSaved:"Сохранено только в этом браузере.", notConnected:"Не подключено в демо", connection:"Подключение", integrations:"Интеграции", security:"Безопасность", language:"Язык", theme:"Тема", dark:"Тёмная", light:"Светлая", system:"Системная", highContrast:"Высокая контрастность", reduceMotion:"Уменьшить анимацию", searchAll:"Поиск событий и новостей", publicNotices:"Публичные объявления", noticeDate:"Опубликовано", noticeTag:"Новости сообщества", aboutTitle:"Каждый момент достоин праздника.", aboutText:"В общежитии № 5 есть победы, традиции и хорошие моменты. Здесь мы празднуем их вместе: конкурсы, фестивали, концерты, игровые вечера и всё, что между ними.", values:"Что мы празднуем", valueOne:"Победы и таланты", valueOneText:"Аплодируйте успехам в конкурсах, спорте и учёбе.", valueTwo:"Фестивали и традиции", valueTwoText:"Приходите на концерты, тематические вечера и праздники.", valueThree:"Воспоминания надолго", valueThreeText:"Фотографируйте, собирайте моменты и превращайте каждое событие в историю.", notFound:"Страница не найдена.", denied:"В этой демо-роли нет доступа к странице.", offline:"Нет подключения к интернету", expired:"Сессия завершена", maintenance:"Платформа временно недоступна", goHome:"На главную", switchRole:"Выберите демо-кабинет", demoOnly:"Это визуальный и интерактивный предпросмотр. Аккаунты, сообщения, платежи, публикации и посещения в рабочей системе не создаются.", noLiveData:"Реальные аккаунты, события и данные посещаемости не подключены к этому предпросмотру.", faq:"Частые вопросы", help:"Помощь", termsTitle:"Условия и конфиденциальность", seeAll:"Все", registrationSteps:"Как всё устроено", stepOne:"Найдите событие", stepOneText:"Смотрите публичную афишу без входа в аккаунт.", stepTwo:"Забронируйте место", stepTwoText:"Войдите и заполните форму события.", stepThree:"Получите пропуск", stepThreeText:"После подтверждения и оплаты вы получите QR-пропуск.", monthNames:"Январь,Февраль,Март,Апрель,Май,Июнь,Июль,Август,Сентябрь,Октябрь,Ноябрь,Декабрь"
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
function t(key){ return (copy[state.lang] && copy[state.lang][key]) || copy.en[key] || key; }
function local(value){ return typeof value === "object" ? (value[state.lang] || value.en || "") : value; }
function currentRoute(){
 const legacyHash=location.hash.startsWith("#/")?location.hash.slice(1):"";
 let rawPath=legacyHash||location.pathname||"/";
 if(legacyHash){if(rawPath==="/ru"||rawPath.startsWith("/ru/"))state.lang="ru";}
 else state.lang=rawPath==="/ru"||rawPath.startsWith("/ru/")?"ru":"en";
 rawPath=rawPath.replace(/^\/ru(?=\/|$)/,"")||"/";
 const path=rawPath.split("?")[0]||"/";
 return path.length>1?path.replace(/\/+$/,""):"/";
}
function routeSearch(){
 const legacyHash=location.hash.startsWith("#/")?location.hash.slice(1):"";
 const source=legacyHash||location.pathname+location.search;
 const index=source.indexOf("?");
 return index>=0?source.slice(index+1):"";
}
function currentRouteWithSearch(){const query=routeSearch();return currentRoute()+(query?"?"+query:"");}
function localizedPath(path,language=state.lang){
 const value=String(path||"/"),index=value.indexOf("?");
 let pathname=index>=0?value.slice(0,index):value,query=index>=0?value.slice(index):"";
 pathname=pathname.replace(/^\/ru(?=\/|$)/,"")||"/";
 if(!pathname.startsWith("/"))pathname="/"+pathname;
 if(language==="ru")pathname=pathname==="/"?"/ru/":"/ru"+pathname;
 return pathname+query;
}
window.eventHubRouteSearch=routeSearch;
window.eventHubLocalizedPath=localizedPath;
function isPublicRoute(path){const value=String(path||currentRoute()).split("?")[0]||"/";return ["/","/events","/calendar","/announcements","/about","/help","/terms","/privacy","/contacts","/volunteer","/login","/signup","/forgot-password","/reset-password","/verify-email","/invite"].includes(value)||value.startsWith("/events/")||value.startsWith("/verify/")||value.startsWith("/system/");}
function go(path){ history.pushState(null,"",localizedPath(path));render(); }
function savePref(key,value){ try{localStorage.setItem(key,value);}catch{} }
function mobileNav(){
 const p=currentRoute(),en=state.lang==="en";
 const icon=paths=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+paths+'</svg>';
 const homeIcon=icon('<path d="M4 10.5 12 4l8 6.5"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>');
 const eventsIcon=icon('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>');
 const hubIcon=icon('<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5v1a2 2 0 0 0 0 4v1a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 14.5v-1a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="1.6 2.2"/>');
 const profileIcon=icon('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>');
 const links=[["/",en?t("home"):t("home"),homeIcon],["/events",t("events"),eventsIcon],[roleHome[state.role]||"/me",t("myHub"),hubIcon],["/me/profile",en?"Profile":"Профиль",profileIcon]];
 return links.map(x=>'<a href="'+localizedPath(x[0])+'" data-route="'+x[0]+'" class="'+(p===x[0]?'active':'')+'"><span>'+x[2]+'</span>'+x[1]+'</a>').join("");
}
function footer(){
 return '<footer class="footer"><div class="container"><div class="footer-grid"><div class="footer-brand-col"><a class="brand" href="/" data-route="/"><span class="brand-mark"><img src="/assets/hostel5-brand.webp" alt="" aria-hidden="true" loading="eager"></span><span><span class="brand-title">'+t("brand")+'</span><span class="brand-sub">'+t("sub")+'</span></span></a><p class="footer-brand" style="margin-top:14px">'+t("footerText")+'</p></div><div><h3 class="footer-section-title">'+t("discoverEvents")+'</h3><a href="/events" data-route="/events">'+t("allEvents")+'</a><a href="/calendar" data-route="/calendar">'+t("calendar")+'</a><a href="/announcements" data-route="/announcements">'+t("news")+'</a></div><div><h3 class="footer-section-title">'+t("communityLinks")+'</h3><a href="/about" data-route="/about">'+t("about")+'</a><a href="/volunteer" data-route="/volunteer">'+t("volunteer")+'</a><a href="/me/feedback" data-route="/me/feedback">'+t("feedback")+'</a></div><div><h3 class="footer-section-title">'+t("support")+'</h3><a href="/help" data-route="/help">'+t("support")+'</a><a href="/privacy" data-route="/privacy">'+t("privacy")+'</a><a href="/terms" data-route="/terms">'+t("terms")+'</a><a href="/contacts" data-route="/contacts">'+(state.lang==="en"?"Contacts":"Контакты")+'</a></div></div><div class="footer-bottom"><span>© 2026 · '+t("brand")+'</span><span>'+t("madeFor")+'</span></div></div></footer>';
}
function pageShell(content,withFooter=true){
 return '<div class="container page">'+content+'</div>'+(withFooter?footer():"");
}
function pageHead(eyebrow,title,desc,actions=""){
 return '<div class="page-head"><div><div class="eyebrow">'+eyebrow+'</div><h1>'+title+'</h1>'+(desc?'<p class="lead">'+desc+'</p>':"")+'</div>'+(actions?'<div class="toolbar">'+actions+'</div>':"")+'</div>';
}
function eventDateParts(e){
 const d=e.event_date||e.date||"";
 const parsed=d?new Date(d+"T00:00:00"):null;
 const valid=parsed&&!Number.isNaN(parsed.getTime());
 return {date:d,day:valid?String(parsed.getDate()).padStart(2,"0"):"",month:valid?parsed.toLocaleDateString(state.lang==="ru"?"ru-RU":"en-US",{month:"short"}).toUpperCase():""};
}

const eventTimeFormatters=new Map();
function eventTimestamp(event){
 const date=String(event?.event_date||event?.date||"").slice(0,10);
 const time=String(event?.time||"23:59").slice(0,5);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time))return NaN;
 const [year,month,day]=date.split("-").map(Number),[hour,minute]=time.split(":").map(Number);
 const zone=String(event?.timezone||"Europe/Moscow"),guess=Date.UTC(year,month-1,day,hour,minute);
 try{
  let formatter=eventTimeFormatters.get(zone);
  if(!formatter){formatter=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});eventTimeFormatters.set(zone,formatter);}
  const values=Object.fromEntries(formatter.formatToParts(new Date(guess)).map(part=>[part.type,part.value]));
  const represented=Date.UTC(Number(values.year),Number(values.month)-1,Number(values.day),Number(values.hour)%24,Number(values.minute));
  return guess-(represented-guess);
 }catch{return Date.parse(date+"T"+time+":00+03:00");}
}
function eventIsPast(event){const timestamp=eventTimestamp(event);return Number.isFinite(timestamp)&&timestamp<Date.now();}

function eventCard(e){
 const parts=eventDateParts(e),title=local(e.name),desc=local(e.desc);
 const past=eventIsPast(e),status=past?'<span class="event-status is-closed">'+(state.lang==="en"?"Completed":"Завершено")+'</span>':e.registration_open===true?'<span class="event-status is-open">'+(state.lang==="en"?"Registration open":"Регистрация открыта")+'</span>':e.registration_open===false?'<span class="event-status is-closed">'+t("closed")+'</span>':'<span class="event-status">'+t("event")+'</span>';
 return '<article class="event-card"><div class="event-card-art"'+(e.cover_image_url?' style="background-image:linear-gradient(180deg,rgba(8,18,30,.08),rgba(8,18,30,.45)),url('+safeText(e.cover_image_url)+');background-size:cover;background-position:center"':'')+'><div class="event-date"><span>'+safeText(parts.month||"")+'</span><strong>'+safeText(parts.day||"—")+'</strong></div>'+(e.cover_image_url?"":'<div class="event-art-mark" aria-hidden="true">05</div>')+status+'</div><div class="event-body"><div class="event-meta-line"><span>'+safeText(parts.date||"")+(e.time?" · "+safeText(e.time):"")+'</span>'+(e.venue?'<span>'+safeText(e.venue)+'</span>':"")+'</div><h3>'+safeText(title)+'</h3><p>'+safeText(desc)+'</p><div class="event-bottom"><span>'+safeText(e.category||t("community"))+'</span><a class="action-link" href="'+localizedPath(eventPath(e))+'" data-route="'+eventPath(e)+'">'+(state.lang==="en"?"Discover event":"Подробнее")+' ↗</a></div></div></article>';
}
function eventById(id){return events.find(e=>String(e.id)===String(id));}
function eventSlug(value){
 const map={а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"zh",з:"z",и:"i",й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"kh",ц:"ts",ч:"ch",ш:"sh",щ:"shch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya"};
 const source=Array.from(String(value||"").toLowerCase()).map(char=>map[char]??char).join("");
 return source.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,64).replace(/-+$/g,"")||"event";
}
function eventPath(event){
 if(!event)return "/events";
 const id=String(event.id??"").replace(/[^0-9]/g,"");
 const name=event.title_en||(typeof event.name==="object"?event.name.en:event.name)||event.title_ru||"event";
 return "/events/"+id+"-"+eventSlug(name);
}
function eventIdFromRoute(path){
 const segment=String(path||"").split("/")[2]||"";
 return (segment.match(/^\d+/)||[])[0]||segment;
}
function updateSeoMetadata(path){
 const eventAction=/\/(?:register|community)$/.test(path);
 const event=path.startsWith("/events/")?eventById(eventIdFromRoute(path)):null,ru=state.lang==="ru";
 const titleMap=ru?{
  "/":"События и сообщество общежития № 5 КГМУ","/events":"Мероприятия общежития № 5 КГМУ — EventHub",
  "/calendar":"Календарь мероприятий общежития № 5 КГМУ","/about":"Об EventHub — общежитие № 5 КГМУ",
  "/announcements":"Объявления EventHub — КГМУ","/contacts":"Контакты EventHub — КГМУ",
  "/volunteer":"Волонтёрство в общежитии № 5 КГМУ"
 }:{
  "/":"KSMU Hostel 5 Kazan — Events & Student Community","/events":"Events at KSMU Hostel 5 — EventHub",
  "/calendar":"KSMU Hostel 5 Event Calendar — EventHub","/about":"About EventHub — KSMU Hostel 5 Community",
  "/announcements":"EventHub Announcements — KSMU Hostel 5","/contacts":"Contact EventHub — KSMU Hostel 5",
  "/volunteer":"Volunteer at KSMU Hostel 5 — EventHub"
 };
 const title=event?(local(event.name)+" — KSMU Hostel 5 | EventHub"):(titleMap[path]||"EventHub — KSMU Hostel 5");
 const description=event?(local(event.desc)||title):(ru?"Открывайте мероприятия и знакомьтесь с сообществом общежития № 5 Казанского государственного медицинского университета.":"Discover public events and student community at KSMU Hostel 5 in Kazan, Russia.");
 const indexable=!!event&&!eventAction||["/","/events","/calendar","/announcements","/about","/contacts","/volunteer"].includes(path);
 const canonicalRoute=event?eventPath(event):(eventAction?path.replace(/\/(?:register|community)$/,""):path);
 if(event&&!eventAction&&path!==eventPath(event)){const query=routeSearch();history.replaceState(null,"",localizedPath(eventPath(event),state.lang)+(query?"?"+query:""));}
 const canonicalPath=localizedPath(canonicalRoute,state.lang);
 const canonicalUrl=location.origin+(canonicalPath==="/ru/"?"/ru/":canonicalPath==="/"?"/":canonicalPath.replace(/\/+$/,"")+"/");
 document.title=title;
 const setMeta=(attr,name,value)=>{
  let node=document.querySelector("meta["+attr+"='"+name+"']");
  if(!node){node=document.createElement("meta");node.setAttribute(attr,name);document.head.appendChild(node);}
  node.setAttribute("content",String(value||""));
 };
 setMeta("name","description",description);setMeta("name","robots",indexable?"index,follow,max-image-preview:large":"noindex,nofollow");
 setMeta("property","og:title",title);setMeta("property","og:description",description);setMeta("property","og:url",canonicalUrl);setMeta("property","og:locale",ru?"ru_RU":"en_US");
 setMeta("name","twitter:title",title);setMeta("name","twitter:description",description);
 const image=event?location.origin+"/assets/seo/events/event-"+String(event.id).replace(/[^0-9]/g,"")+".png":location.origin+"/assets/seo/eventhub-social-card.png";
 setMeta("property","og:image",image);setMeta("name","twitter:image",image);
 let canonical=document.querySelector('link[rel="canonical"]');
 if(!canonical){canonical=document.createElement("link");canonical.rel="canonical";document.head.appendChild(canonical);}
 canonical.href=canonicalUrl;
 if(indexable){
  const setAlternate=(language,url)=>{
   let node=document.querySelector('link[rel="alternate"][hreflang="'+language+'"]');
   if(!node){node=document.createElement("link");node.rel="alternate";node.hreflang=language;document.head.appendChild(node);}
   node.href=url;
  };
  const enUrl=location.origin+localizedPath(canonicalRoute,"en").replace(/\/?$/,"/");
  const ruUrl=location.origin+localizedPath(canonicalRoute,"ru").replace(/\/?$/,"/");
  setAlternate("en",enUrl);setAlternate("ru",ruUrl);setAlternate("x-default",enUrl);
 }else document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(node=>node.remove());
 setMeta("property","og:image:alt",title);
 setMeta("property","og:site_name","EventHub — KSMU Hostel 5");
}

function winterSeasonActive(now){const d=now||new Date();const m=d.getMonth()+1,day=d.getDate();return (m===12&&day>=15)||(m===1&&day<=15);}
function winterSnowAllowed(path){if(path==="/"||path==="/events"||path.startsWith("/events/")||path==="/about"||path==="/calendar"||path==="/announcements"||path==="/terms"||path==="/privacy"||path==="/contacts"||path.startsWith("/verify/"))return true;return false;}
function renderHome(){
 const upcoming=events.filter(event=>!!event.event_date&&!eventIsPast(event));const cards=upcoming.slice(0,3).map(eventCard).join("");
 const empty=eventsLoadState==="loading"?(state.lang==="en"?"Finding the next moments…":"Ищем ближайшие события…"):eventsLoadState==="error"?(state.lang==="en"?"The event calendar is temporarily unavailable. Please try again shortly.":"Календарь событий временно недоступен. Попробуйте позже."):(state.lang==="en"?"No upcoming events right now. Browse the full event calendar.":"Сейчас нет предстоящих событий. Посмотрите полный календарь.");
 const en=state.lang==="en";
 const eventSection='<section class="container section home-events"><div class="section-head"><div><div class="eyebrow">'+(en?"THE HOSTEL 5 CALENDAR":"КАЛЕНДАРЬ ОБЩЕЖИТИЯ № 5")+'</div><h2>'+(en?"A little something to look forward to.":"То, чего стоит ждать.")+'</h2><p>'+(en?"Find a gathering, discover a new interest or meet someone new.":"Найдите встречу по интересам, откройте новое или познакомьтесь.")+'</p></div><a class="text-link" href="/events" data-route="/events">'+(en?"Explore all events":"Все события")+' ↗</a></div><div class="event-grid">'+(cards||(eventsLoadState==="error"?'<div class="home-empty home-notice" role="status"><span class="home-empty-mark" aria-hidden="true">!</span><div><b>'+safeText(empty)+'</b><p>'+(en?"Check your connection or try again in a moment.":"Проверьте подключение или попробуйте ещё раз через минуту.")+'</p></div><button class="btn btn-ghost btn-small" type="button" data-action="retry-events">'+(en?"Try again":"Повторить")+'</button></div>':'<div class="home-empty"><span class="home-empty-mark">05</span><div><b>'+safeText(empty)+'</b><p>'+(en?"Published events will appear here with their date, place and registration details.":"Здесь появятся опубликованные события с датой, местом и условиями участия.")+'</p></div><a class="text-link" href="/events" data-route="/events">'+(en?"Browse all events":"Все события")+' ↗</a></div>'))+'</div></section>';
 const values='<section class="container section home-values"><div class="section-head"><div><div class="eyebrow">'+(en?"MORE THAN A PLACE TO STAY":"БОЛЬШЕ, ЧЕМ ПРОСТО МЕСТО")+'</div><h2>'+(en?"The best part is who you share it with.":"Главное — люди рядом.")+'</h2><p>'+(en?"A small community can make room for big ideas, good conversations and lasting memories.":"Даже небольшое сообщество открывает пространство для больших идей, тёплых разговоров и воспоминаний.")+'</p></div></div><div class="value-grid"><article class="value-card"><span>01</span><div class="value-symbol">✳</div><h3>'+(en?"Find your people":"Свои люди")+'</h3><p>'+(en?"Meet neighbours, share interests and feel part of something.":"Знакомьтесь, находите общие интересы и становитесь частью сообщества.")+'</p></article><article class="value-card"><span>02</span><div class="value-symbol">↗</div><h3>'+(en?"Try something new":"Новое рядом")+'</h3><p>'+(en?"From relaxed meetups to ideas worth bringing to life.":"От уютных встреч до идей, которые хочется воплотить.")+'</p></article><article class="value-card"><span>03</span><div class="value-symbol">⌁</div><h3>'+(en?"Make it memorable":"Моменты вместе")+'</h3><p>'+(en?"The moments you remember often start with simply showing up.":"Яркие воспоминания часто начинаются с простого шага — прийти.")+'</p></article></div></section>';
 const community=announcements.length?'<section class="container section home-community"><div class="section-head"><div><div class="eyebrow">'+t("community")+'</div><h2>'+t("announcementsTitle")+'</h2><p>'+t("announcementText")+'</p></div><a class="text-link" href="/announcements" data-route="/announcements">'+t("seeAll")+' ↗</a></div><div class="split equal">'+announcements.slice(0,2).map(announcementCard).join("")+'</div></section>':"";
 return '<div class="home-wrap"><section class="container hero hero-premium"><div class="hero-copy"><div class="hero-kicker"><span class="hero-kicker-dot"></span>'+(en?"KAZAN · KSMU HOSTEL 5":"КАЗАНЬ · ОБЩЕЖИТИЕ № 5 КГМУ")+'</div>'+(winterSeasonActive()?'<p class="winter-greeting"><span class="winter-greeting-mark" aria-hidden="true">✦</span>'+(en?"Happy New Year and Merry Christmas!":"С Новым годом и Рождеством!")+'<small>'+(en?"From the Hostel 5 student council":"От студенческого совета общежития № 5")+'</small></p>':'')+'<h1>'+(en?'KSMU Hostel 5 <em>Events &amp; Student Community</em>':'КГМУ: <em>события и сообщество</em> общежития № 5')+'</h1><p class="hero-tagline">'+(en?'Good things happen when we come together.':'Лучшее случается, когда мы вместе.')+'</p><p class="lead">'+(en?"Discover the people, gatherings and ideas that make Hostel 5 feel like home at Kazan State Medical University. Your next favourite moment could be just around the corner.":"Открывайте людей, встречи и идеи, благодаря которым общежитие № 5 Казанского государственного медицинского университета становится домом. Возможно, ваше следующее яркое событие уже близко.")+'</p><div class="hero-actions"><a class="btn btn-primary" href="/events" data-route="/events">'+(en?"Explore events":"Смотреть события")+' <span>↗</span></a><a class="btn btn-quiet" href="/about" data-route="/about">'+(en?"Our community":"О нашем сообществе")+'</a></div><div class="hero-footnote"><span class="hero-footnote-line"></span>'+(en?"A shared space for the Hostel 5 community":"Пространство для сообщества общежития № 5")+'</div></div><div class="hero-art hero-art-premium hero-art-photo" aria-label="KSMU Hostel 5 building photograph"><img class="hero-building-image" src="/assets/hostel5-building.webp" alt="KSMU Hostel 5 residential building at dusk" width="320" height="320" loading="lazy" fetchpriority="low" decoding="async">'+(winterSeasonActive()?'<span class="hero-snow" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="hero-shimmer" aria-hidden="true"></span>':'')+'<div class="hero-photo-caption"><span>KSMU HOSTEL 5</span><b>'+(en?"A place to belong.":"Место, где свои.")+'</b></div></div></section>'+eventSection+values+community+'<section class="container section home-cta"><div class="home-cta-inner"><div><div class="eyebrow">'+(en?"COME AS YOU ARE":"БУДЬТЕ СОБОЙ")+'</div><h2>'+(en?"There’s a place for you here.":"Здесь есть место для вас.")+'</h2><p>'+(en?"Start with an event. Stay for the people.":"Начните с события. Останьтесь ради людей.")+'</p></div><a class="btn btn-primary" href="/signup" data-route="/signup">'+(en?"Join the community":"Присоединиться")+' ↗</a></div></section></div>'+footer();
}
function filteredPublicEvents(){
 const query=String(state.query||"").trim().toLowerCase();
 const category=String(state.category||"All").trim().toLowerCase();
 const dateMode=String(state.eventDateFilter||"all");
 const availability=String(state.eventAvailabilityFilter||"all");
 return events.filter(event=>{
  const haystack=[local(event.name),local(event.desc),event.venue,event.category].join(" ").toLowerCase();
  const matchesQuery=!query||haystack.includes(query);
  const rawCategory=String(event.category||"").trim().toLowerCase();
  const eventCategory=["social","sports","cultural","workshops","academic","other"].includes(rawCategory)?rawCategory:"other";
  const matchesCategory=category==="all"||eventCategory===category;
  const eventDate=String(event.event_date||"").slice(0,10);
  const past=eventIsPast(event),matchesDate=dateMode==="all"||(dateMode==="upcoming"&&!!eventDate&&!past)||(dateMode==="past"&&!!eventDate&&past);
  const matchesAvailability=availability==="all"||(availability==="open"&&!past&&event.registration_open===true)||(availability==="closed"&&(past||event.registration_open===false));
  return matchesQuery&&matchesCategory&&matchesDate&&matchesAvailability;
 });
}
function eventResultsEmptyMessage(){
 if(eventsLoadState==="loading")return state.lang==="en"?"Loading published events…":"Загрузка опубликованных событий…";
 if(eventsLoadState==="error")return state.lang==="en"?"The event catalogue is temporarily unavailable. Please try again later.":"Афиша временно недоступна. Попробуйте позже.";
 return state.lang==="en"?"No published events match the selected filters.":"Опубликованных событий по выбранным фильтрам не найдено.";
}
function renderEventResults(list){
 if(!list.length&&eventsLoadState==="error"){const en=state.lang!=="ru";return '<div class="empty" style="grid-column:1/-1"><b>'+safeText(eventResultsEmptyMessage())+'</b><p>'+(en?"Check your connection or try again in a moment.":"Проверьте подключение или попробуйте ещё раз через минуту.")+'</p><button class="btn btn-ghost btn-small" type="button" data-action="retry-events">'+(en?"Try again":"Повторить")+'</button></div>';}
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
  '<div id="help-articles" class="stack">'+cards+'</div><p id="help-empty" class="notice" hidden>'+(en?"No articles match your search.":"По вашему запросу ничего не найдено.")+'</p>'+
  '<section class="section" id="help-support"><div class="eyebrow">'+(en?"SUPPORT":"ПОДДЕРЖКА")+'</div><h3>'+(en?"Contact the student council":"Свяжитесь со студенческим советом")+'</h3>'+
  (state.account?'<p class="muted">'+(en?"You are signed in. Open your support requests in My hub to start a request and follow the replies.":"Вы вошли в аккаунт. Откройте обращения в личном кабинете, чтобы создать запрос и следить за ответами.")+'</p><div class="toolbar"><a class="btn btn-primary" href="/me/support" data-route="/me/support">'+(en?"Open my support requests":"Открыть мои обращения")+'</a></div>'
   :'<p class="muted">'+(en?"You do not need an account to write to the Hostel 5 student council. Send your question below and keep the reference number we show after sending.":"Аккаунт не нужен, чтобы написать студенческому совету общежития № 5. Отправьте вопрос ниже и сохраните номер обращения.")+'</p>'+
    '<form class="glass panel" data-form="guest-support-create"><div class="field-row"><div class="field"><label for="guest-support-name">'+(en?"Your name":"Ваше имя")+'</label><input id="guest-support-name" class="input" name="fullName" required minlength="2" maxlength="120" autocomplete="name"></div><div class="field"><label for="guest-support-email">'+(en?"Email for the reply":"Эл. почта для ответа")+'</label><input id="guest-support-email" class="input" type="email" name="email" required maxlength="254" autocomplete="email"></div></div>'+
    '<div class="field-row"><div class="field"><label for="guest-support-subject">'+(en?"Subject":"Тема")+'</label><input id="guest-support-subject" class="input" name="subject" required minlength="5" maxlength="160"></div><div class="field"><label for="guest-support-category">'+(en?"Category":"Категория")+'</label><select id="guest-support-category" class="select" name="category">'+(en?'<option value="other">General</option><option value="account">Account</option><option value="registration">Registration</option><option value="ticket">Tickets</option><option value="attendance">Attendance</option><option value="event">Event</option><option value="privacy">Privacy</option><option value="technical">Technical issue</option>':'<option value="other">Общий вопрос</option><option value="account">Аккаунт</option><option value="registration">Регистрация</option><option value="ticket">Билеты</option><option value="attendance">Посещение</option><option value="event">Событие</option><option value="privacy">Конфиденциальность</option><option value="technical">Техническая проблема</option>')+'</select></div></div>'+
    '<div class="field"><label for="guest-support-message">'+(en?"Message":"Сообщение")+'</label><textarea id="guest-support-message" class="textarea" name="message" minlength="10" maxlength="5000" rows="5" required></textarea></div>'+
    '<input type="text" name="website" value="" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'+turnstileWidget()+
    '<p class="tiny">'+(en?"We use your name and email only to answer this request. Requests are kept for 1 year. Do not send passwords or payment-card data.":"Имя и почта нужны только для ответа на обращение. Обращения хранятся 1 год. Не отправляйте пароли и данные банковских карт.")+'</p>'+
    '<button class="btn btn-primary" type="submit">'+(en?"Send request":"Отправить обращение")+'</button><div id="guest-support-result" role="status" aria-live="polite"></div></form>')+'</section>');
}
function renderAbout(){
 const en=state.lang==="en";
 const links=[["/events","Events","События"],["/help","Help and support","Помощь и поддержка"],["/privacy","Privacy policy","Политика конфиденциальности"],["/terms","Terms of use","Правила пользования"]];
 return pageShell('<div class="hero" style="padding-top:10px"><div><div class="eyebrow">'+t("about")+'</div><h1>'+t("aboutTitle")+'</h1><p class="lead">'+t("aboutText")+'</p><div class="hero-actions" style="margin-top:22px"><a class="btn btn-primary" href="/events" data-route="/events">'+t("explore")+' ↗</a><a class="btn btn-quiet" href="/help" data-route="/help">'+(en?"Help and support":"Помощь и поддержка")+'</a></div></div><div class="about-building-wrap"><img class="about-building" src="/assets/hostel5-building.webp" alt="KSMU Hostel 5 residential building" loading="lazy" decoding="async"></div></div><section class="section"><div class="eyebrow">'+t("values")+'</div><div class="event-grid" style="margin-top:18px">'+[['✧','valueOne','valueOneText'],['◎','valueTwo','valueTwoText'],['✦','valueThree','valueThreeText']].map(x=>'<article class="glass panel"><div class="stat-icon" style="margin-bottom:16px">'+x[0]+'</div><h3>'+t(x[1])+'</h3><p class="muted">'+t(x[2])+'</p></article>').join("")+'</div></section><section class="section"><div class="glass panel"><h3>'+(en?"Who runs EventHub":"Кто ведёт EventHub")+'</h3><p class="muted">'+(en?"EventHub is run by the Hostel 5 student council at KSMU (Kazan). The council plans and runs the events on this site. EventHub is not an official KSMU information system.":"EventHub ведёт студенческий совет общежития № 5 КГМУ (Казань). Совет планирует и проводит события на сайте. EventHub не является официальной информационной системой КГМУ.")+'</p><div class="toolbar" style="margin-top:14px">'+links.map(x=>'<a class="btn btn-ghost btn-small" href="'+localizedPath(x[0])+'" data-route="'+x[0]+'">'+(en?x[1]:x[2])+'</a>').join("")+'</div></div></section>');
}
function renderCalendar(){
 const dates=events.filter(event=>!!event.event_date&&!eventIsPast(event)).slice().sort((a,b)=>(a.event_date||"").localeCompare(b.event_date||""));
 return pageShell(pageHead(t("calendar").toUpperCase(),t("calendarTitle"),t("calendarText"))+'<div class="glass panel"><div class="section-head"><h3>'+t("upcomingTitle")+'</h3></div><div class="stack">'+(dates.length?dates.map(e=>{const p=eventDateParts(e);return '<div class="list-item"><div class="avatar">'+safeText(p.day||"•")+'</div><div class="list-main"><b>'+safeText(local(e.name))+'</b><span>'+safeText(e.event_date||"")+' · '+safeText(e.time||"")+' · '+safeText(e.venue||"")+'</span></div><button class="action-link" data-action="open-event" data-id="'+safeText(e.id)+'">'+t("view")+' →</button></div>';}).join(""):'<div class="empty">'+(eventsLoadState==="loading"?(state.lang==="en"?"Loading events…":"Загрузка событий…"):(state.lang==="en"?"No published events yet.":"Пока нет опубликованных событий."))+'</div>')+'</div></div>');
}
function detailRow(icon,label,value){return '<div class="list-item"><div class="avatar">'+icon+'</div><div class="list-main"><span>'+label+'</span><b>'+safeText(value)+'</b></div></div>';}
function roleTitle(role,path){
 const publicTitles={"/":"Home","/events":"events","/calendar":"calendar","/announcements":"news","/about":"about","/help":"help","/terms":"terms","/privacy":"privacy","/contacts":"contact","/login":"signIn","/signup":"createAccount","/forgot-password":"forgotTitle"};
 if(path in publicTitles)return t(publicTitles[path]);
 if(path==="/volunteer"&&role==="guest")return t("volunteer");
 if(role==="guest"&&path.startsWith("/me/pass/"))return t("myPass");
 const all={guest:{"/me":"dashboard","/me/registrations":"registrations","/me/pass":"myPass","/me/certificates":"certificates","/me/payments":"payments","/me/notifications":"notifications","/me/profile":"profile","/me/feedback":"feedback"},volunteer:{"/volunteer":"volunteerHome","/volunteer/scan":"scanner","/volunteer/attendance":"attendance"},admin:{"/admin":"adminHome","/admin/control-centre":"Super Admin Control Centre","/admin/events":"manageEvents","/admin/events/new":"eventEditor","/admin/registrations":"adminRegistrations","/admin/tickets":"tickets","/admin/team":"team","/admin/community":"community","/admin/scan":"scanner","/admin/stations":"stations","/admin/payments":"adminPayments","/admin/communications":"communications","/admin/media":"media","/admin/pass-templates":"Pass templates","/admin/email-templates":"Email templates","/admin/certificates":"certificates","/admin/feedback":"adminFeedback","/admin/analytics":"analytics","/admin/settings":"settings","/admin/storage":"Storage & backups"}};
 return t(((all[role]||{})[path])||"workspace");
}
function statCard(label,value,foot,icon){
 return '<article class="stat glass"><div style="display:flex;justify-content:space-between;align-items:center"><span class="stat-label">'+label+'</span><span class="stat-icon">'+icon+'</span></div><div class="stat-value">'+value+'</div><div class="stat-foot">'+foot+'</div></article>';
}
function table(headers,rows){
 return '<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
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
  ?'<a class="btn btn-primary" href="/login" data-route="/login">'+(en?"Sign in":"Войти")+'</a>'
  :'<a class="btn btn-primary" href="/" data-route="/">'+t("goHome")+'</a>';
 return pageShell('<div class="glass panel" style="max-width:620px;margin:40px auto;text-align:center;padding:32px"><div style="font-size:42px;margin-bottom:16px">◈</div><div class="eyebrow" style="justify-content:center">KSMU HOSTEL 5 · EVENTHUB</div><h2>'+item[0]+'</h2><p class="lead" style="margin:0 auto 21px">'+item[1]+'</p><div class="toolbar" style="justify-content:center">'+action+' <a class="btn btn-ghost" href="/" data-route="/">'+t("goHome")+'</a></div></div>');
}
function toast(message){
 const stack=$("#toast-stack");if(!stack)return;
 const item=document.createElement("div");item.className="toast";item.textContent=message;stack.appendChild(item);
 window.setTimeout(()=>item.remove(),4300);
}
function pwaBannerIcon(){
 const icon=document.createElement("img");icon.className="pwa-banner-icon";icon.src="/assets/pwa-icon-192.png";icon.alt="";icon.width=40;icon.height=40;icon.decoding="async";
 // Local preview builds may not have the generated PNG icons yet.
 icon.addEventListener("error",()=>{icon.src="/assets/hostel5-mark.svg";},{once:true});
 return icon;
}
function ensurePwaBanners(){
 if(!document.getElementById("pwa-offline-banner")){
  const banner=document.createElement("div");banner.id="pwa-offline-banner";banner.className="pwa-banner pwa-banner-offline";banner.setAttribute("role","status");banner.setAttribute("aria-live","polite");
  const text=document.createElement("span");text.className="pwa-banner-text";text.dataset.pwaText="offline";text.textContent=state.lang==="ru"?"Нет подключения к интернету. Некоторые функции недоступны.":"You're offline. Some features may be unavailable.";
  banner.append(pwaBannerIcon(),text);document.body.appendChild(banner);
 }
 if(!document.getElementById("pwa-install-banner")){
  const banner=document.createElement("div");banner.id="pwa-install-banner";banner.className="pwa-banner pwa-banner-install";banner.setAttribute("role","status");banner.setAttribute("aria-live","polite");
  const text=document.createElement("span");text.className="pwa-banner-text";text.dataset.pwaText="install";text.textContent=state.lang==="ru"?"Установите EventHub на устройство для быстрого доступа.":"Install EventHub for quick access.";
  const actions=document.createElement("div");actions.className="pwa-banner-actions";
  const installBtn=document.createElement("button");installBtn.type="button";installBtn.className="pwa-banner-primary";installBtn.dataset.pwaInstall="";installBtn.textContent=state.lang==="ru"?"Установить":"Install";
  installBtn.addEventListener("click",async()=>{const prompt=state.pwaInstallPrompt;if(!prompt)return;try{prompt.prompt();await prompt.userChoice;}catch{}state.pwaInstallPrompt=null;updatePwaBanners();});
  const dismissBtn=document.createElement("button");dismissBtn.type="button";dismissBtn.className="pwa-banner-close";dismissBtn.dataset.pwaDismiss="";dismissBtn.textContent="×";dismissBtn.setAttribute("aria-label",state.lang==="ru"?"Скрыть предложение установки":"Dismiss install suggestion");
  dismissBtn.addEventListener("click",()=>{state.pwaInstallDismissed=true;if(!state.pwaInstallPrompt){state.pwaIosHintDismissed=true;try{localStorage.setItem("hostel5-ios-install-dismissed","1");}catch{}}updatePwaBanners();});
  actions.append(installBtn,dismissBtn);banner.append(pwaBannerIcon(),text,actions);document.body.appendChild(banner);
 }
}
function isMobileViewport(){try{return window.matchMedia("(max-width: 820px)").matches;}catch{return window.innerWidth<=820;}}
function isIOSDevice(){return /iphone|ipad|ipod/i.test(navigator.userAgent||"")||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);}
function isStandalonePwa(){try{return window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;}catch{return false;}}
let offlineProbeSeq=0,offlineProbeTimer=0;
function setOfflineBannerVisible(visible){
 const banner=document.getElementById("pwa-offline-banner");if(!banner)return;
 banner.classList.toggle("is-visible",!!visible);
}
function probeSiteReachable(){
 const controller=typeof AbortController!=="undefined"?new AbortController():null;
 const timer=controller?window.setTimeout(()=>{try{controller.abort();}catch{}},5000):0;
 const options={method:"GET",cache:"no-store",priority:"low"};if(controller)options.signal=controller.signal;
 return fetch(EVENTHUB_WEB_API+"/health?probe="+Date.now(),options)
  .then(response=>!!response.ok)
  .catch(()=>false)
  .finally(()=>{if(timer)window.clearTimeout(timer);});
}
async function refreshOfflineBanner(){
 if(!document.getElementById("pwa-offline-banner"))return;
 const seq=++offlineProbeSeq;
 if(offlineProbeTimer){window.clearTimeout(offlineProbeTimer);offlineProbeTimer=0;}
 const reachable=await probeSiteReachable();
 if(seq!==offlineProbeSeq)return;
 setOfflineBannerVisible(!reachable);
 if(!reachable)offlineProbeTimer=window.setTimeout(()=>{offlineProbeTimer=0;refreshOfflineBanner();},15000);
}
function scheduleOfflineProbe(){
 const run=()=>refreshOfflineBanner();
 if(typeof window.requestIdleCallback==="function")window.requestIdleCallback(run,{timeout:2000});
 else window.setTimeout(run,500);
}
function updatePwaBanners(){
 ensurePwaBanners();
 const ru=state.lang==="ru";
 const offlineBanner=document.getElementById("pwa-offline-banner");
 if(offlineBanner){const text=offlineBanner.querySelector('[data-pwa-text="offline"]');if(text)text.textContent=ru?"Нет подключения к интернету. Некоторые функции недоступны.":"You're offline. Some features may be unavailable.";}
 const installBanner=document.getElementById("pwa-install-banner");
 if(installBanner){
  const standalone=isStandalonePwa(),mobile=isMobileViewport();
  const showNative=!!state.pwaInstallPrompt&&!state.pwaInstallDismissed&&!standalone&&navigator.onLine&&mobile;
  // iOS Safari has no install prompt. Show the Share > Add to Home Screen hint instead.
  const showIos=!showNative&&isIOSDevice()&&!standalone&&!state.pwaIosHintDismissed&&navigator.onLine&&mobile;
  installBanner.classList.toggle("is-visible",showNative||showIos);
  const text=installBanner.querySelector('[data-pwa-text="install"]');
  if(text)text.textContent=showIos?(ru?"Установите EventHub: нажмите «Поделиться», затем «На экран «Домой»».":"Install EventHub: tap Share, then Add to Home Screen."):(ru?"Установите EventHub на устройство для быстрого доступа.":"Install EventHub for quick access.");
  const installBtn=installBanner.querySelector("[data-pwa-install]");
  if(installBtn){installBtn.hidden=showIos;installBtn.textContent=ru?"Установить":"Install";}
  const dismissBtn=installBanner.querySelector("[data-pwa-dismiss]");
  if(dismissBtn)dismissBtn.setAttribute("aria-label",ru?"Скрыть предложение установки":"Dismiss install suggestion");
 }
}
let modalPreviousFocus=null;
function modalFocusable(){return [...document.querySelectorAll('#modal-root .modal a[href],#modal-root .modal button:not([disabled]),#modal-root .modal input:not([disabled]):not([type="hidden"]),#modal-root .modal select:not([disabled]),#modal-root .modal textarea:not([disabled]),#modal-root .modal [tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length>0);}
function openModal(title,body){
 modalPreviousFocus=document.activeElement;
 $("#modal-root").innerHTML='<div class="modal-backdrop" data-action="close-modal"><section class="modal" role="dialog" aria-modal="true" aria-label="'+safeText(title)+'"><div class="modal-head"><div><div class="eyebrow">'+t("brand")+'</div><h3>'+safeText(title)+'</h3></div><button class="modal-x" data-action="close-modal" aria-label="Close">×</button></div>'+body+'</section></div>';
 const field=$("#modal-root .modal input:not([type=hidden]):not([disabled]), #modal-root .modal select:not([disabled]), #modal-root .modal textarea:not([disabled])");
 const target=field||$("#modal-root .modal-x");
 if(target&&target.focus)target.focus();
}
function openInviteModal(){
 openModal(t("invite"),'<form data-form="invite"><div class="field"><label>'+t("email")+'</label><input class="input" type="email" name="email" required></div><div class="field"><label>'+t("tableRole")+'</label><select class="select"><option>'+t("volunteer")+'</option><option>'+t("organizer")+'</option></select></div><div class="field"><label>'+t("event")+'</label><select class="select">'+events.map(e=>'<option>'+safeText(local(e.name))+'</option>').join("")+'</select></div><button class="btn btn-primary" type="submit">'+t("invite")+'</button></form><div class="notice warning" style="margin-top:15px">'+t("demoOnly")+'</div>');
}
function openStationModal(){
 openModal(t("addStation"),'<form data-form="station"><div class="field"><label>'+t("tableName")+'</label><input class="input" required placeholder="North entrance"></div><div class="field"><label>'+t("event")+'</label><select class="select">'+events.map(e=>'<option>'+safeText(local(e.name))+'</option>').join("")+'</select></div><button class="btn btn-primary" type="submit">'+t("create")+'</button></form><div class="notice warning" style="margin-top:15px">'+t("demoOnly")+'</div>');
}
function closeModal(){const root=$("#modal-root");const wasOpen=!!(root&&root.innerHTML);if(root)root.innerHTML="";if(wasOpen&&modalPreviousFocus&&document.contains(modalPreviousFocus)){try{modalPreviousFocus.focus();}catch{}}modalPreviousFocus=null;}
function stopCamera(){
 state.cameraRequestId=(state.cameraRequestId||0)+1;
 state.cameraStarting=false;
 state.cameraLoop=false;
 if(state.cameraStream){state.cameraStream.getTracks().forEach(track=>track.stop());state.cameraStream=null;}
 const video=$("#camera-video");if(video)video.srcObject=null;
 const note=$("#camera-note");if(note)note.textContent=state.lang==="en"?"Camera stopped.":"Камера остановлена.";
}
function authNotice(message,kind="success"){
 const card=$(".auth-card");if(!card)return;
 let node=card.querySelector("[data-auth-result]");if(!node){node=document.createElement("div");node.dataset.authResult="true";card.insertBefore(node,card.children[2]||null);}
 node.className="notice "+(kind==="error"?"warning":"success");node.textContent=message;
}
function setLanguage(){
 const next=state.lang==="en"?"ru":"en",route=currentRoute(),query=routeSearch();
 state.lang=next;savePref("hostel5-lang",state.lang);
 history.pushState(null,"",localizedPath(route,next)+(query?"?"+query:""));
 render();ensurePwaBanners();updatePwaBanners();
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
 if(["download-pass","show-qr","close-qr","copy-pass-code","share-pass","add-pass-calendar","refresh-passes","retry-passes","load-pass-template","reset-pass-template","support-attachment-download","notification-read","logout","submit-event-approval","approve-event","reject-event","publish-event","registration-decision","request-recovery","copy-transfer-token","print-certificate","export-analytics","print-analytics"].includes(action))return;
 if(action==="toggle-password"){
  const wrap=actionEl.closest(".auth-pw"),input=wrap?.querySelector("input");if(!input)return;
  const show=input.type==="password";input.type=show?"text":"password";
  const en=state.lang==="en";
  actionEl.textContent=show?(en?"Hide":"Скрыть"):(en?"Show":"Показать");
  actionEl.setAttribute("aria-label",show?(en?"Hide password":"Скрыть пароль"):(en?"Show password":"Показать пароль"));
  actionEl.setAttribute("aria-pressed",show?"true":"false");return;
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
 if(action==="open-event"){state.selectedEvent=actionEl.dataset.id;const event=eventById(state.selectedEvent);go(event?eventPath(event):"/events/"+state.selectedEvent);return;}
 if(action==="load-event-media"){const eventId=$("#event-media-event")?.value||"";if(!eventId)return;state.eventMediaEventId=eventId;state.adminEventMedia=[];state.workspaceLoaded.adminMedia=false;loadWorkspaceData("/admin/media");render();return;}
 if(action==="event-media-cover"){const item=state.adminEventMedia.find(x=>x.id===actionEl.dataset.id);if(!item)return;await apiRequest("/api/admin/event-media/"+encodeURIComponent(item.id),{method:"PATCH",body:{sort_order:Number(item.sort_order||0),is_cover:true,alt_en:item.alt_en,alt_ru:item.alt_ru,caption_en:item.caption_en,caption_ru:item.caption_ru}});state.workspaceLoaded.adminMedia=false;loadWorkspaceData("/admin/media");render();toast("Event cover updated.");return;}
 if(action==="email-template-edit"){const item=state.emailTemplates.find(x=>x.id===actionEl.dataset.id);if(!item)return;state.emailTemplateEditId=item.id;state.emailTemplateDraft={...item};render();return;}
 if(action==="email-template-test"){if(!confirm("Send a sample email to the verified Primary Owner address only?"))return;const result=await apiRequest("/api/admin/email-templates/"+encodeURIComponent(actionEl.dataset.id)+"/test",{method:"POST",body:{}});toast(result.message||"Mail provider accepted the test email. Inbox delivery is not confirmed.");return;}
 if(action==="email-template-publish"){if(!confirm("Publish this bilingual email template version?"))return;await apiRequest("/api/admin/email-templates/"+encodeURIComponent(actionEl.dataset.id)+"/publish",{method:"POST",body:{}});state.workspaceLoaded.emailTemplates=false;loadWorkspaceData("/admin/email-templates");render();toast("Email template published.");return;}
 if(action==="event-media-delete"){const item=state.adminEventMedia.find(x=>x.id===actionEl.dataset.id);if(!item||!confirm("Remove this event photo?"))return;await apiRequest("/api/admin/event-media/"+encodeURIComponent(item.id),{method:"DELETE"});state.workspaceLoaded.adminMedia=false;loadWorkspaceData("/admin/media");render();toast("Event photo removed.");return;}

 if(action==="register-event"){const eventId=actionEl.dataset.id,event=eventById(eventId),route=event?eventPath(event):"/events/"+eventId;if(!sessionToken()){try{sessionStorage.setItem("eventhub-return-to",route+"/register");}catch{}go("/login");}else go(route+"/register");return;}
 if(action==="category-go"){state.category=actionEl.dataset.category;state.query="";go("/events");return;}
 if(action==="filter-category"){state.category=actionEl.dataset.category;render();return;}
 if(action==="clear-filters"){state.category="All";state.query="";state.eventDateFilter="all";state.eventAvailabilityFilter="all";render();return;}
 if(action==="share"){const shareUrl=location.href;const shareTitle=document.title||"EventHub";if(navigator.share){navigator.share({title:shareTitle,url:shareUrl}).catch(()=>{});return;}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(shareUrl).then(()=>toast(state.lang==="en"?"Link copied":"Ссылка скопирована")).catch(()=>toast(shareUrl));}else toast(shareUrl);return;}
 if(action==="calendar-prev"){state.calendarMonth=Math.max(0,state.calendarMonth-1);render();return;}
 if(action==="calendar-next"){state.calendarMonth=Math.min(2,state.calendarMonth+1);render();return;}
 if(action==="fake-action"){toast(t("demoOnly"));return;}
 if(action==="telegram-login"){beginTelegramLogin();return;}
 if(action==="google-login"){beginGoogleLogin();return;}
 if(action==="moderate-community"){actionEl.disabled=true;try{await apiRequest("/api/admin/community/moderate",{method:"POST",body:{itemType:actionEl.dataset.type,itemId:actionEl.dataset.id,status:actionEl.dataset.status}});refreshWorkspaceCache();render();toast("Community moderation updated.");}catch(error){toast(error.message);actionEl.disabled=false;}return;}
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
document.addEventListener("input",ev=>{if(ev.target.closest('form[data-form="pass-template"]'))updatePassTemplatePreview();});
document.addEventListener("change",ev=>{if(ev.target.closest('form[data-form="pass-template"]'))updatePassTemplatePreview();});
// Live EventHub integration. All protected decisions are made by the Cloudflare API.
// Storage acceptance diagnostics use the production Worker; do not cache API responses in the app shell.
const EVENTHUB_WEB_API = "https://api.ksmuhostel5.cc.cd";
Object.assign(state, {
  account: null, roles: [], registrations: [], passes: [], passesError: "",
  adminEvents: [], adminRegistrations: [], adminRoles: [],
  superAdminOverview: null, superAdminUsers: [], superAdminSecurityEvents: [], superAdminIncidents: [], superAdminOperations: null, superAdminSettings: [], superAdminReviews: [],
  volunteerEvents: [], organizerEvents: [], adminSummary: null,
  workspaceLoaded: {}, workspaceLoading: {}, workspaceErrors: {}
});
function turnstileWidget(){return state.publicConfig?.turnstileSiteKey?'<div class="field"><label>Security check</label><div data-turnstile></div><p class="tiny">Protected by Cloudflare Turnstile.</p></div>':"";}
function turnstileToken(){const el=document.querySelector("[data-turnstile]");const id=el?.dataset.widgetId;try{return id&&window.turnstile?window.turnstile.getResponse(id):"";}catch{return "";}}
function mountTurnstile(){if(!state.publicConfig?.turnstileSiteKey||!window.turnstile)return;$$("[data-turnstile]").forEach(el=>{if(el.dataset.widgetId)return;try{el.dataset.widgetId=window.turnstile.render(el,{sitekey:state.publicConfig.turnstileSiteKey});}catch{}});}
function loadTurnstileScript(){if(!state.publicConfig?.turnstileSiteKey||window.turnstile||document.querySelector("script[data-eventhub-turnstile]"))return;const script=document.createElement("script");script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";script.async=true;script.defer=true;script.dataset.eventhubTurnstile="true";script.addEventListener("load",()=>mountTurnstile(),{once:true});document.head.appendChild(script);}
function scanEventsCacheKey(role){return "eventhub-scan-events-v1:"+String(state.account?.id||"anonymous")+":"+role;}
function saveScanEventsCache(role,events){try{localStorage.setItem(scanEventsCacheKey(role),JSON.stringify({events:(events||[]).filter(e=>e&&e.status==="active"&&e.active!==0&&!e.archived_at).map(e=>({id:e.id,name:e.name,title_en:e.title_en,title_ru:e.title_ru,event_date:e.event_date,event_time:e.event_time,venue:e.venue,entry_enabled:e.entry_enabled,proof_storage_enabled:e.proof_storage_enabled,exit_enabled:e.exit_enabled,status:e.status,active:e.active})),savedAt:Date.now()}));}catch{}}
function loadScanEventsCache(role){try{const raw=JSON.parse(localStorage.getItem(scanEventsCacheKey(role))||"null");return Array.isArray(raw?.events)?raw.events:[];}catch{return [];}}
function requestReason(message){const value=window.prompt(message+"\nEnter a short reason (required):","");if(value===null)return null;const reason=String(value).trim().slice(0,300);if(reason.length<2){toast("Enter a short reason.");return null;}return reason;}
function recentScansHtml(){const rows=(state.recentScans||[]).slice(0,8);return rows.length?'<div class="glass panel" style="margin-top:12px"><h3>Recent scans</h3><div class="stack">'+rows.map(item=>'<div class="list-item"><div class="list-main"><b>'+safeText(item.passCode||item.label||"Scan")+'</b><span class="tiny">'+safeText(item.checkpoint||"")+(item.pending?' · Pending sync':'')+'</span></div><span class="tiny">'+displayDateTime(item.at)+'</span></div>').join("")+'</div></div>':"";}
function rejectedScansHtml(){const rows=state.offlineRejectedScans||[];return rows.length?'<div class="glass panel" style="margin-top:12px"><h3>Needs attention</h3><p class="tiny">These saved scans were rejected by the server. Retry or remove them.</p><div class="stack">'+rows.map(item=>'<div class="list-item"><div class="list-main"><b>'+safeText(item.passCode||item.tokenPreview||"Scan")+'</b><span>'+safeText(item.error||"Server rejected this scan.")+'</span><span class="tiny">Checkpoint '+safeText(item.checkpoint||"")+' · '+displayDateTime(item.rejectedAt||item.scannedAt)+'</span></div><div class="toolbar"><button class="btn btn-ghost btn-small" data-action="retry-rejected-scan" data-id="'+safeText(item.clientScanId)+'">Retry</button><button class="btn btn-danger btn-small" data-action="remove-rejected-scan" data-id="'+safeText(item.clientScanId)+'">Remove</button></div></div>').join("")+'</div></div>':"";}
function playScanTone(ok){try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;const ctx=new AudioCtx(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=ok?920:220;osc.type="sine";gain.gain.value=.08;osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.14);setTimeout(()=>ctx.close().catch(()=>{}),300);}catch{}}
function scanFeedback(ok){try{if(navigator.vibrate)navigator.vibrate(ok?80:[120,60,120]);}catch{}playScanTone(ok);}
function stopAttendanceAutoRefresh(){if(state.attendanceRefreshTimer){window.clearInterval(state.attendanceRefreshTimer);state.attendanceRefreshTimer=null;}}
function startAttendanceAutoRefresh(){stopAttendanceAutoRefresh();if(currentRoute()!=="/admin/attendance"||!state.account||!hasWebRole("admin"))return;state.attendanceRefreshTimer=window.setInterval(async()=>{if(currentRoute()!=="/admin/attendance"||document.hidden)return;try{state.workspaceLoaded.adminAttendance=false;await loadWorkspaceData("/admin/attendance");if(currentRoute()==="/admin/attendance"&&!["INPUT","SELECT","TEXTAREA"].includes(document.activeElement?.tagName||""))render();}catch{}},20000);}
function sessionToken(){ try{let token=localStorage.getItem("eventhub-access-token")||"";if(!token){try{token=sessionStorage.getItem("eventhub-access-token")||"";if(token)localStorage.setItem("eventhub-access-token",token);}catch{}}return token;}catch{return "";} }
function consumeReturnTo(){
 try{const path=sessionStorage.getItem("eventhub-return-to")||"";sessionStorage.removeItem("eventhub-return-to");return /^\/events\/[^/]+\/register$/.test(path)||/^\/invite\?token=[A-Za-z0-9_-]{40,60}$/.test(path)?path:"/me";}catch{return "/me";}
}
const SESSION_CACHE_VERSION=2;
let sessionSyncApplying=false;
function broadcastSessionChange(reason){
 if(sessionSyncApplying)return;
 const payload={reason:reason||"refresh",at:Date.now()};
 try{if(typeof BroadcastChannel!=="undefined"){if(sessionSyncChannel&&typeof sessionSyncChannel.postMessage==="function"){sessionSyncChannel.postMessage(payload);}else{const channel=new BroadcastChannel("eventhub-session");channel.postMessage(payload);channel.close();}}}catch{}
 try{localStorage.setItem("eventhub-session-sync",JSON.stringify(payload));localStorage.removeItem("eventhub-session-sync");}catch{}
}
function saveSessionToken(value){try{if(value)localStorage.setItem("eventhub-access-token",value);else localStorage.removeItem("eventhub-access-token");localStorage.removeItem("eventhub-session-cache");try{sessionStorage.removeItem("eventhub-access-token");sessionStorage.removeItem("eventhub-session-cache");}catch{}broadcastSessionChange(value?"login":"logout");}catch{}}
function readSessionCache(){try{const raw=localStorage.getItem("eventhub-session-cache");if(!raw)return null;const parsed=JSON.parse(raw);if(!parsed||parsed.version!==SESSION_CACHE_VERSION||parsed.token!==sessionToken())return null;if(typeof parsed.at!=="number"||Date.now()-parsed.at>604800000){clearSessionCache();return null;}return parsed;}catch{return null;}}
function writeSessionCache(account,roles){try{const minimal=account?{id:account.id||null,email:account.email||"",fullName:account.fullName||"",phone:account.phone||"",language:account.language||""}:null;localStorage.setItem("eventhub-session-cache",JSON.stringify({version:SESSION_CACHE_VERSION,token:sessionToken(),account:minimal,roles:Array.isArray(roles)?roles:[],at:Date.now()}));broadcastSessionChange("refresh");}catch{}}
function clearSessionCache(){try{localStorage.removeItem("eventhub-session-cache");try{sessionStorage.removeItem("eventhub-session-cache");}catch{}}catch{}}
function handleSessionSync(payload){if(isPublicRoute(currentRoute()))return;const reason=String(payload?.reason||"refresh");if(reason==="logout"){state.account=null;state.roles=[];clearSessionCache();try{localStorage.removeItem("eventhub-access-token");}catch{}try{sessionStorage.removeItem("eventhub-access-token");}catch{}stopSessionKeepAlive();render();return;}const token=sessionToken();if(token){sessionSyncApplying=true;refreshSession(true).finally(()=>{sessionSyncApplying=false;}).then(()=>{startSessionKeepAlive();render();}).catch(()=>{});}else{state.account=null;state.roles=[];clearSessionCache();render();}}
function setupSessionSync(){try{if(typeof BroadcastChannel!=="undefined"&&!sessionSyncChannel){sessionSyncChannel=new BroadcastChannel("eventhub-session");sessionSyncChannel.onmessage=event=>handleSessionSync(event.data||{});}}catch{}try{window.addEventListener("storage",event=>{if(event.key==="eventhub-session-sync"&&event.newValue){try{handleSessionSync(JSON.parse(event.newValue));}catch{}}});}catch{}
try{document.addEventListener("visibilitychange",()=>{if(!document.hidden&&sessionToken()){refreshSession(true).then(()=>{startSessionKeepAlive();render();}).catch(()=>{});}});}catch{}}
async function accountRequest(path,data){
 const endpoint=EVENTHUB_WEB_API+"/auth/"+String(path||"").replace(/^\/+|\/+$/g,"");
 const response=await fetch(endpoint,{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json"},body:JSON.stringify(data||{})});
 const payload=await response.json().catch(()=>({ok:false,message:"Invalid authentication response."}));
 if(!response.ok||payload.ok===false){const error=new Error(payload.message||"Authentication could not be completed.");error.code=payload.code||"";error.status=response.status;throw error;}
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
 const publicRequest=String(path||"").startsWith("/api/public/")||String(path||"").startsWith("/health");
 const headers={"Accept":"application/json",...(options.body&&!isFormData?{"Content-Type":"application/json"}:{}),...(sessionToken()&&!publicRequest?{"Authorization":"Bearer "+sessionToken()}:{}),...(options.headers||{})};
 const response=await fetch(EVENTHUB_WEB_API+path,{method:options.method||"GET",headers,...(options.body?{body:isFormData?options.body:JSON.stringify(options.body)}:{}),cache:"no-store",...(options.signal?{signal:options.signal}:{})});
 const payload=await response.json().catch(()=>({ok:false,message:"The server returned an invalid response."}));
 if(response.status===428&&payload.code==="MFA_STEP_UP_REQUIRED"&&!stepUpRetry){
  const challenge=await apiRequest("/auth/mfa/step-up/start",{method:"POST",body:{}});
  const code=window.prompt(state.lang==="en"?"Confirm this sensitive action with your six-digit authenticator code. You may also enter a one-time recovery code.":"Подтвердите действие шестизначным кодом приложения-аутентификатора или одноразовым кодом восстановления.");
  if(!code||!String(code).trim())throw new Error("MFA verification was cancelled. No change was made.");
  await apiRequest("/auth/mfa/step-up/verify",{method:"POST",body:{challengeToken:challenge.challengeToken,code:String(code).trim()}});
  return apiRequest(path,options,true);
 }
 if(response.status===401&&!["/auth/vk/launch","/auth/vk/link"].includes(path)){saveSessionToken("");state.account=null;state.roles=[];clearSessionCache();stopSessionKeepAlive();}
 if(!response.ok||payload.ok===false){const error=new Error(payload.message||"The request could not be completed.");error.status=response.status;error.code=payload.code||"";throw error;}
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
 return pageShell('<div class="glass panel" style="max-width:620px;margin:40px auto;text-align:center;padding:32px"><div class="eyebrow">'+t("brand")+'</div><h1>'+t("loginTitle")+'</h1><p class="lead">'+(state.lang==="en"?"Sign in to access your registrations and assigned workspace.":"Войдите, чтобы открыть регистрации и доступные кабинеты.")+'</p><a class="btn btn-primary" href="/login" data-route="/login">'+t("signIn")+'</a></div>');
}
function noPermission(){
 return pageShell('<div class="glass panel" style="max-width:620px;margin:40px auto;text-align:center;padding:32px"><div class="eyebrow">'+t("brand")+'</div><h1>'+t("denied")+'</h1><p class="lead">'+(state.lang==="en"?"This account has not been assigned the required role for this workspace.":"Этой учётной записи не назначена роль для данного кабинета.")+'</p><a class="btn btn-primary" href="/me" data-route="/me">'+t("myHub")+'</a></div>');
}
let sessionRefreshPromise=null;
let sessionSyncChannel=null;
let sessionKeepAliveTimer=null;
function stopSessionKeepAlive(){if(sessionKeepAliveTimer){window.clearInterval(sessionKeepAliveTimer);sessionKeepAliveTimer=null;}}
function startSessionKeepAlive(){stopSessionKeepAlive();if(!sessionToken())return;sessionKeepAliveTimer=window.setInterval(()=>{if(document.hidden||!sessionToken())return;refreshSession(true).catch(()=>{});},600000);}
async function refreshSession(force=false){
 const token=sessionToken();if(!token){state.account=null;state.roles=[];clearSessionCache();sessionRefreshPromise=null;stopSessionKeepAlive();return false;}
 if(!force&&sessionRefreshPromise)return sessionRefreshPromise;
 const run=async()=>{
  for(let attempt=0;attempt<3;attempt++){
   if(!sessionToken()){state.account=null;state.roles=[];clearSessionCache();return false;}
   try{const p=await apiRequest("/api/me");state.account=p.account;state.roles=p.roles||[];writeSessionCache(state.account,state.roles);startSessionKeepAlive();return true;}
   catch(error){
    if(error&&error.status===401){state.account=null;state.roles=[];saveSessionToken("");clearSessionCache();stopSessionKeepAlive();return false;}
    if(attempt<2&&sessionToken()){await new Promise(resolve=>window.setTimeout(resolve,500*Math.pow(3,attempt)));continue;}
    // Network and server errors are not a sign-out. Keep the saved login and
    // the cached account so the next check can recover.
    const cached=readSessionCache();
    if(cached){state.account=cached.account;state.roles=cached.roles||[];}
    if(state.account)startSessionKeepAlive();
    return !!(state.account||cached);
   }
  }
  return false;
 };
 sessionRefreshPromise=run();
 try{return await sessionRefreshPromise;}
 finally{sessionRefreshPromise=null;}
}
function renderStaffInviteAccept(){
 if(!state.account){try{sessionStorage.setItem("eventhub-return-to",currentRouteWithSearch()||"/invite");}catch{}return authGate();}
 const token=new URLSearchParams(routeSearch()).get("token")||"";
 return pageShell(pageHead("STAFF INVITATION","Accept an event staff invitation","Sign in using the invited email address, then enter the one-time invitation token.")+'<form class="glass panel" style="max-width:620px" data-form="staff-invitation-accept"><div class="field"><label>Invitation token</label><input class="input" name="token" value="'+safeText(token)+'" required minlength="40" maxlength="60" autocomplete="off"></div><button class="btn btn-primary" type="submit">Accept invitation</button></form>');
}
function renderCommunity(eventId){
 const key=String(eventId||""),event=eventById(key);
 if(!Number.isSafeInteger(Number(key))||Number(key)<=0||!event)return pageShell('<div class="glass panel"><h2>'+safeText(t("notFound"))+'</h2><a class="text-link" href="/events" data-route="/events">'+safeText(t("backEvents"))+'</a></div>');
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
   .finally(()=>{model.loading=false;if(currentRoute()===eventPath(event)+"/community")render();});
 }
 const title=local(event.name),en=state.lang!=="ru";
 if(model.loading)return pageShell(pageHead(t("community").toUpperCase(),title,en?"Event discussions, comments and polls.":"Обсуждения, комментарии и опросы мероприятия.")+emptyPanel(en?"Loading the event community…":"Загрузка сообщества мероприятия…"));
 if(model.error)return pageShell(pageHead(t("community").toUpperCase(),title,en?"Event discussions and polls.":"Обсуждения и опросы мероприятия.")+'<div class="notice error">'+safeText(model.error)+'</div><button class="btn btn-ghost" data-action="community-retry" data-id="'+safeText(key)+'">'+(en?"Try again":"Повторить")+'</button>');
 const commentsByDiscussion=new Map();
 (model.comments||[]).forEach(comment=>{const id=String(comment.discussion_id||"");if(!commentsByDiscussion.has(id))commentsByDiscussion.set(id,[]);commentsByDiscussion.get(id).push(comment);});
 const discussions=(model.discussions||[]).map(discussion=>{
  const id=String(discussion.id||""),comments=commentsByDiscussion.get(id)||[];
  const commentList=comments.map(comment=>'<article class="list-item"><div class="list-main"><b>'+safeText(comment.full_name|| (en?"Community member":"Участник сообщества"))+'</b><span>'+safeText(comment.body)+'</span><span class="tiny">'+displayDateTime(comment.created_at)+'</span></div></article>').join("");
  const form=state.account?'<form class="stack" data-form="community-comment" data-discussion-id="'+safeText(id)+'"><div class="field"><label>'+(en?"Add a comment":"Добавить комментарий")+'</label><textarea class="textarea" name="body" rows="2" minlength="2" maxlength="2000" required></textarea></div><button class="btn btn-ghost btn-small" type="submit">'+(en?"Post comment":"Отправить комментарий")+'</button></form>':'<p class="tiny">'+(en?"Sign in to comment.":"Войдите, чтобы оставить комментарий.")+' <a class="text-link" href="/login" data-route="/login">'+(en?"Sign in":"Войти")+'</a></p>';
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
  const voteForm=state.account&&!closed?'<form class="stack" data-form="community-poll-vote"><input type="hidden" name="pollId" value="'+safeText(id)+'"><div class="stack">'+options.map((option,index)=>'<label class="choice"><input type="radio" name="optionIndex" value="'+index+'" required> '+safeText(typeof option==="string"?option:option?.label||"")+'</label>').join("")+'</div><button class="btn btn-primary btn-small" type="submit">'+(en?"Vote":"Голосовать")+'</button><p class="tiny">'+(en?"One vote per account.":"Один голос от аккаунта.")+'</p></form>':closed?'<p class="tiny">'+(en?"This poll is closed.":"Опрос завершён.")+'</p>':'<p class="tiny">'+(en?"Sign in to vote.":"Войдите, чтобы проголосовать.")+' <a class="text-link" href="/login" data-route="/login">'+(en?"Sign in":"Войти")+'</a></p>';
  return '<article class="glass panel"><div class="panel-head"><div><h3>'+safeText(poll.question)+'</h3><span class="tiny">'+(poll.closes_at?(en?"Closes ":"Закрывается ")+displayDateTime(poll.closes_at):(en?"Open poll":"Открытый опрос"))+'</span></div><span class="badge">'+total+' '+(en?"votes":"голосов")+'</span></div><div class="stack">'+optionRows+'</div>'+voteForm+'</article>';
 }).join("");
 const createDiscussion=state.account?'<section class="glass panel"><h3>'+(en?"Start a discussion":"Начать обсуждение")+'</h3><form class="stack" data-form="community-discussion"><input type="hidden" name="eventId" value="'+safeText(key)+'"><div class="field"><label>'+(en?"Discussion title":"Тема обсуждения")+'</label><input class="input" name="title" minlength="3" maxlength="160" required></div><div class="field"><label>'+(en?"Message":"Сообщение")+'</label><textarea class="textarea" name="body" rows="4" minlength="2" maxlength="5000" required></textarea></div><button class="btn btn-primary" type="submit">'+(en?"Publish discussion":"Опубликовать обсуждение")+'</button></form></section>':'<section class="notice">'+(en?"Sign in to start a discussion or comment.":"Войдите, чтобы начать обсуждение или комментировать.")+' <a class="text-link" href="/login" data-route="/login">'+(en?"Sign in":"Войти")+'</a></section>';
 return pageShell('<div class="panel-head"><a class="text-link" href="'+localizedPath(eventPath(event))+'" data-route="'+eventPath(event)+'">← '+safeText(en?"Back to event":"К мероприятию")+'</a><a class="text-link" href="/events" data-route="/events">'+safeText(t("backEvents"))+'</a></div>'+pageHead(t("community").toUpperCase(),title,en?"Meet attendees, discuss the event and take part in polls.":"Общайтесь с участниками, обсуждайте мероприятие и участвуйте в опросах.")+'<div class="stack">'+createDiscussion+'<section class="stack"><h3>'+(en?"Event polls":"Опросы мероприятия")+'</h3>'+(polls||emptyPanel(en?"There are no active polls for this event.":"Для этого мероприятия пока нет активных опросов."))+'</section><section class="stack"><h3>'+(en?"Discussions":"Обсуждения")+'</h3>'+(discussions||emptyPanel(en?"No discussions have been started yet.":"Обсуждений пока нет."))+'</section></div>');
}

/* Workspace module loader. Workspace, admin and pass screens live in a separate
   minified chunk that loads only when a signed-in account opens a workspace route. */
const lazyApi = {};
let workspaceChunkPromise = null;
function workspaceAssetQuery(){
 try{const script=document.querySelector('script[src*="/assets/hostel5.js"]');return script&&script.src?new URL(script.src,location.href).search:"";}catch{return "";}
}
function workspaceChunkReady(){return typeof lazyApi.renderWorkspace==="function";}
function workspaceChunkNeeded(path){
 if(!state.account)return false;
 if(path==="/me"||path.startsWith("/me/"))return true;
 if(path==="/volunteer"||path.startsWith("/volunteer/"))return hasWebRole("volunteer");
 if(path==="/admin"||path.startsWith("/admin/"))return hasWebRole("admin");
 return false;
}
function ensureWorkspaceChunk(){
 if(workspaceChunkReady())return Promise.resolve();
 if(workspaceChunkPromise)return workspaceChunkPromise;
 const query=workspaceAssetQuery();
 workspaceChunkPromise=new Promise((resolve,reject)=>{
  const failed=()=>{workspaceChunkPromise=null;reject(new Error(state.lang==="ru"?"Не удалось загрузить рабочую область. Проверьте соединение и повторите попытку.":"The workspace could not be loaded. Check your connection and try again."));};
  let link=document.querySelector("link[data-eventhub-workspace-css]");
  const cssReady=link?Promise.resolve():new Promise((res,rej)=>{
   link=document.createElement("link");link.rel="stylesheet";link.href="/assets/hostel5-workspace.css"+query;link.dataset.eventhubWorkspaceCss="true";
   link.addEventListener("load",()=>res(),{once:true});link.addEventListener("error",()=>rej(new Error("css")),{once:true});
   document.head.appendChild(link);
  });
  const script=document.createElement("script");script.src="/assets/hostel5-workspace.js"+query;script.async=true;script.dataset.eventhubWorkspace="true";
  const scriptReady=new Promise((res,rej)=>{
   script.addEventListener("load",()=>{if(workspaceChunkReady())res();else rej(new Error("script"));},{once:true});
   script.addEventListener("error",()=>rej(new Error("script")),{once:true});
   document.head.appendChild(script);
  });
  Promise.all([cssReady,scriptReady]).then(()=>resolve()).catch(()=>{
   try{script.remove();}catch{}
   try{if(link&&link.dataset.eventhubWorkspaceCss)link.remove();}catch{}
   failed();
  });
 });
 return workspaceChunkPromise;
}
function lazyCall(name,args){
 const fn=lazyApi[name];
 if(typeof fn!=="function")throw new Error("The workspace module is not loaded.");
 return fn(...args);
}
function workspaceChunkErrorHtml(message){
 const en=state.lang!=="ru";
 return '<div class="container page"><section class="glass panel workspace-error" role="alert"><div class="empty-icon" aria-hidden="true">!</div><h1>'+(en?"The workspace could not be loaded":"Не удалось загрузить рабочую область")+'</h1><p>'+safeText(message||(en?"Check your connection and try again.":"Проверьте соединение и повторите попытку."))+'</p><button class="btn btn-primary" type="button" data-action="retry-workspace-chunk">'+(en?"Try again":"Повторить")+'</button></section></div>';
}
window.EventHubCore = {
 state, t, safeText, apiRequest, currentRoute, hasWebRole, render, roleTitle, pageHead, statCard, table, footer,
 loadingPanel, emptyPanel, workspaceErrorPanel, liveStatus, statusLabel, displayDate, displayDateTime, formatNumber,
 registrationEventName, registrationName, eventFeedbackForm, absoluteEventMediaUrl, turnstileWidget, authGate, noPermission,
 workspaceRequest, saveScanEventsCache, loadScanEventsCache, refreshRejectedScans, flushOfflineScans,
 recentScansHtml, rejectedScansHtml, sessionToken, EVENTHUB_WEB_API, accountRoleIdentity, $, lazy: lazyApi,
 get events(){return events;}
};
function workspaceNavCompactLabel(...args){return lazyCall("workspaceNavCompactLabel",args);}
function roleSidebar(...args){return lazyCall("roleSidebar",args);}
function workspaceScannerShortcut(...args){return lazyCall("workspaceScannerShortcut",args);}
function workspaceLayout(...args){return lazyCall("workspaceLayout",args);}
function loadWorkspaceData(...args){return lazyCall("loadWorkspaceData",args);}
function renderSuperAdminControlCentre(...args){return lazyCall("renderSuperAdminControlCentre",args);}
function renderWorkspace(...args){return lazyCall("renderWorkspace",args);}
function renderGuestSupport(...args){return lazyCall("renderGuestSupport",args);}
function passCategoryClass(...args){return lazyCall("passCategoryClass",args);}
function passLocalDateKey(...args){return lazyCall("passLocalDateKey",args);}
function passEventTimestamp(...args){return lazyCall("passEventTimestamp",args);}
function passStoredTimestamp(...args){return lazyCall("passStoredTimestamp",args);}
function passEventStartTimestamp(...args){return lazyCall("passEventStartTimestamp",args);}
function passEventEndTimestamp(...args){return lazyCall("passEventEndTimestamp",args);}
function passTemplateData(...args){return lazyCall("passTemplateData",args);}
function passEventTitle(...args){return lazyCall("passEventTitle",args);}
function passCountLabel(...args){return lazyCall("passCountLabel",args);}
function passValidity(...args){return lazyCall("passValidity",args);}
function passQrSource(...args){return lazyCall("passQrSource",args);}
function passBackgroundStyle(...args){return lazyCall("passBackgroundStyle",args);}
function renderPassQrOverlay(...args){return lazyCall("renderPassQrOverlay",args);}
function passCardHtml(...args){return lazyCall("passCardHtml",args);}
function workspaceParticipant(...args){return lazyCall("workspaceParticipant",args);}
function scannerPage(...args){return lazyCall("scannerPage",args);}
function workspaceVolunteer(...args){return lazyCall("workspaceVolunteer",args);}
function workspaceOrganizer(...args){return lazyCall("workspaceOrganizer",args);}
function eventEditorForm(...args){return lazyCall("eventEditorForm",args);}
function renderAdminSupport(...args){return lazyCall("renderAdminSupport",args);}
function passTemplatePreviewHtml(...args){return lazyCall("passTemplatePreviewHtml",args);}
function passTemplatePreviewValues(...args){return lazyCall("passTemplatePreviewValues",args);}
function updatePassTemplatePreview(...args){return lazyCall("updatePassTemplatePreview",args);}
function renderPassTemplateAdmin(...args){return lazyCall("renderPassTemplateAdmin",args);}
function workspaceAdmin(...args){return lazyCall("workspaceAdmin",args);}
function renderVolunteerInfo(){
 const en=state.lang!=="ru";
 if(!(state.account&&hasWebRole("volunteer")))state.role="guest";
 const steps=[
  [en?"How volunteering works":"Как работают волонтёры",en?"The event team assigns volunteers to an event and a checkpoint. Only signed-in accounts with an active volunteer role can open the scanner and attendance workspace.":"Команда мероприятия назначает волонтёров на событие и точку входа. Открыть сканер и журнал посещений могут только авторизованные аккаунты с активной ролью волонтёра."],
  [en?"What volunteers do":"Что делают волонтёры",en?"Volunteers scan approved QR passes at the entrance, help guests with their H5 pass code and record attendance. Offline scans stay on the device until the server confirms them.":"Волонтёры сканируют одобренные QR-пропуска на входе, помогают гостям с кодом H5 и отмечают посещение. Офлайн-сканы хранятся на устройстве, пока сервер их не подтвердит."],
  [en?"How to get access":"Как получить доступ",en?"Ask the Hostel 5 event team to invite your EventHub email address. After you sign in and accept the invitation, your volunteer workspace opens here.":"Попросите команду мероприятий общежития № 5 отправить приглашение на вашу почту EventHub. После входа и принятия приглашения здесь откроется кабинет волонтёра."]
 ];
 const action=state.account?'<a class="btn btn-primary" href="/me" data-route="/me">'+t("myHub")+'</a>':'<a class="btn btn-primary" href="/login" data-route="/login">'+(en?"Sign in as a volunteer":"Войти как волонтёр")+'</a>';
 return pageShell(pageHead(t("volunteer").toUpperCase(),en?"Volunteer at Hostel 5 events":"Волонтёр на событиях общежития № 5",en?"Help guests, check passes and support the event team.":"Помогайте гостям, проверяйте пропуска и поддерживайте команду мероприятия.")+'<div class="stack">'+steps.map(([title,text])=>'<section class="glass panel"><h3>'+safeText(title)+'</h3><p class="muted">'+safeText(text)+'</p></section>').join("")+'<div class="glass panel"><div class="toolbar">'+action+'<a class="btn btn-ghost" href="/help" data-route="/help">'+t("help")+'</a></div></div></div>');
}
function renderRoute(path){
 if(!(path==="/me/pass"||path.startsWith("/me/pass/"))){if(state.passQrId){state.passQrId="";releasePassWakeLock();}}
 if(path==="/volunteer/shifts")path="/volunteer";
 if(path==="/admin/shifts")path="/admin";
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
 if(path.startsWith("/events/")&&path.endsWith("/community"))return renderCommunity(eventIdFromRoute(path));
 if(path.startsWith("/events/")&&path.endsWith("/register")){if(!state.account){try{sessionStorage.setItem("eventhub-return-to",path);}catch{}return authGate();}return renderRegistration(eventIdFromRoute(path));}
 if(path.startsWith("/events/"))return renderEventDetail(eventIdFromRoute(path));
 if(path.startsWith("/system/"))return renderSystem(path);
 if(path.startsWith("/me")){if(!state.account)return authGate();state.role="guest";return renderWorkspace(path,"guest");}
 if(path==="/volunteer"){if(state.account&&hasWebRole("volunteer")){state.role="volunteer";return renderWorkspace(path,"volunteer");}return renderVolunteerInfo();}
 if(path.startsWith("/volunteer")){if(!state.account)return authGate();if(!hasWebRole("volunteer"))return noPermission();state.role="volunteer";return renderWorkspace(path,"volunteer");}
 if(path.startsWith("/admin")){if(!state.account)return authGate();if(!hasWebRole("admin"))return noPermission();state.role="admin";return renderWorkspace(path,"admin");}
 return pageShell('<div class="glass panel" style="max-width:580px;margin:50px auto;text-align:center"><div style="font-size:38px">⌕</div><h2>'+t("notFound")+'</h2><a class="btn btn-primary" href="/" data-route="/">'+t("goHome")+'</a></div>');
}
function render(){
 const path=currentRoute();
 updateSeoMetadata(path);
 if(path.startsWith("/me"))state.role="guest";else if(path.startsWith("/volunteer"))state.role="volunteer";else if(path.startsWith("/organizer"))state.role="organizer";else if(path.startsWith("/admin"))state.role="admin";
 const useLight=state.theme==="light"||(state.theme==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches);
 document.body.classList.toggle("light-mode",!!useLight);
 document.body.classList.toggle("season-winter",winterSeasonActive());
 const themeMeta=document.querySelector('meta[name="theme-color"]');if(themeMeta)themeMeta.setAttribute("content",useLight?"#f5f4ef":"#101015");
 const needsWorkspace=workspaceChunkNeeded(path);
 if(needsWorkspace&&!workspaceChunkReady()){
  if(!state.workspaceChunkError){
   ensureWorkspaceChunk().then(()=>{if(currentRoute()===path)render();}).catch(error=>{state.workspaceChunkError=error?.message||"";if(currentRoute()===path)render();});
  }
  const loading=state.workspaceChunkError?workspaceChunkErrorHtml(state.workspaceChunkError):'<div class="container page">'+loadingPanel()+'</div>';
  $("#site-header").innerHTML=header();$("#app").innerHTML=loading;$("#mobile-bottom").innerHTML=mobileNav();
  document.documentElement.lang=state.lang;
  document.title=roleTitle(state.role,path)+" · KSMU Hostel 5";
  return;
 }
 $("#site-header").innerHTML=header();$("#app").innerHTML=renderRoute(path);$("#mobile-bottom").innerHTML=mobileNav();
 const mobileNavElement=$("#mobile-bottom");if(mobileNavElement){const syncMobileNavHeight=()=>{const height=Math.ceil(mobileNavElement.getBoundingClientRect().height);if(height>0)document.documentElement.style.setProperty("--eventhub-mobile-nav-height",height+"px");};syncMobileNavHeight();if(!mobileNavElement.dataset.resizeObserverAttached&&"ResizeObserver" in window){const observer=new ResizeObserver(syncMobileNavHeight);observer.observe(mobileNavElement);mobileNavElement.dataset.resizeObserverAttached="true";}}
 document.body.classList.toggle("season-no-snow",!winterSnowAllowed(path)||!!document.querySelector("#app form")||!!document.querySelector(".scanner-layout"));
 /* Keep workspace navigation stationary during renders; users control horizontal scrolling. */
 document.documentElement.lang=state.lang;const skipLink=document.querySelector(".skip-link");if(skipLink)skipLink.textContent=state.lang==="ru"?"Перейти к основному содержимому":"Skip to main content";
 document.title=(path==="/"?(state.lang==="ru"?"KSMU Hostel 5 — События и сообщество":"KSMU Hostel 5 — Events & Community"):roleTitle(state.role,path)+" · KSMU Hostel 5");
 if(state.account&&(path.startsWith("/me")||path.startsWith("/volunteer")||path.startsWith("/admin")))loadWorkspaceData(path);
 if(!path.startsWith("/volunteer/scan")&&!path.startsWith("/admin/scan")){stopCamera();window.Hostel5Door?.releaseWakeLock();}
 mountTurnstile();
 startAttendanceAutoRefresh();
}
function publicStatus(status){return '<span class="badge '+(status==="approved"?"success":status==="rejected"?"warning":"")+'">'+safeText(statusLabel(status))+'</span>';}
function renderAnnouncements(){
 return pageShell(pageHead(t("news").toUpperCase(),t("announcementsTitle"),t("announcementText"))+'<div class="stack">'+(announcements.length?announcements.map(announcementCard).join(""):'<div class="glass panel empty">'+(state.lang==="en"?"No public announcements yet.":"Публичных объявлений пока нет.")+'</div>')+'</div>');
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
 const loadRows=async()=>{const p=await apiRequest("/api/public/events");return Array.isArray(p.events)?p.events:[];};
 const applyRows=rows=>{
  events=rows.map(row=>{const media=mapEventMedia(row.media);return {id:String(row.id),name:{en:String(row.title_en||row.name||""),ru:String(row.title_ru||row.name||"")},desc:{en:String(row.description_en||row.description||""),ru:String(row.description_ru||row.description||"")},event_date:row.event_date||"",date:row.event_date||"",time:row.event_time||"",timezone:row.timezone||"Europe/Moscow",venue:row.venue||"",category:row.category||"community",status:row.status||"",registration_open:row.registration_open===true,registration_schema:row.registration_schema||[],price:row.payment_mode==="free"?"Free":"Manual payment",capacity:row.capacity||null,sessions:["Main session"],media,cover_image_url:absoluteEventMediaUrl(row.cover_image_url)||((media.find(item=>item.is_cover)||{}).url||"")};});
  eventsLoadState="ready";eventsLoadError="";
  try{sessionStorage.setItem("eventhub-events-cache",JSON.stringify(events));}catch{}
 };
 try{
  let rows;
  try{rows=await loadRows();}
  catch{await new Promise(resolve=>window.setTimeout(resolve,350));rows=await loadRows();}
  applyRows(rows);
 }catch(error){
  let restored=false;
  if(Array.isArray(events)&&events.length){eventsLoadState="ready";eventsLoadError="";restored=true;}
  if(!restored){try{const cached=sessionStorage.getItem("eventhub-events-cache");if(cached){events=JSON.parse(cached);eventsLoadState="ready";eventsLoadError="";restored=true;}}catch{}}
  if(!restored){events=[];eventsLoadState="error";eventsLoadError=error.message||"Catalogue unavailable";}
 }
 if(["/","/events","/calendar"].includes(currentRoute()))render();
}
async function loadPublicAnnouncements(){
 try{
  const p=await apiRequest("/api/public/announcements");
  announcements=(p.announcements||[]).map(a=>({date:new Date(a.created_at).toLocaleDateString(state.lang==="ru"?"ru-RU":"en-US"),tag:"Community update",title:{en:a.title_en,ru:a.title_ru||a.title_en},body:{en:a.body_en,ru:a.body_ru||a.body_en}}));
 }catch{announcements=[];}
}
function announcementCard(a){return '<article class="glass panel"><div class="event-meta-line"><span>◷ '+safeText(a.date||"")+'</span><span class="badge">'+t("noticeTag")+'</span></div><h3 style="margin:12px 0 8px">'+safeText(local(a.title))+'</h3><p class="muted" style="font-size:11px;line-height:1.75;margin:0">'+safeText(local(a.body))+'</p></article>';}
function sendOAuthPopupHandoff(kind,value,id){
 if(!id||!/^[A-Za-z0-9_-]{16,80}$/.test(id)||typeof BroadcastChannel!=="function")return false;
 try{
  const channel=new BroadcastChannel("eventhub-oauth-handoff:"+id);
  channel.postMessage({type:"eventhub-oauth-handoff",id,kind,value});
  setTimeout(()=>{channel.close();try{history.replaceState(null,"",location.pathname+"#/login");}catch{}try{window.close();}catch{}},150);
  return true;
 }catch{return false;}
}
async function handleOAuthPopupHandoff(message){
 if(!message||message.type!=="eventhub-oauth-handoff"||!state.oauthFlowId||message.id!==state.oauthFlowId)return;
 if(typeof message.value!=="string"||!message.value||message.value.length>4096)return;
 if(state.oauthHandoffChannel){try{state.oauthHandoffChannel.close();}catch{}state.oauthHandoffChannel=null;}
 state.oauthFlowId="";
 if(message.kind==="code"){
  const restored=await exchangeOAuthCode(message.value);
  if(!restored){render();if(state.oauthError){authNotice(state.oauthError,"error");state.oauthError="";}return;}
  const ok=await refreshSession();
  if(ok&&state.account){startSessionKeepAlive();go(consumeReturnTo());render();}
  return;
 }
 if(message.kind==="telegram"){
  state.telegramPendingToken=message.value;
  state.telegramEmailRequested=false;
  render();
  return;
 }
 if(message.kind==="error"){
  state.oauthError=oauthErrorMessage(message.value);
  render();
  if(state.oauthError){authNotice(state.oauthError,"error");state.oauthError="";}
 }
}
function beginOAuthLogin(url){
 const flowId=crypto.randomUUID().replace(/-/g,"");
 const startUrl=new URL(url);
 startUrl.searchParams.set("flow_id",flowId);
 state.oauthFlowId=flowId;
 if(typeof BroadcastChannel!=="function"){state.oauthFlowId="";window.location.assign(startUrl.toString());return;}
 let channel=null,popup=null;
 try{
  channel=new BroadcastChannel("eventhub-oauth-handoff:"+flowId);
  channel.onmessage=event=>{handleOAuthPopupHandoff(event.data).catch(()=>{});};
  state.oauthHandoffChannel=channel;
  popup=window.open(startUrl.toString(),"eventhub-oauth-"+flowId,"width=520,height=720,menubar=no,toolbar=no,location=yes,status=no");
 }catch{popup=null;}
 if(!popup){
  if(channel)channel.close();
  state.oauthHandoffChannel=null;
  state.oauthFlowId="";
  window.location.assign(startUrl.toString());
 }
}
function beginGoogleLogin(){beginOAuthLogin("https://api.ksmuhostel5.cc.cd/auth/oauth/google/start");}
function beginTelegramLogin(){beginOAuthLogin("https://api.ksmuhostel5.cc.cd/auth/oauth/telegram/start");}
async function startCamera(){
 const note=$("#camera-note"),video=$("#camera-video");
 if(!note||!video||state.cameraStarting||state.cameraStream)return;
 const requestId=(state.cameraRequestId||0)+1;
 state.cameraRequestId=requestId;
 state.cameraStarting=true;
 const requestIsCurrent=()=>state.cameraRequestId===requestId&&video.isConnected&&(/^\/volunteer\/scan(?:\/|$)/.test(currentRoute())||/^\/admin\/scan(?:\/|$)/.test(currentRoute()));
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw new Error("Camera access is not available in this browser. Use manual token entry.");
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
  if(!requestIsCurrent()){stream.getTracks().forEach(track=>track.stop());return;}
  state.cameraStream=stream;
  video.srcObject=stream;
  await video.play();
  if(!requestIsCurrent()){stopCamera();return;}
  state.cameraStarting=false;
  if(note)note.textContent=t("scanReady");
  let nativeDetector=null,decodeFallback=null;
  if("BarcodeDetector" in window){
   try{nativeDetector=new BarcodeDetector({formats:["qr_code"]});}catch{nativeDetector=null;}
  }
  if(!nativeDetector)decodeFallback=await loadEventHubQrDecoder();
  if(!requestIsCurrent()){stopCamera();return;}
  const canvas=document.createElement("canvas"),context=canvas.getContext("2d",{willReadFrequently:true});
  if(!nativeDetector&&(!context||typeof decodeFallback!=="function"))throw new Error("QR decoding is unavailable. Use manual token entry.");
  state.cameraLoop=true;
  const tick=async()=>{
   if(!requestIsCurrent()||!state.cameraLoop||!state.cameraStream)return;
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
  if(state.cameraRequestId===requestId)stopCamera();
  if(requestIsCurrent()&&note)note.textContent=error?.message||t("cameraDenied");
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
 const event=(state.volunteerEvents||[]).concat(state.adminScanEvents||[]).find(item=>String(item.id)===String(eventId));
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
  const request=indexedDB.open(OFFLINE_SCAN_DB,2);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains("scans"))db.createObjectStore("scans",{keyPath:"clientScanId"});if(!db.objectStoreNames.contains("rejected"))db.createObjectStore("rejected",{keyPath:"clientScanId"});};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
}
function offlineStoreAll(db,store){return new Promise((resolve,reject)=>{const tx=db.transaction(store,"readonly"),req=tx.objectStore(store).getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});}
async function refreshRejectedScans(){
 const accountId=String(state.account?.id||"");if(!accountId)return [];
 let db=null;try{db=await offlineScanStore();const rows=await offlineStoreAll(db,"rejected");state.offlineRejectedScans=rows.filter(row=>String(row.accountId||"")===accountId).sort((a,b)=>String(b.rejectedAt||b.scannedAt||"").localeCompare(String(a.rejectedAt||a.scannedAt||"")));const box=$("#rejected-scans-box");if(box)box.innerHTML=rejectedScansHtml();}catch{state.offlineRejectedScans=[];}finally{if(db)db.close();}
 return state.offlineRejectedScans;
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
 try{if("serviceWorker" in navigator&&"SyncManager" in window)navigator.serviceWorker.ready.then(reg=>reg.sync.register("eventhub-scan-sync")).catch(()=>{});}catch{}
}
let offlineSyncInProgress=false;
async function flushOfflineScans(){
 const accountId=String(state.account?.id||"");
 if(!navigator.onLine||!accountId||!hasWebRole("volunteer")||offlineSyncInProgress)return;
 offlineSyncInProgress=true;
 let db=null;
 try{
  db=await offlineScanStore();
  const allScans=await offlineStoreAll(db,"scans");
  const owned=allScans.filter(scan=>String(scan.accountId||"")===accountId);
  const unowned=allScans.length-owned.length;
  let acceptedCount=0,rejectedCount=0,pendingCount=0,requestFailed=false;
  if(owned.length){
   // The backend deliberately caps a sync request at 100 scans.
   for(let offset=0;offset<owned.length;offset+=100){
    const batch=owned.slice(offset,offset+100);
    const payloadScans=batch.map(scan=>({clientScanId:String(scan.clientScanId||""),eventId:Number(scan.eventId),token:String(scan.token||""),checkpoint:String(scan.checkpoint||""),scannedAt:String(scan.scannedAt||"")}));
    let result;
    try{result=await apiRequest("/api/volunteer/scan/sync",{method:"POST",body:{scans:payloadScans}});}
    catch(error){pendingCount+=owned.length-offset;requestFailed=true;state.offlineScanSyncMessage=state.lang==="ru"?"Синхронизация офлайн-сканов ожидает отправки: "+(error.message||"проверка сервером недоступна")+". Остальные сканы сохранены на устройстве.":"Offline scan sync is pending: "+(error.message||"server verification unavailable")+". The remaining captures are retained on this device.";break;}
    const results=result.results||[];
    const accepted=results.filter(item=>item.ok).map(item=>String(item.clientScanId||""));
    const rejected=results.filter(item=>!item.ok).map(item=>({clientScanId:String(item.clientScanId||""),error:String(item.error||"Server rejected this scan.")}));
    await new Promise((resolve,reject)=>{
     const tx=db.transaction(["scans","rejected"],"readwrite"),scans=tx.objectStore("scans"),rejectedStore=tx.objectStore("rejected");
     accepted.forEach(scanId=>{const record=batch.find(scan=>String(scan.clientScanId)===scanId);if(record&&String(record.accountId||"")===accountId)scans.delete(scanId);});
     rejected.forEach(item=>{const record=batch.find(scan=>String(scan.clientScanId)===item.clientScanId);if(record&&String(record.accountId||"")===accountId){scans.delete(item.clientScanId);rejectedStore.put({...record,error:item.error,rejectedAt:new Date().toISOString(),tokenPreview:String(record.token||"").slice(0,7)});}});
     tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
    });
    acceptedCount+=accepted.length;rejectedCount+=rejected.length;
    const handled=accepted.length+rejected.length;
    if(handled<batch.length){pendingCount+=batch.length-handled;break;}
   }
  }
  await refreshRejectedScans();
  if(!requestFailed){
   const parts=[];
   if(acceptedCount)parts.push(state.lang==="ru"?acceptedCount+" офлайн-скан(ов) подтверждено сервером.":acceptedCount+" offline scan(s) were confirmed by the server.");
   if(rejectedCount)parts.push(state.lang==="ru"?rejectedCount+" скан(ов) требует внимания. Повторите или удалите их ниже.":rejectedCount+" scan(s) need attention. Retry or remove them below.");
   if(pendingCount)parts.push(state.lang==="ru"?pendingCount+" скан(ов) ожидает проверки сервером.":pendingCount+" scan(s) remain pending server review.");
   if(unowned)parts.push(state.lang==="ru"?unowned+" старых офлайн-скан(ов) без владельца сохранено локально и не отправлено.":unowned+" older offline capture(s) without an owner were retained locally and not sent.");
   state.offlineScanSyncMessage=parts.join(" ");
  }
  const status=$("#offline-sync-status")||$("#scan-result");if(status&&!state.doorMode)status.textContent=state.offlineScanSyncMessage;
 }catch(error){
  state.offlineScanSyncMessage=state.lang==="ru"?"Синхронизация офлайн-сканов ожидает отправки: "+(error.message||"проверка сервером недоступна")+".":"Offline scan sync is pending: "+(error.message||"server verification unavailable")+".";
  const status=$("#offline-sync-status")||$("#scan-result");if(status&&!state.doorMode)status.textContent=state.offlineScanSyncMessage;
  console.warn("Offline scan sync deferred",error?.message||"");
 }finally{
  if(db)db.close();
  offlineSyncInProgress=false;
 }
}

window.addEventListener("online",()=>flushOfflineScans());
window.addEventListener("eventhub-sync-scans",()=>flushOfflineScans());
if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",event=>{if(event.data?.type==="eventhub-sync-scans")flushOfflineScans();});
async function submitScannedPass(raw){
 const eventId=Number($("#scan-event")?.value||$("#manual-scan input[name='eventId']")?.value);
 const checkpoint=$("#scan-checkpoint")?.value||"";
 const token=String(raw||"").trim();
 const n=$("#scan-result");
 const showResult=(ok,html)=>{
  if(n){n.classList.toggle("big",!!state.doorMode);n.innerHTML=html;}
  scanFeedback(ok);
 };
 const remember=(ok,label,passCode="",pending=false)=>{
  if(window.Hostel5Door){window.Hostel5Door.addRecentScan({ok,pending,passCode,label,eventId,checkpoint});state.recentScans=window.Hostel5Door.recentScans();const box=$("#recent-scans-box");if(box)box.innerHTML=recentScansHtml();}
 };
 if(!Number.isInteger(eventId)||eventId<=0){showResult(false,'<div class="notice error">Select an assigned event before scanning.</div>');return null;}
 if(!token){showResult(false,'<div class="notice error">Enter or scan a QR pass token or H5 pass code.</div>');return null;}
 if(!["entry","proof","exit"].includes(checkpoint)){showResult(false,'<div class="notice error">This event has no enabled checkpoint available for scanning.</div>');return null;}
 const saveOffline=async()=>{
  const clientScanId=crypto.randomUUID();
  await queueOfflineScan({clientScanId,eventId,token,checkpoint,scannedAt:new Date().toISOString()});
  showResult(false,'<div class="notice warning">'+(state.lang==="ru"?"Сохранено на этом устройстве. Это не считается посещением до проверки на сервере.":"Saved offline on this device. This is not recorded attendance until server verification.")+'</div>');
  remember(false,"Saved offline",token.startsWith("H5-")?token:"",true);
  return {ok:false,offline:true,clientScanId};
 };
 if(!navigator.onLine){
  try{return await saveOffline();}
  catch(error){showResult(false,'<div class="notice error">Offline storage is unavailable. No attendance was recorded.</div>');return null;}
 }
 try{
  const p=await apiRequest("/api/volunteer/scan",{method:"POST",body:{eventId,token,checkpoint}});
  showResult(true,'<div class="notice success">'+t("verified")+' · '+safeText(p.passCode||"")+'</div>');
  remember(true,"Verified",p.passCode||"");
  toast(state.lang==="en"?"Attendance recorded.":"Посещение записано.");
  return p;
 }catch(error){
  if(error instanceof TypeError||!navigator.onLine){
   try{return await saveOffline();}
   catch(storageError){showResult(false,'<div class="notice error">'+safeText(storageError.message||"The scan could not be saved offline.")+'</div>');return null;}
  }
  showResult(false,'<div class="notice error">'+safeText(error.message)+'</div>');
  remember(false,error.message||"Scan failed",token.startsWith("H5-")?token:"");
  return null;
 }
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
  return pageShell('<div class="glass panel" style="max-width:680px;margin:30px auto;text-align:center;padding:32px"><span class="badge warning">'+(en?"NOT VERIFIED":"НЕ ПОДТВЕРЖДЁН")+'</span><h2>'+(en?"Certificate not valid":"Сертификат недействителен")+'</h2><p class="muted">'+safeText(lookup.error|| (en?"This certificate could not be found or has been revoked.":"Сертификат не найден или отозван."))+'</p><p class="tiny">'+safeText(code)+'</p><button class="btn btn-ghost" data-action="certificate-retry" data-id="'+safeText(code)+'">'+(en?"Try again":"Повторить")+'</button> <a class="btn btn-primary" href="/" data-route="/">'+safeText(t("goHome"))+'</a></div>');
 }
 const certificate=lookup.certificate;
 return pageShell('<div class="glass panel" style="max-width:760px;margin:30px auto;padding:32px;text-align:center"><span class="badge success">'+(en?"VALID CERTIFICATE":"ПОДЛИННЫЙ СЕРТИФИКАТ")+'</span><div class="eyebrow" style="justify-content:center;margin-top:18px">KSMU HOSTEL 5 · EVENTHUB</div><h1 style="margin:18px 0">'+(en?"Certificate verified":"Сертификат подтверждён")+'</h1><p class="lead">'+(en?"This certificate was issued by EventHub and has not been revoked.":"Этот сертификат выдан EventHub и не был отозван.")+'</p><div class="stack" style="max-width:520px;margin:24px auto;text-align:left"><div class="list-item"><div class="list-main"><span>'+(en?"Participant":"Участник")+'</span><b>'+safeText(certificate.participant||"")+'</b></div></div><div class="list-item"><div class="list-main"><span>'+(en?"Event":"Мероприятие")+'</span><b>'+safeText(certificate.event||"")+'</b></div></div><div class="list-item"><div class="list-main"><span>'+(en?"Issued":"Дата выдачи")+'</span><b>'+safeText(displayDateTime(certificate.issuedAt))+'</b></div></div><div class="list-item"><div class="list-main"><span>'+(en?"Verification code":"Код проверки")+'</span><b>'+safeText(certificate.verificationCode||code)+'</b></div></div></div><a class="btn btn-ghost" href="/" data-route="/">'+safeText(t("goHome"))+'</a></div>');
}
async function workspaceRequest(path,timeoutMs=25000){
 const controller=new AbortController(),timer=window.setTimeout(()=>controller.abort(),Math.max(5000,Math.min(30000,Number(timeoutMs)||25000)));
 try{return await apiRequest(path,{signal:controller.signal});}
 catch(error){if(controller.signal.aborted)throw new Error(state.lang==="ru"?"Запрос занял слишком много времени. Проверьте подключение и повторите попытку.":"This request took too long. Check your connection and try again.");throw error;}
 finally{window.clearTimeout(timer);}
}
function refreshWorkspaceCache(){state.passesError="";state.workspaceLoaded={};state.workspaceLoading={};state.workspaceErrors={};}
let passesRefreshBusy=false,passWakeLock=null;
async function acquirePassWakeLock(){try{if(navigator.wakeLock?.request){const lock=await navigator.wakeLock.request("screen");passWakeLock=lock;lock.addEventListener("release",()=>{if(passWakeLock===lock)passWakeLock=null;});}}catch{}}
async function releasePassWakeLock(){try{await passWakeLock?.release?.();}catch{}passWakeLock=null;}
async function refreshPasses(){if(passesRefreshBusy||!state.account)return;const path=currentRoute();if(!(path==="/me/pass"||path.startsWith("/me/pass/")))return;passesRefreshBusy=true;try{const p=await apiRequest("/api/me/passes");state.passes=p.passes||[];state.passesError="";if(currentRoute()===path)render();}catch(error){state.passesError=error.message||"Unable to refresh passes.";if(currentRoute()===path)render();}finally{passesRefreshBusy=false;}}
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
  saveSessionToken("");state.account=null;state.roles=[];clearSessionCache();state.workspaceLoaded={};stopSessionKeepAlive();refreshWorkspaceCache();go("/");render();return;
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
async function uploadEventImageObject(eventId,file,purpose="event_image"){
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
 const intent=await apiRequest("/api/storage/uploads",{method:"POST",body:{purpose,...(eventId?{eventId:Number(eventId)}:{}),filename:uploadFile.name,contentType:uploadFile.type,sizeBytes:uploadFile.size}});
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
     const body={eventId,formData:data};if(ticketSelections.length)body.ticketSelections=ticketSelections;else if(generalTicket)body.ticketTypeId=generalTicket;const tt=turnstileToken();if(tt)body.turnstileToken=tt;
  const button=form.querySelector("button[type=submit]");if(button)button.disabled=true;
  try{
   const p=await apiRequest("/api/register",{method:"POST",body});
   $("#registration-result").innerHTML='<div class="notice success">'+safeText(p.message||"Registration submitted.")+'<br>'+(p.registration?.ticketIds?.length?"Your ticket selection has been saved. ":"")+'<a class="text-link" href="/me/registrations" data-route="/me/registrations">View registration status</a></div>';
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
  if(kind==="guest-support-create"){
   const button=form.querySelector('button[type="submit"]');if(button)button.disabled=true;
   const supportBody={fullName:String(fd.get("fullName")||""),email:String(fd.get("email")||""),subject:String(fd.get("subject")||""),category:String(fd.get("category")||"other"),message:String(fd.get("message")||""),website:String(fd.get("website")||"")};const supportToken=turnstileToken();if(supportToken)supportBody.turnstileToken=supportToken;
   try{
    const p=await apiRequest("/api/public/support-request",{method:"POST",body:supportBody});
    const ref=p.request?.reference_code||"";
    const result=$("#guest-support-result");if(result)result.innerHTML='<div class="notice success">'+safeText(state.lang==="en"?"Your request was sent. Reference: "+ref+". The student council will reply to your email.":"Обращение отправлено. Номер: "+ref+". Студенческий совет ответит на вашу почту.")+'</div>';
    form.reset();toast(state.lang==="en"?"Your support request was sent.":"Обращение отправлено.");
   }catch(error){const result=$("#guest-support-result");if(result)result.innerHTML='<div class="notice error">'+safeText(error.message)+'</div>';}
   finally{if(button)button.disabled=false;}
   return;
  }
  if(kind==="support-create"){
   const supportBody={subject:String(fd.get("subject")||""),category:String(fd.get("category")||"other"),priority:String(fd.get("priority")||"normal"),message:String(fd.get("message")||"")};const supportToken=turnstileToken();if(supportToken)supportBody.turnstileToken=supportToken;
   const p=await apiRequest("/api/me/support",{method:"POST",body:supportBody});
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
  if(kind==="admin-guest-support-status"){
   const requestId=String(form.dataset.requestId||"");
   await apiRequest("/api/admin/support/guest-requests/"+encodeURIComponent(requestId),{method:"PATCH",body:{status:String(fd.get("status")||"")}});
   refreshWorkspaceCache();render();toast(state.lang==="en"?"Guest support request updated.":"Обращение гостя обновлено.");return;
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
   const pendingVkLink=state.vkLinkAfterLogin;
   const vkLinked=await completePendingVkLink();
   refreshWorkspaceCache();go(consumeReturnTo());render();
   toast(pendingVkLink&&!vkLinked
    ?(state.lang==="en"?"Signed in, but VK linking could not be completed. Reopen EventHub from VK and try linking again.":"Вход выполнен, но привязать VK не удалось. Откройте EventHub из VK и повторите привязку.")
    :(result.recoveryCodesRemaining<=3?"Signed in. Consider rotating your recovery codes.":(state.lang==="en"?"Signed in securely.":"Вход выполнен.")));
   return;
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
   const pendingVkLink=state.vkLinkAfterLogin;
   const vkLinked=await completePendingVkLink();
   refreshWorkspaceCache();go(consumeReturnTo());render();
   toast(pendingVkLink&&!vkLinked
    ?(state.lang==="en"?"Signed in, but VK linking could not be completed. Reopen EventHub from VK and try linking again.":"Вход выполнен, но привязать VK не удалось. Откройте EventHub из VK и повторите привязку.")
    :(state.lang==="en"?"Signed in securely.":"Вход выполнен."));
   return;
  }
  if(kind==="signup"){
   if(fd.get("password")!==fd.get("confirm"))throw new Error(state.lang==="en"?"Passwords do not match.":"Пароли не совпадают.");
   const profile={email,password:String(fd.get("password")),confirmPassword:String(fd.get("confirm")),fullName:String(fd.get("name")||""),phone:String(fd.get("phone")||"")};
   if(state.vkRegistrationToken){
    try{await accountRequest("vk/register",{...profile,pendingToken:state.vkRegistrationToken});}
    catch(error){if(error.code==="EMAIL_EXISTS"){state.vkLinkAfterLogin=true;try{sessionStorage.setItem("eventhub-vk-link-after-login","1");}catch{}go("/login");render();authNotice(error.message,"error");return;}throw error;}
   }else await accountRequest("register",profile);
   state.authEmail=email;if(state.vkRegistrationToken){try{sessionStorage.setItem("eventhub-vk-registration-email",email);}catch{}}go("/verify-email");render();authNotice(state.lang==="en"?"A verification code has been sent to your email.":"Код подтверждения отправлен на вашу почту.");return;
  }
  if(kind==="verify"){
   if(state.vkRegistrationToken){
    const authResult=await accountRequest("vk/verify",{pendingToken:state.vkRegistrationToken,email,code:String(fd.get("code")||"")});
    clearVkRegistrationState();
    if(await handleOwnerMfaGate(authResult))return;
    const ok=await refreshSession();if(!ok)throw new Error("The VK session could not be verified.");
    refreshWorkspaceCache();go(consumeReturnTo());render();toast(state.lang==="en"?"VK sign-in complete.":"Вход через VK выполнен.");return;
   }
   await accountRequest("verify-email",{email,code:String(fd.get("code")||"")});state.authEmail=email;go("/login");render();authNotice(state.lang==="en"?"Email verified. You can now sign in.":"Почта подтверждена. Теперь вы можете войти.");return;
  }
  if(kind==="telegram-email"){
   const pendingToken=state.telegramPendingToken||"";
   if(!pendingToken)throw new Error("Telegram sign-in expired. Start again.");
   await accountRequest("oauth/telegram/email",{pendingToken,email});
   state.authEmail=email;state.telegramEmailRequested=true;render();
   authNotice(state.lang==="en"?"A verification code has been sent to your email.":"Код подтверждения отправлен на вашу почту.");return;
  }
  if(kind==="telegram-verify"){
   const pendingToken=state.telegramPendingToken||"";
   if(!pendingToken)throw new Error("Telegram sign-in expired. Start again.");
   const authResult=await accountRequest("oauth/telegram/verify",{pendingToken,email,code:String(fd.get("code")||"")});
   state.telegramEmailRequested=false;
   state.telegramPendingToken="";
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
  if(kind==="admin-attendance-filter"){
   state.adminAttendanceEventId=String(fd.get("eventId")||"");
   state.adminAttendanceCheckpoint=String(fd.get("checkpoint")||"");
   state.adminAttendanceQuery=String(fd.get("q")||"");
   refreshWorkspaceCache();render();return;
  }
  if(kind==="admin-help-desk"){
   const q=String(fd.get("q")||"").trim();
   state.helpDeskQuery=q;state.helpDeskError="";
   try{const p=await apiRequest("/api/admin/registrations/lookup?q="+encodeURIComponent(q));state.helpDeskResults=p.registrations||[];}catch(error){state.helpDeskResults=[];state.helpDeskError=error.message||"Lookup failed.";}
   render();return;
  }
  if(kind==="admin-audit-filter"){
   state.adminAuditQuery=String(fd.get("q")||"");
   state.adminAuditAction=String(fd.get("action")||"");
   refreshWorkspaceCache();render();return;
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
  if(kind==="pass-template"){
   const scope=String(form.dataset.scope||state.passTemplateScope||""),eventId=scope==="global"?null:Number(scope);
   if(scope!=="global"&&(!Number.isInteger(eventId)||eventId<1))throw new Error("Choose an event first.");
   const backgroundFile=fd.get("backgroundFile"),logoFile=fd.get("logoFile"),hasFile=f=>!!f&&typeof f==="object"&&Number(f.size)>0;
   const checkFile=(f,label,max)=>{if(!hasFile(f))return;if(!["image/jpeg","image/png","image/webp"].includes(f.type)||f.size>max)throw new Error("Use a JPEG, PNG or WebP "+label+" up to "+(max/1024/1024)+" MB.");};
   checkFile(backgroundFile,"background image",10*1024*1024);checkFile(logoFile,"logo",5*1024*1024);
   let backgroundObjectId=String(fd.get("backgroundObjectId")||""),logoObjectId=String(fd.get("logoObjectId")||"");
   if(hasFile(backgroundFile))backgroundObjectId=await uploadEventImageObject(eventId,backgroundFile,"pass_background");
   else if(fd.has("removeBackground"))backgroundObjectId="";
   if(hasFile(logoFile))logoObjectId=await uploadEventImageObject(eventId,logoFile,"pass_logo");
   else if(fd.has("removeLogo"))logoObjectId="";
   const body={eventId,layout:String(fd.get("layout")||"cover"),accentColor:String(fd.get("accentColor")||"#6de3ec"),backgroundObjectId,logoObjectId,showName:fd.has("showName"),showPassCode:fd.has("showPassCode"),showVenue:fd.has("showVenue"),showInstructions:fd.has("showInstructions"),showFooter:fd.has("showFooter"),instructions_en:String(fd.get("instructions_en")||""),instructions_ru:String(fd.get("instructions_ru")||""),footer_en:String(fd.get("footer_en")||""),footer_ru:String(fd.get("footer_ru")||"")};
   await apiRequest("/api/admin/pass-templates",{method:"PUT",body});
   state.workspaceLoaded.adminPassTemplates=false;delete state.workspaceErrors.adminPassTemplates;loadWorkspaceData("/admin/pass-templates");render();toast(state.lang==="en"?"Pass style saved.":"Стиль пропусков сохранён.");return;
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
 if(ev.target.id==="attendance-event"){const id=ev.target.value;go("/volunteer/attendance?eventId="+id);refreshWorkspaceCache();}
});
window.addEventListener("hashchange",()=>{render();});
window.addEventListener("popstate",()=>{render();});
window.addEventListener("beforeunload",stopCamera);
window.addEventListener("keydown",ev=>{if(ev.key==="Escape"){if(state.passQrId){state.passQrId="";releasePassWakeLock();render();}closeModal();return;}if(ev.key==="Tab"){const modal=document.querySelector("#modal-root .modal");if(!modal)return;const f=modalFocusable();if(!f.length){ev.preventDefault();return;}const first=f[0],last=f[f.length-1];if(!modal.contains(document.activeElement)){ev.preventDefault();first.focus();}else if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus();}else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus();}}});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")refreshPasses();});
window.addEventListener("focus",()=>{if(document.visibilityState!=="hidden")refreshPasses();});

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
function workspaceErrorPanel(key){
 const en=state.lang!=="ru",message=state.workspaceErrors?.[key]||"";
 return '<section class="glass panel workspace-error" role="alert"><div class="empty-icon" aria-hidden="true">!</div><h3>'+(en?"This section could not be loaded":"Не удалось загрузить раздел") +'</h3><p>'+safeText(message|| (en?"The request failed. Please try again.":"Запрос не выполнен. Попробуйте ещё раз."))+'</p><button class="btn btn-primary" type="button" data-action="retry-workspace" data-key="'+safeText(key)+'">'+(en?"Try again":"Повторить") +'</button></section>';
}

document.addEventListener("toggle",ev=>{
 const group=ev.target?.closest?.("details[data-workspace-group]");
 if(!group)return;
 try{localStorage.setItem("eventhub.workspace."+group.dataset.workspaceGroup,group.open?"1":"0");}catch{}
},true);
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
 return '<div class="account-identity"><span class="tiny">'+(state.lang==="ru"?"ВЫ ВОШЛИ":"SIGNED IN")+'</span><b>'+safeText(accountEmail||state.account.email||state.account.full_name||"Verified account")+'</b><div class="toolbar">'+visibleRoles.map(label=>'<span class="badge">'+safeText(label)+'</span>').join("")+'</div></div>';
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

function publicFeedbackSection(eventId){
 const key=String(eventId);state.publicFeedback=state.publicFeedback||{};
 let item=state.publicFeedback[key];
 if(!item){
  item={loading:true,error:"",summary:null,feedback:[]};state.publicFeedback[key]=item;
  const loadFeedback=()=>{apiRequest("/api/public/events/"+encodeURIComponent(key)+"/feedback").then(result=>{item.summary=result.summary||{responses:0,average_rating:null};item.feedback=result.feedback||[];})
   .catch(error=>{item.error=error.message||"Public reviews could not be loaded.";})
   .finally(()=>{item.loading=false;if(currentRoute()===eventPath(eventById(key)))render();});};
  if(typeof window.requestIdleCallback==="function")window.requestIdleCallback(loadFeedback,{timeout:1500});
  else window.setTimeout(loadFeedback,0);
 }
 if(item.loading)return '<section class="glass panel"><h3>Attendee reviews</h3><p class="muted">Loading published reviews…</p></section>';
 if(item.error)return '<section class="glass panel"><h3>Attendee reviews</h3><p class="tiny">Reviews are temporarily unavailable.</p></section>';
 const rows=(item.feedback||[]).map(review=>'<article class="list-item"><div class="list-main"><b>'+safeText(review.anonymous?"Anonymous":review.participant_name||"EventHub attendee")+' · '+safeText(review.rating)+'/5</b><span>'+safeText(review.comment||"")+'</span></div><span class="tiny">'+displayDate(review.created_at)+'</span></article>').join("");
 const summary=item.summary||{};
 return '<section class="glass panel"><div class="panel-head"><h3>Attendee reviews</h3><span class="badge">'+safeText(summary.responses||0)+' reviews</span></div><p class="lead">'+(summary.average_rating==null?"—":safeText(summary.average_rating))+' / 5 average rating</p>'+(rows||'<p class="muted">No public reviews yet.</p>')+'</section>';
}
function renderEventDetail(id){
 const e=eventById(id||state.selectedEvent);
 if(!e)return pageShell('<div class="glass panel" style="max-width:620px;margin:35px auto;text-align:center"><h2>'+t("notFound")+'</h2><p class="muted">This event is not in the published catalogue.</p><a class="btn btn-primary" href="/events" data-route="/events">← '+t("backEvents")+'</a></div>');
 const eventCompleted=eventIsPast(e),canRegister=e.registration_open===true&&!eventCompleted;
 const gallery=Array.isArray(e.media)?e.media:[];
 const cover=e.cover_image_url||"";
 const mediaText=(item,base)=>{const a=state.lang==="ru"?item[base+"_ru"]:item[base+"_en"];return a||item[base+"_en"]||item[base+"_ru"]||"";};
 const coverStyle=cover?"height:250px;background-image:linear-gradient(180deg,rgba(8,18,30,.08),rgba(8,18,30,.45)),url("+safeText(cover)+");background-size:cover;background-position:center":"height:250px";
 const galleryHtml=gallery.length?'<section class="glass panel" style="margin-top:18px"><h3>'+(state.lang==="ru"?"Фотографии события":"Event photos")+'</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">'+gallery.map(item=>'<figure style="margin:0"><img src="'+safeText(item.url)+'" alt="'+safeText(mediaText(item,"alt")||local(e.name))+'" loading="lazy" decoding="async" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px">'+(mediaText(item,"caption")?'<figcaption class="tiny">'+safeText(mediaText(item,"caption"))+'</figcaption>':"")+'</figure>').join("")+'</div></section>':"";
 return pageShell('<div style="margin-bottom:18px"><a class="text-link" href="/events" data-route="/events">← '+t("backEvents")+'</a></div><div class="hero" style="padding:0 0 28px;grid-template-columns:1fr .8fr"><div><span class="badge '+(canRegister?"success":"warning")+'">● '+(eventCompleted?(state.lang==="en"?"Completed":"Завершено"):(canRegister?t("open"):t("closed")))+'</span><div class="eyebrow" style="margin-top:16px">'+t("events")+'</div><h1 style="font-size:clamp(34px,4.6vw,52px)">'+safeText(local(e.name))+'</h1><p class="lead">'+safeText(local(e.desc))+'</p><div class="hero-actions"><button class="btn btn-primary" data-action="register-event" data-id="'+safeText(e.id)+'" '+(canRegister?"":"disabled")+'>'+t("register")+' ↗</button><button class="btn btn-ghost" data-action="add-calendar" data-id="'+safeText(e.id)+'">Add to calendar</button><button class="btn btn-ghost" data-action="share">↗ Share</button></div></div><div class="featured-card glass" style="transform:none;width:100%"><div class="featured-cover cover-2" style="'+coverStyle+'"><span class="cover-label">'+t("featured")+'</span></div><div class="featured-info"><div class="featured-topline"><span>'+displayDate(e.event_date)+'</span><span>'+safeText(e.time||"")+'</span></div><h3>'+safeText(local(e.name))+'</h3></div></div></div><div class="split"><div class="stack"><article class="glass panel"><h3>'+t("eventAbout")+'</h3><p class="muted">'+safeText(local(e.desc))+'</p></article></div><aside class="glass panel"><h3>'+t("whatToKnow")+'</h3>'+detailRow("◷",t("date"),displayDate(e.event_date)+" · "+(e.time||""))+detailRow("⌖",t("venue"),e.venue||"")+detailRow("♧",t("status"),canRegister?t("open"):t("closed"))+'<p class="tiny">Registration requires an active EventHub account. An approved registration receives a signed QR pass.</p></aside></div>'+galleryHtml+publicFeedbackSection(e.id));
}
function loadRegistrationCatalog(eventId){
 state.registrationCatalogs=state.registrationCatalogs||{};
 const key=String(eventId);
 if(state.registrationCatalogs[key])return state.registrationCatalogs[key];
 const item={loading:true,error:"",sessions:[],tickets:[]};state.registrationCatalogs[key]=item;
 Promise.all([apiRequest("/api/public/events/"+encodeURIComponent(key)+"/sessions"),apiRequest("/api/public/events/"+encodeURIComponent(key)+"/tickets")])
 .then(([sessions,tickets])=>{item.sessions=sessions.sessions||[];item.tickets=tickets.tickets||[];})
 .catch(error=>{item.error=error.message||"Ticket options could not be loaded.";})
 .finally(()=>{item.loading=false;if(currentRoute()===eventPath(eventById(key))+"/register")render();});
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
  try{sessionStorage.setItem("eventhub-return-to",eventPath(e)+"/register");}catch{}
  return pageShell('<div class="glass panel" style="max-width:620px;margin:35px auto"><h2>Sign in to register</h2><p class="muted">Create or sign in to an EventHub account, then return to this registration form.</p><a class="btn btn-primary" href="/login" data-route="/login">Sign in</a></div>');
 }
 if(eventIsPast(e)||e.registration_open!==true)return pageShell(pageHead(t("register"),"Registration closed","Registration for this event is currently closed.")+'<a class="btn btn-ghost" href="'+localizedPath(eventPath(e))+'" data-route="'+eventPath(e)+'">Back to event</a>');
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
 }else selectionMarkup='<div class="notice">Ticket inventory has not been configured for this event. Registration is paused until an authorized event administrator adds a ticket type. <a class="text-link" href="/help" data-route="/help">Help centre</a>.</div>';
 return pageShell('<div style="margin-bottom:18px"><a class="text-link" href="'+localizedPath(eventPath(e))+'" data-route="'+eventPath(e)+'">← '+t("back")+'</a></div>'+pageHead(t("register").toUpperCase(),"Register for "+safeText(local(e.name)),"Choose sessions and tickets, then complete the participant details.")+'<div class="split"><section class="glass panel"><div class="eyebrow">'+t("event")+'</div><h3>'+safeText(local(e.name))+'</h3><p class="muted">'+displayDate(e.event_date)+' · '+safeText(e.time||"")+' · '+safeText(e.venue||"")+'</p><form id="registration-form" data-event-id="'+safeText(e.id)+'" style="margin-top:22px">'+selectionMarkup+fields+turnstileWidget()+'<div class="field"><label style="display:flex;align-items:flex-start;gap:8px"><input type="checkbox" name="consent" value="yes" required style="width:16px;min-height:16px;margin:0"> I agree to the event terms and privacy notice.</label></div><div id="registration-result"></div><button class="btn btn-primary" type="submit" '+(catalog.loading||catalog.error||!catalog.tickets.length?"disabled":"")+' >Submit registration</button></form></section><aside class="stack"><div class="glass panel"><h3>What happens next?</h3><p class="muted">Your request is checked for duplicate registrations and capacity. Pending or waitlisted status appears in My Hub. A secure QR pass is issued only after approval. Tickets appear under My Tickets after registration.</p></div><div class="notice warning">Online card payments and refunds are not available. Any manual payment instructions are shown by the event organiser.</div></aside></div>');
}
function renderAuth(kind){
 const en=state.lang==="en",L=(e,r)=>en?e:r;
 const mfaHeading=Array.isArray(state.mfaRecoveryCodes)?L("Save your recovery codes","Сохраните резервные коды"):state.mfaSetup?L("Protect your Super Admin account","Защитите аккаунт суперадминистратора"):L("Verify your identity","Подтвердите личность");
 const mfaDescription=Array.isArray(state.mfaRecoveryCodes)?L("Store these one-time codes somewhere private and secure.","Храните одноразовые коды в надёжном и безопасном месте."):state.mfaSetup?L("Add EventHub to your authenticator app using the setup key below.","Добавьте EventHub в приложение-аутентификатор с помощью ключа ниже."):L("Enter a current six-digit authenticator code or an unused recovery code.","Введите действующий шестизначный код из приложения или неиспользованный резервный код.");
 const mfaShell=content=>pageShell('<div class="auth-layout auth-v2"><section class="auth-card glass"><div class="eyebrow">'+t("workspace")+'</div><h1 class="auth-heading">'+mfaHeading+'</h1><p class="auth-sub">'+mfaDescription+'</p>'+content+'</section></div>');
 if(Array.isArray(state.mfaRecoveryCodes))return mfaShell('<div class="notice warning">'+L("These recovery codes are shown once. Each code can be used one time if your authenticator is unavailable.","Эти резервные коды показываются только один раз. Каждый код можно использовать однократно, если приложение-аутентификатор недоступно.")+'</div><div class="glass panel" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0">'+state.mfaRecoveryCodes.map(code=>'<code style="font-size:13px;font-weight:700;letter-spacing:1px">'+safeText(code)+'</code>').join("")+'</div><form data-form="mfa-recovery-saved"><button class="btn btn-primary" style="width:100%" type="submit">'+L("I have saved my recovery codes","Я сохранил(а) резервные коды")+'</button></form>');
 if(state.mfaSetup)return mfaShell('<div class="notice">'+L("Open your authenticator app, add a new account, and enter this setup key manually.","Откройте приложение-аутентификатор, добавьте аккаунт и введите этот ключ вручную.")+'</div><div class="glass panel" style="margin:14px 0;text-align:center"><div class="eyebrow">'+L("One-time setup key","Одноразовый ключ настройки")+'</div><code style="font-size:18px;font-weight:800;letter-spacing:2px;word-break:break-all">'+safeText(state.mfaSetup.secret)+'</code><p class="muted" style="font-size:11px;margin-top:12px">'+L("Account:","Аккаунт:")+' '+safeText(state.mfaSetup.email||"Primary Owner")+' · EventHub · '+L("30-second codes","коды каждые 30 секунд")+'</p></div><form data-form="mfa-enroll-confirm"><div class="field"><label>'+L("Six-digit authenticator code","Шестизначный код из приложения")+'</label><input class="input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></div><button class="btn btn-primary" style="width:100%" type="submit">'+L("Confirm and enable MFA","Подтвердить и включить MFA")+'</button></form>');
 if(state.mfaChallenge)return mfaShell('<form data-form="mfa-challenge"><div class="field"><label>'+L("Authenticator or recovery code","Код из приложения или резервный код")+'</label><input class="input" name="code" minlength="6" maxlength="40" autocomplete="one-time-code" autocapitalize="characters" required></div><button class="btn btn-primary" style="width:100%" type="submit">'+L("Verify and sign in","Подтвердить и войти")+'</button></form>');

 const isSignup=kind==="signup",isForgot=kind==="forgot",isVerify=kind==="verify";
 const telegramPendingToken=state.telegramPendingToken||new URLSearchParams(location.search).get("telegram_pending")||"";
 const isTelegramPending=!!telegramPendingToken;
 const heading=isSignup?t("signUpTitle"):isForgot?t("forgotTitle"):isVerify?t("verifyTitle"):isTelegramPending?L("Finish Telegram sign-in","Завершите вход через Telegram"):t("loginTitle");
 const desc=isSignup?L("One account for event registrations, QR passes and community updates.","Один аккаунт для заявок на события, QR-пропусков и новостей сообщества.")
  :isForgot?L("Enter your email to get a recovery code, then set a new password.","Укажите почту, чтобы получить код восстановления, затем задайте новый пароль.")
  :isVerify?L("Enter the six-digit code we sent to your email.","Введите шестизначный код, который мы отправили на вашу почту.")
  :isTelegramPending?L("Verify your email address to finish creating your EventHub account.","Подтвердите почту, чтобы завершить создание аккаунта EventHub.")
  :L("Sign in to see your registrations, passes and updates.","Войдите, чтобы открыть свои заявки, пропуска и обновления.");
 const tabs=(isSignup||kind==="login")&&!isTelegramPending?'<nav class="auth-tabs" aria-label="'+(en?"Account access":"Вход в аккаунт")+'"><a href="/login" data-route="/login" class="'+(isSignup?"":"active")+'"'+(isSignup?"":' aria-current="page"')+'>'+t("signIn")+'</a><a href="/signup" data-route="/signup" class="'+(isSignup?"active":"")+'"'+(isSignup?' aria-current="page"':'')+'>'+t("createAccount")+'</a></nav>':"";
 const pwToggle='<button class="auth-pw-toggle" type="button" data-action="toggle-password" aria-label="'+(en?"Show password":"Показать пароль")+'" aria-pressed="false">'+(en?"Show":"Показать")+'</button>';
 const googleLogo='<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
 const telegramLogo='<svg viewBox="0 0 256 256" aria-hidden="true" focusable="false"><defs><linearGradient id="tg-auth-grad" x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" stop-color="#2AABEE"/><stop offset="100%" stop-color="#229ED9"/></linearGradient></defs><path fill="url(#tg-auth-grad)" d="M128 0C94.06 0 61.48 13.494 37.5 37.49A128.04 128.04 0 0 0 0 128c0 33.934 13.5 66.514 37.5 90.51C61.48 242.506 94.06 256 128 256s66.52-13.494 90.5-37.49c24-23.996 37.5-56.576 37.5-90.51s-13.5-66.514-37.5-90.51C194.52 13.494 161.94 0 128 0Z"/><path fill="#fff" d="M57.94 126.648c37.32-16.256 62.2-26.974 74.64-32.152 35.56-14.786 42.94-17.354 47.76-17.441 1.06-.017 3.42.245 4.96 1.49 1.28 1.05 1.64 2.47 1.82 3.467.16.996.38 3.266.2 5.038-1.92 20.24-10.26 69.356-14.5 92.026-1.78 9.592-5.32 12.808-8.74 13.122-7.44.684-13.08-4.912-20.28-9.63-11.26-7.386-17.62-11.982-28.56-19.188-12.64-8.328-4.44-12.906 2.76-20.386 1.88-1.958 34.64-31.748 35.26-34.45.08-.338.16-1.598-.6-2.262-.74-.666-1.84-.438-2.64-.258-1.14.256-19.12 12.152-54 35.686-5.1 3.508-9.72 5.218-13.88 5.128-4.56-.098-13.36-2.584-19.9-4.708-8-2.606-14.38-3.984-13.82-8.41.28-2.304 3.46-4.662 9.52-7.072Z"/></svg>';
 const social='<div class="auth-social"><button class="provider-btn" data-action="google-login" type="button" aria-label="'+t("continueGoogle")+'" title="'+t("continueGoogle")+'"><span class="provider-ico google" aria-hidden="true">'+googleLogo+'</span></button><button class="provider-btn telegram-provider" data-action="telegram-login" type="button" aria-label="'+t("continueTelegram")+'" title="'+t("continueTelegram")+'"><span class="provider-ico" aria-hidden="true">'+telegramLogo+'</span></button></div>';
 let form="";
 if(isTelegramPending)form=state.telegramEmailRequested
  ?'<form data-form="telegram-verify" class="auth-form"><div class="field"><label for="telegram-email">'+t("email")+'</label><input id="telegram-email" class="input" type="email" name="email" required autocomplete="email" value="'+safeText(state.authEmail||"")+'"></div><div class="field"><label for="telegram-code">'+L("Six-digit email code","Шестизначный код из письма")+'</label><input id="telegram-code" class="input auth-code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" placeholder="000000"></div><button class="btn btn-primary auth-submit" type="submit">'+L("Verify email and finish Telegram sign-in","Подтвердить почту и завершить вход через Telegram")+'</button></form>'
  :'<form data-form="telegram-email" class="auth-form"><div class="field"><label for="telegram-email">'+t("email")+'</label><input id="telegram-email" class="input" type="email" name="email" required autocomplete="email" placeholder="name@example.com"></div><button class="btn btn-primary auth-submit" type="submit">'+L("Continue with verified email","Продолжить с подтверждённой почтой")+'</button></form>';
 else if(isVerify)form='<form data-form="verify" class="auth-form"><div class="field"><label for="verify-email">'+t("email")+'</label><input id="verify-email" class="input" type="email" name="email" required autocomplete="email" value="'+safeText(state.authEmail||"")+'"></div><div class="field"><label for="verify-code">'+L("Six-digit verification code","Шестизначный код подтверждения")+'</label><input id="verify-code" class="input auth-code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" placeholder="000000"></div><button class="btn btn-primary auth-submit" type="submit">'+L("Verify email","Подтвердить почту")+'</button></form><p class="auth-switch"><a class="text-link" href="/login" data-route="/login">← '+L("Back to sign in","Вернуться ко входу")+'</a></p>';
 else if(isSignup)form='<form data-form="signup" class="auth-form"><div class="field"><label for="signup-name">'+t("name")+'</label><input id="signup-name" class="input" name="name" required autocomplete="name" maxlength="100" value="'+safeText(state.vkRegistrationName||"")+'" placeholder="'+(en?"Anna Ivanova":"Анна Иванова")+'"></div><div class="field"><label for="signup-email">'+t("email")+'</label><input id="signup-email" class="input" type="email" name="email" required autocomplete="email" placeholder="name@example.com"></div><div class="field"><label for="signup-phone">'+L("Phone (+country code)","Телефон (с кодом страны)")+'</label><input id="signup-phone" class="input" type="tel" name="phone" required autocomplete="tel" placeholder="+7 900 000 00 00"></div><div class="auth-grid-2"><div class="field"><label for="signup-password">'+t("password")+'</label><div class="auth-pw"><input id="signup-password" class="input" type="password" name="password" minlength="8" required autocomplete="new-password" placeholder="'+L("At least 8 characters","Не менее 8 символов")+'">'+pwToggle+'</div></div><div class="field"><label for="signup-confirm">'+t("confirmPassword")+'</label><input id="signup-confirm" class="input" type="password" name="confirm" minlength="8" required autocomplete="new-password"></div></div><label class="auth-check"><input type="checkbox" name="acceptTerms" required><span>'+L('I accept the <a href="/terms" data-route="/terms">Terms</a> and the <a href="/privacy" data-route="/privacy">Privacy notice</a>.','Я принимаю <a href="/terms" data-route="/terms">Условия</a> и <a href="/privacy" data-route="/privacy">Политику конфиденциальности</a>.')+'</span></label><button class="btn btn-primary auth-submit" type="submit">'+t("createAccount")+'</button></form><div class="auth-divider">'+L("or continue with","или войдите через")+'</div>'+(state.vkRegistrationToken?"":social)+'<p class="auth-switch">'+t("alreadyAccount")+' <a class="text-link" href="/login" data-route="/login">'+t("signInLink")+'</a></p>';
 else if(isForgot)form='<form data-form="forgot" class="auth-form"><div class="field"><label for="forgot-email">'+t("email")+'</label><input id="forgot-email" class="input" type="email" name="email" required autocomplete="email" value="'+safeText(state.authEmail||"")+'"></div><button class="btn btn-ghost auth-submit" type="button" data-action="request-recovery">'+L("Send recovery code","Отправить код восстановления")+'</button><div class="field" style="margin-top:14px"><label for="forgot-code">'+L("Six-digit recovery code","Шестизначный код восстановления")+'</label><input id="forgot-code" class="input auth-code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" placeholder="000000"></div><div class="field"><label for="forgot-password">'+L("New password","Новый пароль")+'</label><div class="auth-pw"><input id="forgot-password" class="input" type="password" name="password" minlength="8" required autocomplete="new-password" placeholder="'+L("At least 8 characters","Не менее 8 символов")+'">'+pwToggle+'</div></div><button class="btn btn-primary auth-submit" type="submit">'+L("Reset password","Сбросить пароль")+'</button></form><p class="auth-switch"><a class="text-link" href="/login" data-route="/login">← '+L("Back to sign in","Вернуться ко входу")+'</a></p>';
 else form='<form data-form="login" class="auth-form"><div class="field"><label for="login-email">'+t("email")+'</label><input id="login-email" class="input" type="email" name="email" required autocomplete="email" placeholder="name@example.com"></div><div class="field"><div class="auth-label-row"><label for="login-password">'+t("password")+'</label><a class="text-link" href="/forgot-password" data-route="/forgot-password">'+t("forgot")+'</a></div><div class="auth-pw"><input id="login-password" class="input" type="password" name="password" required autocomplete="current-password" placeholder="••••••••">'+pwToggle+'</div></div><button class="btn btn-primary auth-submit" type="submit">'+t("signIn")+'</button></form><div class="auth-divider">'+L("or continue with","или войдите через")+'</div>'+social+'<p class="auth-switch">'+t("noAccount")+' <a class="text-link" href="/signup" data-route="/signup">'+t("createAccount")+'</a></p>';
 const visual='<aside class="auth-visual" aria-hidden="true"><img src="/assets/hostel5-building.webp" alt=""><div class="auth-visual-copy"><span class="eyebrow">'+(en?"KSMU HOSTEL 5":"КГМУ · ОБЩЕЖИТИЕ № 5")+'</span><div class="auth-visual-title">'+L("Your place at Hostel 5.","Ваше место в общежитии № 5.")+'</div><p>'+L("Events, QR passes and community updates in one account.","События, QR-пропуска и новости сообщества в одном аккаунте.")+'</p></div></aside>';
 return pageShell('<div class="auth-layout auth-v2">'+visual+'<section class="auth-card glass">'+tabs+'<div class="eyebrow">'+t("workspace")+'</div><h1 class="auth-heading">'+heading+'</h1><p class="auth-sub">'+desc+'</p>'+(state.vkRegistrationToken&&isSignup?'<div class="notice">'+L("Your VK identity is verified. Complete your EventHub profile and verify your email to activate this account.","Личность VK подтверждена. Заполните профиль EventHub и подтвердите почту, чтобы активировать аккаунт.")+'</div>':state.vkLinkAfterLogin?'<div class="notice">'+L("Sign in to your existing EventHub account to link the verified VK identity. No accounts will be merged by email.","Войдите в существующий аккаунт EventHub, чтобы привязать подтверждённый VK. Аккаунты не объединяются по совпадению почты.")+'</div>':"")+'<div data-auth-result></div>'+form+'</section></div>');
}
function renderLegal(path){
 const en=state.lang==="en";
 const L=(e,r)=>en?e:r;
 const head=title=>pageHead(L("LEGAL","ДОКУМЕНТЫ"),title,"");
 const sec=(title,body)=>'<h3>'+title+'</h3><p class="muted">'+body+'</p>';
 if(path==="/terms"){
  const sections=[
   [L("Who runs EventHub","Кто ведёт EventHub"),
    L("EventHub is a student service run by the Hostel 5 student council at KSMU (Kazan). It is not an official KSMU information system.","EventHub — студенческий сервис студенческого совета общежития № 5 КГМУ (Казань). Это не официальная информационная система КГМУ.")+" "+L("Official operator: the Hostel 5 student council at KSMU (Kazan). The council is not a separate legal entity.","Официальный оператор: студенческий совет общежития № 5 КГМУ (Казань). Совет не является отдельным юридическим лицом.")],
   [L("Account and registration data","Данные аккаунта и регистраций"),
    L("EventHub stores account details, event registrations and attendance records to run the service. Send only the data an event organiser asks for. Registrations and QR passes are visible only to the account owner and to authorised event staff.","EventHub хранит данные аккаунта, заявки на события и отметки о посещении, чтобы сервис работал. Указывайте только те данные, которые запрашивает организатор события. Заявки и QR-пропуска видят только владелец аккаунта и уполномоченные сотрудники события.")],
   [L("Sign-in and account security","Вход и безопасность аккаунта"),
    L("You can sign in with Telegram or with an email address and password. Keep your password and your Telegram account safe. Never share your login or your QR pass. If you think someone else has access to your account, contact support at once. The student council can suspend or close an account that breaks these rules, sends false data or harms other users. Requests to restore access and appeals go through the support form.","Войти можно через Telegram или по email и паролю. Берегите пароль и аккаунт Telegram. Не передавайте свой вход и QR-пропуск другим людям. Если вы думаете, что к вашему аккаунту получил доступ кто-то ещё, сразу напишите в поддержку. Студенческий совет может приостановить или закрыть аккаунт, который нарушает эти правила, отправляет недостоверные данные или вредит другим пользователям. Запросы на восстановление доступа и апелляции отправляйте через форму поддержки.")+" "+L("The Hostel 5 student council reviews suspensions. Send an appeal through the support form within 30 days.","Блокировки рассматривает студенческий совет общежития № 5. Апелляцию можно подать через форму поддержки в течение 30 дней.")],
   [L("Registration and approval","Заявка и подтверждение"),
    L("A registration is saved as pending. An administrator approves or rejects it. When an event is full, new registrations go to the waitlist. An administrator can cancel a registration that breaks these rules.","Заявка сохраняется со статусом «ожидает». Администратор подтверждает или отклоняет её. Если мест нет, новые заявки попадают в список ожидания. Администратор может отменить заявку, которая нарушает правила.")],
   [L("QR passes","QR-пропуска"),
    L("An approved registration gets a signed QR pass. An administrator can revoke a pass. Do not share your pass.","Подтверждённая заявка получает подписанный QR-пропуск. Администратор может отозвать пропуск. Не передавайте свой пропуск другим людям.")],
   [L("Payments","Оплата"),
    L("Online payments and refunds are not enabled. Any manual payment rules are set by the event organiser.","Онлайн-оплата и возвраты не подключены. Правила ручной оплаты задаёт организатор события.")],
   [L("Photos","Фотографии"),
    L("Event organisers upload event photos. Photos may be used on the event card and event page. To ask for removal, contact support.","Организаторы загружают фотографии событий. Фото могут показываться на карточке и странице события. Чтобы попросить удалить фото, напишите в поддержку.")],
   [L("Service availability","Доступность сервиса"),
    L("EventHub is run by students. Events can change or be cancelled by their organisers.","EventHub ведут студенты. Организаторы могут изменить или отменить событие.")+" "+L("If an organiser cancels a paid event, the organiser sets and pays the refund by their own rule.","Если организатор отменяет платное событие, возврат по своим правилам делает организатор.")],
   [L("Changes","Изменения"),
    L("The Hostel 5 student council can update these rules. The latest version is always on this page.","Студенческий совет общежития № 5 может обновлять эти правила. Актуальная версия всегда на этой странице.")+" "+L("Last update: 24 December 2026. Important changes are shown in the app and in the Hostel 5 channel.","Последнее обновление: 24 декабря 2026. О важных изменениях мы сообщаем в приложении и в канале общежития № 5.")]
  ];
  return pageShell(head(L("Terms of use","Правила пользования"))+'<div class="glass panel">'+sections.map(item=>sec(item[0],item[1])).join("")+'</div>');
 }
 if(path==="/privacy"){
  const sections=[
   [L("Who runs EventHub and who is responsible for your data","Кто ведёт EventHub и кто отвечает за данные"),
    L("EventHub is run by the Hostel 5 student council at KSMU (Kazan). The student council decides how personal data in EventHub is used.","Сервис EventHub ведёт студенческий совет общежития № 5 КГМУ (Казань). Студенческий совет определяет, как используются персональные данные в EventHub.")+" "+L("Personal data operator: the Hostel 5 student council at KSMU (Kazan). The responsible person is the chair of the student council.","Оператор персональных данных: студенческий совет общежития № 5 КГМУ (Казань). Ответственное лицо — председатель студенческого совета.")],
   [L("What data we collect","Какие данные мы собираем"),
    L("Account details: name, email address, phone number if you enter it, and the password for email sign-in, which we keep only in hashed form. Telegram sign-in: your Telegram account ID and the profile details Telegram shares with us, such as name and username. Event registrations and the answers you send in event forms. Attendance records and QR pass checks. Support requests, feedback and uploaded files. Technical data needed for sign-in and security, such as IP address, browser and device type, and request times.","Данные аккаунта: имя, email, телефон, если вы его укажете, и пароль для входа по email, который хранится только в виде хеша. Вход через Telegram: ID аккаунта Telegram и данные профиля, которые Telegram передаёт нам, например имя и username. Заявки на события и ответы в формах событий. Отметки о посещении и проверки QR-пропусков. Обращения в поддержку, отзывы и загруженные файлы. Технические данные, нужные для входа и безопасности: IP-адрес, браузер и тип устройства, время запросов.")],
   [L("Sign-in and session","Вход и сессия"),
    L("Email sign-in uses a secure session token that your browser stores for this site. Telegram sign-in goes through Telegram (oauth.telegram.org); we do not receive your Telegram password. Signing out removes the session from this site.","Вход по email использует защищённый токен сессии, который ваш браузер хранит для этого сайта. Вход через Telegram проходит на стороне Telegram (oauth.telegram.org); пароль от Telegram мы не получаем. Выход из аккаунта удаляет сессию на сайте.")],
   [L("Why we use it","Зачем мы используем данные"),
    L("To register you for events, issue and check QR passes, send event notices, answer support requests and keep the service safe.","Для записи на события, выпуска и проверки QR-пропусков, отправки уведомлений о событиях, ответов на обращения в поддержку и защиты сервиса.")],
   [L("Data kept on your device (PWA and offline use)","Данные на вашем устройстве (PWA и работа без интернета)"),
    L("EventHub can be installed as an app (PWA). The app keeps its page files on your device for offline use, remembers your language and theme choice, and keeps a short copy of the public event list for the current browser session. Volunteer scanners can also queue attendance scans on the device while offline until they upload. This data stays on your device and is removed when you clear site data or uninstall the app.","EventHub можно установить как приложение (PWA). Приложение хранит файлы страниц на устройстве для работы без интернета, запоминает выбранные язык и тему и хранит короткую копию публичной афиши на время текущей сессии браузера. Волонтёры-сканировщики также могут сохранять отметки о посещении на устройстве без интернета до загрузки на сервер. Эти данные остаются на вашем устройстве и удаляются, когда вы очищаете данные сайта или удаляете приложение.")],
   [L("How long we keep data","Сколько мы храним данные"),
    L("Account data is kept while your account is active, and for 30 days after a deletion request. Registrations and attendance records are kept for 1 year. Support requests are kept for 1 year. Backups are kept for 90 days. Old technical operation logs are deleted automatically after 90 days.","Данные аккаунта хранятся, пока аккаунт активен, и ещё 30 дней после запроса на удаление. Заявки и отметки о посещении хранятся 1 год. Обращения в поддержку хранятся 1 год. Резервные копии хранятся 90 дней. Старые технические журналы работы удаляются автоматически через 90 дней.")],
   [L("Your consent","Ваше согласие"),
    L("When you send a registration, you agree to the processing of your personal data for the stated purpose. You can withdraw your consent at any time.","Отправляя заявку, вы соглашаетесь на обработку персональных данных для указанной цели. Согласие можно отозвать в любой момент.")],
   [L("Your rights","Ваши права"),
    L("You can ask to see, correct or delete your data, or withdraw your consent. Send a request to the Hostel 5 student council through the support form.","Вы можете запросить доступ к своим данным, их исправление или удаление, а также отозвать согласие. Отправьте запрос студенческому совету общежития № 5 через форму поддержки.")+" "+L("We answer within 10 working days. Contact the Hostel 5 student council through the support form.","Мы отвечаем в течение 10 рабочих дней. Обращайтесь к студенческому совету общежития № 5 через форму поддержки.")],
   [L("Changes and contact","Изменения и связь"),
    L("The student council can update this policy. The latest version is always on this page.","Студенческий совет может обновлять эту политику. Актуальная версия всегда на этой странице.")+" "+L("Last update: 24 December 2026.","Последнее обновление: 24 декабря 2026.")]
  ];
  return pageShell(head(L("Privacy policy","Политика конфиденциальности"))+'<div class="glass panel">'+sections.map(item=>sec(item[0],item[1])).join("")+'</div>');
 }
 return pageShell(head(L("Contacts","Контакты"))+'<div class="glass panel"><h3>'+L("Hostel 5 student council","Студенческий совет общежития № 5")+'</h3><p class="muted">'+L("EventHub is run by the Hostel 5 student council at KSMU in Kazan. Events take place at Hostel 5. The venue of each event is shown on its event page.","EventHub ведёт студенческий совет общежития № 5 КГМУ в Казани. Мероприятия проходят в общежитии № 5. Место каждого события указано на его странице.")+'</p><h3>'+L("Questions and help","Вопросы и помощь")+'</h3><p class="muted">'+L("Use the support form. Signed-in users can open their requests in My hub. Guests can send a request from the help page.","Напишите через форму поддержки. Авторизованные пользователи видят свои обращения в личном кабинете. Гости могут отправить запрос со страницы помощи.")+'</p><p class="muted">'+L("The support form is the official contact channel of the Hostel 5 student council. All requests go to the student council.","Форма поддержки — официальный канал связи со студенческим советом общежития № 5. Все обращения получает студенческий совет.")+'</p><div class="toolbar"><a class="btn btn-primary" href="/help" data-route="/help">'+L("Open help and support","Открыть помощь и поддержку")+'</a></div></div>');
}function header(){
 const path=currentRoute(),items=[["/","home"],["/events","events"],["/announcements","news"],["/about","about"],["/help","help"]];
 const en=state.lang==="en";
 const accountMenu=state.account?'<details class="account-menu"><summary class="account-menu-trigger" aria-label="'+(en?"Account ":"Аккаунт ")+safeText(String(state.account.full_name||state.account.email||"A").trim().charAt(0).toUpperCase())+'"><span class="account-menu-avatar" aria-hidden="true">'+safeText(String(state.account.full_name||state.account.email||"A").trim().charAt(0).toUpperCase())+'</span><span class="account-menu-label">'+(en?"Account":"Аккаунт")+'</span><span aria-hidden="true">⌄</span></summary><div class="account-menu-panel"><div class="account-menu-head"><b>'+(en?"Your account":"Ваш аккаунт")+'</b><button type="button" class="btn btn-ghost btn-small" data-action="close-account-menu">'+(en?"Close":"Закрыть")+'</button></div>'+accountRoleIdentity(state.account.email||"")+'<nav class="account-menu-links" aria-label="'+(en?"Account destinations":"Разделы аккаунта")+'"><a href="/me" data-route="/me">'+(en?"Personal workspace":"Личный кабинет")+'</a><a href="/me/profile" data-route="/me/profile">'+(en?"Profile and settings":"Профиль и настройки")+'</a><a href="/me/sessions" data-route="/me/sessions">'+(en?"Security and sessions":"Безопасность и сеансы")+'</a>'+(hasWebRole("volunteer")||hasWebRole("admin")?'<a href="/volunteer" data-route="/volunteer">'+t("volunteer")+'</a>':"")+(hasWebRole("admin")?'<a href="/admin" data-route="/admin">'+t("admin")+'</a>':"")+'</nav><button class="btn btn-quiet account-menu-logout" type="button" data-action="logout">'+(en?"Sign out":"Выйти")+'</button></div></details>':'<a class="btn btn-primary btn-small header-join" href="/signup" data-route="/signup" aria-label="'+(en?"Join the Community":"Присоединиться")+'"><span class="btn-label-full" aria-hidden="true">'+(en?"Join the Community":"Присоединиться")+'</span><span class="btn-label-short" aria-hidden="true">'+(en?"Join":"Вступить")+'</span></a><a class="btn btn-ghost btn-small" href="/login" data-route="/login">'+t("signIn")+'</a>';
 return '<header class="topbar"><div class="topbar-inner"><a class="brand" href="/" data-route="/"><span class="brand-mark"><img src="/assets/hostel5-brand.webp" alt="" aria-hidden="true" loading="eager"></span><span class="brand-copy"><span class="brand-title">KSMU HOSTEL 5</span><span class="brand-sub">'+(en?"EVENTS & COMMUNITY":"СОБЫТИЯ И СООБЩЕСТВО")+'</span></span></a><nav class="topnav" aria-label="Main navigation">'+items.map(x=>'<a href="'+localizedPath(x[0])+'" data-route="'+x[0]+'" class="'+(path===x[0]?"active":"")+'"'+(x[0]==="/announcements"?' title="'+t("news")+'"':'')+'>'+(x[0]==="/announcements"&&en?"News":t(x[1]))+'</a>').join("")+'</nav><div class="header-actions"><button class="lang-btn" data-action="language" aria-label="'+(en?"EN — Change language":"RU — Сменить язык")+'">'+(en?"EN":"RU")+'</button><button class="theme-btn" data-action="theme" aria-label="'+(en?"Change theme":"Сменить тему")+'">'+(state.theme==="light"?"☼":state.theme==="dark"?"☾":"◐")+'</button>'+accountMenu+'</div></div></header>';
}
document.addEventListener("click",async ev=>{
 const b=ev.target.closest("[data-action]");if(!b)return;
 const action=b.dataset.action,id=b.dataset.id;
 if(action==="retry-passes"){ev.preventDefault();refreshWorkspaceCache();render();return;}
 if(action==="retry-events"){ev.preventDefault();b.disabled=true;eventsLoadState="loading";eventsLoadError="";render();await loadPublicEvents();return;}
 if(action==="refresh-passes"){
  ev.preventDefault();const en=state.lang!=="ru";b.disabled=true;
  try{const p=await apiRequest("/api/me/passes");state.passes=p.passes||[];state.passesError="";render();toast(en?"Passes refreshed.":"Пропуска обновлены.");}
  catch(error){state.passesError=error.message||"Unable to refresh passes.";render();}
  return;
 }
 if(action==="show-qr"){
  ev.preventDefault();const pass=(state.passes||[]).find(item=>String(item.id)===String(id));
  if(!pass||!passValidity(pass).valid){toast(state.lang==="ru"?"Этот пропуск больше не действует.":"This pass is no longer valid for entry.");return;}
  state.passQrId=pass.id;render();acquirePassWakeLock();setTimeout(()=>document.querySelector(".pass-qr-close")?.focus(),0);return;
 }
 if(action==="close-qr"){ev.preventDefault();state.passQrId="";releasePassWakeLock();render();return;}
 if(action==="copy-pass-code"){
  ev.preventDefault();const en=state.lang!=="ru",pass=(state.passes||[]).find(item=>String(item.id)===String(id)),code=String(pass?.passCode||"");if(!code)return;
  try{await navigator.clipboard.writeText(code);toast(en?"Pass code copied.":"Код пропуска скопирован.");}catch{window.prompt(en?"Copy this pass code":"Скопируйте код пропуска",code);}return;
 }
 if(action==="share-pass"){
  ev.preventDefault();const en=state.lang!=="ru",pass=(state.passes||[]).find(item=>String(item.id)===String(id));if(!pass)return;
  const url=location.origin+location.pathname+"#/me/pass/"+encodeURIComponent(pass.id),title=passEventTitle(pass);
  if(navigator.share){try{await navigator.share({title,text:en?"My event pass":"Мой пропуск на мероприятие",url});return;}catch(error){if(error?.name==="AbortError")return;}}
  try{await navigator.clipboard.writeText(url);toast(en?"Pass link copied.":"Ссылка на пропуск скопирована.");}catch{window.prompt(en?"Copy this pass link":"Скопируйте ссылку на пропуск",url);}return;
 }
 if(action==="add-pass-calendar"){
  ev.preventDefault();const en=state.lang!=="ru",pass=(state.passes||[]).find(item=>String(item.id)===String(id));if(!pass||!passValidity(pass).valid)return;
  const date=String(pass.event_date||"").replace(/-/g,"");if(!date){toast(en?"The event date is not available.":"Дата мероприятия недоступна.");return;}
  const time=String(pass.event_time||"00:00").slice(0,5).replace(":","")+"00",esc=v=>String(v||"").replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
  const template=passTemplateData(pass),note=state.lang==="ru"?template.instructions_ru:template.instructions_en;
  const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//EventHub//KSMU Hostel 5//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:eventhub-pass-"+pass.id+"@ksmuhostel5.cc.cd","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z"),"DTSTART;TZID=Europe/Moscow:"+date+"T"+time,"SUMMARY:"+esc(passEventTitle(pass)),"LOCATION:"+esc(pass.venue||""),"DESCRIPTION:"+esc(note),"END:VEVENT","END:VCALENDAR"].join("\r\n");
  const blob=new Blob([ics],{type:"text/calendar;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="KSMU-Hostel-5-event-"+date+".ics";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
 }
 if(action==="load-pass-template"){
  ev.preventDefault();const scope=$("#pass-template-scope")?.value||"";if(!scope)return;
  state.passTemplateScope=scope;state.workspaceLoaded.adminPassTemplates=false;delete state.workspaceErrors.adminPassTemplates;loadWorkspaceData("/admin/pass-templates");render();return;
 }
 if(action==="reset-pass-template"){
  ev.preventDefault();const en=state.lang!=="ru",scope=String(b.closest("form")?.dataset.scope||state.passTemplateScope||""),label=scope==="global"?(en?"Reset the global pass style to the built-in default?":"Сбросить глобальный стиль пропусков к встроенному значению?"):(en?"Reset this event pass style to the global default?":"Сбросить стиль пропусков мероприятия к глобальному стилю?");
  if(!scope||!window.confirm(label))return;b.disabled=true;
  try{await apiRequest("/api/admin/pass-templates"+(scope==="global"?"":"?eventId="+encodeURIComponent(scope)),{method:"DELETE",body:{}});state.workspaceLoaded.adminPassTemplates=false;delete state.workspaceErrors.adminPassTemplates;loadWorkspaceData("/admin/pass-templates");render();toast(en?"Pass style reset.":"Стиль пропусков сброшен.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="copy-transfer-token"){
  const token=String(b.dataset.token||"");if(!token)return;
  try{await navigator.clipboard.writeText(token);toast("Token copied.");}catch{window.prompt("Copy this one-time token",token);}return;
 }
 if(action==="retry-registration-catalog"){delete state.registrationCatalogs[String(id)];render();return;}
 if(action==="retry-support"){ev.preventDefault();const key="guestSupport:/me/support";delete state.workspaceErrors[key];state.workspaceLoaded[key]=false;loadWorkspaceData("/me/support");render();return;}
 if(action==="close-account-menu"){ev.preventDefault();const menu=b.closest(".account-menu");if(menu){menu.removeAttribute("open");menu.querySelector("summary")?.focus();}return;}
 if(action==="retry-workspace-chunk"){ev.preventDefault();state.workspaceChunkError="";render();return;}
 if(action==="retry-workspace"){ev.preventDefault();const key=String(b.dataset.key||"");if(!key)return;delete state.workspaceErrors[key];state.workspaceLoaded[key]=false;loadWorkspaceData(currentRoute());render();return;}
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
  ev.preventDefault();
  const pass=(state.passes||[]).find(p=>String(p.id)===String(id));
  if(!pass){toast("Pass is no longer available. Refresh your passes.");return;}
  if(!String(pass.qrToken||"").trim()||!window.createHostel5QR){toast("This pass has no QR token. Refresh the page and try again.");return;}
  try{
   const source=window.createHostel5QRReady
    ? await window.createHostel5QRReady(pass.qrToken)
    : window.createHostel5QR(pass.qrToken);
   if(!source)throw new Error("QR generator is not available. Please retry.");
   const response=await fetch(source,{cache:"no-store"});
   if(!response.ok)throw new Error("QR image could not be prepared.");
   const blob=await response.blob();
   const objectUrl=URL.createObjectURL(blob);
   const link=document.createElement("a");
   link.href=objectUrl;
   link.download="KSMU-Hostel-5-pass-"+String(pass.passCode||pass.id||"event").replace(/[^A-Za-z0-9_-]/g,"")+".gif";
   document.body.appendChild(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);
  }catch(error){toast(error?.message||"Unable to download the QR pass.");}
  return;
 }
 if(action==="add-calendar"){
  const event=eventById(id);if(!event){toast(state.lang==="ru"?"Событие не найдено в опубликованной афише.":"Event is not available in the published catalogue.");return;}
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
  if(!window.confirm(state.lang==="ru"?"Отозвать эту сессию? Устройство будет разлогинено.":"Revoke this session? The device will be signed out."))return;
  b.disabled=true;try{await apiRequest("/api/me/sessions/"+encodeURIComponent(id),{method:"DELETE"});state.workspaceLoaded={};await refreshSession();render();toast(state.lang==="ru"?"Сессия отозвана.":"Session revoked.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="revoke-other-sessions"){
  if(!window.confirm(state.lang==="ru"?"Выйти на всех остальных устройствах?":"Sign out all other devices?"))return;
  b.disabled=true;try{await apiRequest("/api/me/sessions/revoke-others",{method:"POST",body:{}});state.workspaceLoaded={};render();toast(state.lang==="ru"?"Остальные сессии отозваны.":"Other sessions revoked.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="archive-event"){
  if(!window.confirm(state.lang==="ru"?"Архивировать это событие? Существующие заявки и пропуска сохранятся.":"Archive this event? Existing registrations and passes will be retained."))return;
  b.disabled=true;try{await apiRequest("/api/admin/events/"+encodeURIComponent(id)+"/archive",{method:"POST",body:{}});refreshWorkspaceCache();render();toast(state.lang==="ru"?"Событие архивировано.":"Event archived.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="revoke-role"){
  if(!window.confirm(state.lang==="ru"?"Отозвать это назначение роли?":"Revoke this role assignment?"))return;
  b.disabled=true;try{await apiRequest("/api/admin/roles/"+encodeURIComponent(id),{method:"DELETE"});refreshWorkspaceCache();render();toast(state.lang==="ru"?"Роль отозвана.":"Role revoked.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="toggle-door-mode"){
  state.doorMode=!state.doorMode;
  if(state.doorMode)window.Hostel5Door?.requestWakeLock();else window.Hostel5Door?.releaseWakeLock();
  render();return;
 }
 if(action==="retry-rejected-scan"){
  const scanId=String(b.dataset.id||"");if(!scanId)return;
  b.disabled=true;let db=null;try{
   db=await offlineScanStore();
   const record=await new Promise((resolve,reject)=>{const tx=db.transaction("rejected","readonly"),req=tx.objectStore("rejected").get(scanId);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});
   if(!record){toast(state.lang==="ru"?"Сохранённый скан не найден.":"Saved scan not found.");await refreshRejectedScans();return;}
   await new Promise((resolve,reject)=>{const tx=db.transaction("rejected","readwrite");tx.objectStore("rejected").delete(scanId);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
   await queueOfflineScan({clientScanId:crypto.randomUUID(),eventId:Number(record.eventId),token:String(record.token||""),checkpoint:String(record.checkpoint||""),scannedAt:new Date().toISOString()});
  }catch(error){toast(error.message||(state.lang==="ru"?"Не удалось снова поставить скан в очередь.":"Scan could not be queued again."));}finally{if(db)db.close();}
  await refreshRejectedScans();await flushOfflineScans();render();return;
 }
 if(action==="remove-rejected-scan"){
  const scanId=String(b.dataset.id||"");if(!scanId)return;
  b.disabled=true;let db=null;try{db=await offlineScanStore();await new Promise((resolve,reject)=>{const tx=db.transaction("rejected","readwrite");tx.objectStore("rejected").delete(scanId);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}catch(error){toast(error.message||(state.lang==="ru"?"Не удалось удалить сохранённый скан.":"Saved scan could not be removed."));}finally{if(db)db.close();}
  await refreshRejectedScans();render();toast(state.lang==="ru"?"Сохранённый скан удалён.":"Saved scan removed.");return;
 }
 if(action==="reset-attendance"){
  const registrationId=b.dataset.registrationId||"",checkpoint=b.dataset.checkpoint||"";
  if(!registrationId||!checkpoint){toast(state.lang==="ru"?"Запись посещения неполная.":"Attendance record is incomplete.");return;}
  if(!window.confirm(state.lang==="ru"?"Сбросить всё для этой заявки и точки входа? Отметка посещения и связанные офлайн-сканы будут удалены.":"Reset everything for this registration and checkpoint? This deletes the attendance scan and related offline scan records."))return;
  const reason=requestReason(state.lang==="ru"?"Сбросить эту точку входа?":"Reset this attendance checkpoint?");if(!reason)return;
  b.disabled=true;try{const p=await apiRequest("/api/admin/attendance/reset",{method:"POST",body:{registrationId,checkpoint,reason}});refreshWorkspaceCache();render();toast(p.message||(state.lang==="ru"?"Посещение сброшено.":"Attendance reset."));}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="reset-all-attendance"){
  if(!window.confirm(state.lang==="ru"?"Сбросить ВСЕ точки входа для этой заявки? Все отметки посещения и связанные офлайн-сканы будут удалены.":"Reset ALL checkpoints for this registration? This deletes every attendance scan and related offline scan records."))return;
  const reason=requestReason(state.lang==="ru"?"Сбросить все точки входа для этой заявки?":"Reset all attendance checkpoints for this registration?");if(!reason)return;
  b.disabled=true;try{const p=await apiRequest("/api/admin/registrations/"+encodeURIComponent(id)+"/reset-attendance",{method:"POST",body:{reason}});refreshWorkspaceCache();render();toast(p.message||(state.lang==="ru"?"Все точки входа сброшены.":"All attendance checkpoints were reset."));}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="reissue-pass"){
  if(!window.confirm(state.lang==="ru"?"Выпустить новый пропуск? Старый код и QR-пропуск перестанут работать.":"Reissue this pass? The old pass code and QR pass will stop working."))return;
  const reason=requestReason(state.lang==="ru"?"Выпустить новый пропуск?":"Reissue this pass?");if(!reason)return;
  b.disabled=true;try{const p=await apiRequest("/api/admin/registrations/"+encodeURIComponent(id)+"/reissue-pass",{method:"POST",body:{reason}});refreshWorkspaceCache();render();toast(state.lang==="ru"?"Новый пропуск выпущен: "+(p.passCode||"")+". Старый пропуск больше не действует.":"New pass issued: "+(p.passCode||"")+". The old pass no longer works.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="revoke-pass"){
  if(!window.confirm(state.lang==="ru"?"Отозвать одобренную заявку и её QR-пропуск?":"Revoke this approved registration and its QR pass?"))return;
  const reason=requestReason(state.lang==="ru"?"Отозвать этот пропуск?":"Revoke this pass?");if(!reason)return;
  b.disabled=true;try{await apiRequest("/api/admin/registrations/"+encodeURIComponent(id)+"/revoke",{method:"POST",body:{reason}});refreshWorkspaceCache();render();toast(state.lang==="ru"?"Пропуск отозван.":"Pass revoked.");}catch(error){b.disabled=false;toast(error.message);}return;
 }
 if(action==="print-attendance"){
  const rows=(state.adminAttendance||[]).map(a=>[a.full_name||a.email||"Participant",a.event_title||("Event #"+a.event_id),a.pass_code||"—",a.checkpoint||"",displayDateTime(a.scanned_at)]);
  if(!rows.length){toast("No attendance rows to print.");return;}
  const filters=[state.adminAttendanceEventId?"Event selected":"All events",state.adminAttendanceCheckpoint?"Checkpoint: "+state.adminAttendanceCheckpoint:"All checkpoints",state.adminAttendanceQuery?"Search: "+state.adminAttendanceQuery:""].filter(Boolean).join(" · ");
  if(!window.Hostel5Door?.printTable("EventHub backup attendee list",["Participant","Event","Pass code","Checkpoint","Scanned at"],rows))toast("Allow pop-ups to print the backup list.");
  toast("Backup list opened for printing. "+filters);return;
 }
 if(action==="export-audit"){
  const rows=[["Date","Actor","Action","Target type","Target ID","Details"],...(state.adminAudit||[]).map(a=>[a.created_at||"",a.full_name||a.email||"System",a.action||"",a.target_type||"",a.target_id||"",JSON.stringify(a.details||{})])];
  const csv="\uFEFF"+rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="eventhub-audit.csv";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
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
function oauthErrorMessage(code){return code==="cancelled"?"Sign-in was cancelled.":code==="not_configured"?"This sign-in provider is not configured.":code==="link_required"?"This email already has an EventHub account that is not verified yet. Sign in with email and password, verify your email, then try Google again.":code==="inactive"?"This EventHub account is not active. Please contact the event team.":"Sign-in could not be completed. Please try again.";}
async function exchangeOAuthCode(code){
 if(!code)return false;
 try{
  const authResult=await accountRequest("oauth/exchange",{code});
  
  
  state.oauthError="";
  if(await handleOwnerMfaGate(authResult))return false;
  return true;
 }catch(error){
  
  
  state.oauthError=error.message||"Sign-in could not be completed. Please try again.";
  return false;
 }
}
async function restoreOAuthSession(){
 const params=new URLSearchParams(location.search);
 const flowId=params.get("oauth_flow")||"";
 const popupHandoff=!!flowId&&/^[A-Za-z0-9_-]{16,80}$/.test(flowId)&&typeof BroadcastChannel==="function"&&(window.name==="eventhub-oauth-"+flowId||!!window.opener);
 const oauthError=params.get("oauth_error");
 if(oauthError){
  if(popupHandoff&&sendOAuthPopupHandoff("error",oauthError,flowId))return false;
  history.replaceState(null,"",location.pathname+"#/login");
  state.oauthError=oauthErrorMessage(oauthError);
  return false;
 }
 const telegramPending=params.get("telegram_pending");
 if(telegramPending){
  if(popupHandoff&&sendOAuthPopupHandoff("telegram",telegramPending,flowId))return false;
  state.telegramPendingToken=telegramPending;
  history.replaceState(null,"",location.pathname+"#/login");
  return false;
 }
 const code=params.get("oauth_code");
 if(!code)return false;
 if(popupHandoff&&sendOAuthPopupHandoff("code",code,flowId))return false;
 history.replaceState(null,"",location.pathname+"#/login");
 return await exchangeOAuthCode(code);
}

function clearVkRegistrationState(){
 state.vkRegistrationToken="";state.vkRegistrationName="";state.vkLinkAfterLogin=false;
 try{sessionStorage.removeItem("eventhub-vk-registration-token");sessionStorage.removeItem("eventhub-vk-registration-name");sessionStorage.removeItem("eventhub-vk-link-after-login");sessionStorage.removeItem("eventhub-vk-registration-email");}catch{}
}
async function completePendingVkLink(){
 const pendingToken=state.vkRegistrationToken||(()=>{try{return sessionStorage.getItem("eventhub-vk-registration-token")||"";}catch{return "";}})();
 const shouldLink=state.vkLinkAfterLogin||(()=>{try{return sessionStorage.getItem("eventhub-vk-link-after-login")==="1";}catch{return false;}})();
 if(!shouldLink||!pendingToken||!state.account||!sessionToken())return false;
 try{
  await apiRequest("/auth/vk/link",{method:"POST",body:{pendingToken}});
  clearVkRegistrationState();
  authNotice(state.lang==="en"?"Your VK identity is now linked to this EventHub account.":"Ваш VK-аккаунт привязан к этой учётной записи EventHub.");
  return true;
 }catch(error){
  authNotice(error.message||"VK linking could not be completed. Reopen EventHub from VK and try again.","error");
  return false;
 }
}
async function restoreVKLaunch(){
 const vk=window.EventHubVK;
 if(!vk?.isEmbedded||!vk.hasLaunchEnvelope||typeof vk.getLaunchParams!=="function")return false;
 const launchParams=String(vk.getLaunchParams()||"");
 if(!launchParams)return false;
 try{
  const result=await apiRequest("/auth/vk/launch",{method:"POST",body:{launchParams}});
  history.replaceState(null,"",location.pathname+location.search+location.hash);
  if(result.registrationRequired){
   state.vkRegistrationToken=String(result.pendingToken||"");
   state.vkRegistrationName=String(result.suggestedName||"");
   state.vkLinkAfterLogin=true;
   try{
    sessionStorage.setItem("eventhub-vk-registration-token",state.vkRegistrationToken);
    sessionStorage.setItem("eventhub-vk-registration-name",state.vkRegistrationName);
    sessionStorage.setItem("eventhub-vk-link-after-login","1");
   }catch{}
   go("/signup");render();
   authNotice(state.lang==="en"?"Your VK identity is verified. Create an EventHub account or sign in to link an existing one.":"Личность VK подтверждена. Создайте аккаунт EventHub или войдите, чтобы привязать существующий.");
   return false;
  }
  if(await handleOwnerMfaGate(result))return false;
  if(result.accessToken)saveSessionToken(result.accessToken);
  if(result.linked){
   clearVkRegistrationState();
   toast(state.lang==="en"?"VK identity linked successfully.":"VK-аккаунт успешно привязан.");
   return false;
  }
  if(result.accessToken){
   const ok=await refreshSession();if(!ok)throw new Error("The VK session could not be verified.");
   return true;
  }
  return !!state.account;
 }catch(error){
  history.replaceState(null,"",location.pathname+location.hash);
  state.oauthError=error.message||"VK sign-in could not be completed. Reopen EventHub from VK and try again.";
  return false;
 }
}

window.addEventListener("beforeinstallprompt",(event)=>{event.preventDefault();state.pwaInstallPrompt=event;updatePwaBanners();});
window.addEventListener("appinstalled",()=>{state.pwaInstallPrompt=null;updatePwaBanners();});
window.addEventListener("online",()=>{updatePwaBanners();refreshOfflineBanner();});
window.addEventListener("offline",()=>{updatePwaBanners();refreshOfflineBanner();});
window.addEventListener("resize",()=>updatePwaBanners());
async function bootEventHub(){
 // Paint public routes from the local shell before waiting for session/config/catalogue APIs.
 // A cached account may populate the header immediately; refreshSession below remains authoritative.
 const initialCachedSession=readSessionCache();
 if(initialCachedSession){state.account=initialCachedSession.account;state.roles=initialCachedSession.roles||[];}
 const initialRoute=currentRoute();
 if(["/","/events","/about","/announcements","/help","/terms","/privacy","/contacts","/calendar","/volunteer"].includes(initialRoute))render();
 setupSessionSync();
 const oauthRestored=await restoreOAuthSession();
 const cachedSession=readSessionCache();
 if(cachedSession){state.account=cachedSession.account;state.roles=cachedSession.roles||[];}
 await refreshSession();
 const vkRestored=await restoreVKLaunch();
 let vkLinkFailed=false;
 if(oauthRestored&&state.account&&state.vkLinkAfterLogin)vkLinkFailed=!(await completePendingVkLink());
 startSessionKeepAlive();
 if((oauthRestored||vkRestored)&&state.account)go(consumeReturnTo());
 try{const cfg=await apiRequest("/api/public/config");state.publicConfig={turnstileSiteKey:String(cfg.turnstileSiteKey||"")};if(state.publicConfig.turnstileSiteKey)loadTurnstileScript();}catch{}
 if(window.Hostel5Door)state.recentScans=window.Hostel5Door.recentScans();
 if(state.account)await refreshRejectedScans();
 await Promise.all([loadPublicEvents(),loadPublicAnnouncements()]);
 const path=currentRoute();
 if(path.startsWith("/me")||path.startsWith("/admin")||path.startsWith("/volunteer")||path.startsWith("/organizer"))refreshWorkspaceCache();
 render();
 ensurePwaBanners();updatePwaBanners();scheduleOfflineProbe();
 if(state.oauthError){
  if(document.querySelector(".auth-card"))authNotice(state.oauthError,"error");
  else toast(state.oauthError);
  state.oauthError="";
 }
 if(vkLinkFailed)toast(state.lang==="en"?"Signed in, but VK linking could not be completed. Reopen EventHub from VK and try linking again.":"Вход выполнен, но привязать VK не удалось. Откройте EventHub из VK и повторите привязку.");
}
bootEventHub();

})();
