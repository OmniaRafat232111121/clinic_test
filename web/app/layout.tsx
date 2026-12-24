import type { Metadata } from "next";
import localFont from "next/font/local";
import { LocaleProvider } from "@/components/locale";
import "./globals.css";
import { cn } from "@/lib/utils";

const cairo = localFont({
  src: "./fonts/Cairo.ttf",
  weight: "400 700",
  variable: "--font-cairo",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/Inter.ttf",
  weight: "400 700",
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
