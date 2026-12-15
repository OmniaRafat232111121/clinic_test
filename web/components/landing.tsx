"use client";

import { useLocale } from "@/components/locale";
import type { Locale } from "@/lib/i18n";

const page = {
  ar: {
    kicker: "نظام إدارة العيادات",
    title: "دير الحجز واليوم من مكان واحد",
    lead: "المريض يحجز من لينك عيادته. الدكتور يفتح جدول اليوم، يبعت تذكير واتساب، ويتابع الحضور والفلوس.",
    try: "جرّبي النظام",
    stats: [
      ["4", "تخصصات في التجربة"],
      ["ساعة", "جدول اليوم صف صف"],
      ["ضغطة", "تذكير واتساب"],
      ["مكان", "النزول يتغير كل يوم"],
    ],
    audiencesTitle: "مين يستخدم ميعاد",
    audiences: [
      { title: "طبيب", body: "وردية وأجازة ومواعيد خاصة بيه، من غير ما تختلط بجدول زميله.", image: "/clinics/derma.jpg", alt: "غرفة كشف بسرير أبيض وكرسي أزرق" },
      { title: "عيادة", body: "خدمات، أسعار، حضور، غياب، وإيصال الزيارة في نفس اليوم.", image: "/clinics/dental.jpg", alt: "كرسي أسنان في غرفة بيضاء" },
      { title: "عيادة ميدانية", body: "المريض يختار مكان النزول واليوم الأول، وبعدين الخدمة والساعة.", image: "/clinics/field.jpg", alt: "خيمة زرقاء وطاولة في مكان مفتوح" },
    ],
    whyTitle: "ليه ميعاد",
    why: [
      ["لينك للمريض", "يشوف عيادته بس، مش قائمة كل التخصصات."],
      ["جدول الساعة", "كل ساعة: فاضي، محجوز، أو مقفول."],
      ["أكتر من دكتور", "نفس الساعة تقدر تبقى محجوزة عند واحد وفاضية عند التاني."],
      ["قائمة انتظار", "لو الساعة اتاخدت، المريض يسيب اسمه."],
      ["فلوس الزيارة", "لسه، عربون، أو مدفوع، ومعاهم إيصال."],
      ["عربي وإنجليزي", "الصفحة والجدول يتقلبوا من غير ما الحجز يتغير."],
    ],
    stepsTitle: "تبدئي إزاي",
    steps: [
      ["افتحي التجربة", "اختاري التخصص وشوفي الخدمات والمواعيد."],
      ["انسخي لينك المريض", "اللينك ده هو اللي يتبعت للمريض."],
      ["تابعي اليوم", "من الجدول: حضور، تذكير، وملاحظة."],
    ],
    workTitle: "اللي العيادة بتعمله كل يوم",
    work: [
      ["الحجوزات", "خدمة، ساعة، ودكتور. وباقة الجلسات تتحجز على نفس اليوم كل أسبوع."],
      ["جدول اليوم", "الحضور والغياب وقفل ساعة واحدة."],
      ["ملف خفيف", "اسم، موبايل، آخر زيارة، وملاحظة واحدة."],
      ["واتساب", "تذكير قبل الميعاد ومتابعة بعده. الرسالة تتفتح والدكتور يبعتها."],
      ["الإيصال", "الخدمة والمبلغ وحالة الدفع."],
      ["تقرير الأسبوع", "الحجوزات، اللي حضروا، واللي ما حضرش."],
    ],
    note: "الأسعار والأسماء في التجربة أمثلة. كل عيادة تحط أسعارها. ميعاد مش ملف طبي كامل.",
    schedule: "جدول اليوم",
    heroAlt: "غرفة كشف جلدية بسرير أبيض وكرسي أزرق",
    clinicsTitle: "التخصصات",
    clinics: [
      { id: "derma", name: "جلدية", alt: "غرفة كشف جلدية" },
      { id: "dental", name: "أسنان", alt: "غرفة أسنان" },
      { id: "physio", name: "علاج طبيعي", alt: "سرير علاج طبيعي ومناشف زرقاء" },
      { id: "field", name: "ميداني", alt: "خيمة عيادة ميدانية" },
    ],
    stopsTitle: "أماكن النزول",
    stops: [
      { id: "maadi", name: "المعادي", alt: "فناء مدرسة بمظلة زرقاء" },
      { id: "nasr", name: "مدينة نصر", alt: "ملعب وطاولة تحت مظلة زرقاء" },
      { id: "helwan", name: "حلوان", alt: "باب أزرق مفتوح في مبنى فاتح" },
    ],
  },
  en: {
    kicker: "Clinic management",
    title: "Run the booking and the day in one place",
    lead: "The patient books from their clinic link. The doctor opens the day, sends a WhatsApp reminder, and follows arrivals and payment.",
    try: "Try the system",
    stats: [
      ["4", "Specialties in the demo"],
      ["Hour", "The day, one row at a time"],
      ["Tap", "WhatsApp reminder"],
      ["Place", "The field stop changes by day"],
    ],
    audiencesTitle: "Who uses Meead",
    audiences: [
      { title: "A doctor", body: "Their own shift, day off, and appointments, separate from a colleague.", image: "/clinics/derma.jpg", alt: "A treatment room with a white bed and a blue chair" },
      { title: "A clinic", body: "Services, prices, arrivals, no-shows, and a visit receipt on the same day.", image: "/clinics/dental.jpg", alt: "A dental chair in a white room" },
      { title: "A field clinic", body: "The patient picks the place and the day first, then the service and time.", image: "/clinics/field.jpg", alt: "A blue canopy and a table in an open place" },
    ],
    whyTitle: "Why Meead",
    why: [
      ["A patient link", "They only see their clinic, not every specialty."],
      ["An hourly schedule", "Each hour is open, booked, or blocked."],
      ["More than one doctor", "The same time can be booked for one doctor and open for another."],
      ["A waitlist", "If the hour is taken, the patient leaves their name."],
      ["Visit payment", "Unpaid, deposit, or paid, with a receipt."],
      ["Arabic and English", "The page and the schedule switch without changing the booking."],
    ],
    stepsTitle: "How to start",
    steps: [
      ["Open the demo", "Pick a specialty and see its services and times."],
      ["Copy the patient link", "That link is what the patient receives."],
      ["Run the day", "From the schedule: arrival, a reminder, and a note."],
    ],
    workTitle: "What the clinic does every day",
    work: [
      ["Bookings", "A service, a time, and a doctor. A session package books the same weekday each week."],
      ["Today’s schedule", "Arrivals, no-shows, and blocking a single hour."],
      ["A short file", "Name, mobile, last visit, and one note."],
      ["WhatsApp", "A reminder before the visit and a follow-up after. The message opens and the clinic sends it."],
      ["The receipt", "The service, the amount, and the payment status."],
      ["The week report", "Bookings, arrivals, and no-shows."],
    ],
    note: "Prices and names in the demo are samples. Each clinic sets its own prices. Meead is not a full medical record.",
    schedule: "Today’s schedule",
    heroAlt: "A dermatology room with a white bed and a blue chair",
    clinicsTitle: "Specialties",
    clinics: [
      { id: "derma", name: "Dermatology", alt: "A dermatology room" },
      { id: "dental", name: "Dental", alt: "A dental room" },
      { id: "physio", name: "Physiotherapy", alt: "A physiotherapy bed with blue towels" },
      { id: "field", name: "Field", alt: "A field clinic canopy" },
    ],
    stopsTitle: "Field stops",
    stops: [
      { id: "maadi", name: "Maadi", alt: "A school yard with a blue canopy" },
      { id: "nasr", name: "Nasr City", alt: "A court and a table under a blue canopy" },
      { id: "helwan", name: "Helwan", alt: "An open blue door on a light building" },
    ],
  },
} as const satisfies Record<Locale, {
  kicker: string;
  title: string;
  lead: string;
  try: string;
  stats: readonly (readonly [string, string])[];
  audiencesTitle: string;
  audiences: readonly { title: string; body: string; image: string; alt: string }[];
  whyTitle: string;
  why: readonly (readonly [string, string])[];
  stepsTitle: string;
  steps: readonly (readonly [string, string])[];
  workTitle: string;
  work: readonly (readonly [string, string])[];
  note: string;
  schedule: string;
  heroAlt: string;
  clinicsTitle: string;
  clinics: readonly { id: string; name: string; alt: string }[];
  stopsTitle: string;
  stops: readonly { id: string; name: string; alt: string }[];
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

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="h-1 w-full bg-brand" />
      <header className="sticky top-0 z-20 flex w-full flex-wrap items-center justify-between gap-4 border-b border-black/10 bg-white/95 px-6 py-4 backdrop-blur lg:px-10">
        <a href="/" className="text-3xl font-bold tracking-tight">ميعاد</a>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex border border-black">
            <button type="button" onClick={() => setLocale("ar")} className={`px-3 py-2 text-sm font-bold ${locale === "ar" ? "bg-black text-white" : "bg-white"}`}>عربي</button>
            <button type="button" onClick={() => setLocale("en")} className={`px-3 py-2 text-sm font-bold ${locale === "en" ? "bg-black text-white" : "bg-white"}`}>EN</button>
          </div>
          <a href="/clinics" className="bg-brand px-5 py-3 font-bold text-white">{copy.try}</a>
        </div>
      </header>
      <main>
        <section className="grid lg:min-h-[680px] lg:grid-cols-2">
          <div className="order-2 flex min-w-0 flex-col justify-center px-6 py-12 lg:order-1 lg:px-14 lg:py-16">
            <p className="font-bold text-brand">{copy.kicker}</p>
            <h1 className="mt-4 max-w-xl text-4xl font-bold leading-[1.15] lg:text-6xl">{copy.title}</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-black/70">{copy.lead}</p>
            <a href="/clinics" className="mt-8 inline-flex w-fit bg-brand px-6 py-3 font-bold text-white">{copy.try}</a>
          </div>
          <div className="relative order-1 min-h-[620px] lg:order-2 lg:min-h-full">
            <img src="/clinics/derma.jpg" alt={copy.heroAlt} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-x-4 bottom-4 overflow-hidden border border-black/10 bg-white shadow-lg lg:inset-x-8">
              <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
                <strong>ميعاد</strong>
                <span className="text-sm font-bold text-brand">{copy.schedule}</span>
              </div>
              <table className="w-full text-start text-sm">
                <tbody>
                  {mock[locale].map((row) => (
                    <tr key={row[0]} className="border-b border-black/10 last:border-b-0">
                      <td className="px-4 py-3 font-bold">{row[0]}</td>
                      <td className="px-4 py-3">{row[1]}</td>
                      <td className="hidden px-4 py-3 sm:table-cell">{row[2]}</td>
                      <td className="px-4 py-3">
                        <span className={row[3] === "فاضي" || row[3] === "Open" ? "text-xs font-bold text-black/50" : "bg-brand px-2 py-1 text-xs font-bold text-white"}>{row[3]}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="grid bg-brand text-white sm:grid-cols-2 lg:grid-cols-4">
          {copy.stats.map(([value, label]) => (
            <div key={label} className="min-w-0 px-6 py-8 lg:px-10">
              <p className="text-4xl font-bold">{value}</p>
              <p className="mt-2 leading-7 text-white/90">{label}</p>
            </div>
          ))}
        </section>

        <section className="px-6 py-16 lg:px-10">
          <h2 className="text-3xl font-bold">{copy.clinicsTitle}</h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {copy.clinics.map((clinic) => (
              <a key={clinic.id} href={`/?clinic=${clinic.id}`} className="group relative block min-w-0 overflow-hidden">
                <img src={`/clinics/${clinic.id}.jpg`} alt={clinic.alt} className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-4 pt-16 text-xl font-bold text-white">{clinic.name}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="bg-[#f6f8fb] px-6 py-16 lg:px-10">
          <h2 className="text-3xl font-bold">{copy.audiencesTitle}</h2>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {copy.audiences.map((item) => (
              <article key={item.title} className="min-w-0 overflow-hidden bg-white">
                <img src={item.image} alt={item.alt} className="aspect-[16/10] w-full object-cover" />
                <div className="p-6">
                  <h3 className="text-2xl font-bold">{item.title}</h3>
                  <p className="mt-3 leading-8 text-black/70">{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-black px-6 py-16 text-white lg:px-10">
          <h2 className="text-3xl font-bold">{copy.whyTitle}</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {copy.why.map(([title, body], index) => (
              <article key={title} className="min-w-0 border-t border-white/15 pt-5">
                <p className="text-sm font-bold text-brand">0{index + 1}</p>
                <h3 className="mt-2 text-xl font-bold">{title}</h3>
                <p className="mt-2 leading-8 text-white/75">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="px-6 py-16 lg:px-10">
          <h2 className="text-3xl font-bold">{copy.stepsTitle}</h2>
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            {copy.steps.map(([title, body], index) => (
              <article key={title} className="min-w-0">
                <p className="text-5xl font-bold text-brand/30">0{index + 1}</p>
                <h3 className="mt-3 text-xl font-bold">{title}</h3>
                <p className="mt-3 leading-8 text-black/70">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="px-6 pb-16 lg:px-10">
          <h2 className="text-3xl font-bold">{copy.stopsTitle}</h2>
          <div className="mt-8 grid gap-3 lg:grid-cols-3">
            {copy.stops.map((stop) => (
              <a key={stop.id} href="/?clinic=field" className="group relative block min-w-0 overflow-hidden">
                <img src={`/clinics/${stop.id}.jpg`} alt={stop.alt} className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-4 pt-14 text-xl font-bold text-white">{stop.name}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="border-t border-black/10 px-6 py-16 lg:px-10">
          <h2 className="text-3xl font-bold">{copy.workTitle}</h2>
          <div className="mt-8 grid gap-px bg-black/10 sm:grid-cols-2 lg:grid-cols-3">
            {copy.work.map(([title, body]) => (
              <article key={title} className="min-w-0 bg-white p-6">
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-3 leading-8 text-black/70">{body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-4 bg-black px-6 py-8 text-white lg:px-10">
        <div>
          <p className="text-2xl font-bold">ميعاد</p>
          <p className="mt-2 max-w-xl text-sm leading-7 text-white/70">{copy.note}</p>
        </div>
        <a href="/clinics" className="bg-brand px-5 py-3 font-bold text-white">{copy.try}</a>
      </footer>
    </div>
  );
}
