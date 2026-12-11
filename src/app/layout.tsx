import type { Metadata, Viewport } from 'next';
import './download/download.css';
import './legacy/styles.css';
import './legacy/discover.css';
import './legacy/app-match.css';
import './legacy/workspace.css';
import './legacy/events.css';
import './legacy/promo.css';
import './legacy/placement-ads.css';
import './legacy/theme.css';
import './legacy/ux-improvements.css';
import './route-shell.css';
import './legacy/auth.css';
import './legacy/design-system.css';
import './legacy/reader-palette.css';
import './legacy/profile-navigation.css';
import './legacy/community-controls.css';
import { ThemeProvider } from '@/components/theme-provider';
import { PwaRegister } from '@/components/pwa-register';
import Script from 'next/script';

export const metadata: Metadata = {
  metadataBase: new URL('https://readagora.com'),
  title: { default: 'ReadAgora | Stories and comics from independent creators', template: '%s | ReadAgora' },
  description: 'Read stories and comics from independent creators, or publish your own on ReadAgora.',
  applicationName: 'ReadAgora.com',
  manifest: '/manifest.webmanifest',
  openGraph: {
    type: 'website',
    siteName: 'ReadAgora.com',
    title: 'ReadAgora | Stories and comics from independent creators',
    description: 'Read stories and comics from independent creators, or publish your own on ReadAgora.',
    url: 'https://readagora.com/',
  },
  // Page canonicals belong to individual routes. A root-level canonical is
  // inherited by every page and would incorrectly point all routes at "/".
  icons: { icon: '/assets/mark.png', apple: '/assets/mark.png' },
};

export const viewport: Viewport = { themeColor: '#000000', colorScheme: 'light dark' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning>
    <head>
      <Script id="readagora-theme-init" strategy="beforeInteractive">
        {"try{var p=localStorage.getItem('readagora-theme')||'dark';var m=matchMedia('(prefers-color-scheme: dark)');var apply=()=>{var d=p==='system'?m.matches:p==='dark';document.documentElement.dataset.themePreference=p;document.documentElement.dataset.theme=d?'dark':'light';var c=document.querySelector('meta[name=theme-color]');if(c)c.content=d?'#000000':'#f7f3f2'};apply();m.addEventListener('change',apply)}catch{document.documentElement.dataset.themePreference='dark';document.documentElement.dataset.theme='dark'}"}
      </Script>
    </head>
    <body><ThemeProvider><PwaRegister />{children}</ThemeProvider></body>
  </html>;
}
