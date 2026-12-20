import type { Metadata } from "next";
import { Cairo, Inter } from "next/font/google";
import { LocaleProvider } from "@/components/locale";
import "./globals.css";
import { cn } from "@/lib/utils";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-cairo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Clinova",
  description: "حجز مواعيد للعيادات الصغيرة: لينك للمريض، جدول اليوم، وتذكير واتساب",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={cn(cairo.variable, inter.variable, "font-sans")} suppressHydrationWarning>
      <body className="min-h-screen overflow-x-clip bg-white font-sans text-black antialiased">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
