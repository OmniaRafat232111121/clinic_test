"use client";

import { useState } from "react";
import { Logo } from "@/components/logo";
import { useLocale } from "@/components/locale";
import type { Locale } from "@/lib/i18n";
import { btn, segment, segmentGroup } from "@/lib/buttons";

const page = {
  ar: {
    kicker: "نظام إدارة العيادات",
    title: "دير الحجز واليوم من مكان واحد",
    lead: "المريض يحجز من لينك عيادته. الدكتور يفتح جدول اليوم، يبعت تذكير واتساب، ويتابع الحضور والفلوس.",
    try: "جرّبي النظام",
    menu: "القائمة",
    close: "إغلاق",
    navLabel: "أقسام الصفحة",
    nav: [
      { href: "#specialties", label: "التخصصات" },
      { href: "#booking", label: "الحجز" },
      { href: "#demo", label: "الديمو" },
      { href: "#pricing", label: "الأسعار" },
      { href: "#faq", label: "أسئلة" },
    ],
    demoTitle: "شوفي النظام بصوت",
    demoLead: "الفيديو أقل من دقيقة، وفيه صوت. بيشرح لينك المريض، جدول اليوم، لوحة الإدارة، وتذكير واتساب.",
    demoStepsTitle: "سكريبت العرض للعيادة",
    demoSteps: [
      ["افتحي لينك المريض", "المريض يشوف عيادته بس، يختار الخدمة والساعة، ويكتب اسمه."],
      ["افتحي جدول اليوم", "الاستقبال يعلّم حضور أو غياب، ويقفل ساعة لو الدكتور مشغول."],
      ["سجّلي الدفع", "لسه، عربون، أو مدفوع. الفاتورة بتطلع برقم وتتطبع."],
      ["ابعتي التذكير", "الرسالة بتتجهز وواتساب أو SMS بيتفتح. الدكتور هو اللي يبعتها."],
      ["وري الأدمن", "حجوزات الأسبوع، الفروع، والباقة من لوحة واحدة."],
    ],
    demoAccounts: "حسابات التجربة: الأونر owner وكلمة السر owner1234. مدير الأسنان dental-manager وكلمة السر 1234.",
    pricingTitle: "الأسعار",
    pricingLead: "أسعار العرض الشهرية. الدفع الحقيقي لسه مش متوصل، والباقة بتتفعّل من لوحة الأونر.",
    pricingMonth: "جنيه / شهر",
    pricingFree: "مجاني للتجربة",
    pricingPick: "ابدئي التجربة",
    plans: [
      { name: "تجريبي", price: "", note: "عيادة واحدة تجرب اللينك", items: ["فرع واحد", "3 دكاترة", "80 حجز في الشهر", "تذكير واتساب"], featured: false },
      { name: "أساسي", price: "499", note: "للعيادة اللي شغالة كل يوم", items: ["3 فروع", "6 دكاترة", "400 حجز في الشهر", "واتساب ورسائل SMS"], featured: true },
      { name: "برو", price: "999", note: "لمجموعة فروع", items: ["فروع من غير حد", "دكاترة من غير حد", "حجوزات من غير حد", "واتساب ورسائل SMS"], featured: false },
    ],
    stats: [
      ["3", "تخصصات في التجربة"],
      ["ساعة", "جدول اليوم صف صف"],
      ["ضغطة", "تذكير واتساب"],
      ["إيصال", "لسه، عربون، أو مدفوع"],
    ],
    clinicsTitle: "التخصصات",
    clinicsLead: "اختاري التخصص. الصفحة اللي هتتفتح هي لينك المريض: عيادته بس، من غير باقي القائمة.",
    patientBooking: "حجز المريض",
    clinics: [
      { id: "derma", name: "جلدية", alt: "غرفة كشف جلدية" },
      { id: "dental", name: "أسنان", alt: "غرفة أسنان" },
      { id: "physio", name: "علاج طبيعي", alt: "سرير علاج طبيعي ومناشف زرقاء" },
    ],
    flowTitle: "المريض يعدّي على إيه",
    flowLead: "يفتح لينك عيادته، يختار الخدمة والساعة، ويسيب اسمه. العيادة تكمل اليوم من الجدول.",
    flow: [
      ["عيادته بس", "اللينك يفتح تخصص واحد. باقي التخصصات مش ظاهرة."],
      ["الخدمة والساعة", "كشف أو متابعة أو باقة، على ساعة فاضية."],
      ["الاسم والموبايل", "الحجز يتسجل. لو الساعة اتاخدت، يسيب اسمه في الانتظار."],
      ["يوم العيادة", "حضور، تذكير واتساب، الدفع، والإيصال."],
    ],
    whyTitle: "ليه Clinova",
    whyLead: "الحاجات اللي بتتكرر كل يوم، في نفس الصفحة اللي المريض حجز منها.",
    why: [
      ["لينك للمريض", "يشوف عيادته بس، مش قائمة كل التخصصات."],
      ["جدول الساعة", "كل ساعة: فاضي، محجوز، أو مقفول."],
      ["أكتر من دكتور", "نفس الساعة تقدر تبقى محجوزة عند واحد وفاضية عند التاني."],
      ["قائمة انتظار", "لو الساعة اتاخدت، المريض يسيب اسمه."],
      ["فلوس الزيارة", "لسه، عربون، أو مدفوع، ومعاهم إيصال."],
      ["عربي وإنجليزي", "الصفحة والجدول يتقلبوا من غير ما الحجز يتغير."],
    ],
    faqTitle: "أسئلة قبل التجربة",
    faqLead: "اللي بيتسأل قبل ما العيادة تبدأ تستخدم اللينك.",
    faq: [
      { q: "المريض يشوف كل التخصصات؟", a: "لا. لينك العيادة يفتح تخصصه بس. قائمة كل التخصصات للتجربة من هنا." },
      { q: "مين يبعت رسالة الواتساب؟", a: "Clinova يجهز الرسالة ويفتح واتساب. الدكتور هو اللي يبعتها." },
      { q: "ينفع أكتر من دكتور في نفس الساعة؟", a: "أيوه. الساعة ممكن تبقى محجوزة عند دكتور وفاضية عند دكتور تاني." },
      { q: "لو الساعة خلصت؟", a: "المريض يسيب اسمه وموبايله على قائمة الانتظار." },
      { q: "ده ملف طبي كامل؟", a: "لا. اسم، موبايل، آخر زيارة، وملاحظة واحدة. مش سجل مرضى كامل." },
    ],
    ctaTitle: "ابدئي من التخصص، وكمّلي من الجدول",
    ctaLead: "لينك المريض للحجز. التجربة الكاملة عشان تنسخي اللينك وتتابعي اليوم.",
    note: "الأسعار والأسماء في التجربة أمثلة. كل عيادة تحط أسعارها. Clinova مش ملف طبي كامل.",
    schedule: "جدول اليوم",
    heroAlt: "غرفة كشف جلدية بسرير أبيض وكرسي أزرق",
  },
  en: {
    kicker: "Clinic management",
    title: "Run the booking and the day in one place",
    lead: "The patient books from their clinic link. The doctor opens the day, sends a WhatsApp reminder, and follows arrivals and payment.",
    try: "Try the system",
    menu: "Menu",
    close: "Close",
    navLabel: "On this page",
    nav: [
      { href: "#specialties", label: "Specialties" },
      { href: "#booking", label: "Booking" },
      { href: "#demo", label: "Demo" },
      { href: "#pricing", label: "Pricing" },
      { href: "#faq", label: "Questions" },
    ],
    demoTitle: "See the system with voice",
    demoLead: "The video is under a minute and has sound. It walks through the patient link, the day schedule, the admin panel, and the WhatsApp reminder.",
    demoStepsTitle: "The clinic walkthrough",
    demoSteps: [
      ["Open the patient link", "The patient sees only their clinic, picks a service and an hour, and leaves a name."],
      ["Open today's schedule", "The desk marks arrived or missed, and blocks an hour if the doctor is busy."],
      ["Record the payment", "Unpaid, deposit, or paid. The invoice gets a number and can be printed."],
      ["Send the reminder", "The message is ready and WhatsApp or SMS opens. The doctor sends it."],
      ["Show the admin panel", "The week's bookings, branches, and plan from one place."],
    ],
    demoAccounts: "Demo accounts: owner with password owner1234. Dental manager dental-manager with password 1234.",
    pricingTitle: "Pricing",
    pricingLead: "Monthly prices for the demo. Real payment is not connected yet, and the plan is switched from the owner panel.",
    pricingMonth: "EGP / month",
    pricingFree: "Free for the demo",
    pricingPick: "Start the demo",
    plans: [
      { name: "Trial", price: "", note: "One clinic trying the link", items: ["1 branch", "3 doctors", "80 bookings a month", "WhatsApp reminders"], featured: false },
      { name: "Basic", price: "499", note: "For a clinic working every day", items: ["3 branches", "6 doctors", "400 bookings a month", "WhatsApp and SMS"], featured: true },
      { name: "Pro", price: "999", note: "For a group of branches", items: ["Unlimited branches", "Unlimited doctors", "Unlimited bookings", "WhatsApp and SMS"], featured: false },
    ],
    stats: [
      ["3", "Specialties in the demo"],
      ["Hour", "The day, one row at a time"],
      ["Tap", "WhatsApp reminder"],
      ["Receipt", "Unpaid, deposit, or paid"],
    ],
    clinicsTitle: "Specialties",
    clinicsLead: "Pick a specialty. The page that opens is the patient link: their clinic only, without the rest of the list.",
    patientBooking: "Patient booking",
    clinics: [
      { id: "derma", name: "Dermatology", alt: "A dermatology room" },
      { id: "dental", name: "Dental", alt: "A dental room" },
      { id: "physio", name: "Physiotherapy", alt: "A physiotherapy bed with blue towels" },
    ],
    flowTitle: "What the patient goes through",
    flowLead: "They open their clinic link, pick a service and an hour, and leave a name. The clinic finishes the day from the schedule.",
    flow: [
      ["Their clinic only", "The link opens one specialty. The others stay hidden."],
      ["Service and hour", "A visit, a follow-up, or a package, on an open hour."],
      ["Name and mobile", "The booking is saved. If the hour is taken, they leave a name on the waitlist."],
      ["The clinic’s day", "Arrival, a WhatsApp reminder, payment, and the receipt."],
    ],
    whyTitle: "Why Clinova",
    whyLead: "The things that repeat every day, on the same page the patient booked from.",
    why: [
      ["A patient link", "They only see their clinic, not every specialty."],
      ["An hourly schedule", "Each hour is open, booked, or blocked."],
      ["More than one doctor", "The same time can be booked for one doctor and open for another."],
      ["A waitlist", "If the hour is taken, the patient leaves their name."],
      ["Visit payment", "Unpaid, deposit, or paid, with a receipt."],
      ["Arabic and English", "The page and the schedule switch without changing the booking."],
    ],
    faqTitle: "Questions before you try it",
    faqLead: "What clinics ask before they start sending the link.",
    faq: [
      { q: "Does the patient see every specialty?", a: "No. A clinic link opens that specialty only. The full list is the demo from this page." },
      { q: "Who sends the WhatsApp message?", a: "Clinova prepares the message and opens WhatsApp. The doctor sends it." },
      { q: "Can more than one doctor use the same hour?", a: "Yes. An hour can be booked for one doctor and open for another." },
      { q: "What if the hour is full?", a: "The patient leaves their name and mobile on the waitlist." },
      { q: "Is this a full medical record?", a: "No. A name, a mobile, the last visit, and one note. Not a full patient record." },
    ],
    ctaTitle: "Start from a specialty, then run the day",
    ctaLead: "The patient link is for booking. The full demo is for copying that link and following the day.",
    note: "Prices and names in the demo are samples. Each clinic sets its own prices. Clinova is not a full medical record.",
    schedule: "Today’s schedule",
    heroAlt: "A dermatology room with a white bed and a blue chair",
  },
} as const satisfies Record<Locale, {
  kicker: string;
  title: string;
  lead: string;
  try: string;
  menu: string;
  close: string;
  navLabel: string;
  nav: readonly { href: string; label: string }[];
  demoTitle: string;
  demoLead: string;
  demoStepsTitle: string;
  demoSteps: readonly (readonly [string, string])[];
  demoAccounts: string;
  pricingTitle: string;
  pricingLead: string;
  pricingMonth: string;
  pricingFree: string;
  pricingPick: string;
  plans: readonly { name: string; price: string; note: string; items: readonly string[]; featured: boolean }[];
  stats: readonly (readonly [string, string])[];
  clinicsTitle: string;
  clinicsLead: string;
  patientBooking: string;
  clinics: readonly { id: string; name: string; alt: string }[];
  flowTitle: string;
  flowLead: string;
  flow: readonly (readonly [string, string])[];
  whyTitle: string;
  whyLead: string;
  why: readonly (readonly [string, string])[];
  faqTitle: string;
  faqLead: string;
  faq: readonly { q: string; a: string }[];
  ctaTitle: string;
  ctaLead: string;
  note: string;
  schedule: string;
  heroAlt: string;
}>;

