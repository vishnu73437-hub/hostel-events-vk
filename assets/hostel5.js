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
  authEmail: (()=>{try{return sessionStorage.getItem("eventhub-vk-registration-email")||"";}catch{return "";}})(),
  telegramEmailRequested: false,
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
function currentRoute(){ return (location.hash.replace(/^#/, "") || (location.pathname==="/login"?"/login":"/")).split("?")[0]; }
function go(path){ location.hash = path; }
function savePref(key,value){ try{localStorage.setItem(key,value);}catch{} }
function mobileNav(){
 const p=currentRoute(),en=state.lang==="en";
 const icon=paths=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+paths+'</svg>';
 const homeIcon=icon('<path d="M4 10.5 12 4l8 6.5"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>');
 const eventsIcon=icon('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>');
 const hubIcon=icon('<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5v1a2 2 0 0 0 0 4v1a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 14.5v-1a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="1.6 2.2"/>');
 const profileIcon=icon('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>');
 const links=[["/",en?t("home"):t("home"),homeIcon],["/events",t("events"),eventsIcon],[roleHome[state.role]||"/me",t("myHub"),hubIcon],["/me/profile",en?"Profile":"Профиль",profileIcon]];
 return links.map(x=>'<a href="#'+x[0]+'" data-route="'+x[0]+'" class="'+(p===x[0]?'active':'')+'"><span>'+x[2]+'</span>'+x[1]+'</a>').join("");
}
function footer(){
 return '<footer class="footer"><div class="container"><div class="footer-grid"><div class="footer-brand-col"><a class="brand" href="#/" data-route="/"><span class="brand-mark"><img src="/assets/hostel5-brand.webp" alt="" aria-hidden="true" loading="eager"></span><span><span class="brand-title">'+t("brand")+'</span><span class="brand-sub">'+t("sub")+'</span></span></a><p class="footer-brand" style="margin-top:14px">'+t("footerText")+'</p></div><div><h3 class="footer-section-title">'+t("discoverEvents")+'</h3><a href="#/events" data-route="/events">'+t("allEvents")+'</a><a href="#/calendar" data-route="/calendar">'+t("calendar")+'</a><a href="#/announcements" data-route="/announcements">'+t("news")+'</a></div><div><h3 class="footer-section-title">'+t("communityLinks")+'</h3><a href="#/about" data-route="/about">'+t("about")+'</a><a href="#/volunteer" data-route="/volunteer">'+t("volunteer")+'</a><a href="#/me/feedback" data-route="/me/feedback">'+t("feedback")+'</a></div><div><h3 class="footer-section-title">'+t("support")+'</h3><a href="#/help" data-route="/help">'+t("support")+'</a><a href="#/privacy" data-route="/privacy">'+t("privacy")+'</a><a href="#/terms" data-route="/terms">'+t("terms")+'</a><a href="#/contacts" data-route="/contacts">'+(state.lang==="en"?"Contacts":"Контакты")+'</a></div></div><div class="footer-bottom"><span>© 2026 · '+t("brand")+'</span><span>'+t("madeFor")+'</span></div></div></footer>';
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
function eventCard(e){
 const parts=eventDateParts(e),title=local(e.name),desc=local(e.desc);
 const status=e.registration_open===true?'<span class="event-status is-open">'+(state.lang==="en"?"Registration open":"Регистрация открыта")+'</span>':e.registration_open===false?'<span class="event-status is-closed">'+t("closed")+'</span>':'<span class="event-status">'+t("event")+'</span>';
 return '<article class="event-card"><div class="event-card-art"'+(e.cover_image_url?' style="background-image:linear-gradient(180deg,rgba(8,18,30,.08),rgba(8,18,30,.45)),url('+safeText(e.cover_image_url)+');background-size:cover;background-position:center"':'')+'><div class="event-date"><span>'+safeText(parts.month||"")+'</span><strong>'+safeText(parts.day||"—")+'</strong></div>'+(e.cover_image_url?"":'<div class="event-art-mark" aria-hidden="true">05</div>')+status+'</div><div class="event-body"><div class="event-meta-line"><span>'+safeText(parts.date||"")+(e.time?" · "+safeText(e.time):"")+'</span>'+(e.venue?'<span>'+safeText(e.venue)+'</span>':"")+'</div><h3>'+safeText(title)+'</h3><p>'+safeText(desc)+'</p><div class="event-bottom"><span>'+safeText(e.category||t("community"))+'</span><button class="action-link" data-action="open-event" data-id="'+safeText(e.id)+'">'+(state.lang==="en"?"Discover event":"Подробнее")+' ↗</button></div></div></article>';
}
function eventById(id){return events.find(e=>String(e.id)===String(id));}
function winterSeasonActive(now){const d=now||new Date();const m=d.getMonth()+1,day=d.getDate();return (m===12&&day>=15)||(m===1&&day<=15);}
function winterSnowAllowed(path){if(path==="/"||path==="/events"||path.startsWith("/events/")||path==="/about"||path==="/calendar"||path==="/announcements"||path==="/terms"||path==="/privacy"||path==="/contacts"||path.startsWith("/verify/"))return true;return false;}
function renderHome(){
 const cards=events.slice(0,3).map(eventCard).join("");
 const empty=eventsLoadState==="loading"?(state.lang==="en"?"Finding the next moments…":"Ищем ближайшие события…"):eventsLoadState==="error"?(state.lang==="en"?"The event calendar is temporarily unavailable. Please try again shortly.":"Календарь событий временно недоступен. Попробуйте позже."):(state.lang==="en"?"Our next gatherings are taking shape. Check back soon.":"Мы готовим новые встречи. Загляните сюда немного позже.");
 const en=state.lang==="en";
 const eventSection='<section class="container section home-events"><div class="section-head"><div><div class="eyebrow">'+(en?"THE HOSTEL 5 CALENDAR":"КАЛЕНДАРЬ ОБЩЕЖИТИЯ № 5")+'</div><h2>'+(en?"A little something to look forward to.":"То, чего стоит ждать.")+'</h2><p>'+(en?"Find a gathering, discover a new interest or meet someone new.":"Найдите встречу по интересам, откройте новое или познакомьтесь.")+'</p></div><a class="text-link" href="#/events" data-route="/events">'+(en?"Explore all events":"Все события")+' ↗</a></div><div class="event-grid">'+(cards||(eventsLoadState==="error"?'<div class="home-empty home-notice" role="status"><span class="home-empty-mark" aria-hidden="true">!</span><div><b>'+safeText(empty)+'</b><p>'+(en?"Check your connection or try again in a moment.":"Проверьте подключение или попробуйте ещё раз через минуту.")+'</p></div><button class="btn btn-ghost btn-small" type="button" data-action="retry-events">'+(en?"Try again":"Повторить")+'</button></div>':'<div class="home-empty"><span class="home-empty-mark">05</span><div><b>'+safeText(empty)+'</b><p>'+(en?"Published events will appear here with their date, place and registration details.":"Здесь появятся опубликованные события с датой, местом и условиями участия.")+'</p></div><a class="text-link" href="#/about" data-route="/about">'+(en?"Meet the community":"О сообществе")+' ↗</a></div>'))+'</div></section>';
 const values='<section class="container section home-values"><div class="section-head"><div><div class="eyebrow">'+(en?"MORE THAN A PLACE TO STAY":"БОЛЬШЕ, ЧЕМ ПРОСТО МЕСТО")+'</div><h2>'+(en?"The best part is who you share it with.":"Главное — люди рядом.")+'</h2><p>'+(en?"A small community can make room for big ideas, good conversations and lasting memories.":"Даже небольшое сообщество открывает пространство для больших идей, тёплых разговоров и воспоминаний.")+'</p></div></div><div class="value-grid"><article class="value-card"><span>01</span><div class="value-symbol">✳</div><h3>'+(en?"Find your people":"Свои люди")+'</h3><p>'+(en?"Meet neighbours, share interests and feel part of something.":"Знакомьтесь, находите общие интересы и становитесь частью сообщества.")+'</p></article><article class="value-card"><span>02</span><div class="value-symbol">↗</div><h3>'+(en?"Try something new":"Новое рядом")+'</h3><p>'+(en?"From relaxed meetups to ideas worth bringing to life.":"От уютных встреч до идей, которые хочется воплотить.")+'</p></article><article class="value-card"><span>03</span><div class="value-symbol">⌁</div><h3>'+(en?"Make it memorable":"Моменты вместе")+'</h3><p>'+(en?"The moments you remember often start with simply showing up.":"Яркие воспоминания часто начинаются с простого шага — прийти.")+'</p></article></div></section>';
 const community=announcements.length?'<section class="container section home-community"><div class="section-head"><div><div class="eyebrow">'+t("community")+'</div><h2>'+t("announcementsTitle")+'</h2><p>'+t("announcementText")+'</p></div><a class="text-link" href="#/announcements" data-route="/announcements">'+t("seeAll")+' ↗</a></div><div class="split equal">'+announcements.slice(0,2).map(announcementCard).join("")+'</div></section>':"";
 return '<div class="home-wrap"><section class="container hero hero-premium"><div class="hero-copy"><div class="hero-kicker"><span class="hero-kicker-dot"></span>'+(en?"KAZAN · KSMU HOSTEL 5":"КАЗАНЬ · ОБЩЕЖИТИЕ № 5 КГМУ")+'</div>'+(winterSeasonActive()?'<p class="winter-greeting"><span class="winter-greeting-mark" aria-hidden="true">✦</span>'+(en?"Happy New Year and Merry Christmas!":"С Новым годом и Рождеством!")+'<small>'+(en?"From the Hostel 5 student council":"От студенческого совета общежития № 5")+'</small></p>':'')+'<h1>'+(en?'Good things happen <em>when we come together.</em>':'Лучшее случается, <em>когда мы вместе.</em>')+'</h1><p class="lead">'+(en?"Discover the people, gatherings and ideas that make Hostel 5 feel like home. Your next favourite moment could be just around the corner.":"Открывайте людей, встречи и идеи, благодаря которым общежитие № 5 становится домом. Возможно, ваше следующее яркое событие уже близко.")+'</p><div class="hero-actions"><a class="btn btn-primary" href="#/events" data-route="/events">'+(en?"Explore events":"Смотреть события")+' <span>↗</span></a><a class="btn btn-quiet" href="#/about" data-route="/about">'+(en?"Our community":"О нашем сообществе")+'</a></div><div class="hero-footnote"><span class="hero-footnote-line"></span>'+(en?"A shared space for the Hostel 5 community":"Пространство для сообщества общежития № 5")+'</div></div><div class="hero-art hero-art-premium hero-art-photo" aria-label="KSMU Hostel 5 building photograph"><img class="hero-building-image" src="/assets/hostel5-building.webp" alt="KSMU Hostel 5 residential building at dusk" width="320" height="320" loading="lazy" fetchpriority="low" decoding="async">'+(winterSeasonActive()?'<span class="hero-snow" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="hero-shimmer" aria-hidden="true"></span>':'')+'<div class="hero-photo-caption"><span>KSMU HOSTEL 5</span><b>'+(en?"A place to belong.":"Место, где свои.")+'</b></div></div></section>'+eventSection+values+community+'<section class="container section home-cta"><div class="home-cta-inner"><div><div class="eyebrow">'+(en?"COME AS YOU ARE":"БУДЬТЕ СОБОЙ")+'</div><h2>'+(en?"There’s a place for you here.":"Здесь есть место для вас.")+'</h2><p>'+(en?"Start with an event. Stay for the people.":"Начните с события. Останьтесь ради людей.")+'</p></div><a class="btn btn-primary" href="#/signup" data-route="/signup">'+(en?"Join the community":"Присоединиться")+' ↗</a></div></section></div>'+footer();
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
  (state.account?'<p class="muted">'+(en?"You are signed in. Open your support requests in My hub to start a request and follow the replies.":"Вы вошли в аккаунт. Откройте обращения в личном кабинете, чтобы создать запрос и следить за ответами.")+'</p><div class="toolbar"><a class="btn btn-primary" href="#/me/support" data-route="/me/support">'+(en?"Open my support requests":"Открыть мои обращения")+'</a></div>'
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
 return pageShell('<div class="hero" style="padding-top:10px"><div><div class="eyebrow">'+t("about")+'</div><h1>'+t("aboutTitle")+'</h1><p class="lead">'+t("aboutText")+'</p><div class="hero-actions" style="margin-top:22px"><a class="btn btn-primary" href="#/events" data-route="/events">'+t("explore")+' ↗</a><a class="btn btn-quiet" href="#/help" data-route="/help">'+(en?"Help and support":"Помощь и поддержка")+'</a></div></div><div class="about-building-wrap"><img class="about-building" src="/assets/hostel5-building.webp" alt="KSMU Hostel 5 residential building" loading="lazy" decoding="async"></div></div><section class="section"><div class="eyebrow">'+t("values")+'</div><div class="event-grid" style="margin-top:18px">'+[['✧','valueOne','valueOneText'],['◎','valueTwo','valueTwoText'],['✦','valueThree','valueThreeText']].map(x=>'<article class="glass panel"><div class="stat-icon" style="margin-bottom:16px">'+x[0]+'</div><h3>'+t(x[1])+'</h3><p class="muted">'+t(x[2])+'</p></article>').join("")+'</div></section><section class="section"><div class="glass panel"><h3>'+(en?"Who runs EventHub":"Кто ведёт EventHub")+'</h3><p class="muted">'+(en?"EventHub is run by the Hostel 5 student council at KSMU (Kazan). The council plans and runs the events on this site. EventHub is not an official KSMU information system.":"EventHub ведёт студенческий совет общежития № 5 КГМУ (Казань). Совет планирует и проводит события на сайте. EventHub не является официальной информационной системой КГМУ.")+'</p><div class="toolbar" style="margin-top:14px">'+links.map(x=>'<a class="btn btn-ghost btn-small" href="#'+x[0]+'" data-route="'+x[0]+'">'+(en?x[1]:x[2])+'</a>').join("")+'</div></div></section>');
}
function renderCalendar(){
 const dates=events.slice().sort((a,b)=>(a.event_date||"").localeCompare(b.event_date||""));
 return pageShell(pageHead(t("calendar").toUpperCase(),t("calendarTitle"),t("calendarText"))+'<div class="glass panel"><div class="section-head"><h3>'+t("upcomingTitle")+'</h3></div><div class="stack">'+(dates.length?dates.map(e=>{const p=eventDateParts(e);return '<div class="list-item"><div class="avatar">'+safeText(p.day||"•")+'</div><div class="list-main"><b>'+safeText(local(e.name))+'</b><span>'+safeText(e.event_date||"")+' · '+safeText(e.time||"")+' · '+safeText(e.venue||"")+'</span></div><button class="action-link" data-action="open-event" data-id="'+safeText(e.id)+'">'+t("view")+' →</button></div>';}).join(""):'<div class="empty">'+(eventsLoadState==="loading"?(state.lang==="en"?"Loading events…":"Загрузка событий…"):(state.lang==="en"?"No published events yet.":"Пока нет опубликованных событий."))+'</div>')+'</div></div>');
}
function detailRow(icon,label,value){return '<div class="list-item"><div class="avatar">'+icon+'</div><div class="list-main"><span>'+label+'</span><b>'+safeText(value)+'</b></div></div>';}
function roleTitle(role,path){
 const publicTitles={"/":"Home","/events":"events","/calendar":"calendar","/announcements":"news","/about":"about","/help":"help","/terms":"terms","/privacy":"privacy","/contacts":"contact","/login":"signIn","/signup":"createAccount","/forgot-password":"forgotTitle"};
 if(path in publicTitles)return t(publicTitles[path]);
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
  ?'<a class="btn btn-primary" href="#/login" data-route="/login">'+(en?"Sign in":"Войти")+'</a>'
  :'<a class="btn btn-primary" href="#/" data-route="/">'+t("goHome")+'</a>';
 return pageShell('<div class="glass panel" style="max-width:620px;margin:40px auto;text-align:center;padding:32px"><div style="font-size:42px;margin-bottom:16px">◈</div><div class="eyebrow" style="justify-content:center">KSMU HOSTEL 5 · EVENTHUB</div><h2>'+item[0]+'</h2><p class="lead" style="margin:0 auto 21px">'+item[1]+'</p><div class="toolbar" style="justify-content:center">'+action+' <a class="btn btn-ghost" href="#/" data-route="/">'+t("goHome")+'</a></div></div>');
}
function toast(message){
 const stack=$("#toast-stack");if(!stack)return;
 const item=document.createElement("div");item.className="toast";item.textContent=message;stack.appendChild(item);
 window.setTimeout(()=>item.remove(),4300);
}
function ensurePwaBanners(){
 if(!document.getElementById("pwa-offline-banner")){
  const banner=document.createElement("div");banner.id="pwa-offline-banner";banner.setAttribute("role","status");banner.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:9998;display:none;gap:10px;align-items:center;justify-content:space-between;padding:10px 14px;border-radius:12px;background:#3a1f1f;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35);font:14px/1.4 Arial,sans-serif";
  const text=document.createElement("span");text.textContent=state.lang==="ru"?"Нет подключения к интернету. Некоторые функции недоступны.":"You're offline. Some features may be unavailable.";
  banner.appendChild(text);document.body.appendChild(banner);
 }
 if(!document.getElementById("pwa-install-banner")){
  const banner=document.createElement("div");banner.id="pwa-install-banner";banner.setAttribute("role","status");banner.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:9997;display:none;gap:10px;align-items:center;justify-content:space-between;padding:10px 14px;border-radius:12px;background:#10243e;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35);font:14px/1.4 Arial,sans-serif;flex-wrap:wrap";
  const text=document.createElement("span");text.textContent=state.lang==="ru"?"Установите EventHub на устройство для быстрого доступа.":"Install EventHub for quick access.";
  const actions=document.createElement("div");actions.style.cssText="display:flex;gap:8px";
  const installBtn=document.createElement("button");installBtn.type="button";installBtn.textContent=state.lang==="ru"?"Установить":"Install";installBtn.style.cssText="border:0;border-radius:8px;padding:7px 12px;background:#8ee8ee;color:#10243e;font-weight:700;cursor:pointer";
  installBtn.addEventListener("click",async()=>{const prompt=state.pwaInstallPrompt;if(!prompt)return;try{prompt.prompt();await prompt.userChoice;}catch{}state.pwaInstallPrompt=null;updatePwaBanners();});
  const dismissBtn=document.createElement("button");dismissBtn.type="button";dismissBtn.textContent="×";dismissBtn.setAttribute("aria-label","Dismiss");dismissBtn.style.cssText="border:0;background:transparent;color:#fff;font-size:18px;cursor:pointer";
  dismissBtn.addEventListener("click",()=>{state.pwaInstallDismissed=true;if(!state.pwaInstallPrompt){state.pwaIosHintDismissed=true;try{localStorage.setItem("hostel5-ios-install-dismissed","1");}catch{}}updatePwaBanners();});
  actions.append(installBtn,dismissBtn);banner.append(text,actions);document.body.appendChild(banner);
 }
}
function isMobileViewport(){try{return window.matchMedia("(max-width: 820px)").matches;}catch{return window.innerWidth<=820;}}
function isIOSDevice(){return /iphone|ipad|ipod/i.test(navigator.userAgent||"")||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);}
function isStandalonePwa(){try{return window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;}catch{return false;}}
let offlineProbeSeq=0,offlineProbeTimer=0;
function setOfflineBannerVisible(visible){
 const banner=document.getElementById("pwa-offline-banner");if(!banner)return;
 const bottom=isMobileViewport()?"calc(72px + env(safe-area-inset-bottom))":"calc(12px + env(safe-area-inset-bottom))";
 banner.style.bottom=bottom;
 banner.style.display=visible?"flex":"none";
}
function probeSiteReachable(){
 const controller=typeof AbortController!=="undefined"?new AbortController():null;
 const timer=controller?window.setTimeout(()=>{try{controller.abort();}catch{}},5000):0;
 const options={method:"GET",cache:"no-store"};if(controller)options.signal=controller.signal;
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
function updatePwaBanners(){
 ensurePwaBanners();
 const bottom=isMobileViewport()?"calc(72px + env(safe-area-inset-bottom))":"calc(12px + env(safe-area-inset-bottom))";
 const offlineBanner=document.getElementById("pwa-offline-banner");
 if(offlineBanner){offlineBanner.style.bottom=bottom;const text=offlineBanner.querySelector("span");if(text)text.textContent=state.lang==="ru"?"Нет подключения к интернету. Некоторые функции недоступны.":"You're offline. Some features may be unavailable.";}
 const installBanner=document.getElementById("pwa-install-banner");
 if(installBanner){
  const standalone=isStandalonePwa(),mobile=isMobileViewport();
  const showNative=!!state.pwaInstallPrompt&&!state.pwaInstallDismissed&&!standalone&&navigator.onLine&&mobile;
  // iOS Safari has no install prompt. Show the Share > Add to Home Screen hint instead.
  const showIos=!showNative&&isIOSDevice()&&!standalone&&!state.pwaIosHintDismissed&&navigator.onLine&&mobile;
  installBanner.style.display=(showNative||showIos)?"flex":"none";
  installBanner.style.bottom=bottom;
  const text=installBanner.querySelector("span");
  if(text)text.textContent=showIos?(state.lang==="ru"?"Установите EventHub: нажмите «Поделиться», затем «На экран «Домой»».":"Install EventHub: tap Share, then Add to Home Screen."):(state.lang==="ru"?"Установите EventHub на устройство для быстрого доступа.":"Install EventHub for quick access.");
  const installBtn=installBanner.querySelector("button");
  if(installBtn){installBtn.style.display=showIos?"none":"";installBtn.textContent=state.lang==="ru"?"Установить":"Install";}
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
 state.lang=state.lang==="en"?"ru":"en";savePref("hostel5-lang",state.lang);render();ensurePwaBanners();updatePwaBanners();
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
function sessionToken(){ try{return sessionStorage.getItem("eventhub-access-token")||"";}catch{return "";} }
function consumeReturnTo(){
 try{const path=sessionStorage.getItem("eventhub-return-to")||"";sessionStorage.removeItem("eventhub-return-to");return /^\/events\/[^/]+\/register$/.test(path)||/^\/invite\?token=[A-Za-z0-9_-]{40,60}$/.test(path)?path:"/me";}catch{return "/me";}
}
const SESSION_CACHE_VERSION=2;
function broadcastSessionChange(reason){try{if(typeof BroadcastChannel!=="undefined"){const channel=new BroadcastChannel("eventhub-session");channel.postMessage({reason:reason||"refresh",at:Date.now()});channel.close();}}catch{}try{localStorage.setItem("eventhub-session-sync",JSON.stringify({reason:reason||"refresh",at:Date.now()}));localStorage.removeItem("eventhub-session-sync");}catch{}}
function saveSessionToken(value){try{if(value)sessionStorage.setItem("eventhub-access-token",value);else sessionStorage.removeItem("eventhub-access-token");sessionStorage.removeItem("eventhub-session-cache");broadcastSessionChange(value?"login":"logout");}catch{}}
function readSessionCache(){try{const raw=sessionStorage.getItem("eventhub-session-cache");if(!raw)return null;const parsed=JSON.parse(raw);if(!parsed||parsed.version!==SESSION_CACHE_VERSION||parsed.token!==sessionToken())return null;if(typeof parsed.at!=="number"||Date.now()-parsed.at>604800000){clearSessionCache();return null;}return parsed;}catch{return null;}}
function writeSessionCache(account,roles){try{const minimal=account?{id:account.id||null,email:account.email||"",fullName:account.fullName||"",phone:account.phone||"",language:account.language||""}:null;sessionStorage.setItem("eventhub-session-cache",JSON.stringify({version:SESSION_CACHE_VERSION,token:sessionToken(),account:minimal,roles:Array.isArray(roles)?roles:[],at:Date.now()}));broadcastSessionChange("refresh");}catch{}}
function clearSessionCache(){try{sessionStorage.removeItem("eventhub-session-cache");}catch{}}
function handleSessionSync(payload){const reason=String(payload?.reason||"refresh");if(reason==="logout"){state.account=null;state.roles=[];clearSessionCache();try{sessionStorage.removeItem("eventhub-access-token");}catch{}stopSessionKeepAlive();render();return;}const token=sessionToken();if(token){refreshSession(true).then(()=>{startSessionKeepAlive();render();}).catch(()=>{});}else{state.account=null;state.roles=[];clearSessionCache();render();}}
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
 const headers={"Accept":"application/json",...(options.body&&!isFormData?{"Content-Type":"application/json"}:{}),...(sessionToken()?{"Authorization":"Bearer "+sessionToken()}:{}),...(options.headers||{})};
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
 return pageShell('<div class="glass panel" style="max-width:620px;margin:40px auto;text-align:center;padding:32px"><div class="eyebrow">'+t("brand")+'</div><h1>'+t("loginTitle")+'</h1><p class="lead">'+(state.lang==="en"?"Sign in to access your registrations and assigned workspace.":"Войдите, чтобы открыть регистрации и доступные кабинеты.")+'</p><a class="btn btn-primary" href="#/login" data-route="/login">'+t("signIn")+'</a></div>');
}
function noPermission(){
 return pageShell('<div class="glass panel" style="max-width:620px;margin:40px auto;text-align:center;padding:32px"><div class="eyebrow">'+t("brand")+'</div><h1>'+t("denied")+'</h1><p class="lead">'+(state.lang==="en"?"This account has not been assigned the required role for this workspace.":"Этой учётной записи не назначена роль для данного кабинета.")+'</p><a class="btn btn-primary" href="#/me" data-route="/me">'+t("myHub")+'</a></div>');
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
   catch{
    if(attempt<2&&sessionToken()){await new Promise(resolve=>window.setTimeout(resolve,250*Math.pow(3,attempt)));continue;}
    state.account=null;state.roles=[];saveSessionToken("");clearSessionCache();stopSessionKeepAlive();return false;
   }
  }
  return false;
 };
 sessionRefreshPromise=run();
 try{return await sessionRefreshPromise;}
 finally{sessionRefreshPromise=null;}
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
 document.body.classList.toggle("season-winter",winterSeasonActive());
 const themeMeta=document.querySelector('meta[name="theme-color"]');if(themeMeta)themeMeta.setAttribute("content",useLight?"#f5f4ef":"#101015");
 $("#site-header").innerHTML=header();
 const app=$("#app");
 const preservedHomeHeading=path==="/"?(app.querySelector('.hero-premium h1[data-lcp-preserve="true"]')||app.querySelector(".initial-home-shell .hero-premium h1")):null;
 const routeMarkup=renderRoute(path);
 if(preservedHomeHeading){
  const template=document.createElement("template");template.innerHTML=routeMarkup;
  const renderedHomeHeading=template.content.querySelector(".hero-premium h1");
  if(renderedHomeHeading){renderedHomeHeading.replaceWith(preservedHomeHeading);app.innerHTML="";app.appendChild(template.content);}
  else app.innerHTML=routeMarkup;
 }else app.innerHTML=routeMarkup;
 $("#mobile-bottom").innerHTML=mobileNav();
 const mobileNavElement=$("#mobile-bottom");if(mobileNavElement){const syncMobileNavHeight=()=>{const height=Math.ceil(mobileNavElement.getBoundingClientRect().height);if(height>0)document.documentElement.style.setProperty("--eventhub-mobile-nav-height",height+"px");};syncMobileNavHeight();if(!mobileNavElement.dataset.resizeObserverAttached&&"ResizeObserver" in window){const observer=new ResizeObserver(syncMobileNavHeight);observer.observe(mobileNavElement);mobileNavElement.dataset.resizeObserverAttached="true";}}
 document.body.classList.toggle("season-no-snow",!winterSnowAllowed(path)||!!document.querySelector("#app form")||!!document.querySelector(".scanner-layout"));
 const activeWorkspaceLink=$("#app .sidebar .side-link.active");const workspaceNav=activeWorkspaceLink?.closest(".workspace-nav-links");if(workspaceNav&&window.matchMedia("(max-width: 820px)").matches){const navRect=workspaceNav.getBoundingClientRect();const activeRect=activeWorkspaceLink.getBoundingClientRect();workspaceNav.scrollTo({left:Math.max(0,workspaceNav.scrollLeft+activeRect.left-navRect.left-(workspaceNav.clientWidth-activeRect.width)/2),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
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
 try{
  const p=await apiRequest("/api/public/events");
  const rows=Array.isArray(p.events)?p.events:[];
  events=rows.map(row=>{const media=mapEventMedia(row.media);return {id:String(row.id),name:{en:String(row.title_en||row.name||""),ru:String(row.title_ru||row.name||"")},desc:{en:String(row.description_en||row.description||""),ru:String(row.description_ru||row.description||"")},event_date:row.event_date||"",date:row.event_date||"",time:row.event_time||"",venue:row.venue||"",category:row.category||"community",status:row.status||"",registration_open:row.registration_open===true,registration_schema:row.registration_schema||[],price:row.payment_mode==="free"?"Free":"Manual payment",capacity:row.capacity||null,sessions:["Main session"],media,cover_image_url:absoluteEventMediaUrl(row.cover_image_url)||((media.find(item=>item.is_cover)||{}).url||"")};});
  eventsLoadState="ready";eventsLoadError="";
  try{sessionStorage.setItem("eventhub-events-cache",JSON.stringify(events));}catch{}
 }catch(error){
  let restored=false;
  try{const cached=sessionStorage.getItem("eventhub-events-cache");if(cached){events=JSON.parse(cached);eventsLoadState="ready";eventsLoadError="";restored=true;}}catch{}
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
function beginOAuthLogin(url){
 let popup=null;
 try{popup=window.open(url,"eventhub-oauth","width=520,height=720,menubar=no,toolbar=no,location=yes,status=no");}catch{popup=null;}
 if(!popup){window.location.assign(url);return;}
 try{popup.focus();}catch{}
}
function beginGoogleLogin(){beginOAuthLogin("https://api.ksmuhostel5.cc.cd/auth/oauth/google/start");}
function beginTelegramLogin(){beginOAuthLogin("https://api.ksmuhostel5.cc.cd/auth/oauth/telegram/start");}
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
  return pageShell('<div class="glass panel" style="max-width:680px;margin:30px auto;text-align:center;padding:32px"><span class="badge warning">'+(en?"NOT VERIFIED":"НЕ ПОДТВЕРЖДЁН")+'</span><h2>'+(en?"Certificate not valid":"Сертификат недействителен")+'</h2><p class="muted">'+safeText(lookup.error|| (en?"This certificate could not be found or has been revoked.":"Сертификат не найден или отозван."))+'</p><p class="tiny">'+safeText(code)+'</p><button class="btn btn-ghost" data-action="certificate-retry" data-id="'+safeText(code)+'">'+(en?"Try again":"Повторить")+'</button> <a class="btn btn-primary" href="#/" data-route="/">'+safeText(t("goHome"))+'</a></div>');
 }
 const certificate=lookup.certificate;
 return pageShell('<div class="glass panel" style="max-width:760px;margin:30px auto;padding:32px;text-align:center"><span class="badge success">'+(en?"VALID CERTIFICATE":"ПОДЛИННЫЙ СЕРТИФИКАТ")+'</span><div class="eyebrow" style="justify-content:center;margin-top:18px">KSMU HOSTEL 5 · EVENTHUB</div><h1 style="margin:18px 0">'+(en?"Certificate verified":"Сертификат подтверждён")+'</h1><p class="lead">'+(en?"This certificate was issued by EventHub and has not been revoked.":"Этот сертификат выдан EventHub и не был отозван.")+'</p><div class="stack" style="max-width:520px;margin:24px auto;text-align:left"><div class="list-item"><div class="list-main"><span>'+(en?"Participant":"Участник")+'</span><b>'+safeText(certificate.participant||"")+'</b></div></div><div class="list-item"><div class="list-main"><span>'+(en?"Event":"Мероприятие")+'</span><b>'+safeText(certificate.event||"")+'</b></div></div><div class="list-item"><div class="list-main"><span>'+(en?"Issued":"Дата выдачи")+'</span><b>'+safeText(displayDateTime(certificate.issuedAt))+'</b></div></div><div class="list-item"><div class="list-main"><span>'+(en?"Verification code":"Код проверки")+'</span><b>'+safeText(certificate.verificationCode||code)+'</b></div></div></div><a class="btn btn-ghost" href="#/" data-route="/">'+safeText(t("goHome"))+'</a></div>');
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
   $("#registration-result").innerHTML='<div class="notice success">'+safeText(p.message||"Registration submitted.")+'<br>'+(p.registration?.ticketIds?.length?"Your ticket selection has been saved. ":"")+'<a class="text-link" href="#/me/registrations" data-route="/me/registrations">View registration status</a></div>';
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
 if(ev.target.id==="attendance-event"){const id=ev.target.value;location.hash="/volunteer/attendance?eventId="+id;refreshWorkspaceCache();}
});
window.addEventListener("hashchange",()=>{render();});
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
function workspaceNavCompactLabel(key){
 const labels={
  dashboard:["Home","Главная"],registrations:["My regs","Заявки"],myPass:["Passes","Пропуска"],
  support:["Help","Поддержка"],feedback:["Reviews","Отзывы"],notifications:["Inbox","Уведомления"],profile:["Profile","Профиль"],
  volunteerHome:["Overview","Обзор"],scanner:["Scan QR","Сканер QR"],attendance:["Attendance","Посещения"],
  adminHome:["Overview","Обзор"],manageEvents:["Events","События"],adminRegistrations:["Entries","Заявки"],
  tickets:["Tickets","Билеты"],team:["Team","Команда"],media:["Media","Медиа"],analytics:["Reports","Отчёты"],
  auditLog:["Audit","Аудит"],communications:["Updates","Новости"],
  "Pass templates":["Passes","Шаблоны"],"Email templates":["Email","Письма"],
  "Super Admin Control Centre":["Owner","Владелец"],"Storage & backups":["Storage","Хранилище"]
 };
 const pair=labels[key];return pair?pair[state.lang==="ru"?1:0]:t(key);
}
function roleSidebar(role,path){
 const personal=[
  ["/me","⌂","dashboard"],["/me/registrations","▤","registrations"],["/me/pass","▦","myPass"],
  ["/me/support","✉","support"],["/me/feedback","✧","feedback"],["/me/notifications","♧","notifications"],["/me/profile","◎","profile"]
 ];
 const volunteer=[
  ["/volunteer","⌂","volunteerHome"],["/volunteer/scan","▣","scanner"],["/volunteer/attendance","▤","attendance"]
 ];
 const admin=[
  ["/admin","⌂","adminHome"],["/admin/support","✉","support"],["/admin/feedback","✧","feedback"],
  ["/admin/events","◫","manageEvents"],["/admin/registrations","▤","adminRegistrations"],["/admin/tickets","▣","tickets"],
  ["/admin/team","♙","team"],["/admin/media","▧","media"],["/admin/pass-templates","▦","Pass templates"],
  ["/admin/email-templates","✉","Email templates"],["/admin/analytics","▥","analytics"],["/admin/scan","▣","scanner"],
  ["/admin/attendance","✓","attendance"],["/admin/audit","◷","auditLog"],["/admin/communications","✉","communications"]
 ];
 if(hasWebRole("super_admin"))admin.unshift(["/admin/control-centre","⚙","Super Admin Control Centre"]);
 if(hasWebRole("super_admin"))admin.push(["/admin/storage","▣","Storage & backups"]);
 const active=item=>path===item[0]||(item[0]==="/me/pass"&&path.startsWith("/me/pass/"));
 const link=item=>{const full=t(item[2]),compact=workspaceNavCompactLabel(item[2]);return '<a class="side-link '+(active(item)?"active":"")+'" href="#'+item[0]+'" data-route="'+item[0]+'" aria-label="'+safeText(compact+" — "+full)+'" title="'+safeText(full)+'"'+(active(item)?' aria-current="page"':'')+'><span class="side-ico" aria-hidden="true">'+item[1]+'</span><span class="workspace-nav-label-full">'+safeText(full)+'</span><span class="workspace-nav-label-compact" aria-hidden="true">'+safeText(compact)+'</span></a>';};
 const group=(name,label,items)=>{
  if(!items.length)return "";
  const current=items.some(active);
  let saved=false;try{saved=localStorage.getItem("eventhub.workspace."+name)==="1";}catch{}
  const wide=!!(window.matchMedia&&window.matchMedia("(min-width: 1051px)").matches);
  return '<details class="workspace-nav-group" data-workspace-group="'+name+'" '+(current||saved||wide?"open":"")+'><summary class="workspace-nav-heading"><span>'+label+'</span><span class="workspace-nav-chevron" aria-hidden="true">⌄</span></summary><nav class="workspace-nav-links" aria-label="'+label+'">'+items.map(link).join("")+'</nav></details>';
 };
 const hasVolunteerScanner=(state.volunteerEvents||[]).some(e=>Number(e.scanner_enabled)===1&&e.status==="active"&&e.active!==0&&!e.archived_at);
 const volunteerItems=hasWebRole("volunteer")||hasWebRole("admin")?volunteer.filter(item=>item[0]!=="/volunteer/scan"||hasWebRole("admin")||hasVolunteerScanner):[];
 const adminItems=hasWebRole("admin")?admin:[];
 const en=state.lang!=="ru";
 return '<aside class="sidebar glass workspace-nav" aria-label="'+(en?"Workspace navigation":"Навигация по разделам")+'"><div class="side-label">'+(en?"Workspaces":"Разделы")+'</div>'+
  '<section class="workspace-nav-group workspace-nav-personal"><div class="workspace-nav-heading">'+(en?"Personal":"Личное")+'</div><nav class="workspace-nav-links" aria-label="'+(en?"Personal":"Личное")+'">'+personal.map(link).join("")+'</nav></section>'+
  group("volunteer",en?"Volunteer":"Волонтёр",volunteerItems)+
  group("admin",en?"Administrator":"Администратор",adminItems)+
 '</aside>';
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
function workspaceScannerShortcut(role,path){
 let target="";
 if(role==="admin"&&path==="/admin"&&hasWebRole("admin"))target="/admin/scan";
 if(role==="volunteer"&&path==="/volunteer"&&(state.volunteerEvents||[]).some(e=>Number(e.scanner_enabled)===1&&e.status==="active"&&e.active!==0&&!e.archived_at))target="/volunteer/scan";
 if(!target||document.querySelector("#modal-root .modal"))return "";
 const en=state.lang!=="ru";
 return '<a class="scanner-fab" href="#'+target+'" data-route="'+target+'" aria-label="'+(en?"Open QR scanner":"Открыть QR-сканер")+'"><span aria-hidden="true">▣</span><span>'+(en?"Scan QR":"Сканировать QR")+'</span></a>';
}
function workspaceLayout(role,path,content){
 const accountEmail=state.account?.email||"";
 const desc=state.lang==="ru"?(role==="guest"?"Ваши регистрации, пропуска и данные аккаунта.":role==="volunteer"?"Назначенные задачи, QR-отметка и посещение.":"Управление мероприятиями, регистрациями, билетами, волонтёрами и операциями платформы."):(role==="guest"?"Your registrations, passes and account details.":role==="volunteer"?"Assigned duties, QR check-in and attendance.":"Manage events, registrations, tickets, volunteers and platform operations.");
 const isOwnerControlCentre=role==="admin"&&path==="/admin/control-centre";
 const workspaceLabel=role==="guest"?(state.lang==="ru"?"Личное":"Personal"):t(role);
 const workspaceHead=isOwnerControlCentre?"":'<div class="workspace-head"><div><div class="eyebrow">'+safeText(workspaceLabel)+'</div><h2>'+safeText(roleTitle(role,path))+'</h2><p>'+desc+'</p></div><div class="toolbar">'+accountRoleIdentity(accountEmail)+'</div></div>';
 return '<div class="container page"><div class="workspace">'+roleSidebar(role,path)+'<div class="workspace-main">'+workspaceHead+content+'</div></div></div>'+workspaceScannerShortcut(role,path)+footer();
}
function loadWorkspaceData(path){
 let key="",job=null;
 if(path.startsWith("/me")){
  key=(path.startsWith("/me/support")?"guestSupport:":"guest:")+path;
  job=async()=>{
   const passPath=path==="/me/pass"||path.startsWith("/me/pass/");
   if(passPath)state.passesError="";
   const needsRegistrations=path==="/me"||path==="/me/registrations"||path==="/me/pass"||path.startsWith("/me/pass/");
   if(needsRegistrations){const p=await workspaceRequest("/api/me/registrations");state.registrations=p.registrations||[];}
   if(path==="/me/certificates"){const c=await workspaceRequest("/api/me/certificates");state.certificates=c.certificates||[];}
   if(path==="/me/notifications"){
    const [inbox,prefs]=await Promise.all([workspaceRequest("/api/me/inbox"),workspaceRequest("/api/me/notification-preferences")]);
    state.inbox=inbox.notifications||[];state.notificationPreferences=prefs.preferences||{email_enabled:1,inbox_enabled:1,reminders_enabled:1};
   }
   if(path==="/me/sessions"){
    const sess=await workspaceRequest("/api/me/sessions");state.sessions=sess.sessions||[];
   }
   if(path==="/me/feedback"){
    const feedback=await workspaceRequest("/api/me/feedback");state.feedbackEvents=feedback.events||[];
   }
   if(path.startsWith("/me/support")){
    const p=await workspaceRequest("/api/me/support");state.supportThreads=p.threads||[];
    const parts=path.split("/").filter(Boolean);state.supportThread=null;state.supportMessages=[];state.supportAttachments=[];
    if(parts.length===3&&/^[0-9a-f-]{36}$/i.test(parts[2])){const d=await workspaceRequest("/api/me/support/"+encodeURIComponent(parts[2]));state.supportThread=d.thread;state.supportMessages=d.messages||[];state.supportAttachments=d.attachments||[];}
   }
   if(passPath){
    try{const passes=await workspaceRequest("/api/me/passes");state.passes=passes.passes||[];state.passesError="";}
    catch(error){state.passes=state.passes||[];state.passesError=error.message||"The pass request failed.";}
   }
  };
 }else if(path.startsWith("/volunteer")){
  key="volunteer";
  job=async()=>{
   try{const p=await workspaceRequest("/api/volunteer/events");state.volunteerEvents=p.events||[];saveScanEventsCache("volunteer",state.volunteerEvents);}catch(error){if(navigator.onLine)throw error;state.volunteerEvents=loadScanEventsCache("volunteer");}
   await refreshRejectedScans();
   if(navigator.onLine)await flushOfflineScans();
   if(path==="/volunteer/attendance"&&state.volunteerEvents.length){
    const params=new URLSearchParams(location.hash.split("?")[1]||"");
    const eventId=params.get("eventId")||state.volunteerEvents[0].id;
    const a=await workspaceRequest("/api/volunteer/attendance?eventId="+encodeURIComponent(eventId));
    state.volunteerAttendance=a.attendance||[];state.volunteerAttendanceEventId=String(eventId);
   }
  };
 }else if(path.startsWith("/admin")){
  key=path==="/admin/scan"?"adminScan":path==="/admin/control-centre"?"superAdmin":path.startsWith("/admin/support")?"adminSupport":path==="/admin/feedback"?"adminFeedback":path==="/admin"?"adminSummary":path.startsWith("/admin/events")?"adminEvents":path==="/admin/registrations"?"adminRegistrations":path==="/admin/tickets"?"adminTickets":path==="/admin/team"?"adminRoles":path==="/admin/shifts"?"adminShifts":path==="/admin/analytics"?"adminAnalytics":path==="/admin/communications"?"announcements":path==="/admin/media"?"adminMedia":path==="/admin/pass-templates"?"adminPassTemplates":path==="/admin/email-templates"?"emailTemplates":path==="/admin/attendance"?"adminAttendance":path==="/admin/audit"?"adminAudit":"";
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
    // Provider readiness performs external B2 and GitHub probes.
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
    const [a,e,r]=await Promise.all([workspaceRequest("/api/admin/summary"),workspaceRequest("/api/admin/events"),workspaceRequest("/api/admin/registrations")]);
    state.adminSummary=a.summary;state.adminEvents=e.events||[];state.adminRegistrations=r.registrations||[];
   },
   adminFeedback:async()=>{
    const [f,e]=await Promise.all([workspaceRequest("/api/admin/feedback"),workspaceRequest("/api/admin/events")]);
    state.adminFeedback=f.feedback||[];state.adminFeedbackSummaries=f.summaries||[];state.adminEvents=e.events||[];
   },
   adminEvents:async()=>{const p=await workspaceRequest("/api/admin/events");state.adminEvents=p.events||[];},
   adminRegistrations:async()=>{const p=await workspaceRequest("/api/admin/registrations");state.adminRegistrations=p.registrations||[];},
   adminTickets:async()=>{const [e]=await Promise.all([workspaceRequest("/api/admin/events")]);state.adminEvents=e.events||[];const eventId=state.ticketEventId||String(state.adminEvents[0]?.id||"");state.ticketEventId=eventId;state.adminTicketTypes=eventId?(await workspaceRequest("/api/admin/ticket-types?eventId="+encodeURIComponent(eventId))).ticketTypes||[]:[];},
   adminRoles:async()=>{const [r,e]=await Promise.all([workspaceRequest("/api/admin/roles"),workspaceRequest("/api/admin/events")]);state.adminRoles=r.roles||[];state.adminEvents=e.events||[];},
   adminScan:async()=>{try{const p=await workspaceRequest("/api/admin/events");state.adminScanEvents=p.events||[];saveScanEventsCache("admin",state.adminScanEvents);}catch(error){if(navigator.onLine)throw error;state.adminScanEvents=loadScanEventsCache("admin");}await refreshRejectedScans();if(navigator.onLine)await flushOfflineScans();},
   adminAnalytics:async()=>{const p=await workspaceRequest("/api/admin/analytics");state.adminAnalytics=p.analytics||{};},
   announcements:async()=>{const [p,t]=await Promise.all([workspaceRequest("/api/admin/announcements"),workspaceRequest("/api/admin/announcements/targeted")]);state.adminAnnouncements=p.announcements||[];state.targetedAnnouncements=t.announcements||[];},
   adminAttendance:async()=>{
    const q=new URLSearchParams(location.hash.split("?")[1]||"");
    if(q.get("eventId")&&!state.adminAttendanceEventId)state.adminAttendanceEventId=q.get("eventId");
    const params=new URLSearchParams();
    if(state.adminAttendanceEventId)params.set("eventId",state.adminAttendanceEventId);
    if(state.adminAttendanceCheckpoint)params.set("checkpoint",state.adminAttendanceCheckpoint);
    if(state.adminAttendanceQuery)params.set("q",state.adminAttendanceQuery);
    const [p,e]=await Promise.all([workspaceRequest("/api/admin/attendance"+(params.toString()?"?"+params.toString():"")),workspaceRequest("/api/admin/events")]);
    state.adminAttendance=p.attendance||[];state.adminAttendanceSummary=p.summary||null;state.adminEvents=e.events||[];
   },
   adminAudit:async()=>{const params=new URLSearchParams();if(state.adminAuditQuery)params.set("q",state.adminAuditQuery);if(state.adminAuditAction)params.set("action",state.adminAuditAction);const p=await workspaceRequest("/api/admin/audit"+(params.toString()?"?"+params.toString():""));state.adminAudit=p.audit||[];},
   emailTemplates:async()=>{const p=await workspaceRequest("/api/admin/email-templates");state.emailTemplates=p.templates||[];},
   adminPassTemplates:async()=>{
    const p=await workspaceRequest("/api/admin/events");state.adminEvents=p.events||[];
    const isSuper=hasWebRole("super_admin"),available=state.adminEvents.filter(e=>e.status!=="archived");
    let scope=state.passTemplateScope||"";
    if(!scope){const first=available[0]||state.adminEvents[0];scope=isSuper&&!first?"global":(first?String(first.id):"");}
    state.passTemplateScope=scope;
    state.passTemplatePreviewBg="";state.passTemplatePreviewLogo="";state.passTemplatePreviewBgFile=null;state.passTemplatePreviewLogoFile=null;
    if(!scope){state.passTemplateData=null;return;}
    const data=await workspaceRequest("/api/admin/pass-templates"+(scope==="global"?"":"?eventId="+encodeURIComponent(scope)));
    state.passTemplateData=data;
   },
   adminMedia:async()=>{
    const p=await workspaceRequest("/api/admin/events");state.adminEvents=p.events||[];
    const eventId=state.eventMediaEventId||String(state.adminEvents.find(e=>e.status!=="archived")?.id||"");state.eventMediaEventId=eventId;
    state.adminEventMedia=[];
    if(eventId){const media=await workspaceRequest("/api/admin/events/"+encodeURIComponent(eventId)+"/media");state.adminEventMedia=media.media||[];
     await Promise.all(state.adminEventMedia.map(async item=>{try{const response=await fetch(EVENTHUB_WEB_API+"/api/admin/event-media/"+encodeURIComponent(item.id)+"/file",{headers:{"Authorization":"Bearer "+sessionToken()}});if(response.ok)item.previewUrl=URL.createObjectURL(await response.blob());}catch{}}));
    }
   },
   adminSupport:async()=>{
    const [queue,roles,settings,guestRequests]=await Promise.all([workspaceRequest("/api/admin/support"),workspaceRequest("/api/admin/roles"),hasWebRole("super_admin")?workspaceRequest("/api/admin/support/settings"):Promise.resolve({settings:null}),workspaceRequest("/api/admin/support/guest-requests")]);
    state.adminSupportThreads=queue.threads||[];state.adminRoles=roles.roles||[];state.adminSupportSettings=settings.settings||null;state.adminGuestSupportRequests=guestRequests.requests||[];
    const parts=path.split("/").filter(Boolean);state.adminSupportThread=null;state.adminSupportMessages=[];state.adminSupportAssignmentHistory=[];state.adminSupportAttachments=[];
    if(parts.length===3&&/^[0-9a-f-]{36}$/i.test(parts[2])){const d=await workspaceRequest("/api/admin/support/"+encodeURIComponent(parts[2]));state.adminSupportThread=d.thread;state.adminSupportMessages=d.messages||[];state.adminSupportAssignmentHistory=d.assignmentHistory||[];state.adminSupportAttachments=d.attachments||[];}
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
 const ownerVolunteerPermissions=["attendance.view","qr.entry","qr.proof","qr.exit"];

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
 return pageHead("PRIMARY OWNER","Super Admin Control Centre","One secure workspace for identity, access reviews, security incidents, platform operations and global settings.",accountRoleIdentity(state.account?.email||""))+(state.superAdminLoadErrors?.length?'<div class="notice error"><b>Some sections could not load.</b><ul>'+state.superAdminLoadErrors.map(x=>'<li>'+safeText(x.section)+': '+safeText(x.message)+'</li>').join('')+'</ul></div>':'')+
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
 const key=role==="guest"?(path.startsWith("/me/support")?"guestSupport:":"guest:")+path:role==="volunteer"?"volunteer":path==="/admin/scan"?"adminScan":path==="/admin/control-centre"?"superAdmin":path.startsWith("/admin/support")?"adminSupport":path==="/admin/feedback"?"adminFeedback":path==="/admin"?"adminSummary":path.startsWith("/admin/events")?"adminEvents":path==="/admin/registrations"?"adminRegistrations":path==="/admin/tickets"?"adminTickets":path==="/admin/team"?"adminRoles":path==="/admin/shifts"?"adminShifts":path==="/admin/analytics"?"adminAnalytics":path==="/admin/communications"?"announcements":path==="/admin/media"?"adminMedia":path==="/admin/pass-templates"?"adminPassTemplates":path==="/admin/email-templates"?"emailTemplates":path==="/admin/attendance"?"adminAttendance":path==="/admin/audit"?"adminAudit":"";
 const loading=key&&!state.workspaceLoaded[key]&&!state.workspaceErrors[key];
 const failed=!!(key&&state.workspaceErrors[key]);
 const content=loading?loadingPanel():failed&&!path.startsWith("/me/support")?workspaceErrorPanel(key):(path==="/admin/control-centre"?renderSuperAdminControlCentre():role==="guest"?workspaceParticipant(path):role==="volunteer"?workspaceVolunteer(path):workspaceAdmin(path));
 return workspaceLayout(role,path,content);
}

function renderGuestSupport(path){
 const en=state.lang!=="ru";
 if(path==="/me/support"){
  const supportKey="guestSupport:/me/support";
  const supportLoading=!!state.workspaceLoading?.[supportKey];
  const supportError=state.workspaceErrors?.[supportKey];
  const threads=state.supportThreads||[];
  const rows=threads.map(x=>[safeText(x.reference_code),safeText(x.subject),safeText(x.priority),liveStatus(x.status),displayDateTime(x.updated_at),'<a class="text-link" href="#/me/support/'+safeText(x.id)+'" data-route="/me/support/'+safeText(x.id)+'">'+(en?"Open":"Открыть")+' →</a>']);
  const form='<form class="glass panel" data-form="support-create"><h3>'+(en?"Create a support request":"Создать обращение")+'</h3><div class="field"><label>'+(en?"Subject":"Тема")+'</label><input class="input" name="subject" required minlength="5" maxlength="160"></div><div class="field-row"><div class="field"><label>'+(en?"Category":"Категория")+'</label><select class="select" name="category">'+
   (en?'<option value="other">General</option><option value="account">Account</option><option value="registration">Registration</option><option value="ticket">Tickets</option><option value="attendance">Attendance</option><option value="event">Event</option><option value="privacy">Privacy</option><option value="technical">Technical issue</option>':'<option value="other">Общий вопрос</option><option value="account">Аккаунт</option><option value="registration">Регистрация</option><option value="ticket">Билеты</option><option value="attendance">Посещение</option><option value="event">Событие</option><option value="privacy">Конфиденциальность</option><option value="technical">Техническая проблема</option>')+'</select></div><div class="field"><label>'+(en?"Priority":"Приоритет")+'</label><select class="select" name="priority"><option value="normal">'+(en?"Normal":"Обычный")+'</option><option value="important">'+(en?"Important":"Важный")+'</option><option value="urgent">'+(en?"Urgent":"Срочный")+'</option></select></div></div><div class="field"><label>'+(en?"Message":"Сообщение")+'</label><textarea class="textarea" name="message" minlength="10" maxlength="5000" rows="5" required></textarea></div><p class="tiny">'+(en?"Response targets: Normal 24h · Important 8h · Urgent 1h.":"Целевые сроки ответа: обычный — 24 ч · важный — 8 ч · срочный — 1 ч.")+turnstileWidget()+'<p class="tiny">'+(en?"PDF, JPEG, PNG, WebP or UTF-8 text up to 10 MB. Attachments are private but are not virus-scanned.":"PDF, JPEG, PNG, WebP или текст UTF-8 до 10 МБ. Вложения приватные, но не проверяются антивирусом.")+'</p><button class="btn btn-primary" type="submit">'+(en?"Submit request":"Отправить")+'</button></form>';
  return pageHead(en?"SUPPORT":"ПОДДЕРЖКА",en?"My support requests":"Мои обращения",en?"Track requests and continue a private conversation with support.":"Отслеживайте обращения и продолжайте личный диалог со службой поддержки.")+'<div class="split"><section class="glass panel"><h3>'+(en?"Request history":"История обращений")+'</h3>'+(supportLoading?'<div class="empty glass panel"><div class="empty-icon">◷</div><b>'+(en?"Loading support requests…":"Загрузка обращений…")+'</b></div>':supportError?'<div class="notice error"><b>'+(en?"Support requests could not be loaded.":"Не удалось загрузить обращения.")+'</b><p class="tiny">'+safeText(supportError)+'</p><button class="btn btn-ghost btn-small" type="button" data-action="retry-support">'+(en?"Retry":"Повторить")+'</button></div>':(rows.length?table([en?"Reference":"Номер",en?"Subject":"Тема",en?"Priority":"Приоритет",en?"Status":"Статус",en?"Updated":"Обновлено",""],rows):emptyPanel(en?"No support requests yet.":"Обращений пока нет.")))+'<p class="tiny">'+(en?"Only you and authorized administrators can see these conversations.":"Переписку видите только вы и уполномоченные администраторы.")+'</p></section><div>'+form+'</div></div>';
 }
 const supportDetailKey="guestSupport:"+path,supportDetailError=state.workspaceErrors?.[supportDetailKey];
 const parts=path.split("/").filter(Boolean),thread=state.supportThread;
 if(supportDetailError)return pageHead(en?"SUPPORT":"ПОДДЕРЖКА",en?"Support request":"Обращение",en?"The conversation could not be loaded.":"Не удалось загрузить переписку.")+workspaceErrorPanel(supportDetailKey);
 if(state.workspaceLoading?.[supportDetailKey])return pageHead(en?"SUPPORT":"ПОДДЕРЖКА",en?"Support request":"Обращение",en?"Loading your private conversation…":"Загрузка переписки…")+loadingPanel();
 if(parts.length!==3||!thread)return emptyPanel(en?"Support request not found. Return to My Support and refresh.":"Обращение не найдено. Вернитесь в поддержку.");
 const messages=(state.supportMessages||[]).map(m=>'<article class="glass panel"><div class="panel-head"><b>'+safeText(m.sender_name||(m.sender_kind==="admin"?(en?"KSMU Hostel 5 Support":"Поддержка КГМУ"):(en?"You":"Вы")))+'</b><span class="tiny">'+displayDateTime(m.created_at)+'</span></div><p style="white-space:pre-wrap">'+safeText(m.body)+'</p></article>').join("");
 const attachments=(state.supportAttachments||[]).map(x=>'<div class="list-item"><div class="list-main"><b>'+safeText(x.file_name)+'</b><span class="tiny">'+Math.max(1,Math.ceil(Number(x.size_bytes||0)/1024))+' KB · '+safeText(x.mime_type)+'</span><span class="badge warning">NOT VIRUS-SCANNED</span><span class="tiny">'+(en?"Open only if you trust the sender.":"Открывайте, только если доверяете отправителю.")+'</span></div><button class="btn btn-ghost btn-small" type="button" data-action="support-attachment-download" data-audience="guest" data-thread-id="'+safeText(thread.id)+'" data-attachment-id="'+safeText(x.id)+'" data-file-name="'+safeText(x.file_name)+'">'+(en?"Download":"Скачать")+'</button></div>').join("");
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
function passCategoryClass(category){const allowed=["social","sports","cultural","workshops","academic","other"],key=String(category||"").toLowerCase();return "pass-cat-"+(allowed.includes(key)?key:"other");}
function passLocalDateKey(date){return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");}
function passEventTimestamp(pass,defaultTime){
 const date=String(pass?.event_date||"").slice(0,10),time=String(pass?.event_time||defaultTime).slice(0,5),zone=String(pass?.timezone||"Europe/Moscow");
 const dm=date.match(/^(\d{4})-(\d{2})-(\d{2})$/),tm=time.match(/^(\d{2}):(\d{2})$/);
 if(!dm||!tm)return NaN;
 const target=Date.UTC(Number(dm[1]),Number(dm[2])-1,Number(dm[3]),Number(tm[1]),Number(tm[2]));
 if(!Number.isFinite(target))return NaN;
 let candidate=target;
 try{
  const formatter=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  for(let i=0;i<3;i++){
   const parts=Object.fromEntries(formatter.formatToParts(new Date(candidate)).map(part=>[part.type,part.value]));
   const represented=Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day),Number(parts.hour),Number(parts.minute));
   candidate+=target-represented;
  }
  return candidate;
 }catch{return NaN;}
}
function passStoredTimestamp(value,timezone){
 const raw=String(value||"").trim();
 if(!raw)return NaN;
 if(/[zZ]$|[+-]\d{2}:?\d{2}$/.test(raw))return Date.parse(raw);
 const local=raw.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/);
 if(local)return passEventTimestamp({event_date:local[1],event_time:local[2],timezone:timezone||"Europe/Moscow"},local[2]);
 return Date.parse(raw);
}
function passEventStartTimestamp(pass){
 const session=passStoredTimestamp(pass?.sessionStartAt,pass?.timezone);
 return Number.isFinite(session)?session:passEventTimestamp(pass,String(pass?.event_time||"00:00"));
}
function passEventEndTimestamp(pass){
 const session=passStoredTimestamp(pass?.sessionEndAt,pass?.timezone);
 return Number.isFinite(session)?session:passEventTimestamp({...pass,event_time:"23:59"},"23:59");
}
function passTemplateData(pass){
 const t=pass.template||{},en=state.lang!=="ru";
 return {
  layout:["cover","classic","minimal"].includes(t.layout)?t.layout:"cover",
  accentColor:/^#[0-9a-f]{6}$/i.test(t.accentColor||"")?t.accentColor:"#6de3ec",
  backgroundUrl:absoluteEventMediaUrl(t.backgroundUrl||""),
  logoUrl:absoluteEventMediaUrl(t.logoUrl||""),
  showName:t.showName!==false,showPassCode:t.showPassCode!==false,showVenue:t.showVenue!==false,
  showInstructions:t.showInstructions!==false,showFooter:t.showFooter!==false,
  instructions_en:t.instructions_en||"Present this QR pass to the event check-in team.",
  instructions_ru:t.instructions_ru||"Покажите этот QR-пропуск организаторам на входе.",
  footer_en:t.footer_en||"This pass is personal. Do not share it.",
  footer_ru:t.footer_ru||"Пропуск личный. Не передавайте его другим."
 };
}
function passEventTitle(pass){return state.lang==="ru"?(pass.title_ru||pass.title_en||"Пропуск"):(pass.title_en||pass.title_ru||"Event pass");}
function passCountLabel(n,en){
 if(en)return n+" "+(n===1?"pass":"passes");
 const mod10=n%10,mod100=n%100,word=mod10===1&&mod100!==11?"пропуск":mod10>=2&&mod10<=4&&(mod100<12||mod100>14)?"пропуска":"пропусков";
 return n+" "+word;
}
function passValidity(pass){
 const en=state.lang!=="ru",date=String(pass?.event_date||"");
 const archived=pass.eventState==="archived"||pass.eventArchived;
 const cancelled=pass.eventState==="cancelled";
 const eventStartAt=passEventStartTimestamp(pass),eventEndAt=passEventEndTimestamp(pass),now=Date.now();
 const hasStart=Number.isFinite(eventStartAt),hasEnd=Number.isFinite(eventEndAt);
 const ended=hasEnd?eventEndAt<=now:(!!date&&date<passLocalDateKey(new Date()));
 const started=hasStart?eventStartAt<=now:!!date&&date<=passLocalDateKey(new Date());
 const unavailable=pass.sessionUnavailable===true||(pass.validForEntry===false&&!archived&&!cancelled);
 const activeNow=started&&!ended&&!archived&&!cancelled&&!unavailable;
 const upcoming=!started&&!ended&&!archived&&!cancelled&&!unavailable;
 let key="valid",label=en?"Valid for entry":"Действителен для входа",note="";
 if(archived){key="archived";label=en?"Event archived":"Событие в архиве";note=en?"This event is archived. Entry is closed.":"Событие в архиве. Вход закрыт.";}
 else if(cancelled){key="cancelled";label=en?"Event cancelled":"Событие отменено";note=en?"This event was cancelled. Entry is closed.":"Событие отменено. Вход закрыт.";}
 else if(unavailable){key="unavailable";label=en?"Pass unavailable":"Пропуск недоступен";note=en?"This pass is not currently enabled for entry.":"Этот пропуск сейчас не разрешён для входа.";}
 else if(ended){key="ended";label=en?"Expired":"Срок действия истёк";note=en?"The event end time has passed. Entry is closed.":"Время мероприятия завершилось. Вход закрыт.";}
 else if(upcoming){label=en?"Upcoming":"Предстоящий";note=en?"Valid for the scheduled event.":"Действителен на запланированное мероприятие.";}
 return {key,label,note,valid:key==="valid"||key==="upcoming",ended,archived,cancelled,unavailable,activeNow,upcoming,eventStartAt,eventEndAt};
}
function passQrSource(pass){if(!String(pass.qrToken||"").trim()||!window.createHostel5QR)return "";try{return window.createHostel5QR(pass.qrToken);}catch{return "";}}
function passBackgroundStyle(pass,template){
 const cover=absoluteEventMediaUrl(pass.coverUrl||""),bg=template.backgroundUrl||cover,accent=template.accentColor||"#6de3ec";
 if(bg)return "--pass-accent:"+accent+";background-image:linear-gradient(180deg,rgba(5,12,24,.62),rgba(5,12,24,.88)),url("+String(bg).replace(/[)\s"']/g,"")+");background-size:cover;background-position:center";
 return "--pass-accent:"+accent;
}
function renderPassQrOverlay(pass,validity,en){
 const qr=passQrSource(pass),title=passEventTitle(pass);
 return '<div class="pass-qr-overlay" role="dialog" aria-modal="true" aria-label="'+safeText(en?"Entry QR pass":"QR-пропуск для входа")+'"><div class="pass-qr-sheet"><div class="pass-qr-sheet-head"><div><span class="badge success">'+safeText(validity.label)+'</span><h2>'+safeText(title)+'</h2></div><button class="btn btn-ghost pass-qr-close" type="button" data-action="close-qr" autofocus aria-label="'+safeText(en?"Close QR view":"Закрыть QR-код")+'">✕ '+safeText(en?"Close":"Закрыть")+'</button></div>'+(qr?'<div class="qr-placeholder pass-qr-big"><img alt="'+safeText(en?"Secure event entry QR code":"Защищённый QR-код для входа на мероприятие")+'" src="'+qr+'"></div>':'<div class="notice warning">'+safeText(en?"QR rendering is unavailable in this browser session.":"QR-код недоступен в этой сессии браузера.")+'</div>')+'<p class="pass-qr-hint">'+safeText(en?"Show this code at the entrance.":"Покажите этот код на входе.")+'</p><div class="pass-code-big">'+safeText(pass.passCode||"")+'</div><p class="tiny pass-qr-meta">'+safeText(title)+' · '+displayDate(pass.event_date)+' '+safeText(pass.event_time||"")+(pass.venue?' · '+safeText(pass.venue):"")+'</p><button class="btn btn-primary pass-qr-done" type="button" data-action="close-qr">'+safeText(en?"Done":"Готово")+'</button></div></div>';
}
function passCardHtml(pass){
 const en=state.lang!=="ru",template=passTemplateData(pass),validity=passValidity(pass),title=passEventTitle(pass);
 const hasToken=!!String(pass.qrToken||"").trim(),qr=passQrSource(pass);
 const logo=template.logoUrl?'<img class="pass-logo" src="'+safeText(template.logoUrl)+'" alt="" loading="lazy">':"";
 let qrBlock="";
 if(validity.valid&&hasToken&&qr){
  qrBlock='<button type="button" class="pass-qr-button" data-action="show-qr" data-id="'+safeText(pass.id)+'" aria-label="'+safeText(en?"Show full-screen QR code":"Открыть QR-код на весь экран")+'"><span class="qr-placeholder pass-qr-box"><img alt="'+safeText(en?"Secure event entry QR code":"Защищённый QR-код для входа на мероприятие")+'" src="'+qr+'"></span><span class="pass-qr-caption">'+safeText(en?"Tap to enlarge":"Нажмите, чтобы увеличить")+'</span></button>';
 }else if(validity.valid){
  qrBlock='<div class="notice warning pass-qr-warning">'+safeText(!hasToken?(en?"This pass has no QR token. Refresh the page or contact the event team.":"У этого пропуска нет QR-токена. Обновите страницу или обратитесь к организаторам."):(en?"QR rendering is unavailable in this browser session. Refresh the page to retry.":"QR-код недоступен в этой сессии браузера. Обновите страницу и повторите попытку."))+'</div>';
 }else{
  qrBlock='<div class="pass-state-box" role="status"><span class="badge warning">'+safeText(validity.label)+'</span><p class="tiny">'+safeText(validity.note)+'</p></div>';
 }
 const checked=pass.checkedInAt?'<p class="pass-checkin"><span class="badge success">'+safeText(en?"Checked in at entry":"Вход подтверждён")+'</span> <span>'+safeText(displayDateTime(pass.checkedInAt))+'</span></p>':"";
 const instructions=state.lang==="ru"?template.instructions_ru:template.instructions_en,footer=state.lang==="ru"?template.footer_ru:template.footer_en;
 const actions=[];
 if(validity.valid&&hasToken)actions.push('<button class="btn btn-primary" type="button" data-action="show-qr" data-id="'+safeText(pass.id)+'">'+safeText(en?"Show QR":"Показать QR")+'</button>');
 if(pass.passCode)actions.push('<button class="btn btn-ghost" type="button" data-action="copy-pass-code" data-id="'+safeText(pass.id)+'">'+safeText(en?"Copy code":"Копировать код")+'</button>');
 if(validity.valid)actions.push('<button class="btn btn-ghost" type="button" data-action="add-pass-calendar" data-id="'+safeText(pass.id)+'">'+safeText(en?"Add to calendar":"В календарь")+'</button>');
 if(validity.valid)actions.push('<button class="btn btn-ghost" type="button" data-action="share-pass" data-id="'+safeText(pass.id)+'">'+safeText(en?"Share":"Поделиться")+'</button>');
 if(validity.valid)actions.push('<button class="btn btn-ghost" type="button" data-action="download-pass" data-id="'+safeText(pass.id)+'">'+safeText(en?"Download":"Скачать")+'</button>');
 const info='<div class="pass-info">'+logo+'<div class="pass-badges"><span class="badge '+(validity.valid?"success":"warning")+'">'+safeText(validity.label)+'</span><span class="badge">'+safeText(en?"Approved":"Подтверждено")+'</span></div>'+(template.showName?'<h2>'+safeText(title)+'</h2>':"")+'<p class="pass-date">'+displayDate(pass.event_date)+' · '+safeText(pass.event_time||"")+(template.showVenue&&pass.venue?' · '+safeText(pass.venue):"")+'</p>'+(template.showPassCode&&pass.passCode?'<div class="pass-code-row"><span>'+safeText(en?"H5 pass code":"Код пропуска H5")+'</span><strong class="pass-code">'+safeText(pass.passCode)+'</strong></div>':"")+checked+'</div>';
 const note=(template.showInstructions&&instructions?'<p class="pass-instructions tiny">'+safeText(instructions)+'</p>':"")+(template.showFooter&&footer?'<p class="pass-footer tiny">'+safeText(footer)+'</p>':"");
 const cls="pass-preview pass-layout-"+template.layout+" "+passCategoryClass(pass.category)+(validity.valid?"":" pass-inactive");
 return '<article class="glass panel '+cls+'" style="'+passBackgroundStyle(pass,template)+'">'+info+'<div class="pass-qr">'+qrBlock+'</div>'+(actions.length?'<div class="pass-actions">'+actions.join("")+'</div>':"")+'<div class="pass-notes">'+note+'</div></article>';
}
function workspaceParticipant(path){
 if(path.startsWith("/me/support"))return renderGuestSupport(path);
 const regs=state.registrations||[];
 const countStatus=s=>regs.filter(r=>r.status===s).length;
 if(path==="/me"){
  const recent=regs.slice(0,5);
  const today=new Date().toISOString().slice(0,10);
  const next=regs.filter(r=>r.status==="approved"&&r.event_date&&r.event_date>=today).sort((a,b)=>String(a.event_date+(a.event_time||"")).localeCompare(String(b.event_date+(b.event_time||""))))[0];
  const reminder=next?'<div class="notice success" role="status"><b>Upcoming event reminder</b><br>'+safeText(registrationEventName(next))+' · '+displayDate(next.event_date)+' '+safeText(next.event_time||"")+' · '+safeText(next.venue||"")+' <a class="text-link" href="#/me/pass/'+safeText(next.id)+'" data-route="/me/pass/'+safeText(next.id)+'">Open my pass →</a></div>':"";
  const rows=recent.map(r=>[safeText(registrationEventName(r)),displayDate(r.event_date),liveStatus(r.status),r.status==="approved"?'<a class="text-link" href="#/me/pass/'+safeText(r.id)+'" data-route="/me/pass/'+safeText(r.id)+'">View pass</a>':"—"]);
  return reminder+'<div class="stats">'+statCard(t("registrations"),String(regs.length),"Saved to your account","▤")+statCard(t("pending"),String(countStatus("pending")),"Awaiting event team review","◷")+statCard(t("approved"),String(countStatus("approved")),"Passes available after approval","▦")+statCard(t("waitlisted"),String(countStatus("waitlisted")),"When event capacity is reached","⌁")+'</div><div class="glass panel"><div class="panel-head"><h3>'+t("upcomingRegistrations")+'</h3><a class="text-link" href="#/me/registrations" data-route="/me/registrations">View all →</a></div>'+(rows.length?table([t("event"),t("tableDate"),t("status"),t("action")],rows):emptyPanel("You have no event registrations yet."))+'</div><div class="glass panel"><div class="panel-head"><h3>Account security</h3><a class="text-link" href="#/me/sessions" data-route="/me/sessions">Active sessions →</a></div><p class="tiny">Review devices signed in to your account and sign out other devices.</p></div>';
 }
 if(path==="/me/registrations"){
  const rows=regs.map(r=>[safeText(registrationEventName(r)),displayDate(r.event_date),safeText(registrationName(r)),liveStatus(r.status),(["pending","waitlisted","approved"].includes(r.status)?'<button class="action-link" data-action="cancel-registration" data-id="'+safeText(r.id)+'">Cancel</button>':"—")+(r.status==="approved"?' <a class="text-link" href="#/me/pass/'+safeText(r.id)+'" data-route="/me/pass/'+safeText(r.id)+'">Pass</a>':"")]);
  const mobileCards=regs.map(r=>'<article class="registration-card glass"><div class="registration-card-head"><b>'+safeText(registrationEventName(r))+'</b>'+liveStatus(r.status)+'</div><dl><div><dt>'+t("tableDate")+'</dt><dd>'+safeText(displayDate(r.event_date))+'</dd></div><div><dt>'+t("tableName")+'</dt><dd>'+safeText(registrationName(r))+'</dd></div></dl><details class="registration-card-details"><summary>'+(state.lang==="ru"?"Подробности регистрации":"Registration details")+'</summary><dl><div><dt>'+(state.lang==="ru"?"Номер":"Reference")+'</dt><dd>'+safeText(String(r.id||"").slice(0,12))+'</dd></div><div><dt>'+(state.lang==="ru"?"Отправлено":"Submitted")+'</dt><dd>'+safeText(r.created_at?displayDateTime(r.created_at):"—")+'</dd></div><div><dt>'+(state.lang==="ru"?"Статус":"Status")+'</dt><dd>'+safeText(statusLabel(r.status))+'</dd></div></dl></details><div class="toolbar">'+(["pending","waitlisted","approved"].includes(r.status)?'<button class="btn btn-ghost btn-small" data-action="cancel-registration" data-id="'+safeText(r.id)+'">'+(state.lang==="ru"?"Отменить":"Cancel")+'</button>':"")+(r.status==="approved"?'<a class="btn btn-primary btn-small" href="#/me/pass/'+safeText(r.id)+'" data-route="/me/pass/'+safeText(r.id)+'">'+(state.lang==="ru"?"Пропуск":"View pass")+'</a>':"")+'</div></article>').join("");
  return pageHead(t("registrations").toUpperCase(),t("registrations"),"Real registration records associated with your account.")+'<div class="glass panel registrations-desktop">'+(rows.length?table([t("event"),t("tableDate"),t("tableName"),t("status"),t("action")],rows):emptyPanel("No registrations yet. Discover an event to get started."))+'</div><div class="registrations-mobile">'+(mobileCards||emptyPanel(state.lang==="ru"?"Регистраций пока нет. Выберите мероприятие, чтобы начать.":"No registrations yet. Discover an event to get started."))+'</div>';
 }
 if(path==="/me/pass"||path.startsWith("/me/pass/")){
  const en=state.lang!=="ru",passes=state.passes||[],regs=state.registrations||[];
  const directId=path.startsWith("/me/pass/")?decodeURIComponent(path.split("/")[3]||""):"";
  const today=passLocalDateKey(new Date());
  const passError=state.passesError?'<div class="notice error" role="alert"><b>'+safeText(en?"Passes could not be loaded.":"Не удалось загрузить пропуска.")+'</b> '+safeText(state.passesError)+' <button class="btn btn-ghost btn-small" type="button" data-action="retry-passes">'+safeText(en?"Try again":"Повторить")+'</button></div>':"";
  const refreshBtn='<button class="btn btn-ghost btn-small" type="button" data-action="refresh-passes">↻ '+safeText(en?"Refresh":"Обновить")+'</button>';
  const regLink='<a class="text-link" href="#/me/registrations" data-route="/me/registrations">'+safeText(en?"My registrations":"Мои регистрации")+' →</a>';
  const desc=state.lang==="ru"?"Только подтверждённые регистрации дают действующий QR-пропуск с серверной проверкой.":"Only approved registrations have a valid, server-verified QR pass.";
  if(directId){
   const pass=passes.find(item=>String(item.id)===String(directId));
   const back='<div class="toolbar pass-toolbar"><a class="text-link" href="#/me/pass" data-route="/me/pass">← '+safeText(en?"All passes":"Все пропуска")+'</a>'+refreshBtn+'</div>';
   if(!pass)return pageHead(t("myPass").toUpperCase(),t("myPass"),desc,refreshBtn)+back+(passError||('<div class="empty glass panel"><div class="empty-icon">▦</div><b>'+safeText(en?"Pass not found.":"Пропуск не найден.")+'</b><p class="tiny">'+safeText(en?"It may belong to another account or no longer be available.":"Возможно, он относится к другому аккаунту или больше недоступен.")+'</p>'+regLink+'</div>'));
   const validity=passValidity(pass),overlay=state.passQrId===pass.id?renderPassQrOverlay(pass,validity,en):"";
   return pageHead(t("myPass").toUpperCase(),t("myPass"),desc,refreshBtn)+back+passCardHtml(pass)+overlay;
  }
  const active=passes.filter(pass=>passValidity(pass).activeNow).sort((a,b)=>String(a.event_date+(a.event_time||"")).localeCompare(String(b.event_date+(b.event_time||""))));
  const upcoming=passes.filter(pass=>passValidity(pass).upcoming).sort((a,b)=>String(a.event_date+(a.event_time||"")).localeCompare(String(b.event_date+(b.event_time||""))));
  const past=passes.filter(pass=>{const v=passValidity(pass);return (v.ended||v.archived)&&!v.cancelled;}).sort((a,b)=>String(b.event_date+(b.event_time||"")).localeCompare(String(a.event_date+(a.event_time||""))));
  const cancelled=passes.filter(pass=>passValidity(pass).cancelled).sort((a,b)=>String(b.event_date+(b.event_time||"")).localeCompare(String(a.event_date+(a.event_time||""))));
  const unavailable=passes.filter(pass=>passValidity(pass).unavailable).sort((a,b)=>String(b.event_date+(b.event_time||"")).localeCompare(String(a.event_date+(a.event_time||""))));
  const pendingCount=regs.filter(r=>["pending","waitlisted"].includes(r.status)).length;
  let body="";
  if(!passes.length){
   if(passError)body=passError;
   else if(pendingCount)body='<div class="empty glass panel"><div class="empty-icon">◷</div><b>'+safeText(en?"Your registration is awaiting review.":"Ваша регистрация ожидает проверки.")+'</b><p class="tiny">'+safeText(en?"A pass appears here after the event team approves it.":"Пропуск появится здесь после подтверждения организаторами.")+'</p>'+regLink+'</div>';
   else if(!regs.length)body='<div class="empty glass panel"><div class="empty-icon">▦</div><b>'+safeText(en?"No passes yet.":"Пропусков пока нет.")+'</b><p class="tiny">'+safeText(en?"Register for an event to get your QR pass.":"Зарегистрируйтесь на мероприятие, чтобы получить QR-пропуск.")+'</p><a class="text-link" href="#/events" data-route="/events">'+safeText(en?"Explore events":"Смотреть мероприятия")+' →</a> '+regLink+'</div>';
   else body='<div class="empty glass panel"><div class="empty-icon">▦</div><b>'+safeText(en?"No approved passes yet.":"Подтверждённых пропусков пока нет.")+'</b><p class="tiny">'+safeText(en?"Only approved registrations have a pass.":"Пропуск есть только у подтверждённых регистраций.")+'</p>'+regLink+'</div>';
  }else{
   const parts=[passError];
   if(active.length)parts.push('<div class="pass-section-head"><h3>'+safeText(en?"Active passes":"Действующие пропуска")+'</h3><span class="badge">'+active.length+'</span></div><div class="stack pass-list">'+active.map(passCardHtml).join("")+'</div>');
   if(upcoming.length)parts.push('<div class="pass-section-head"><h3>'+safeText(en?"Upcoming passes":"Предстоящие пропуска")+'</h3><span class="badge">'+upcoming.length+'</span></div><div class="stack pass-list">'+upcoming.map(passCardHtml).join("")+'</div>');
   if(!active.length&&!upcoming.length&&past.length&&!cancelled.length)parts.push('<div class="notice">'+safeText(en?"All your passes have expired or ended.":"Все ваши пропуска истекли или мероприятия завершились.")+' '+regLink+'</div>');
   if(past.length)parts.push('<details class="glass panel pass-past"><summary>'+safeText(en?"Expired / past passes":"Истёкшие / прошедшие пропуска")+' · '+past.length+'</summary><div class="stack">'+past.map(passCardHtml).join("")+'</div></details>');
   if(cancelled.length)parts.push('<details class="glass panel pass-cancelled"><summary>'+safeText(en?"Cancelled passes":"Отменённые пропуска")+' · '+cancelled.length+'</summary><div class="stack">'+cancelled.map(passCardHtml).join("")+'</div></details>');
   if(unavailable.length)parts.push('<details class="glass panel pass-unavailable"><summary>'+safeText(en?"Unavailable passes":"Недоступные пропуска")+' · '+unavailable.length+'</summary><div class="stack">'+unavailable.map(passCardHtml).join("")+'</div></details>');
   body=parts.join("");
  }
  const activePass=state.passQrId?passes.find(item=>String(item.id)===String(state.passQrId)):null;
  const overlay=activePass&&passValidity(activePass).valid?renderPassQrOverlay(activePass,passValidity(activePass),en):"";
  const upcomingCount=upcoming.length;
  const countBadge='<div class="pass-counts" role="group" aria-label="'+safeText(en?"Pass counts":"Количество пропусков")+'"><span class="badge pass-count">'+safeText(en?"Active: ":"Действующие: ")+active.length+'</span><span class="badge pass-count">'+safeText(en?"Upcoming: ":"Предстоящие: ")+upcoming.length+'</span><span class="badge pass-count">'+safeText(en?"Expired: ":"Истёкшие: ")+past.length+'</span><span class="badge pass-count">'+safeText(en?"Cancelled: ":"Отменённые: ")+cancelled.length+'</span></div>';
  return pageHead(t("myPass").toUpperCase(),t("myPass"),desc,countBadge+refreshBtn)+'<div class="toolbar pass-toolbar">'+regLink+'</div>'+body+overlay;
 }
 if(path==="/me/profile"){
  const account=state.account||{};
  return pageHead(t("profile").toUpperCase(),t("profile"),"Update the name and phone number attached to your account.")+'<form class="glass panel" data-form="profile" style="max-width:760px"><div class="field"><label>'+t("fullName")+'</label><input class="input" name="fullName" required minlength="2" maxlength="100" value="'+safeText(account.fullName||"")+'"></div><div class="field"><label>'+t("email")+'</label><input class="input" type="email" value="'+safeText(account.email||"")+'" readonly></div><div class="field"><label>'+t("phone")+' (+country code)</label><input class="input" name="phone" type="tel" value="'+safeText(account.phone||"")+'" placeholder="+7 900 000 00 00"></div><button class="btn btn-primary" type="submit">'+t("save")+'</button></form>';
 }
 if(path==="/me/certificates"){
  const certs=state.certificates||[];
  const rows=certs.map(c=>[safeText(c.event_name||("Event #"+c.event_id)),displayDate(c.event_date),displayDateTime(c.issued_at),c.revoked_at?'<span class="badge warning">Revoked</span>':'<span class="badge success">Valid</span>','<a class="text-link" href="#/verify/'+encodeURIComponent(c.verification_code)+'" data-route="/verify/'+encodeURIComponent(c.verification_code)+'">Verify</a> '+(!c.revoked_at?'<button class="action-link" data-action="print-certificate" data-id="'+safeText(c.id)+'">Print / Save PDF</button>':"")]);
  return pageHead("PARTICIPANT","My certificates","Official certificates issued for your approved EventHub registrations.")+'<div class="glass panel">'+(rows.length?table(["Event","Date","Issued","Status",""],rows):'<p class="muted">No certificates have been issued to this account yet.</p>')+'</div>';
 }
 if(path==="/me/notifications"){
  const rows=(state.inbox||[]).map(n=>'<article class="glass panel"><div class="panel-head"><div><span class="badge '+(n.read_at?"":"success")+'">'+safeText(n.read_at?"Read":"New")+'</span><h3 style="margin-top:9px">'+safeText(n.title)+'</h3></div><span class="tiny">'+displayDateTime(n.created_at)+'</span></div><p class="muted">'+safeText(n.body||"")+'</p>'+(String(n.target_url||"").startsWith("/")?'<a class="text-link" href="#'+safeText(n.target_url)+'" data-route="'+safeText(n.target_url)+'">'+(state.lang==="ru"?"Открыть":"Open")+' →</a> ':"")+(n.read_at?"":'<button class="action-link" data-action="mark-notification-read" data-id="'+safeText(n.id)+'">Mark as read</button>')+'</article>').join("");
  const pref=state.notificationPreferences||{email_enabled:1,inbox_enabled:1,reminders_enabled:1};
  const prefs='<form class="glass panel" data-form="notification-preferences"><h3>Notification preferences</h3>'+[["email_enabled","Email notifications"],["inbox_enabled","In-app inbox"],["reminders_enabled","Event reminders"]].map(([key,label])=>'<div class="field"><label><input type="checkbox" name="'+key+'" value="true" '+(Number(pref[key])===1?"checked":"")+'> '+label+'</label></div>').join("")+'<button class="btn btn-primary" type="submit">Save preferences</button></form>';
  return pageHead(t("notifications").toUpperCase(),t("notifications"),"Personal notifications and delivery preferences.")+'<div class="split"><div class="stack">'+(rows||emptyPanel("Your inbox is empty. Event updates will appear here."))+'</div>'+prefs+'</div>';
 }
 if(path==="/me/sessions"){
  const sessions=state.sessions||[];
  return pageHead("SECURITY","Active sessions","Manage devices and sessions connected to your account.")+'<div class="glass panel">'+(sessions.length?table(["Session","Last active","Expires",""],sessions.map(s=>[s.current?"Current session":"Other session",safeText(s.last_seen_at||s.created_at),safeText(s.expires_at),s.current?"Current":'<button class="btn btn-ghost btn-small" data-action="revoke-session" data-id="'+safeText(s.id)+'">Revoke</button>'])):'<p class="muted">No other active sessions.</p>')+'<button class="btn btn-danger btn-small" data-action="revoke-other-sessions">Sign out other devices</button></div>';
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
function scannerPage(events,emptyText){
 const scannable=(events||[]).filter(e=>e.status==="active"&&e.active!==0&&!e.archived_at);
 const selectedId=new URLSearchParams(location.hash.split("?")[1]||"").get("eventId")||String(scannable[0]?.id||"");
 const selected=scannable.find(e=>String(e.id)===String(selectedId))||scannable[0];
 if(!scannable.length||!selected)return pageHead(t("scanner"),t("scanner"),"QR check-in for active events.")+emptyPanel(emptyText||"No active event is available for check-in.");
 const opts=scannable.map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===String(selectedId)?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
 const recent=(window.Hostel5Door?window.Hostel5Door.recentScans():state.recentScans)||[];state.recentScans=recent;
 const en=state.lang==="en",L=(e,r)=>en?e:r;
 return pageHead(t("scanner").toUpperCase(),t("scanner"),L("Scan the QR code, or enter the signed QR token or H5 pass code from an approved registration.","Отсканируйте QR-код или введите подписанный QR-токен либо код H5-пропуска одобренной заявки."))+'<div class="scanner-layout'+(state.doorMode?' door-mode':'')+'"><div class="toolbar" style="grid-column:1/-1;justify-content:flex-end"><button class="btn btn-ghost btn-small" data-action="toggle-door-mode">'+(state.doorMode?L("Exit door mode","Выйти из режима двери"):L("Door mode","Режим двери"))+'</button></div><div class="stack"><div class="field"><label>'+L("Event","Событие")+'</label><select class="select" id="scan-event" aria-label="'+L("Event","Событие")+'">'+opts+'</select></div><div class="field"><label>'+L("Checkpoint","Точка входа")+'</label><select class="select" id="scan-checkpoint" aria-label="'+L("Checkpoint","Точка входа")+'">'+(selected.entry_enabled!==0?'<option value="entry">'+L("Entry","Вход")+'</option>':"")+(selected.proof_storage_enabled!==0?'<option value="proof">'+L("Proof","Подтверждение")+'</option>':"")+(selected.exit_enabled!==0?'<option value="exit">'+L("Exit","Выход")+'</option>':"")+'</select></div><div class="camera-box" id="camera-box"><video id="camera-video" autoplay muted playsinline></video><div class="scan-frame"></div><div class="camera-note" id="camera-note">'+L("Use the camera, or enter the H5 pass code or signed QR token.","Используйте камеру или введите код H5-пропуска либо подписанный QR-токен.")+'</div></div><div class="toolbar"><button class="btn btn-primary" data-action="camera-start">'+L("Start camera","Включить камеру")+'</button><button class="btn btn-ghost" data-action="camera-stop">'+L("Stop camera","Остановить камеру")+'</button></div></div><div class="glass panel"><h3>'+L("Manual check-in","Ручная отметка")+'</h3><form id="manual-scan"><input type="hidden" name="eventId" value="'+safeText(selected.id)+'"><div class="field"><label>'+L("QR pass token or H5 pass code","QR-токен пропуска или код H5")+'</label><input class="input" name="token" autocomplete="off" required minlength="15" maxlength="200" placeholder="'+L("Scan the QR code, or paste the token / enter H5-...","Отсканируйте QR-код или вставьте токен / введите H5-...")+'"></div><button class="btn btn-primary" type="submit">'+L("Verify and record attendance","Проверить и отметить посещение")+'</button></form><div id="scan-result" class="scan-result'+(state.doorMode?' big':'')+'" style="margin-top:12px" role="status" aria-live="assertive"></div><div id="recent-scans-box" style="margin-top:12px">'+recentScansHtml()+'</div><div id="rejected-scans-box" style="margin-top:12px">'+rejectedScansHtml()+'</div><p class="tiny">'+L("The Worker verifies the signed pass, event access, approval status, enabled checkpoint and duplicate-scan rule. When offline, a scan is stored on this device and remains pending; attendance is counted only after the server confirms it on reconnection.","Сервер проверяет подписанный пропуск, доступ к событию, статус заявки, включённую точку входа и правило повторного сканирования. Без сети скан сохраняется на устройстве и ожидает отправки; посещение засчитывается только после подтверждения сервером.")+'</p></div></div>';
}
function workspaceVolunteer(path){
 const assigned=state.volunteerEvents||[];
 const scannable=assigned.filter(e=>Number(e.scanner_enabled)===1&&e.status==="active"&&e.active!==0&&!e.archived_at);
 const selectedId=new URLSearchParams(location.hash.split("?")[1]||"").get("eventId")||String(scannable[0]?.id||"");
 const selected=scannable.find(e=>String(e.id)===String(selectedId))||scannable[0];
 if(path==="/volunteer"){
  const rows=assigned.map(e=>[safeText(state.lang==="ru"?(e.title_ru||e.title_en||e.name):(e.title_en||e.name)),displayDate(e.event_date),safeText(e.event_time||""),safeText(e.venue||"")]);
  return '<div class="stack"><section class="glass panel"><div class="panel-head"><h3>'+t("volunteerTitle")+'</h3><span class="badge">'+assigned.length+(state.lang==="ru"?" назначено":" assigned")+'</span></div><p class="tiny">'+(state.lang==="ru"?"Доступ к событию назначает администратор. Офлайн-сканы сохраняются на устройстве, пока сервер не подтвердит синхронизацию.":"Event access is assigned by an administrator. Offline scans stay pending on this device until the server confirms synchronization.")+'</p><p class="tiny" id="offline-sync-status">'+safeText(state.offlineScanSyncMessage||"")+'</p>'+(rows.length?table([t("event"),t("tableDate"),state.lang==="ru"?"Время":"Time",t("venue")],rows):emptyPanel(state.lang==="ru"?"Для этого аккаунта нет активных назначений на события.":"No volunteer event assignments are active for this account."))+'<div class="toolbar" style="margin-top:16px">'+(scannable.length?'<a class="btn btn-primary" href="#/volunteer/scan" data-route="/volunteer/scan">'+(state.lang==="ru"?"Открыть QR-сканер":"Open QR scanner")+'</a>':"")+'<a class="btn btn-ghost" href="#/volunteer/attendance" data-route="/volunteer/attendance">'+(state.lang==="ru"?"Журнал посещений":"Attendance log")+'</a></div></section></div>';
 }
 if(path==="/volunteer/scan")return scannerPage(scannable,state.lang==="ru"?"Нет активного события с разрешением на QR-сканирование для отметки посещения.":"No active event with QR-scanning permission is available for check-in.");
 if(path==="/volunteer/attendance"){
  const rows=(state.volunteerAttendance||[]).map(a=>[safeText(a.full_name||a.email||"Participant"),safeText(a.pass_code||"—"),safeText(a.checkpoint||"entry"),displayDateTime(a.scanned_at)]);
  const opts=assigned.map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===String(selectedId)?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
  return pageHead(t("attendance").toUpperCase(),t("attendance"),state.lang==="ru"?"Посещения, подтверждённые сервером, для вашего события.":"Server-confirmed check-ins for your assigned event.")+(assigned.length?'<div class="field" style="max-width:420px"><label>'+(state.lang==="ru"?"Событие":"Event")+'</label><select class="select" id="attendance-event">'+opts+'</select></div><div class="glass panel">'+(rows.length?table([t("tableName"),t("passCode"),state.lang==="ru"?"Точка входа":"Checkpoint",state.lang==="ru"?"Время сканирования":"Scanned at"],rows):emptyPanel(state.lang==="ru"?"Для этого события пока нет отметок посещения.":"No check-ins recorded for this event yet."))+'</div>':emptyPanel(state.lang==="ru"?"Нет назначенных событий.":"No assigned events are available."));
 }
 return pageHead(t("workspace"),t("workspace"),state.lang==="ru"?"Для волонтёрского кабинета здесь нет настроенной страницы.":"No volunteer workspace page is configured here.");
}
function workspaceOrganizer(path){
 const assigned=state.organizerEvents||[];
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
  const guestRequests=state.adminGuestSupportRequests||[];
  const guestRows=guestRequests.map(x=>'<tr><td><b>'+safeText(x.reference_code)+'</b></td><td>'+safeText(x.full_name)+'<br><span class="tiny">'+safeText(x.email)+'</span></td><td>'+safeText(x.subject)+'<br><span class="tiny" style="white-space:pre-wrap">'+safeText(x.message)+'</span></td><td>'+safeText(x.category)+'</td><td>'+displayDateTime(x.created_at)+'</td><td><form data-form="admin-guest-support-status" data-request-id="'+safeText(x.id)+'" class="toolbar"><select class="select" name="status" aria-label="'+(en?"Status":"Статус")+'">'+["open","in_progress","resolved","closed"].map(v=>'<option value="'+v+'" '+(x.status===v?"selected":"")+'>'+v.replace("_"," ")+'</option>').join("")+'</select><button class="btn btn-ghost btn-small" type="submit">'+(en?"Save":"Сохранить")+'</button></form></td></tr>').join("");
  const guestPanel='<div class="glass panel" style="margin-top:14px"><div class="panel-head"><h3>'+(en?"Guest requests from the Help page":"Обращения гостей со страницы помощи")+'</h3><span class="badge">'+guestRequests.length+'</span></div>'+(guestRows?'<div style="overflow-x:auto"><table><thead><tr><th>'+(en?"Reference":"Номер")+'</th><th>'+(en?"Name and email":"Имя и почта")+'</th><th>'+(en?"Subject and message":"Тема и сообщение")+'</th><th>'+(en?"Category":"Категория")+'</th><th>'+(en?"Received":"Получено")+'</th><th>'+(en?"Status":"Статус")+'</th></tr></thead><tbody>'+guestRows+'</tbody></table></div>':emptyPanel(en?"No guest requests from the Help page yet.":"Обращений гостей со страницы помощи пока нет."))+'<p class="tiny">'+(en?"These visitors sent a request without an account. Reply by email. Change the status after you answer.":"Эти посетители отправили обращение без аккаунта. Ответьте по электронной почте и измените статус после ответа.")+'</p></div>';
  return pageHead("SUPPORT OPERATIONS",en?"Support Inbox":"Входящие обращения",en?"Review requests, assign responsibility, reply securely and monitor response targets.":"Просматривайте обращения, назначайте ответственных, отвечайте и контролируйте сроки.")+'<div class="glass panel"><div class="panel-head"><h3>'+(en?"Open and recent requests":"Новые и недавние обращения")+'</h3><span class="badge">'+threads.length+'</span></div>'+(rows.length?table([en?"Reference":"Номер",en?"Subject":"Тема",en?"Guest":"Гость",en?"Priority":"Приоритет",en?"Status":"Статус",en?"Assignee":"Ответственный",en?"SLA due":"Срок ответа",""],rows):emptyPanel(en?"No support requests have been submitted.":"Обращений пока нет."))+'<p class="tiny">'+(en?"Normal 24h · Important 8h · Urgent 1h. SLA pauses while waiting for a Guest reply. Maileroo email notifications use the configured delivery queue and retry path. Telegram bot notifications require a bot token and verified bot-chat mapping, which are not configured.":"Обычный — 24 ч · важный — 8 ч · срочный — 1 ч. Срок приостанавливается в ожидании гостя. Почта и Telegram-бот пока не подключены.")+'</p></div>'+guestPanel+settings;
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

function passTemplatePreviewHtml(template,previewEvent){
 const en=state.lang!=="ru",allowed=["social","sports","cultural","workshops","academic","other"],cat=String(previewEvent.category||"community").toLowerCase();
 const title=state.lang==="ru"?(previewEvent.title_ru||previewEvent.title_en||"Превью события"):(previewEvent.title_en||previewEvent.title_ru||"Event preview");
 const bg=template.backgroundUrl||absoluteEventMediaUrl(previewEvent.coverUrl||""),accent=template.accentColor||"#6de3ec";
 const style="--pass-accent:"+accent+";"+(bg?"background-image:linear-gradient(180deg,rgba(5,12,24,.62),rgba(5,12,24,.88)),url("+String(bg).replace(/[)\s"']/g,"")+");background-size:cover;background-position:center":"");
 const logo=template.logoUrl?'<img class="pass-logo" src="'+safeText(template.logoUrl)+'" alt="">':"";
 const instructions=state.lang==="ru"?template.instructions_ru:template.instructions_en,footer=state.lang==="ru"?template.footer_ru:template.footer_en;
 return '<article class="glass panel pass-preview pass-layout-'+template.layout+' pass-cat-'+(allowed.includes(cat)?cat:"other")+'" style="'+style+'"><div class="pass-info">'+logo+'<div class="pass-badges"><span class="badge success">'+safeText(en?"Valid for entry":"Действителен для входа")+'</span><span class="badge">'+safeText(en?"Approved":"Подтверждено")+'</span></div>'+(template.showName?'<h2>'+safeText(title)+'</h2>':"")+'<p class="pass-date">'+displayDate(previewEvent.event_date)+' · '+safeText(previewEvent.event_time||"")+(template.showVenue&&previewEvent.venue?' · '+safeText(previewEvent.venue):"")+'</p>'+(template.showPassCode?'<div class="pass-code-row"><span>'+safeText(en?"H5 pass code":"Код пропуска H5")+'</span><strong class="pass-code">H5-PREVIEW</strong></div>':"")+'</div><div class="pass-qr"><span class="qr-placeholder pass-qr-box pass-qr-mock" aria-hidden="true">QR</span></div>'+(template.showInstructions||template.showFooter?'<div class="pass-notes">'+(template.showInstructions&&instructions?'<p class="pass-instructions tiny">'+safeText(instructions)+'</p>':"")+(template.showFooter&&footer?'<p class="pass-footer tiny">'+safeText(footer)+'</p>':"")+'</div>':"")+'</article>';
}
function passTemplatePreviewValues(form,data){
 const fd=new FormData(form),existing=data.effective||{};
 const template={layout:String(fd.get("layout")||"cover"),accentColor:String(fd.get("accentColor")||"#6de3ec"),showName:fd.has("showName"),showPassCode:fd.has("showPassCode"),showVenue:fd.has("showVenue"),showInstructions:fd.has("showInstructions"),showFooter:fd.has("showFooter"),instructions_en:String(fd.get("instructions_en")||existing.instructions_en||""),instructions_ru:String(fd.get("instructions_ru")||existing.instructions_ru||""),footer_en:String(fd.get("footer_en")||existing.footer_en||""),footer_ru:String(fd.get("footer_ru")||existing.footer_ru||""),backgroundUrl:absoluteEventMediaUrl(existing.backgroundUrl||""),logoUrl:absoluteEventMediaUrl(existing.logoUrl||"")};
 const bgFile=form.elements.backgroundFile?.files?.[0];
 if(bgFile&&String(bgFile.type).startsWith("image/")){
  if(state.passTemplatePreviewBgFile!==bgFile){state.passTemplatePreviewBg=URL.createObjectURL(bgFile);state.passTemplatePreviewBgFile=bgFile;}
  template.backgroundUrl=state.passTemplatePreviewBg||"";
 }
 if(fd.has("removeBackground"))template.backgroundUrl="";
 const logoFile=form.elements.logoFile?.files?.[0];
 if(logoFile&&String(logoFile.type).startsWith("image/")){
  if(state.passTemplatePreviewLogoFile!==logoFile){state.passTemplatePreviewLogo=URL.createObjectURL(logoFile);state.passTemplatePreviewLogoFile=logoFile;}
  template.logoUrl=state.passTemplatePreviewLogo||"";
 }
 if(fd.has("removeLogo"))template.logoUrl="";
 return template;
}
function updatePassTemplatePreview(){
 const box=$("#pass-template-preview"),form=document.querySelector('form[data-form="pass-template"]');if(!box||!form||!state.passTemplateData)return;
 const template=passTemplatePreviewValues(form,state.passTemplateData);
 box.innerHTML=passTemplatePreviewHtml(template,state.passTemplateData.preview||{title_en:"Hostel 5 Event",title_ru:"Мероприятие общежития 5",category:"community",event_date:new Date().toISOString().slice(0,10),event_time:"18:00",venue:"KSMU Hostel 5",coverUrl:""});
}
function renderPassTemplateAdmin(){
 const en=state.lang!=="ru",data=state.passTemplateData||{},isSuper=hasWebRole("super_admin"),events=(state.adminEvents||[]).filter(e=>e.status!=="archived");
 const head=pageHead("PASS TEMPLATES",en?"Pass templates":"Шаблоны пропусков",en?"Control the global pass style or override it for one event. Changes apply to new pass views immediately.":"Настройте глобальный стиль пропусков или переопределите его для мероприятия. Изменения сразу применяются к новым показам пропусков.");
 const scope=state.passTemplateScope||"";
 if(!scope||(!data.effective&&!data.global))return head+'<div class="glass panel">'+emptyPanel(en?"Choose an event to edit its pass style.":"Выберите мероприятие, чтобы настроить стиль пропусков.")+'</div>';
 const t=data.effective||data.defaults||{};
 const options=[];if(isSuper)options.push('<option value="global" '+(scope==="global"?"selected":"")+'>'+(en?"Global default (Super Admin)":"Глобальный стиль (Super Admin)")+'</option>');
 events.forEach(e=>options.push('<option value="'+safeText(e.id)+'" '+(String(e.id)===String(scope)?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>'));
 const picker=options.length?'<article class="glass panel"><div class="field"><label>'+safeText(en?"Style scope":"Область стиля")+'</label><select class="select" id="pass-template-scope">'+options.join("")+'</select></div><p class="tiny">'+safeText(scope==="global"?(en?"This global style applies to all events without their own override.":"Этот глобальный стиль применяется ко всем мероприятиям без собственного переопределения."):(en?"This is an event override. Reset removes it and restores the global style.":"Это переопределение для мероприятия. Сброс удаляет его и возвращает глобальный стиль."))+'</p><button class="btn btn-ghost btn-small" type="button" data-action="load-pass-template">'+safeText(en?"Load style":"Загрузить стиль")+'</button></article>':"";
 const previewEvent=data.preview||{title_en:"Hostel 5 Event",title_ru:"Мероприятие общежития 5",category:"community",event_date:new Date().toISOString().slice(0,10),event_time:"18:00",venue:"KSMU Hostel 5",coverUrl:""};
 const initialTemplate={...t,backgroundUrl:absoluteEventMediaUrl(t.backgroundUrl||""),logoUrl:absoluteEventMediaUrl(t.logoUrl||"")};
 const form='<form class="glass panel" data-form="pass-template" data-scope="'+safeText(scope)+'"><h3>'+safeText(scope==="global"?(en?"Global pass style":"Глобальный стиль пропусков"):(en?"Event pass override":"Переопределение стиля мероприятия"))+'</h3><input type="hidden" name="backgroundObjectId" value="'+safeText(t.backgroundObjectId||"")+'"><input type="hidden" name="logoObjectId" value="'+safeText(t.logoObjectId||"")+'"><div class="field-row"><div class="field"><label>'+safeText(en?"Layout":"Макет")+'</label><select class="select" name="layout">'+[["cover",en?"Cover":"Обложка"],["classic",en?"Classic":"Классический"],["minimal",en?"Minimal":"Минимальный"]].map(([v,l])=>'<option value="'+v+'" '+(t.layout===v?"selected":"")+'>'+safeText(l)+'</option>').join("")+'</select></div><div class="field"><label>'+safeText(en?"Accent color":"Акцентный цвет")+'</label><input class="input" type="color" name="accentColor" value="'+safeText(t.accentColor||"#6de3ec")+'"></div></div><div class="field"><label>'+safeText(en?"Background image (JPEG, PNG or WebP · up to 10 MB)":"Фоновое изображение (JPEG, PNG или WebP · до 10 МБ)")+'</label><input class="input" type="file" name="backgroundFile" accept="image/jpeg,image/png,image/webp"></div><label><input type="checkbox" name="removeBackground" value="true"> '+safeText(en?"Remove uploaded background (use event cover or category gradient)":"Убрать загруженный фон (использовать обложку события или градиент категории)")+'</label><div class="field"><label>'+safeText(en?"Logo (JPEG, PNG or WebP · up to 5 MB)":"Логотип (JPEG, PNG или WebP · до 5 МБ)")+'</label><input class="input" type="file" name="logoFile" accept="image/jpeg,image/png,image/webp"></div><label><input type="checkbox" name="removeLogo" value="true"> '+safeText(en?"Remove uploaded logo":"Убрать загруженный логотип")+'</label><fieldset class="field pass-fieldset"><legend>'+safeText(en?"Visible fields":"Видимые поля")+'</legend><label><input type="checkbox" name="showName" value="true" '+(t.showName!==false?"checked":"")+'> '+safeText(en?"Event title":"Название мероприятия")+'</label><label><input type="checkbox" name="showPassCode" value="true" '+(t.showPassCode!==false?"checked":"")+'> '+safeText(en?"H5 pass code":"Код пропуска H5")+'</label><label><input type="checkbox" name="showVenue" value="true" '+(t.showVenue!==false?"checked":"")+'> '+safeText(en?"Venue":"Место")+'</label><label><input type="checkbox" name="showInstructions" value="true" '+(t.showInstructions!==false?"checked":"")+'> '+safeText(en?"Instructions":"Инструкция")+'</label><label><input type="checkbox" name="showFooter" value="true" '+(t.showFooter!==false?"checked":"")+'> '+safeText(en?"Footer note":"Примечание внизу")+'</label></fieldset><div class="field-row"><div class="field"><label>Instructions (English)</label><textarea class="textarea" name="instructions_en" maxlength="300" rows="2">'+safeText(t.instructions_en||"")+'</textarea></div><div class="field"><label>Инструкция (Русский)</label><textarea class="textarea" name="instructions_ru" maxlength="300" rows="2">'+safeText(t.instructions_ru||"")+'</textarea></div></div><div class="field-row"><div class="field"><label>Footer (English)</label><textarea class="textarea" name="footer_en" maxlength="200" rows="2">'+safeText(t.footer_en||"")+'</textarea></div><div class="field"><label>Примечание (Русский)</label><textarea class="textarea" name="footer_ru" maxlength="200" rows="2">'+safeText(t.footer_ru||"")+'</textarea></div></div><div class="toolbar"><button class="btn btn-primary" type="submit">'+safeText(en?"Save pass style":"Сохранить стиль")+'</button><button class="btn btn-ghost" type="button" data-action="reset-pass-template">'+safeText(scope==="global"?(en?"Reset global style":"Сбросить глобальный стиль"):(en?"Reset to default":"Сбросить к стилю по умолчанию"))+'</button></div></form>';
 return head+picker+'<div class="split pass-template-layout"><div class="stack">'+form+'</div><div class="stack"><div class="glass panel"><h3>'+safeText(en?"Live preview":"Предпросмотр")+'</h3><div id="pass-template-preview">'+passTemplatePreviewHtml(initialTemplate,previewEvent)+'</div><p class="tiny">'+safeText(en?"Preview updates as you edit. Default background is the event cover, then a category gradient.":"Предпросмотр обновляется при изменении настроек. По умолчанию используется обложка события, затем градиент категории.")+'</p></div></div></div>';
}
function workspaceAdmin(path){
 if(path.startsWith("/admin/support"))return renderAdminSupport(path);
 if(path==="/admin/scan")return scannerPage(state.adminScanEvents||[],state.lang==="ru"?"Нет активного события для отметки посещения.":"No active event is available for check-in.");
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
 if(path==="/admin/pass-templates")return renderPassTemplateAdmin();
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
   const actions=r.status==="pending"||r.status==="waitlisted"?'<button class="action-link" data-action="registration-decision" data-decision="approve" data-id="'+safeText(r.id)+'">Approve</button> <button class="action-link" data-action="registration-decision" data-decision="reject" data-id="'+safeText(r.id)+'">Reject</button>':r.status==="approved"?'<button class="action-link" data-action="reissue-pass" data-id="'+safeText(r.id)+'">Reissue pass</button> <button class="action-link" data-action="reset-all-attendance" data-id="'+safeText(r.id)+'">Reset all scans</button> <button class="action-link" data-action="revoke-pass" data-id="'+safeText(r.id)+'">Revoke pass</button>':"—";
   return [safeText(registrationName(r)),safeText(r.email||""),safeText(registrationEventName(r)),displayDate(r.event_date),liveStatus(r.status),actions];
  });
  return pageHead(t("adminRegistrations").toUpperCase(),t("adminRegistrations"),"Review real registration records, issue QR passes, reissue or revoke an approved pass.",'<button class="btn btn-ghost btn-small" data-action="export-admin">Export all CSV</button>')+'<form class="glass panel" data-form="admin-registration-filter" style="margin-bottom:14px"><div class="field-row"><div class="field"><label>Search name, email or event</label><input class="input" name="query" type="search" value="'+safeText(state.adminRegistrationQuery||"")+'" placeholder="Search registrations"></div><div class="field"><label>Registration status</label><select class="select" name="status"><option value="">All statuses</option>'+["pending","approved","waitlisted","rejected","cancelled"].map(x=>'<option value="'+x+'" '+(statusFilter===x?"selected":"")+' >'+safeText(statusLabel(x))+'</option>').join("")+'</select></div></div><button class="btn btn-primary btn-small" type="submit">Apply filters</button><span class="tiny" style="margin-left:10px">'+filtered.length+' matching records</span></form><div class="glass panel">'+(rows.length?table([t("tableName"),t("email"),t("event"),t("tableDate"),t("status"),t("action")],rows):emptyPanel("No registrations match these filters."))+'</div>';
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
  const grantPermissionOptions=[
   ["attendance.view","View attendance"],
   ["qr.entry","QR entry check-in"],
   ["qr.proof","QR proof check-in"],
   ["qr.exit","QR exit check-in"],
  ];
  const defaultVolunteerExpiry=new Date(Date.now()+30*86400000);
  const defaultVolunteerExpiryLocal=new Date(defaultVolunteerExpiry.getTime()-defaultVolunteerExpiry.getTimezoneOffset()*60000).toISOString().slice(0,16);
  const grantFields='<fieldset class="field"><legend>Volunteer permissions</legend><div class="stack">'+grantPermissionOptions.map(([key,label])=>'<label class="check-row"><input type="checkbox" name="permissions" value="'+key+'" checked><span><b>'+label+'</b></span></label>').join("")+'</div></fieldset><div class="field"><label>Assignment starts (optional)</label><input class="input" type="datetime-local" name="startsAt"></div><div class="field"><label>Assignment expires</label><input class="input" type="datetime-local" name="expiresAt" value="'+defaultVolunteerExpiryLocal+'" required><p class="tiny">Default is 30 days. The assignment never becomes permanent by accident.</p></div>';
  const form='<form class="glass panel" data-form="staff-invitation"><h3>Invite event staff</h3><div class="field"><label>Staff email</label><input class="input" type="email" name="email" required maxlength="254"></div><div class="field"><label>Event</label><select class="select" name="eventId" required><option value="">Select event</option>'+eventOptions+'</select></div><div class="field"><label>Role</label><select class="select" name="role"><option value="volunteer">Volunteer</option></select></div>'+grantFields+'<button class="btn btn-primary" type="submit">Create invitation</button><p class="tiny">A single-use invitation token is generated for the specified email and expires after seven days. The recipient must sign in with that email to accept.</p></form><form class="glass panel" data-form="role-assignment"><h3>Assign an existing active account</h3><div class="field"><label>Account email</label><input class="input" type="email" name="email" required></div><div class="field"><label>Role</label><select class="select" name="role"><option value="volunteer">Volunteer</option>'+adminRoleOption+'</select></div><div class="field"><label>Event (required for Volunteer; Admin is platform-wide)</label><select class="select" name="eventId"><option value="">Select event</option>'+eventOptions+'</select></div>'+grantFields+'<button class="btn btn-primary" type="submit">Assign role</button></form>'+(state.staffInvitation?'<div class="notice success"><b>Invitation created</b><p>Send this one-time token to '+safeText(state.staffInvitation.email)+':</p><code>'+safeText(state.staffInvitation.token)+'</code><p><button class="btn btn-ghost btn-small" data-action="copy-transfer-token" data-token="'+safeText(state.staffInvitation.token)+'">Copy invitation token</button> <a class="text-link" href="#/invite" data-route="/invite">Open acceptance screen</a></p><p class="tiny">Delivery is manual because the deployed API currently returns a secure token and does not send staff invitation emails.</p></div>':"");
  const teamVolunteers=(state.adminRoles||[]).filter(r=>r.role==="volunteer"&&r.active!==0);
  const teamVolunteerOptions=teamVolunteers.map(v=>'<option value="'+safeText(v.account_id)+'">'+safeText(v.full_name||v.email||v.account_id)+' · '+safeText(v.event_name||("Event #"+v.event_id))+'</option>').join("");
  const loadPermissions='<div class="glass panel"><h3>Volunteer access</h3><p class="tiny">Review and manage the event-scoped permissions of an assigned Volunteer. Changes are audited and must have an expiry.</p><form data-form="volunteer-permissions-load"><div class="field"><label>Event</label><select class="select" name="eventId" required><option value="">Select event</option>'+eventOptions+'</select></div><div class="field"><label>Assigned Volunteer</label><select class="select" name="volunteerAccountId" required><option value="">Select Volunteer</option>'+teamVolunteerOptions+'</select></div><button class="btn btn-ghost" type="submit" '+(!teamVolunteers.length?"disabled":"")+'>Load current access</button></form></div>';
  const permissionEditor=state.volunteerPermissionEditor;
  const toDateTimeLocal=value=>{if(!value)return "";const date=new Date(value);return Number.isNaN(date.getTime())?"":new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);};
  const permissionDefinitions=[
   ["attendance.view","View attendance","View attendee names and verified check-in records for this event."],
   ["qr.entry","QR entry check-in","Verify and record entry checkpoint scans."],
   ["qr.proof","QR proof check-in","Verify and record proof/storage checkpoint scans."],
   ["qr.exit","QR exit check-in","Verify and record exit checkpoint scans."],
  ];
  const currentPermissions=permissionEditor?.permissions||[];
  const savePermissions=permissionEditor?'<div class="glass panel"><div class="panel-head"><h3>Access for '+safeText(permissionEditor.staff.full_name||permissionEditor.staff.email)+'</h3><span class="badge">Event #'+safeText(permissionEditor.eventId)+'</span></div><form data-form="volunteer-permissions-save"><input type="hidden" name="eventId" value="'+safeText(permissionEditor.eventId)+'"><input type="hidden" name="volunteerAccountId" value="'+safeText(permissionEditor.accountId)+'"><div class="stack">'+permissionDefinitions.map(([key,label,description])=>'<label class="check-row"><input type="checkbox" name="permissions" value="'+key+'" '+(currentPermissions.includes(key)?"checked":"")+'><span><b>'+label+'</b><small>'+description+'</small></span></label>').join("")+'</div><div class="field"><label>Assignment starts (optional; blank means immediately)</label><input class="input" type="datetime-local" name="startsAt" value="'+toDateTimeLocal(permissionEditor.staff.starts_at)+'"></div><div class="field"><label>Assignment expires (required)</label><input class="input" type="datetime-local" name="expiresAt" value="'+toDateTimeLocal(permissionEditor.staff.expires_at)+'" required></div><div class="field"><label>Reason for change</label><textarea class="textarea" name="reason" minlength="5" maxlength="300" required placeholder="Explain the event duty or access review reason"></textarea></div><p class="tiny">Start may be immediate or scheduled. Expiry is required and limited to 366 days. Unchecked permissions are removed.</p><button class="btn btn-primary" type="submit">Save Volunteer access</button></form></div>':"";
  const rows=(state.adminRoles||[]).map(r=>[safeText(r.email||""),safeText(r.role),safeText(r.event_name||"Platform-wide"),liveStatus("active"),(r.role==="admin"||r.role==="super_admin")&&!canManageAdminRoles?'<span class="tiny">Protected</span>':'<button class="action-link" data-action="revoke-role" data-id="'+safeText(r.id)+'">Revoke</button>']);
  return pageHead(t("team").toUpperCase(),t("team"),"Invite staff members, assign existing accounts and revoke event-scoped permissions.")+'<div class="split"><div>'+form+'</div><div class="glass panel">'+(rows.length?table([t("email"),t("tableRole"),t("event"),t("tableState"),t("action")],rows):emptyPanel("No active staff role grants are present."))+'</div></div>'+loadPermissions+savePermissions;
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
  const summary=state.adminAttendanceSummary,events=state.adminEvents||[],selectedEvent=String(state.adminAttendanceEventId||""),selectedCheckpoint=String(state.adminAttendanceCheckpoint||"");
  const eventOptions='<option value="">All events</option>'+events.map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===selectedEvent?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
  const checkpointOptions=["","entry","proof","exit"].map(v=>'<option value="'+v+'" '+(v===selectedCheckpoint?"selected":"")+'>'+(v?v.charAt(0).toUpperCase()+v.slice(1):"All checkpoints")+'</option>').join("");
  const summaryCards=summary?'<div class="stats">'+statCard("Approved registrations",String(summary.registered??0),"Expected participants for this event","▤")+statCard("Total scans",String(summary.totalScans??0),"All enabled checkpoints","✓")+statCard("Entry",String(summary.checkpoints?.entry??0),"Entry scans","⇥")+statCard("Proof / Exit",String(summary.checkpoints?.proof??0)+" / "+String(summary.checkpoints?.exit??0),"Proof and exit scans","⇤")+'</div>':"";
  const rows=(state.adminAttendance||[]).map(a=>[safeText(a.full_name||a.email||"Participant"),safeText(a.event_title||("Event #"+a.event_id)),safeText(a.pass_code||"—"),safeText(a.checkpoint),displayDateTime(a.scanned_at),'<button class="btn btn-danger btn-small" data-action="reset-attendance" data-registration-id="'+safeText(a.registration_id||"")+'" data-checkpoint="'+safeText(a.checkpoint||"")+'">Reset everything</button>']);
  const helpResults=state.helpDeskError?'<div class="notice error">'+safeText(state.helpDeskError)+'</div>':Array.isArray(state.helpDeskResults)?(state.helpDeskResults.length?state.helpDeskResults.map(r=>{
   const cps=Array.isArray(r.checkpoints)?r.checkpoints:[];
   const actions=(r.status==="approved"?'<button class="action-link" data-action="reissue-pass" data-id="'+safeText(r.id)+'">Reissue pass</button> ':"")+(cps.length?'<button class="action-link" data-action="reset-all-attendance" data-id="'+safeText(r.id)+'">Reset all scans</button> ':"")+cps.map(cp=>'<button class="action-link" data-action="reset-attendance" data-registration-id="'+safeText(r.id)+'" data-checkpoint="'+safeText(cp)+'">Reset '+safeText(cp)+'</button>').join(" ");
   return '<div class="list-item"><div class="list-main"><b>'+safeText(r.full_name||r.email||"Participant")+'</b><span>'+safeText(r.email||"")+(r.phone?' · '+safeText(r.phone):"")+' · '+safeText(r.event_title||("Event #"+r.event_id))+'</span><span class="tiny">Pass '+safeText(r.pass_code||"—")+' · '+safeText(r.status)+(cps.length?' · Scans: '+safeText(cps.join(", ")):" · No scans")+'</span></div><div class="toolbar">'+(actions||"<span class=\"tiny\">No actions</span>")+'</div></div>';
  }).join(""):emptyPanel("No registrations match this lookup.")):"";
  const pageTools='<button class="btn btn-ghost btn-small" data-action="export-attendance">Export CSV</button><button class="btn btn-primary btn-small" data-action="print-attendance">Print backup list</button>';
  const filterForm='<form class="glass panel" data-form="admin-attendance-filter" style="margin-bottom:14px"><div class="field-row"><div class="field"><label>Event</label><select class="select" name="eventId">'+eventOptions+'</select></div><div class="field"><label>Checkpoint</label><select class="select" name="checkpoint">'+checkpointOptions+'</select></div><div class="field"><label>Search participant or pass code</label><input class="input" name="q" type="search" value="'+safeText(state.adminAttendanceQuery||"")+'" placeholder="Name, email or H5 code"></div></div><button class="btn btn-primary btn-small" type="submit">Apply filters</button></form>';
  const helpForm='<section class="glass panel" style="margin-bottom:14px"><h3>Help desk lookup</h3><p class="tiny">Find one registration by name, email, phone, pass code or registration ID. Then reissue the pass or reset a wrong scan.</p><form data-form="admin-help-desk"><div class="field-row"><div class="field"><label>Participant or pass search</label><input class="input" name="q" type="search" value="'+safeText(state.helpDeskQuery||"")+'" placeholder="Name, email, phone or H5-..." required minlength="2" maxlength="100"></div><div class="field" style="align-self:end"><button class="btn btn-primary" type="submit">Look up participant</button></div></div></form><div style="margin-top:12px">'+helpResults+'</div></section>';
  return pageHead(t("attendance").toUpperCase(),t("attendance"),"Live check-in dashboard and attendance records. Reset clears a wrong scan for one registration and checkpoint, including related offline scan records.",pageTools)+summaryCards+filterForm+helpForm+'<div class="glass panel">'+(rows.length?table([t("tableName"),t("event"),t("passCode"),"Checkpoint","Scanned at","Actions"],rows):emptyPanel("No check-ins match these filters."))+'</div>';
 }
 if(path==="/admin/audit"){
  const rows=(state.adminAudit||[]).map(a=>[safeText(a.full_name||a.email||"Administrator"),safeText(a.action),safeText((a.target_type||"")+" #"+(a.target_id||"")),safeText(JSON.stringify(a.details||{})),displayDateTime(a.created_at)]);
  const actions=[...new Set((state.adminAudit||[]).map(a=>String(a.action||"")).filter(Boolean))].sort();
  const filter='<form class="glass panel" data-form="admin-audit-filter" style="margin-bottom:14px"><div class="field-row"><div class="field"><label>Search actor, action, target or details</label><input class="input" name="q" type="search" value="'+safeText(state.adminAuditQuery||"")+'" placeholder="Search audit log"></div><div class="field"><label>Action</label><select class="select" name="action"><option value="">All actions</option>'+actions.map(action=>'<option value="'+safeText(action)+'" '+(state.adminAuditAction===action?"selected":"")+'>'+safeText(action)+'</option>').join("")+'</select></div></div><button class="btn btn-primary btn-small" type="submit">Apply filters</button></form>';
  return pageHead("ADMINISTRATION","Audit log","Recent administrator and system actions recorded by the production API.",'<button class="btn btn-ghost btn-small" data-action="export-audit">Export CSV</button>')+filter+'<div class="glass panel">'+(rows.length?table(["Actor","Action","Target","Details","Date"],rows):emptyPanel("No audit entries match these filters."))+'</div>';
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
 return pageShell('<div style="margin-bottom:18px"><a class="text-link" href="#/events" data-route="/events">← '+t("backEvents")+'</a></div><div class="hero" style="padding:0 0 28px;grid-template-columns:1fr .8fr"><div><span class="badge '+(canRegister?"success":"warning")+'">● '+(canRegister?t("open"):t("closed"))+'</span><div class="eyebrow" style="margin-top:16px">'+t("events")+'</div><h1 style="font-size:clamp(34px,4.6vw,52px)">'+safeText(local(e.name))+'</h1><p class="lead">'+safeText(local(e.desc))+'</p><div class="hero-actions"><button class="btn btn-primary" data-action="register-event" data-id="'+safeText(e.id)+'" '+(canRegister?"":"disabled")+'>'+t("register")+' ↗</button><button class="btn btn-ghost" data-action="add-calendar" data-id="'+safeText(e.id)+'">Add to calendar</button><button class="btn btn-ghost" data-action="share">↗ Share</button></div></div><div class="featured-card glass" style="transform:none;width:100%"><div class="featured-cover cover-2" style="'+coverStyle+'"><span class="cover-label">'+t("featured")+'</span></div><div class="featured-info"><div class="featured-topline"><span>'+displayDate(e.event_date)+'</span><span>'+safeText(e.time||"")+'</span></div><h3>'+safeText(local(e.name))+'</h3></div></div></div><div class="split"><div class="stack"><article class="glass panel"><h3>'+t("eventAbout")+'</h3><p class="muted">'+safeText(local(e.desc))+'</p></article></div><aside class="glass panel"><h3>'+t("whatToKnow")+'</h3>'+detailRow("◷",t("date"),displayDate(e.event_date)+" · "+(e.time||""))+detailRow("⌖",t("venue"),e.venue||"")+detailRow("♧",t("status"),canRegister?t("open"):t("closed"))+'<p class="tiny">Registration requires an active EventHub account. An approved registration receives a signed QR pass.</p></aside></div>'+galleryHtml+publicFeedbackSection(e.id));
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
 return pageShell('<div style="margin-bottom:18px"><a class="text-link" href="#/events/'+safeText(e.id)+'" data-route="/events/'+safeText(e.id)+'">← '+t("back")+'</a></div>'+pageHead(t("register").toUpperCase(),"Register for "+safeText(local(e.name)),"Choose sessions and tickets, then complete the participant details.")+'<div class="split"><section class="glass panel"><div class="eyebrow">'+t("event")+'</div><h3>'+safeText(local(e.name))+'</h3><p class="muted">'+displayDate(e.event_date)+' · '+safeText(e.time||"")+' · '+safeText(e.venue||"")+'</p><form id="registration-form" data-event-id="'+safeText(e.id)+'" style="margin-top:22px">'+selectionMarkup+fields+turnstileWidget()+'<div class="field"><label style="display:flex;align-items:flex-start;gap:8px"><input type="checkbox" name="consent" value="yes" required style="width:16px;min-height:16px;margin:0"> I agree to the event terms and privacy notice.</label></div><div id="registration-result"></div><button class="btn btn-primary" type="submit" '+(catalog.loading||catalog.error||!catalog.tickets.length?"disabled":"")+' >Submit registration</button></form></section><aside class="stack"><div class="glass panel"><h3>What happens next?</h3><p class="muted">Your request is checked for duplicate registrations and capacity. Pending or waitlisted status appears in My Hub. A secure QR pass is issued only after approval. Tickets appear under My Tickets after registration.</p></div><div class="notice warning">Online card payments and refunds are not available. Any manual payment instructions are shown by the event organiser.</div></aside></div>');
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
 const heading=isSignup?t("signUpTitle"):isForgot?t("forgotTitle"):isVerify?t("verifyTitle"):t("loginTitle");
 const desc=isSignup?L("One account for event registrations, QR passes and community updates.","Один аккаунт для заявок на события, QR-пропусков и новостей сообщества.")
  :isForgot?L("Enter your email to get a recovery code, then set a new password.","Укажите почту, чтобы получить код восстановления, затем задайте новый пароль.")
  :isVerify?L("Enter the six-digit code we sent to your email.","Введите шестизначный код, который мы отправили на вашу почту.")
  :L("Sign in to see your registrations, passes and updates.","Войдите, чтобы открыть свои заявки, пропуска и обновления.");
 const tabs=isSignup||kind==="login"?'<nav class="auth-tabs" aria-label="'+(en?"Account access":"Вход в аккаунт")+'"><a href="#/login" data-route="/login" class="'+(isSignup?"":"active")+'"'+(isSignup?"":' aria-current="page"')+'>'+t("signIn")+'</a><a href="#/signup" data-route="/signup" class="'+(isSignup?"active":"")+'"'+(isSignup?' aria-current="page"':'')+'>'+t("createAccount")+'</a></nav>':"";
 const pwToggle='<button class="auth-pw-toggle" type="button" data-action="toggle-password" aria-label="'+(en?"Show password":"Показать пароль")+'" aria-pressed="false">'+(en?"Show":"Показать")+'</button>';
 const googleLogo='<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
 const telegramLogo='<svg viewBox="0 0 256 256" aria-hidden="true" focusable="false"><defs><linearGradient id="tg-auth-grad" x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" stop-color="#2AABEE"/><stop offset="100%" stop-color="#229ED9"/></linearGradient></defs><path fill="url(#tg-auth-grad)" d="M128 0C94.06 0 61.48 13.494 37.5 37.49A128.04 128.04 0 0 0 0 128c0 33.934 13.5 66.514 37.5 90.51C61.48 242.506 94.06 256 128 256s66.52-13.494 90.5-37.49c24-23.996 37.5-56.576 37.5-90.51s-13.5-66.514-37.5-90.51C194.52 13.494 161.94 0 128 0Z"/><path fill="#fff" d="M57.94 126.648c37.32-16.256 62.2-26.974 74.64-32.152 35.56-14.786 42.94-17.354 47.76-17.441 1.06-.017 3.42.245 4.96 1.49 1.28 1.05 1.64 2.47 1.82 3.467.16.996.38 3.266.2 5.038-1.92 20.24-10.26 69.356-14.5 92.026-1.78 9.592-5.32 12.808-8.74 13.122-7.44.684-13.08-4.912-20.28-9.63-11.26-7.386-17.62-11.982-28.56-19.188-12.64-8.328-4.44-12.906 2.76-20.386 1.88-1.958 34.64-31.748 35.26-34.45.08-.338.16-1.598-.6-2.262-.74-.666-1.84-.438-2.64-.258-1.14.256-19.12 12.152-54 35.686-5.1 3.508-9.72 5.218-13.88 5.128-4.56-.098-13.36-2.584-19.9-4.708-8-2.606-14.38-3.984-13.82-8.41.28-2.304 3.46-4.662 9.52-7.072Z"/></svg>';
 const social='<div class="auth-social"><button class="provider-btn" data-action="google-login" type="button" aria-label="'+t("continueGoogle")+'" title="'+t("continueGoogle")+'"><span class="provider-ico google" aria-hidden="true">'+googleLogo+'</span></button><button class="provider-btn telegram-provider" data-action="telegram-login" type="button" aria-label="'+t("continueTelegram")+'" title="'+t("continueTelegram")+'"><span class="provider-ico" aria-hidden="true">'+telegramLogo+'</span></button></div>';
 let form="";
 if(isVerify)form='<form data-form="verify" class="auth-form"><div class="field"><label for="verify-email">'+t("email")+'</label><input id="verify-email" class="input" type="email" name="email" required autocomplete="email" value="'+safeText(state.authEmail||"")+'"></div><div class="field"><label for="verify-code">'+L("Six-digit verification code","Шестизначный код подтверждения")+'</label><input id="verify-code" class="input auth-code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" placeholder="000000"></div><button class="btn btn-primary auth-submit" type="submit">'+L("Verify email","Подтвердить почту")+'</button></form><p class="auth-switch"><a class="text-link" href="#/login" data-route="/login">← '+L("Back to sign in","Вернуться ко входу")+'</a></p>';
 else if(isSignup)form='<form data-form="signup" class="auth-form"><div class="field"><label for="signup-name">'+t("name")+'</label><input id="signup-name" class="input" name="name" required autocomplete="name" maxlength="100" value="'+safeText(state.vkRegistrationName||"")+'" placeholder="'+(en?"Anna Ivanova":"Анна Иванова")+'"></div><div class="field"><label for="signup-email">'+t("email")+'</label><input id="signup-email" class="input" type="email" name="email" required autocomplete="email" placeholder="name@example.com"></div><div class="field"><label for="signup-phone">'+L("Phone (+country code)","Телефон (с кодом страны)")+'</label><input id="signup-phone" class="input" type="tel" name="phone" required autocomplete="tel" placeholder="+7 900 000 00 00"></div><div class="auth-grid-2"><div class="field"><label for="signup-password">'+t("password")+'</label><div class="auth-pw"><input id="signup-password" class="input" type="password" name="password" minlength="8" required autocomplete="new-password" placeholder="'+L("At least 8 characters","Не менее 8 символов")+'">'+pwToggle+'</div></div><div class="field"><label for="signup-confirm">'+t("confirmPassword")+'</label><input id="signup-confirm" class="input" type="password" name="confirm" minlength="8" required autocomplete="new-password"></div></div><label class="auth-check"><input type="checkbox" name="acceptTerms" required><span>'+L('I accept the <a href="#/terms" data-route="/terms">Terms</a> and the <a href="#/privacy" data-route="/privacy">Privacy notice</a>.','Я принимаю <a href="#/terms" data-route="/terms">Условия</a> и <a href="#/privacy" data-route="/privacy">Политику конфиденциальности</a>.')+'</span></label><button class="btn btn-primary auth-submit" type="submit">'+t("createAccount")+'</button></form><div class="auth-divider">'+L("or continue with","или войдите через")+'</div>'+(state.vkRegistrationToken?"":social)+'<p class="auth-switch">'+t("alreadyAccount")+' <a class="text-link" href="#/login" data-route="/login">'+t("signInLink")+'</a></p>';
 else if(isForgot)form='<form data-form="forgot" class="auth-form"><div class="field"><label for="forgot-email">'+t("email")+'</label><input id="forgot-email" class="input" type="email" name="email" required autocomplete="email" value="'+safeText(state.authEmail||"")+'"></div><button class="btn btn-ghost auth-submit" type="button" data-action="request-recovery">'+L("Send recovery code","Отправить код восстановления")+'</button><div class="field" style="margin-top:14px"><label for="forgot-code">'+L("Six-digit recovery code","Шестизначный код восстановления")+'</label><input id="forgot-code" class="input auth-code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" placeholder="000000"></div><div class="field"><label for="forgot-password">'+L("New password","Новый пароль")+'</label><div class="auth-pw"><input id="forgot-password" class="input" type="password" name="password" minlength="8" required autocomplete="new-password" placeholder="'+L("At least 8 characters","Не менее 8 символов")+'">'+pwToggle+'</div></div><button class="btn btn-primary auth-submit" type="submit">'+L("Reset password","Сбросить пароль")+'</button></form><p class="auth-switch"><a class="text-link" href="#/login" data-route="/login">← '+L("Back to sign in","Вернуться ко входу")+'</a></p>';
 else form='<form data-form="login" class="auth-form"><div class="field"><label for="login-email">'+t("email")+'</label><input id="login-email" class="input" type="email" name="email" required autocomplete="email" placeholder="name@example.com"></div><div class="field"><div class="auth-label-row"><label for="login-password">'+t("password")+'</label><a class="text-link" href="#/forgot-password" data-route="/forgot-password">'+t("forgot")+'</a></div><div class="auth-pw"><input id="login-password" class="input" type="password" name="password" required autocomplete="current-password" placeholder="••••••••">'+pwToggle+'</div></div><button class="btn btn-primary auth-submit" type="submit">'+t("signIn")+'</button></form><div class="auth-divider">'+L("or continue with","или войдите через")+'</div>'+social+'<p class="auth-switch">'+t("noAccount")+' <a class="text-link" href="#/signup" data-route="/signup">'+t("createAccount")+'</a></p>';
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
 return pageShell(head(L("Contacts","Контакты"))+'<div class="glass panel"><h3>'+L("Hostel 5 student council","Студенческий совет общежития № 5")+'</h3><p class="muted">'+L("EventHub is run by the Hostel 5 student council at KSMU in Kazan. Events take place at Hostel 5. The venue of each event is shown on its event page.","EventHub ведёт студенческий совет общежития № 5 КГМУ в Казани. Мероприятия проходят в общежитии № 5. Место каждого события указано на его странице.")+'</p><h3>'+L("Questions and help","Вопросы и помощь")+'</h3><p class="muted">'+L("Use the support form. Signed-in users can open their requests in My hub. Guests can send a request from the help page.","Напишите через форму поддержки. Авторизованные пользователи видят свои обращения в личном кабинете. Гости могут отправить запрос со страницы помощи.")+'</p><p class="muted">'+L("The support form is the official contact channel of the Hostel 5 student council. All requests go to the student council.","Форма поддержки — официальный канал связи со студенческим советом общежития № 5. Все обращения получает студенческий совет.")+'</p><div class="toolbar"><a class="btn btn-primary" href="#/help" data-route="/help">'+L("Open help and support","Открыть помощь и поддержку")+'</a></div></div>');
}function header(){
 const path=currentRoute(),items=[["/","home"],["/events","events"],["/announcements","news"],["/about","about"],["/help","help"]];
 const en=state.lang==="en";
 const accountMenu=state.account?'<details class="account-menu"><summary class="account-menu-trigger" aria-label="'+(en?"Account ":"Аккаунт ")+safeText(String(state.account.full_name||state.account.email||"A").trim().charAt(0).toUpperCase())+'"><span class="account-menu-avatar" aria-hidden="true">'+safeText(String(state.account.full_name||state.account.email||"A").trim().charAt(0).toUpperCase())+'</span><span class="account-menu-label">'+(en?"Account":"Аккаунт")+'</span><span aria-hidden="true">⌄</span></summary><div class="account-menu-panel"><div class="account-menu-head"><b>'+(en?"Your account":"Ваш аккаунт")+'</b><button type="button" class="btn btn-ghost btn-small" data-action="close-account-menu">'+(en?"Close":"Закрыть")+'</button></div>'+accountRoleIdentity(state.account.email||"")+'<nav class="account-menu-links" aria-label="'+(en?"Account destinations":"Разделы аккаунта")+'"><a href="#/me" data-route="/me">'+(en?"Personal workspace":"Личный кабинет")+'</a><a href="#/me/profile" data-route="/me/profile">'+(en?"Profile and settings":"Профиль и настройки")+'</a><a href="#/me/sessions" data-route="/me/sessions">'+(en?"Security and sessions":"Безопасность и сеансы")+'</a>'+(hasWebRole("volunteer")||hasWebRole("admin")?'<a href="#/volunteer" data-route="/volunteer">'+t("volunteer")+'</a>':"")+(hasWebRole("admin")?'<a href="#/admin" data-route="/admin">'+t("admin")+'</a>':"")+'</nav><button class="btn btn-quiet account-menu-logout" type="button" data-action="logout">'+(en?"Sign out":"Выйти")+'</button></div></details>':'<a class="btn btn-primary btn-small" href="#/signup" data-route="/signup">'+(en?"Join the Community":"Присоединиться")+'</a><a class="btn btn-ghost btn-small" href="#/login" data-route="/login">'+t("signIn")+'</a>';
 return '<header class="topbar"><div class="topbar-inner"><a class="brand" href="#/" data-route="/"><span class="brand-mark"><img src="/assets/hostel5-brand.webp" alt="" aria-hidden="true" loading="eager"></span><span class="brand-copy"><span class="brand-title">KSMU HOSTEL 5</span><span class="brand-sub">'+(en?"EVENTS & COMMUNITY":"СОБЫТИЯ И СООБЩЕСТВО")+'</span></span></a><nav class="topnav" aria-label="Main navigation">'+items.map(x=>'<a href="#'+x[0]+'" data-route="'+x[0]+'" class="'+(path===x[0]?"active":"")+'"'+(x[0]==="/announcements"?' title="'+t("news")+'"':'')+'>'+(x[0]==="/announcements"&&en?"News":t(x[1]))+'</a>').join("")+'</nav><div class="header-actions"><button class="lang-btn" data-action="language" aria-label="'+(en?"EN — Change language":"RU — Сменить язык")+'">'+(en?"EN":"RU")+'</button><button class="theme-btn" data-action="theme" aria-label="'+(en?"Change theme":"Сменить тему")+'">'+(state.theme==="light"?"☼":state.theme==="dark"?"☾":"◐")+'</button>'+accountMenu+'</div></div></header>';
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
function readPendingOAuthCode(){try{const raw=localStorage.getItem("eventhub-oauth-code");if(!raw)return "";const parsed=JSON.parse(raw);if(!parsed||typeof parsed.code!=="string"||typeof parsed.at!=="number")return "";if(Date.now()-parsed.at>300000){localStorage.removeItem("eventhub-oauth-code");return "";}return parsed.code;}catch{return "";}}
function clearPendingOAuthCode(){try{localStorage.removeItem("eventhub-oauth-code");}catch{}}
async function exchangeOAuthCode(code){
 if(!code)return false;
 try{
  const authResult=await accountRequest("oauth/exchange",{code});
  clearPendingOAuthCode();
  state.oauthError="";
  if(await handleOwnerMfaGate(authResult))return false;
  return true;
 }catch(error){
  clearPendingOAuthCode();
  state.oauthError=error.message||"Sign-in could not be completed. Please try again.";
  return false;
 }
}
async function restoreOAuthSession(){
 const params=new URLSearchParams(location.search);
 const oauthError=params.get("oauth_error");
 if(oauthError){
  history.replaceState(null,"",location.pathname+"#/login");
  state.oauthError=oauthError==="cancelled"?"Sign-in was cancelled.":oauthError==="not_configured"?"This sign-in provider is not configured.":oauthError==="link_required"?"This email already has an EventHub account that is not verified yet. Sign in with email and password, verify your email, then try Google again.":oauthError==="inactive"?"This EventHub account is not active. Please contact the event team.":"Sign-in could not be completed. Please try again.";
  return false;
 }
 let code=params.get("oauth_code");
 if(window.opener&&code){
  try{localStorage.setItem("eventhub-oauth-code",JSON.stringify({code,at:Date.now()}));}catch{}
  try{window.close();}catch{}
  return false;
 }
 if(!code)code=readPendingOAuthCode();
 if(!code)return false;
 const restored=await exchangeOAuthCode(code);
 history.replaceState(null,"",location.pathname+"#/login");
 return restored;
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
  history.replaceState(null,"",location.pathname+location.hash);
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
window.addEventListener("storage",(event)=>{
 if(event.key!=="eventhub-oauth-code"||!event.newValue)return;
 restoreOAuthSession().then((restored)=>{if(restored&&state.account){startSessionKeepAlive();go(consumeReturnTo());render();}}).catch(()=>{});
});
async function bootEventHub(){
 // Paint public routes from the local shell before waiting for session/config/catalogue APIs.
 // A cached account may populate the header immediately; refreshSession below remains authoritative.
 const initialCachedSession=readSessionCache();
 if(initialCachedSession){state.account=initialCachedSession.account;state.roles=initialCachedSession.roles||[];}
 const initialRoute=currentRoute();
 if(["/","/events","/about","/announcements","/help","/terms","/privacy","/contacts","/calendar"].includes(initialRoute))render();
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
 ensurePwaBanners();updatePwaBanners();refreshOfflineBanner();
 if(state.oauthError){
  if(document.querySelector(".auth-card"))authNotice(state.oauthError,"error");
  else toast(state.oauthError);
  state.oauthError="";
 }
 if(vkLinkFailed)toast(state.lang==="en"?"Signed in, but VK linking could not be completed. Reopen EventHub from VK and try linking again.":"Вход выполнен, но привязать VK не удалось. Откройте EventHub из VK и повторите привязку.");
}
bootEventHub();

})();
