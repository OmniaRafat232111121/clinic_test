"use client";

import { useLocale } from "@/components/locale";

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
  const { locale, setLocale, t } = useLocale();
  const steps = [
    [t.landingStep1Title, t.landingStep1Body],
    [t.landingStep2Title, t.landingStep2Body],
    [t.landingStep3Title, t.landingStep3Body],
  ];

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="h-1 w-full bg-brand" />
      <header className="flex w-full flex-wrap items-center justify-between gap-4 border-b border-black/10 px-6 py-5 lg:px-10">
        <a href="/" className="text-2xl font-bold tracking-tight">ميعاد</a>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex border border-black">
            <button type="button" onClick={() => setLocale("ar")} className={`px-3 py-2 text-sm font-bold ${locale === "ar" ? "bg-black text-white" : "bg-white"}`}>عربي</button>
            <button type="button" onClick={() => setLocale("en")} className={`px-3 py-2 text-sm font-bold ${locale === "en" ? "bg-black text-white" : "bg-white"}`}>EN</button>
          </div>
          <a href="/clinics" className="bg-brand px-5 py-3 font-bold text-white">{t.landingTry}</a>
        </div>
      </header>
      <main>
        <section className="grid w-full items-center gap-10 px-6 py-14 lg:grid-cols-2 lg:px-10 lg:py-20">
          <div className="min-w-0">
            <p className="font-bold text-brand">{t.landingKicker}</p>
            <h1 className="mt-3 max-w-xl text-4xl font-bold leading-tight lg:text-6xl">{t.landingTitle}</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-black/70">{t.landingLead}</p>
            <a href="/clinics" className="mt-8 inline-block bg-brand px-6 py-3 font-bold text-white">{t.landingTry}</a>
          </div>
          <div className="min-w-0 overflow-x-auto border border-black/15">
            <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
              <strong>ميعاد</strong>
              <span className="text-sm font-bold text-brand">{t.landingStep2Title}</span>
            </div>
            <table className="w-full text-start">
              <tbody>
                {mock[locale].map((row) => (
                  <tr key={row[0]} className="border-b border-black/10 last:border-b-0">
                    <td className="px-4 py-4 font-bold">{row[0]}</td>
                    <td className="px-4 py-4">{row[1]}</td>
                    <td className="px-4 py-4">{row[2]}</td>
                    <td className="px-4 py-4">
                      <span className={row[3] === "فاضي" || row[3] === "Open" ? "text-sm font-bold text-black/50" : "bg-brand px-2 py-1 text-sm font-bold text-white"}>{row[3]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="grid w-full border-t border-black/10 lg:grid-cols-3">
          {steps.map(([title, body], index) => (
            <article key={title} className="border-b border-black/10 px-6 py-10 last:border-b-0 lg:border-e lg:border-b-0 lg:px-10 lg:last:border-e-0">
              <p className="text-sm font-bold text-brand">0{index + 1}</p>
              <h2 className="mt-3 text-2xl font-bold">{title}</h2>
              <p className="mt-3 leading-8 text-black/70">{body}</p>
            </article>
          ))}
        </section>
        <p className="px-6 py-8 text-sm text-black/60 lg:px-10">{t.landingNote}</p>
      </main>
    </div>
  );
}