const mock = {
  ar: [
    ["12:00 م", "سارة محمود", "كشف", "مؤكد"],
    ["12:30 م", "—", "—", "فاضي"],
    ["4:00 م", "هدي", "متابعة", "لسه"],
  ],
  en: [
    ["12:00 PM", "Sara Mahmoud", "Visit", "Confirmed"],
    ["12:30 PM", "—", "—", "Open"],
    ["4:00 PM", "Hoda", "Follow-up", "Unpaid"],
  ],
} as const;

export function Landing() {
  const { locale, setLocale } = useLocale();
  const copy = page[locale];
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-black">
      <div className="h-1 w-full bg-brand" />
      <header className="sticky top-0 z-20 border-b border-black/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <a href="/" className="text-xl sm:text-2xl"><Logo /></a>
          <nav aria-label={copy.navLabel} className="hidden items-center gap-5 lg:flex">
            {copy.nav.map((item) => (
              <a key={item.href} href={item.href} className="text-sm font-bold text-black/70 transition hover:text-black">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className={segmentGroup}>
              <button type="button" onClick={() => setLocale("ar")} className={segment(locale === "ar")}>عربي</button>
              <button type="button" onClick={() => setLocale("en")} className={segment(locale === "en")}>EN</button>
            </div>
            <a href="/clinics" className={btn("primary", "md", "hidden sm:inline-flex")}>{copy.try}</a>
            <button
              type="button"
              className={btn("outline", "md", "size-10 px-0 lg:hidden")}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? copy.close : copy.menu}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className="flex w-4 flex-col gap-1" aria-hidden="true">
                <span className={`h-0.5 bg-black transition ${menuOpen ? "translate-y-1.5 rotate-45" : ""}`} />
                <span className={`h-0.5 bg-black transition ${menuOpen ? "opacity-0" : ""}`} />
                <span className={`h-0.5 bg-black transition ${menuOpen ? "-translate-y-1.5 -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </div>
        {menuOpen ? (
          <nav aria-label={copy.navLabel} className="border-t border-black/10 px-4 py-2 lg:hidden">
            {copy.nav.map((item) => (
              <a key={item.href} href={item.href} onClick={closeMenu} className="block border-b border-black/10 py-3 text-base font-bold last:border-b-0">
                {item.label}
              </a>
            ))}
            <a href="/clinics" onClick={closeMenu} className={btn("primary", "lg", "mt-3 mb-2 flex w-full")}>
              {copy.try}
            </a>
          </nav>
        ) : null}
      </header>
      <main className="min-w-0">
        <section className="grid lg:grid-cols-2">
          <div className="order-2 flex min-w-0 flex-col justify-center px-6 py-8 lg:order-1 lg:px-10 lg:py-10">
            <div className="w-full max-w-xl lg:ms-auto">
              <p className="text-sm font-bold tracking-wide text-brand">{copy.kicker}</p>
              <h1 className="mt-2 max-w-full text-4xl font-bold leading-[1.15] lg:text-5xl">{copy.title}</h1>
              <p className="mt-4 max-w-full text-lg leading-7 text-black/70">{copy.lead}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a href="/clinics" className={btn("primary", "lg")}>{copy.try}</a>
                <a href="#specialties" className={btn("outline", "lg")}>{copy.clinicsTitle}</a>
              </div>
            </div>
          </div>
          <div className="relative order-1 min-h-[300px] min-w-0 overflow-hidden lg:order-2 lg:min-h-[420px]">
            <img src="/clinics/derma.jpg" alt={copy.heroAlt} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-x-4 bottom-4 overflow-hidden border border-black/10 bg-white shadow-[0_16px_40px_rgba(0,0,0,0.18)] sm:inset-x-8">
              <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
                <Logo className="text-base" />
                <span className="text-sm font-bold text-brand">{copy.schedule}</span>
              </div>
              <table className="w-full table-fixed text-start text-sm">
                <tbody>
                  {mock[locale].map((row) => (
                    <tr key={row[0]} className="border-b border-black/10 last:border-b-0">
                      <td className="w-[28%] px-3 py-3 font-bold whitespace-nowrap sm:px-4">{row[0]}</td>
                      <td className="truncate px-3 py-3 sm:px-4">{row[1]}</td>
                      <td className="hidden truncate px-4 py-3 sm:table-cell">{row[2]}</td>
                      <td className="w-[22%] px-3 py-3 sm:px-4">
                        <span className={row[3] === "فاضي" || row[3] === "Open" ? "text-xs font-bold text-black/45" : "rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white"}>{row[3]}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="bg-brand text-white">
          <div className="mx-auto grid w-full max-w-6xl gap-px bg-white/25 sm:grid-cols-2 lg:grid-cols-4">
            {copy.stats.map(([value, label]) => (
              <div key={label} className="min-w-0 bg-brand px-6 py-5">
                <p className="text-4xl font-bold leading-none">{value}</p>
                <p className="mt-3 leading-7 text-white/90">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="specialties" className="scroll-mt-16 px-6 py-10">
          <div className="mx-auto w-full max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight lg:text-4xl">{copy.clinicsTitle}</h2>
            <p className="mt-2 max-w-2xl leading-7 text-black/70">{copy.clinicsLead}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {copy.clinics.map((clinic) => (
                <a key={clinic.id} href={`/clinics/${clinic.id}`} className="group relative block min-w-0 overflow-hidden border border-black/10 transition hover:border-brand">
                  <img src={`/clinics/${clinic.id}.jpg`} alt={clinic.alt} className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute inset-x-0 bottom-0 bg-black/80 px-4 py-4 text-white">
                    <span className="block text-lg font-bold">{clinic.name}</span>
                    <span className="mt-1 block text-sm font-bold text-brand">{copy.patientBooking}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section id="booking" className="scroll-mt-16 bg-[#f4f7fb] px-6 py-10">
          <div className="mx-auto w-full max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight lg:text-4xl">{copy.flowTitle}</h2>
            <p className="mt-2 max-w-2xl leading-7 text-black/70">{copy.flowLead}</p>
            <ol className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              {copy.flow.map(([title, body], index) => (
                <li key={title} className="min-w-0 border border-black/10 border-t-4 border-t-brand bg-white p-6">
                  <p className="text-sm font-bold text-brand">0{index + 1}</p>
                  <h3 className="mt-3 text-xl font-bold">{title}</h3>
                  <p className="mt-3 leading-8 text-black/70">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="why" className="scroll-mt-16 bg-[#f6f4ff] px-6 py-10">
          <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[minmax(0,280px)_1fr] lg:items-start">
            <div>
              <p className="text-sm font-bold text-brand">{copy.kicker}</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight lg:text-4xl">{copy.whyTitle}</h2>
              <p className="mt-3 leading-7 text-black/70">{copy.whyLead}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {copy.why.map(([title, body], index) => (
                <article key={title} className="flex min-w-0 gap-4 border border-black/10 bg-white p-4">
                  <p className="grid h-10 w-10 shrink-0 place-items-center bg-brand text-sm font-bold text-white">0{index + 1}</p>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold">{title}</h3>
                    <p className="mt-1 leading-7 text-black/70">{body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="demo" className="scroll-mt-16 bg-[#f4f7fb] px-6 py-10">
          <div className="mx-auto w-full max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight lg:text-4xl">{copy.demoTitle}</h2>
            <p className="mt-2 max-w-2xl leading-7 text-black/70">{copy.demoLead}</p>
            <div className="mt-5 flex justify-center">
              <video
                className="bg-black"
                style={{ height: "min(78vh, 640px)", width: "auto", maxWidth: "100%", aspectRatio: "9 / 16" }}
                controls
                playsInline
                preload="metadata"
                src="/demo/clinova-demo-ar.mp4"
              >
                {locale === "ar" ? "المتصفح مش بيشغّل الفيديو." : "This browser cannot play the video."}
              </video>
            </div>
            <h3 className="mt-8 text-2xl font-bold">{copy.demoStepsTitle}</h3>
            <ol className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
              {copy.demoSteps.map(([title, body], index) => (
                <li key={title} className="min-w-0 border border-black/10 border-t-4 border-t-brand bg-white p-4">
                  <p className="text-sm font-bold text-brand">0{index + 1}</p>
                  <h4 className="mt-2 text-lg font-bold">{title}</h4>
                  <p className="mt-2 text-sm leading-7 text-black/70">{body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm leading-7 text-black/60">{copy.demoAccounts}</p>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-16 px-6 py-10">
          <div className="mx-auto w-full max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight lg:text-4xl">{copy.pricingTitle}</h2>
            <p className="mt-2 max-w-2xl leading-7 text-black/70">{copy.pricingLead}</p>
            <div className="mt-5 grid gap-3 lg:grid-cols-3">
              {copy.plans.map((plan) => (
                <article key={plan.name} className={`flex min-w-0 flex-col border p-6 ${plan.featured ? "border-brand bg-[#f6f4ff]" : "border-black/10 bg-white"}`}>
                  <h3 className="text-2xl font-bold">{plan.name}</h3>
                  <p className="mt-2 text-sm leading-7 text-black/60">{plan.note}</p>
                  <p className="mt-4 text-4xl font-bold">
                    {plan.price ? <span className="font-latin">{plan.price}</span> : copy.pricingFree}
                    {plan.price ? <span className="ms-2 text-base font-bold text-black/50">{copy.pricingMonth}</span> : null}
                  </p>
                  <ul className="mt-4 grid gap-2 text-sm leading-7 text-black/75">
                    {plan.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                  <a href="/clinics" className={btn(plan.featured ? "primary" : "outline", "lg", "mt-6")}>{copy.pricingPick}</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-16 px-6 py-10">
          <div className="mx-auto w-full max-w-3xl">
            <h2 className="text-3xl font-bold tracking-tight lg:text-4xl">{copy.faqTitle}</h2>
            <p className="mt-2 leading-7 text-black/70">{copy.faqLead}</p>
            <div className="mt-5 border-t border-black/10 bg-white px-5">
              {copy.faq.map((item) => (
                <details key={item.q} className="group border-b border-black/10">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-bold [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span className="text-2xl leading-none font-bold text-brand transition group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="pb-5 leading-8 text-black/70">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="start" className="bg-brand px-6 py-10 text-white">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight lg:text-4xl">{copy.ctaTitle}</h2>
              <p className="mt-2 text-lg leading-7 text-white/90">{copy.ctaLead}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="/clinics" className={btn("dark", "lg")}>{copy.try}</a>
              <a href="#specialties" className={btn("light", "lg")}>{copy.clinicsTitle}</a>
            </div>
          </div>
        </section>
      </main>
      <footer className="bg-black text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-6 py-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Logo light className="text-2xl" />
            <p className="mt-2 max-w-xl text-sm leading-7 text-white/70">{copy.note}</p>
          </div>
          <div className="flex flex-col items-start gap-5">
            <nav aria-label={copy.navLabel} className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold">
              {copy.nav.map((item) => (
                <a key={item.href} href={item.href} className="text-white/80 transition hover:text-white">{item.label}</a>
              ))}
            </nav>
              <a href="/clinics" className={btn("primary", "lg")}>{copy.try}</a>
              <a href="/admin" className="text-sm font-bold text-white/80 transition hover:text-white">{locale === "ar" ? "لوحة الأدمن" : "Admin panel"}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
