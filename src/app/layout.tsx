import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import PwaRegister from "@/components/pwa-register";
import ReminderSound from "@/components/reminder-sound";

export const metadata: Metadata = {
  title: "Ритм — привычки и задачи",
  description: "Минималистичный трекер привычек и задач",
  applicationName: "Rhythm",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: "Rhythm", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#07070d" },
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";var b=localStorage.getItem("bg");document.documentElement.dataset.bg=b==="simple"||b==="plain"||b==="carbon"||b==="halo"||b==="gold"?b:"classic"}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-page font-sans text-[13px] text-ink antialiased selection:bg-ios-blue/20">
        {children}
        <PwaRegister />
        <ReminderSound />
      </body>
    </html>
  );
} 