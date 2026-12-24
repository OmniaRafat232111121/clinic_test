export type Locale = "ar" | "en";

export type Copy = {
  metaTitle: string;
  brand: string;
  landingKicker: string;
  landingTitle: string;
  landingLead: string;
  landingTry: string;
  landingStep1Title: string;
  landingStep1Body: string;
  landingStep2Title: string;
  landingStep2Body: string;
  landingStep3Title: string;
  landingStep3Body: string;
  landingNote: string;
  sameSystem: string;
  pickSpecialty: string;
  clinicSchedule: string;
  loading: string;
  offlineTitle: string;
  offlineHint: string;
  specialties: string;
  specialtiesHint: string;
  fieldBadge: string;
  stops: string;
  stopsHint: string;
  fieldTimeHint: (place: string) => string;
  service: string;
  priceHint: string;
  dayAndTime: string;
  closedHint: (day: string) => string;
  appointments: string;
  taken: string;
  selected: string;
  free: string;
  blocked: string;
  doctor: string;
  areaLabel: string;
  waitlist: string;
  joinWait: string;
  payDue: string;
  payDeposit: string;
  payPaid: string;
  sessionsOf: (used: number, total: number) => string;
  note: string;
  saveNote: string;
  hours: string;
  openTime: string;
  closeTime: string;
  slotStep: string;
  closedDay: string;
  pricesTitle: string;
  photoLabel: string;
  settingsHint: string;
  settingsSaved: string;
  printDay: string;
  followUp: string;
  reportArrived: string;
  reportMissed: string;
  reportDue: string;
  saveClinic: string;
  repeatSessions: string;
  seriesBooked: (count: number) => string;
  searchPatients: string;
  weekReport: string;
  receipt: string;
  doctorShift: string;
  doctorOff: string;
  off: string;
  patientDetails: string;
  name: string;
  namePlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  phoneHint: string;
  phoneAs: (phone: string) => string;
  booked: string;
  bookedHint: string;
  patient: string;
  serviceLabel: string;
  when: string;
  whatsapp: string;
  dayCount: string;
  waitingCount: string;
  newCount: string;
  time: string;
  status: string;
  clearDemo: string;
  booking: string;
  schedule: string;
  specialtiesNav: string;
  patientLink: string;
  linkCopied: string;
  deskTitle: string;
  deskHint: string;
  deskAction: string;
  reminders: string;
  staffPatients: string;
  staffReport: string;
  staffSettings: string;
  staffAdmin: string;
  adminTitle: string;
  adminPick: string;
  adminOpen: string;
  shownSlots: string;
  doctorVisible: string;
  reminderDue: string;
  reminderLater: string;
  dayBefore: string;
  twoHours: string;
  sendWhatsApp: string;
  sentWhatsApp: string;
  openWhatsApp: string;
  arrived: string;
  missed: string;
  cancelVisit: string;
  blockSlot: (time: string) => string;
  unblockSlot: (time: string) => string;
  continueTime: string;
  back: string;
  continue: string;
  saving: string;
  confirm: string;
  showInSchedule: string;
  copied: string;
  copyReminder: string;
  newFromPatient: string;
  newBooking: string;
  actions: string;
  noReminders: string;
  noPatients: string;
  dueReminders: (count: number) => string;
  dayAppointments: string;
  openSlots: string;
  noDayAppointments: string;
  adminHint: string;
  doctorsTitle: string;
  doctorNameAr: string;
  doctorNameEn: string;
  addDoctor: string;
  removeDoctor: string;
  showSeeds: string;
  saveAdmin: string;
  adminSaved: string;
  addAppointment: string;
  editAppointment: string;
  saveAppointment: string;
  adminLogout: string;
  visitDate: string;
  username: string;
  password: string;
  signIn: string;
  signInHint: string;
  roleOwner: string;
  roleManager: string;
  roleDoctor: string;
  usersTab: string;
  usersHint: string;
  addUser: string;
  displayName: string;
  linkedDoctor: string;
  newPassword: string;
  setPassword: string;
  deleteUser: string;
  passwordSaved: string;
  userAdded: string;
  switchClinic: string;
  myAppointments: string;
  myAppointmentsHint: string;
  doctorDayOff: string;
  servicesTab: string;
  servicesHint: string;
  priceLabel: string;
  defaultPrice: (price: string) => string;
  stopsTab: string;
  stopsAdminHint: string;
  addStop: string;
  removeStop: string;
  placeAr: string;
  placeEn: string;
  areaAr: string;
  areaEn: string;
  statStops: string;
  statServices: string;
  dayClosed: string;
  kindFixed: string;
  kindField: string;
  statDoctors: string;
  statSlots: string;
  statBooked: string;
  overviewTab: string;
  clinicTab: string;
  clinicInfoHint: string;
  newClinic: string;
  newClinicHint: string;
  clinicLink: string;
  clinicLinkHint: (id: string) => string;
  specialtyAr: string;
  specialtyEn: string;
  clinicNameAr: string;
  clinicNameEn: string;
  blurbAr: string;
  blurbEn: string;
  firstDoctor: string;
  managerPassword: string;
  addService: string;
  removeService: string;
  serviceNameAr: string;
  serviceNameEn: string;
  durationMinutes: string;
  sessionsCount: string;
  priceAr: string;
  priceEn: string;
  createClinic: string;
  clinicCreated: (username: string) => string;
  deleteClinic: string;
  deleteClinicHint: string;
  confirmDeleteClinic: string;
  clinicDeleted: string;
  invoicesTab: string;
  invoicesHint: string;
  invoicesEmpty: string;
  invoiceNumber: string;
  printInvoice: string;
  planTab: string;
  planHint: string;
  planCurrent: string;
  planUsage: (clinics: number, bookings: number) => string;
  planLimit: (value: number) => string;
  planUnlimited: string;
  planSmsYes: string;
  planSmsNo: string;
  choosePlan: string;
  planSaved: string;
  orgLabel: string;
  newOrg: string;
  orgNameAr: string;
  orgNameEn: string;
  invoices: string;
  sendSms: string;
  sms: string;
  messageLog: string;
  messageLogEmpty: string;
  channelWhatsApp: string;
  channelSms: string;
  statsToday: string;
  statsWeek: string;
  statsAttendance: string;
  statsPending: string;
  statsNoAttendance: string;
  statsDaily: string;
  statsServices: string;
  statsDoctors: string;
  statsBookedLegend: string;
  statsArrivedLegend: string;
  statsEmpty: string;
  statsVsLast: (diff: number) => string;
  statsMarked: (arrived: number, missed: number) => string;
  statsDetails: string;
  statsDetailsHint: string;
  statsAllDays: string;
  statsAllStatuses: string;
  statsColDay: string;
  statsColTime: string;
  statsColStatus: string;
  statsNoMatch: string;
  statsCount: (count: number) => string;
  stepService: string;
  stepTime: string;
  stepDetails: string;
  morning: string;
  afternoon: string;
  evening: string;
  summaryTitle: string;
  noSlots: string;
  slotsOpen: (count: number) => string;
  noAppointments: string;
  slotsHint: string;
  servicesCount: (count: number) => string;
  minutes: (count: number) => string;
  eyebrow: (label: string, area: string) => string;
  reminder: (parts: { name: string; when: string; time: string; clinic: string; service: string; place?: string }) => string;
  errors: Record<string, string>;
};

