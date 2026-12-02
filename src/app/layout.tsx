import type { Metadata } from "next";
import { siteDescription, siteName, siteUrl } from "@/lib/seo";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ButtonSoundEffects } from "@/components/button-sound-effects";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteName, template: `%s | ${siteName}` },
  description: siteDescription,
  applicationName: siteName,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body>
        <Script id="theme-init" strategy="beforeInteractive">{`try{['theme','sound'].forEach(function(k){var n='skeuomorphism-'+k;var old=localStorage.getItem('skeumorphism-'+k);if(localStorage.getItem(n)===null&&old!==null)localStorage.setItem(n,old)});var t=localStorage.getItem('skeuomorphism-theme');document.documentElement.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch{}`}</Script>
        <ButtonSoundEffects>{children}</ButtonSoundEffects>
      </body>
    </html>
  );
}
