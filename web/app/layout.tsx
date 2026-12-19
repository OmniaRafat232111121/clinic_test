import type { Metadata } from "next";
import { Cairo, Inter } from "next/font/google";
import { LocaleProvider } from "@/components/locale";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic"],
  weight: ["400", "600", "700"],
  variable: "--font-cairo",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Clinova",
  description: "حجز مواعيد للعيادات الصغيرة: لينك للمريض، جدول اليوم، وتذكير واتساب",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${inter.variable}`} suppressHydrationWarning>
      <body className="min-h-screen overflow-x-clip bg-white text-black antialiased">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