export const copy: Record<Locale, Copy> = {
  ar: {
    metaTitle: "Clinova",
    brand: "Clinova",
    landingKicker: "للعيادات الصغيرة",
    landingTitle: "المريض يحجز. الدكتور يشوف يومه.",
    landingLead: "كل عيادة ليها لينك. المريض يختار الخدمة والساعة، والدكتور يفتح جدول اليوم ويبعت تذكير واتساب بضغطة.",
    landingTry: "جرّبي النظام",
    landingStep1Title: "لينك المريض",
    landingStep1Body: "المريض يشوف عيادته بس: الخدمة، الساعة، ومكان النزول لو العيادة ميدانية.",
    landingStep2Title: "جدول اليوم",
    landingStep2Body: "ساعة ورا ساعة. حضور، غياب، عربون، وملاحظة على المريض.",
    landingStep3Title: "واتساب",
    landingStep3Body: "تذكير قبل الميعاد، ورسالة متابعة بعد الزيارة. الرسالة تتفتح والدكتور يبعتها.",
    landingNote: "الأسعار والأسماء في التجربة أمثلة. كل عيادة تحط أسعارها.",
    sameSystem: "نفس الحجز والجدول لكل التخصصات",
    pickSpecialty: "اختار التخصص",
    clinicSchedule: "جدول العيادة",
    loading: "بنحمّل التخصصات",
    offlineTitle: "السيرفر مش متصل",
    offlineHint: "شغّلي الباك على بورت 4000، وبعدين حدّثي الصفحة.",
    specialties: "التخصصات",
    specialtiesHint: "كل تخصص له خدماته ومدة الميعاد. المريض يشوف تخصص عيادته بس.",
    fieldBadge: "ميدانية",
    stops: "مكان النزول",
    stopsHint: "العيادة الميدانية بتنزل في مكان مختلف كل يوم. اختار المكان الأول.",
    fieldTimeHint: (place) => `المواعيد دي في ${place} بس.`,
    service: "الخدمة",
    priceHint: "الأسعار مثال، وكل عيادة تحط أسعارها.",
    dayAndTime: "اليوم والساعة",
    closedHint: (day) => `${day} إجازة في النموذج ده. المواعيد المحجوزة مقفولة.`,
    appointments: "المواعيد",
    taken: "محجوز",
    selected: "مختار",
    free: "فاضي",
    blocked: "مقفول",
    doctor: "الدكتور",
    areaLabel: "المنطقة",
    waitlist: "قائمة الانتظار",
    joinWait: "احجزني لو الساعة فضيت",
    payDue: "لسه",
    payDeposit: "عربون",
    payPaid: "مدفوع",
    sessionsOf: (used, total) => `جلسة ${used} من ${total}`,
    note: "ملاحظة",
    saveNote: "احفظ الملاحظة",
    hours: "مواعيد الشغل",
    openTime: "من الساعة",
    closeTime: "لحد الساعة",
    slotStep: "مدة الساعة بالدقايق",
    closedDay: "يوم الإجازة",
    pricesTitle: "أسعار الخدمات",
    photoLabel: "صورة العيادة",
    settingsHint: "الوردية بتتغير حسب الدكتور المختار. باقي الإعدادات للعيادة كلها.",
    settingsSaved: "الإعدادات اتحفظت",
    printDay: "اطبع جدول اليوم",
    followUp: "رسالة متابعة",
    reportArrived: "حضروا",
    reportMissed: "ما حضرش",
    reportDue: "فلوس لسه",
    saveClinic: "احفظ إعدادات العيادة",
    repeatSessions: "احجز باقي الجلسات نفس اليوم والساعة",
    seriesBooked: (count) => `اتحجزت ${count} جلسات`,
    searchPatients: "دور بالاسم أو الموبايل",
    weekReport: "تقرير الأسبوع",
    receipt: "إيصال",
    doctorShift: "وردية الدكتور",
    doctorOff: "أجازة الدكتور",
    off: "إجازة",
    patientDetails: "بيانات المريض",
    name: "الاسم",
    namePlaceholder: "مثال: هدى أحمد",
    phone: "الموبايل",
    phonePlaceholder: "01xxxxxxxxx",
    phoneHint: "ينفع تكتب الرقم محلي، أو دولي زي +20 11xxxxxxxx.",
    phoneAs: (phone) => `هيتحفظ ${phone}`,
    booked: "تم الحجز",
    bookedHint: "التذكير ده هو اللي الدكتور محتاج يشوفه.",
    patient: "المريض",
    serviceLabel: "الخدمة",
    when: "الميعاد",
    whatsapp: "واتساب",
    dayCount: "مواعيد اليوم المختار",
    waitingCount: "بانتظار التأكيد",
    newCount: "حجز جديد",
    time: "الساعة",
    status: "الحالة",
    clearDemo: "مسح الحجوزات التجريبية",
    booking: "الحجز",
    schedule: "الجدول",
    specialtiesNav: "التخصصات",
    patientLink: "نسخ رابط المريض",
    linkCopied: "الرابط اتنسخ",
    deskTitle: "دخول العيادة",
    deskHint: "الكود ده للدكتور بس. الجدول وأرقام المرضى ما يتفتحوش من غيره.",
    deskAction: "ادخل الجدول",
    reminders: "تذكيرات واتساب",
    staffPatients: "المرضى",
    staffReport: "التقرير",
    staffSettings: "الإعدادات",
    staffAdmin: "أدمن",
    adminTitle: "لوحة الأدمن",
    adminPick: "اختاري العيادة اللي هتتحكمي في دكاترتها ومواعيدها.",
    adminOpen: "افتح اللوحة",
    shownSlots: "الساعات اللي هتظهر للحجز",
    doctorVisible: "ظاهر في الحجز",
    reminderDue: "ابعت دلوقتي",
    reminderLater: "لسه بدري",
    dayBefore: "قبلها بيوم",
    twoHours: "قبلها بساعتين",
    sendWhatsApp: "إرسال على واتساب",
    sentWhatsApp: "اتبعت",
    openWhatsApp: "افتح واتساب",
    arrived: "حضر",
    missed: "ما حضرش",
    cancelVisit: "إلغاء",
    blockSlot: (time) => `قفل ${time}`,
    unblockSlot: (time) => `افتح ${time}`,
    continueTime: "متابعة لاختيار الميعاد",
    back: "رجوع",
    continue: "متابعة",
    saving: "بنسجل الحجز",
    confirm: "تأكيد الحجز",
    showInSchedule: "اعرض الحجز في الجدول",
    copied: "اتنسخت",
    copyReminder: "نسخ رسالة التذكير",
    newFromPatient: "حجز جديد من نظرة المريض",
    newBooking: "حجز جديد",
    actions: "إجراءات",
    noReminders: "مفيش تذكيرات مستنية دلوقتي.",
    noPatients: "لسه مفيش مرضى في السجل.",
    dueReminders: (count) => `${count} جاهزين للإرسال`,
    dayAppointments: "مواعيد اليوم",
    openSlots: "الساعات الفاضية",
    noDayAppointments: "مفيش مواعيد محجوزة في اليوم ده.",
    adminHint: "من هنا بتتحكمي في الدكاترة والمواعيد اللي هتظهر في العيادة والجدول.",
    doctorsTitle: "الدكاترة",
    doctorNameAr: "الاسم بالعربي",
    doctorNameEn: "الاسم بالإنجليزي",
    addDoctor: "ضيفي دكتور",
    removeDoctor: "شيل",
    showSeeds: "اظهر مواعيد النموذج التجريبية",
    saveAdmin: "احفظ الأدمن",
    adminSaved: "بيانات الأدمن اتحفظت",
    addAppointment: "ضيفي ميعاد",
    editAppointment: "عدّلي",
    saveAppointment: "احفظ الميعاد",
    adminLogout: "خروج",
    visitDate: "اليوم",
    username: "اسم المستخدم",
    password: "كلمة السر",
    signIn: "دخول",
    signInHint: "ادخلي بحسابك: الأونر يشوف كل العيادات، المدير يشوف عيادته، والدكتور يشوف مواعيده بس.",
    roleOwner: "أونر",
    roleManager: "مدير العيادة",
    roleDoctor: "دكتور",
    usersTab: "الحسابات",
    usersHint: "كل دكتور بيدخل بحسابه ويشوف مواعيده بس",
    addUser: "ضيفي حساب",
    displayName: "الاسم",
    linkedDoctor: "الدكتور المرتبط",
    newPassword: "كلمة سر جديدة",
    setPassword: "غيّري",
    deleteUser: "امسحي الحساب",
    passwordSaved: "كلمة السر اتغيرت",
    userAdded: "الحساب اتضاف",
    switchClinic: "العيادة",
    myAppointments: "مواعيدي",
    myAppointmentsHint: "سجّلي الحضور أو الغياب لكل ميعاد",
    doctorDayOff: "مفيش شغل ليكي في اليوم ده",
    servicesTab: "الخدمات والأسعار",
    servicesHint: "سيبي السعر فاضي عشان يرجع للسعر الأصلي",
    priceLabel: "السعر",
    defaultPrice: (price) => `الأصلي: ${price}`,
    stopsTab: "المحطات",
    stopsAdminHint: "الأيام والأماكن اللي العيادة الميدانية هتنزل فيها",
    addStop: "ضيفي محطة",
    removeStop: "شيلي المحطة",
    placeAr: "المكان بالعربي",
    placeEn: "المكان بالإنجليزي",
    areaAr: "المنطقة بالعربي",
    areaEn: "المنطقة بالإنجليزي",
    statStops: "محطات جاية",
    statServices: "خدمات",
    dayClosed: "اليوم ده إجازة للدكتور أو العيادة",
    kindFixed: "عيادة ثابتة",
    kindField: "عيادة ميدانية",
    statDoctors: "دكاترة ظاهرين",
    statSlots: "مواعيد ظاهرة",
    statBooked: "حجوزات اليوم",
    overviewTab: "نظرة عامة",
    clinicTab: "بيانات العيادة",
    clinicInfoHint: "الاسم والتخصص والمنطقة والخدمات اللي بتظهر للمرضى في صفحة الحجز.",
    newClinic: "عيادة جديدة",
    newClinicHint: "هتظهر للمرضى في صفحة العيادات على طول، وهيتعمل لها حساب مدير.",
    clinicLink: "رابط العيادة (إنجليزي)",
    clinicLinkHint: (id) => `صفحتها هتبقى /clinics/${id || "…"} وحساب المدير ${id || "…"}-manager`,
    specialtyAr: "التخصص (عربي)",
    specialtyEn: "التخصص (إنجليزي)",
    clinicNameAr: "اسم العيادة (عربي)",
    clinicNameEn: "اسم العيادة (إنجليزي)",
    blurbAr: "وصف قصير (عربي)",
    blurbEn: "وصف قصير (إنجليزي)",
    firstDoctor: "أول دكتور",
    managerPassword: "كلمة سر حساب المدير",
    addService: "ضيف خدمة",
    removeService: "شيل الخدمة",
    serviceNameAr: "اسم الخدمة (عربي)",
    serviceNameEn: "اسم الخدمة (إنجليزي)",
    durationMinutes: "المدة (دقيقة)",
    sessionsCount: "عدد الجلسات",
    priceAr: "السعر (عربي)",
    priceEn: "السعر (إنجليزي)",
    createClinic: "اعمل العيادة",
    clinicCreated: (username) => `العيادة اتعملت. حساب المدير: ${username}`,
    deleteClinic: "امسح العيادة",
    deleteClinicHint: "هيتمسح كل حاجة تبعها: الحجوزات والمرضى والحسابات. مينفعش ترجعيها تاني.",
    confirmDeleteClinic: "متأكدة؟ دوسي تاني للمسح",
    clinicDeleted: "العيادة اتمسحت",
    invoicesTab: "الفواتير",
    invoicesHint: "كل دفعة أو عربون بيتسجل هنا برقم فاتورة. تقدري تطبعيها للمريض.",
    invoicesEmpty: "لسه مفيش فواتير. غيّري حالة الدفع لأي زيارة.",
    invoiceNumber: "رقم الفاتورة",
    printInvoice: "اطبعي الفاتورة",
    planTab: "الاشتراك",
    planHint: "الباقة على مستوى المجموعة. تغييرها تجريبي من هنا من غير دفع حقيقي.",
    planCurrent: "الباقة الحالية",
    planUsage: (clinics, bookings) => `${clinics} فروع · ${bookings} حجوزات الشهر ده`,
    planLimit: (value) => (value > 0 ? String(value) : "من غير حد"),
    planUnlimited: "من غير حد",
    planSmsYes: "واتساب ورسائل SMS",
    planSmsNo: "واتساب فقط",
    choosePlan: "اختاري الباقة",
    planSaved: "الباقة اتغيرت",
    orgLabel: "المجموعة / الفرع",
    newOrg: "مجموعة جديدة",
    orgNameAr: "اسم المجموعة (عربي)",
    orgNameEn: "اسم المجموعة (إنجليزي)",
    invoices: "الفواتير",
    sendSms: "إرسال SMS",
    sms: "SMS",
    messageLog: "سجل الرسائل",
    messageLogEmpty: "لسه مفيش رسائل متسجلة.",
    channelWhatsApp: "واتساب",
    channelSms: "SMS",
    statsToday: "حجوزات النهارده",
    statsWeek: "حجوزات الأسبوع",
    statsAttendance: "نسبة الحضور",
    statsPending: "لسه جايين النهارده",
    statsNoAttendance: "لسه محدش اتعلّم عليه حضر أو غاب",
    statsDaily: "الحجوزات خلال الأسبوع",
    statsServices: "أكتر الخدمات طلباً",
    statsDoctors: "الحجوزات لكل دكتور",
    statsBookedLegend: "محجوز",
    statsArrivedLegend: "حضر",
    statsEmpty: "مفيش حجوزات الأسبوع ده",
    statsVsLast: (diff) => (diff > 0 ? `${diff} أكتر من الأسبوع اللي فات` : diff < 0 ? `${-diff} أقل من الأسبوع اللي فات` : "زي الأسبوع اللي فات"),
    statsMarked: (arrived, missed) => `${arrived} حضروا · ${missed} غابوا`,
    statsDetails: "حجوزات الأسبوع بالتفصيل",
    statsDetailsHint: "دي الحجوزات اللي الأرقام والرسوم اللي فوق محسوبة منها. دوسي على يوم في الرسم عشان تشوفي حجوزاته بس.",
    statsAllDays: "كل الأيام",
    statsAllStatuses: "كل الحالات",
    statsColDay: "اليوم",
    statsColTime: "الساعة",
    statsColStatus: "الحالة",
    statsNoMatch: "مفيش حجوزات بالاختيار ده",
    statsCount: (count) => `${count} حجز`,
    stepService: "الخدمة",
    stepTime: "الميعاد",
    stepDetails: "بياناتك",
    morning: "الصبح",
    afternoon: "الضهر",
    evening: "بالليل",
    summaryTitle: "ملخص الحجز",
    noSlots: "مفيش مواعيد في اليوم ده",
    slotsOpen: (count) => `${count} ميعاد متاح`,
    noAppointments: "مفيش حجوزات في اليوم ده",
    slotsHint: "دوسي على الميعاد عشان تخفيه أو تظهريه للمرضى",
    servicesCount: (count) => `${count} خدمات`,
    minutes: (count) => `${count} دقيقة`,
    eyebrow: (label, area) => `نموذج · ${label} · ${area}`,
    reminder: ({ name, when, time, clinic, service, place }) =>
      `مرحباً ${name}، بنفكرك بميعادك يوم ${when} الساعة ${time} في ${place ? `${clinic}، ${place}` : clinic} (${service}).\nاكتب: تأكيد أو إلغاء.`,
    errors: {
      bad_date: "اختار يوم صحيح.",
      closed_day: "اليوم ده إجازة.",
      not_a_stop: "العيادة الميدانية مش نازلة في اليوم ده. اختار مكان من الجدول.",
      bad_time: "اختار ساعة من مواعيد العيادة.",
      bad_service: "اختار خدمة من التخصص.",
      bad_name: "اكتب الاسم اللي العيادة هتنادي بيه.",
      bad_phone: "اكتب موبايل مصري يبدأ بـ 010 أو 011 أو 012 أو 015، زي 011xxxxxxxx أو +201xxxxxxxx.",
      taken: "الميعاد ده اتحجز. اختار ساعة تانية.",
      missing_specialty: "التخصص مش موجود.",
      missing_booking: "الحجز مش موجود.",
      bad_code: "كود العيادة غلط.",
      bad_status: "الحالة دي مش متاحة.",
      bad_doctor: "بيانات الدكتور مش مظبوطة.",
      doctor_busy: "مينفعش تشيل دكتور عليه مواعيد.",
      bad_stop: "كل محطة محتاجة يوم ومكان ومنطقة (من 1 لـ 12 محطة).",
      stop_busy: "مينفعش تشيل محطة عليها حجوزات.",
      bad_login: "اسم المستخدم أو كلمة السر غلط.",
      login_required: "محتاجة تسجلي دخول الأول.",
      forbidden: "الحساب ده مش مسموحله بالخطوة دي.",
      bad_user: "اسم المستخدم من 3 لـ 32 حرف إنجليزي أو أرقام، والاسم مطلوب.",
      weak_password: "كلمة السر لازم تبقى 8 حروف على الأقل.",
      rate_limited: "محاولات كتير في وقت قصير، جرّب تاني بعد شوية.",
      bad_json: "البيانات المبعوتة مش مظبوطة.",
      server_error: "حصل خطأ غير متوقع في السيرفر، جرّب تاني.",
      username_taken: "اسم المستخدم ده موجود قبل كده.",
      bad_clinic_id: "الرابط من 2 لـ 30 حرف إنجليزي صغير أو أرقام أو -، ولازم يبدأ بحرف.",
      clinic_exists: "فيه عيادة بالرابط ده قبل كده.",
      bad_clinic: "اكتب التخصص واسم العيادة بالعربي على الأقل.",
      bad_services: "كل خدمة محتاجة اسم ومدة من 5 لـ 240 دقيقة، ولازم خدمة واحدة على الأقل.",
      bad_hours: "مواعيد الفتح والقفل مش مظبوطة.",
      bad_plan: "الباقة دي مش موجودة.",
      missing_org: "المجموعة مش موجودة.",
      bad_org: "اسم المجموعة مطلوب، والرابط إنجليزي.",
      org_exists: "فيه مجموعة بالاسم ده قبل كده.",
      plan_clinics: "الباقة وصلت لحد الفروع. ارفعي الباقة أو اختاري مجموعة تانية.",
      plan_doctors: "الباقة وصلت لحد الدكاترة في الفرع ده.",
      plan_bookings: "الباقة وصلت لحد الحجوزات الشهر ده.",
      plan_sms: "الرسائل النصية متاحة من باقة أساسي أو برو.",
      missing_user: "الحساب مش موجود.",
      missing_doctor: "الحساب مش مربوط بدكتور.",
      request_failed: "السيرفر رفض الطلب.",
    },
  },
  en: {
    metaTitle: "Clinova",
    brand: "Clinova",
    landingKicker: "For small clinics",
    landingTitle: "The patient books. The clinic sees the day.",
    landingLead: "Each clinic has its own link. The patient picks a service and a time. The clinic opens the day and sends a WhatsApp reminder in one tap.",
    landingTry: "Try the system",
    landingStep1Title: "Patient link",
    landingStep1Body: "The patient only sees their clinic: the service, the time, and the stop if the clinic is in the field.",
    landingStep2Title: "Today’s schedule",
    landingStep2Body: "One row per hour. Arrived, no-show, deposit, and a note on the patient.",
    landingStep3Title: "WhatsApp",
    landingStep3Body: "A reminder before the visit, and a follow-up after it. The message opens, and the clinic sends it.",
    landingNote: "Prices and names in the demo are samples. Each clinic sets its own prices.",
    sameSystem: "The same booking and schedule for every specialty",
    pickSpecialty: "Choose a specialty",
    clinicSchedule: "Clinic schedule",
    loading: "Loading specialties",
    offlineTitle: "Server is offline",
    offlineHint: "Start the API on port 4000, then refresh this page.",
    specialties: "Specialties",
    specialtiesHint: "Each specialty has its own services and visit length. A patient only sees their clinic.",
    fieldBadge: "Field",
    stops: "Field stop",
    stopsHint: "The field clinic sets up in a different place each day. Choose the place first.",
    fieldTimeHint: (place) => `These times are only at ${place}.`,
    service: "Service",
    priceHint: "Prices are examples. Each clinic sets its own.",
    dayAndTime: "Day and time",
    closedHint: (day) => `${day} is closed in this demo. Booked times are locked.`,
    appointments: "Times",
    taken: "Booked",
    selected: "Selected",
    free: "Open",
    blocked: "Blocked",
    doctor: "Doctor",
    areaLabel: "Area",
    waitlist: "Waitlist",
    joinWait: "Join the waitlist",
    payDue: "Unpaid",
    payDeposit: "Deposit",
    payPaid: "Paid",
    sessionsOf: (used, total) => `Session ${used} of ${total}`,
    note: "Note",
    saveNote: "Save note",
    hours: "Working hours",
    openTime: "Opens",
    closeTime: "Closes",
    slotStep: "Slot length in minutes",
    closedDay: "Closed day",
    pricesTitle: "Service prices",
    photoLabel: "Clinic photo",
    settingsHint: "The shift changes with the selected doctor. The other settings apply to the whole clinic.",
    settingsSaved: "Settings saved",
    printDay: "Print today's schedule",
    followUp: "Follow-up message",
    reportArrived: "Arrived",
    reportMissed: "No-show",
    reportDue: "Unpaid",
    saveClinic: "Save clinic settings",
    repeatSessions: "Book the rest of the sessions on the same day and time",
    seriesBooked: (count) => `${count} sessions booked`,
    searchPatients: "Search by name or mobile",
    weekReport: "Week report",
    receipt: "Receipt",
    doctorShift: "Doctor shift",
    doctorOff: "Doctor day off",
    off: "Closed",
    patientDetails: "Patient details",
    name: "Name",
    namePlaceholder: "e.g. Huda Ahmed",
    phone: "Mobile",
    phonePlaceholder: "01xxxxxxxxx",
    phoneHint: "Use a local number, or an international one like +20 11xxxxxxxx.",
    phoneAs: (phone) => `Saved as ${phone}`,
    booked: "Booked",
    bookedHint: "This reminder is what the doctor needs to see.",
    patient: "Patient",
    serviceLabel: "Service",
    when: "Time",
    whatsapp: "WhatsApp",
    dayCount: "Appointments on this day",
    waitingCount: "Waiting for confirmation",
    newCount: "New booking",
    time: "Time",
    status: "Status",
    clearDemo: "Clear demo bookings",
    booking: "Booking",
    schedule: "Schedule",
    specialtiesNav: "Specialties",
    patientLink: "Copy patient link",
    linkCopied: "Link copied",
    deskTitle: "Clinic desk",
    deskHint: "Only the clinic has this code. The schedule and patient numbers stay behind it.",
    deskAction: "Open the schedule",
    reminders: "WhatsApp reminders",
    staffPatients: "Patients",
    staffReport: "Report",
    staffSettings: "Settings",
    staffAdmin: "Admin",
    adminTitle: "Admin panel",
    adminPick: "Choose the clinic whose doctors and appointments you want to control.",
    adminOpen: "Open the panel",
    shownSlots: "Times shown for booking",
    doctorVisible: "Shown in booking",
    reminderDue: "Send now",
    reminderLater: "Not yet",
    dayBefore: "One day before",
    twoHours: "Two hours before",
    sendWhatsApp: "Send on WhatsApp",
    sentWhatsApp: "Sent",
    openWhatsApp: "Open WhatsApp",
    arrived: "Arrived",
    missed: "No-show",
    cancelVisit: "Cancel",
    blockSlot: (time) => `Block ${time}`,
    unblockSlot: (time) => `Open ${time}`,
    continueTime: "Continue to pick a time",
    back: "Back",
    continue: "Continue",
    saving: "Saving the booking",
    confirm: "Confirm booking",
    showInSchedule: "Show it on the schedule",
    copied: "Copied",
    copyReminder: "Copy the reminder",
    newFromPatient: "New booking as a patient",
    newBooking: "New booking",
    actions: "Actions",
    noReminders: "No reminders are waiting right now.",
    noPatients: "No patients in the record yet.",
    dueReminders: (count) => `${count} ready to send`,
    dayAppointments: "Today's appointments",
    openSlots: "Open times",
    noDayAppointments: "No booked appointments on this day.",
    adminHint: "Control the doctors and appointments shown in the clinic and on the schedule.",
    doctorsTitle: "Doctors",
    doctorNameAr: "Arabic name",
    doctorNameEn: "English name",
    addDoctor: "Add doctor",
    removeDoctor: "Remove",
    showSeeds: "Show the demo appointments",
    saveAdmin: "Save admin",
    adminSaved: "Admin data saved",
    addAppointment: "Add appointment",
    editAppointment: "Edit",
    saveAppointment: "Save appointment",
    adminLogout: "Sign out",
    visitDate: "Date",
    username: "Username",
    password: "Password",
    signIn: "Sign in",
    signInHint: "Sign in with your account: the owner sees every clinic, a manager sees their clinic, and a doctor sees only their own appointments.",
    roleOwner: "Owner",
    roleManager: "Clinic manager",
    roleDoctor: "Doctor",
    usersTab: "Accounts",
    usersHint: "Each doctor signs in with their own account and sees only their appointments",
    addUser: "Add account",
    displayName: "Name",
    linkedDoctor: "Linked doctor",
    newPassword: "New password",
    setPassword: "Change",
    deleteUser: "Delete account",
    passwordSaved: "Password changed",
    userAdded: "Account added",
    switchClinic: "Clinic",
    myAppointments: "My appointments",
    myAppointmentsHint: "Mark each visit as arrived or missed",
    doctorDayOff: "You have no work on this day",
    servicesTab: "Services & prices",
    servicesHint: "Leave a price empty to use the original one",
    priceLabel: "Price",
    defaultPrice: (price) => `Original: ${price}`,
    stopsTab: "Stops",
    stopsAdminHint: "Days and places the field clinic will visit",
    addStop: "Add stop",
    removeStop: "Remove stop",
    placeAr: "Place (Arabic)",
    placeEn: "Place (English)",
    areaAr: "Area (Arabic)",
    areaEn: "Area (English)",
    statStops: "Upcoming stops",
    statServices: "Services",
    dayClosed: "This day is off for the doctor or clinic",
    kindFixed: "Fixed clinic",
    kindField: "Field clinic",
    statDoctors: "Visible doctors",
    statSlots: "Visible slots",
    statBooked: "Booked this day",
    overviewTab: "Overview",
    clinicTab: "Clinic info",
    clinicInfoHint: "The name, specialty, area, and services patients see on the booking page.",
    newClinic: "New clinic",
    newClinicHint: "Patients see it on the clinics page right away, and it gets a manager account.",
    clinicLink: "Clinic link (English)",
    clinicLinkHint: (id) => `Its page will be /clinics/${id || "…"} and the manager account ${id || "…"}-manager`,
    specialtyAr: "Specialty (Arabic)",
    specialtyEn: "Specialty (English)",
    clinicNameAr: "Clinic name (Arabic)",
    clinicNameEn: "Clinic name (English)",
    blurbAr: "Short description (Arabic)",
    blurbEn: "Short description (English)",
    firstDoctor: "First doctor",
    managerPassword: "Manager account password",
    addService: "Add service",
    removeService: "Remove service",
    serviceNameAr: "Service name (Arabic)",
    serviceNameEn: "Service name (English)",
    durationMinutes: "Duration (min)",
    sessionsCount: "Sessions",
    priceAr: "Price (Arabic)",
    priceEn: "Price (English)",
    createClinic: "Create clinic",
    clinicCreated: (username) => `Clinic created. Manager account: ${username}`,
    deleteClinic: "Delete clinic",
    deleteClinicHint: "Everything that belongs to it is deleted: bookings, patients, and accounts. This cannot be undone.",
    confirmDeleteClinic: "Sure? Click again to delete",
    clinicDeleted: "Clinic deleted",
    invoicesTab: "Invoices",
    invoicesHint: "Each deposit or payment is saved here with an invoice number you can print for the patient.",
    invoicesEmpty: "No invoices yet. Change the payment status of any visit.",
    invoiceNumber: "Invoice number",
    printInvoice: "Print invoice",
    planTab: "Subscription",
    planHint: "The plan belongs to the group. Changing it here is a demo switch, with no real payment.",
    planCurrent: "Current plan",
    planUsage: (clinics, bookings) => `${clinics} branches · ${bookings} bookings this month`,
    planLimit: (value) => (value > 0 ? String(value) : "Unlimited"),
    planUnlimited: "Unlimited",
    planSmsYes: "WhatsApp and SMS",
    planSmsNo: "WhatsApp only",
    choosePlan: "Choose a plan",
    planSaved: "Plan updated",
    orgLabel: "Group / branch",
    newOrg: "New group",
    orgNameAr: "Group name (Arabic)",
    orgNameEn: "Group name (English)",
    invoices: "Invoices",
    sendSms: "Send SMS",
    sms: "SMS",
    messageLog: "Message log",
    messageLogEmpty: "No messages logged yet.",
    channelWhatsApp: "WhatsApp",
    channelSms: "SMS",
    statsToday: "Booked today",
    statsWeek: "Booked this week",
    statsAttendance: "Attendance rate",
    statsPending: "Still expected today",
    statsNoAttendance: "No one marked arrived or missed yet",
    statsDaily: "Bookings this week",
    statsServices: "Most booked services",
    statsDoctors: "Bookings per doctor",
    statsBookedLegend: "Booked",
    statsArrivedLegend: "Arrived",
    statsEmpty: "No bookings this week",
    statsVsLast: (diff) => (diff > 0 ? `+${diff} vs last week` : diff < 0 ? `${diff} vs last week` : "Same as last week"),
    statsMarked: (arrived, missed) => `${arrived} arrived · ${missed} missed`,
    statsDetails: "This week's bookings in detail",
    statsDetailsHint: "These are the bookings the numbers and charts above are calculated from. Click a day in the chart to see only its bookings.",
    statsAllDays: "All days",
    statsAllStatuses: "All statuses",
    statsColDay: "Day",
    statsColTime: "Time",
    statsColStatus: "Status",
    statsNoMatch: "No bookings match this filter",
    statsCount: (count) => `${count} bookings`,
    stepService: "Service",
    stepTime: "Time",
    stepDetails: "Your details",
    morning: "Morning",
    afternoon: "Afternoon",
    evening: "Evening",
    summaryTitle: "Booking summary",
    noSlots: "No times on this day",
    slotsOpen: (count) => `${count} open`,
    noAppointments: "No bookings on this day",
    slotsHint: "Tap a slot to hide or show it to patients",
    servicesCount: (count) => `${count} services`,
    minutes: (count) => `${count} min`,
    eyebrow: (label, area) => `Demo · ${label} · ${area}`,
    reminder: ({ name, when, time, clinic, service, place }) =>
      `Hello ${name}, this is a reminder of your appointment on ${when} at ${time} at ${place ? `${clinic}, ${place}` : clinic} (${service}).\nReply: confirm or cancel.`,
    errors: {
      bad_date: "Choose a valid day.",
      closed_day: "That day is closed.",
      not_a_stop: "The field clinic is not visiting that day. Choose a stop from the list.",
      bad_time: "Choose a time from the clinic hours.",
      bad_service: "Choose a service from this specialty.",
      bad_name: "Enter the name the clinic should use.",
      bad_phone: "Use an Egyptian mobile starting with 010, 011, 012, or 015, like 011xxxxxxxx or +201xxxxxxxx.",
      taken: "That time was just booked. Choose another one.",
      missing_specialty: "That specialty does not exist.",
      missing_booking: "That booking does not exist.",
      bad_code: "That clinic code is wrong.",
      bad_status: "That status is not available.",
      bad_doctor: "The doctor details are not valid.",
      doctor_busy: "A doctor with appointments cannot be removed.",
      bad_stop: "Each stop needs a date, place, and area (1 to 12 stops).",
      stop_busy: "A stop with bookings cannot be removed.",
      bad_login: "Wrong username or password.",
      login_required: "Please sign in first.",
      forbidden: "This account is not allowed to do that.",
      bad_user: "Username must be 3 to 32 English letters or digits, and a name is required.",
      weak_password: "Password must be at least 8 characters.",
      rate_limited: "Too many attempts. Please wait a moment and try again.",
      bad_json: "Invalid request payload.",
      server_error: "Something went wrong on the server. Please try again.",
      username_taken: "That username is already taken.",
      bad_clinic_id: "The link must be 2 to 30 lowercase English letters, digits, or dashes, starting with a letter.",
      clinic_exists: "A clinic with that link already exists.",
      bad_clinic: "Enter at least the Arabic specialty and clinic name.",
      bad_services: "Each service needs a name and 5 to 240 minutes, and at least one service is required.",
      bad_hours: "The opening and closing times are not valid.",
      bad_plan: "That plan does not exist.",
      missing_org: "That group does not exist.",
      bad_org: "The group needs a name, and an English link.",
      org_exists: "A group with that link already exists.",
      plan_clinics: "This plan is at its branch limit. Upgrade, or pick another group.",
      plan_doctors: "This plan is at its doctor limit for this branch.",
      plan_bookings: "This plan is at its booking limit for this month.",
      plan_sms: "SMS is available on the Basic or Pro plan.",
      missing_user: "Account not found.",
      missing_doctor: "This account is not linked to a doctor.",
      request_failed: "The server rejected the request.",
    },
  },
};

export const statusLabel: Record<Locale, Record<"confirmed" | "waiting" | "new" | "arrived" | "missed" | "cancelled", string>> = {
  ar: { confirmed: "مؤكد", waiting: "بانتظار التأكيد", new: "جديد", arrived: "حضر", missed: "ما حضرش", cancelled: "اتلغى" },
  en: { confirmed: "Confirmed", waiting: "Waiting", new: "New", arrived: "Arrived", missed: "No-show", cancelled: "Cancelled" },
};
