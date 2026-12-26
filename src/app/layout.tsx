import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { Shell } from './shell.tsx';
import './theme.css';
import './tokens.css';
import './base.css';
import './globals.css';

// Served from this project, so the demo works offline. Licence: fonts/OFL.txt.
// 'optional': the font never swaps in mid-page, so nothing moves. It is preloaded, so a local load has it in time.
const atkinson = localFont({ src: './fonts/AtkinsonHyperlegibleNext-wght.ttf', weight: '200 800', variable: '--font-atkinson', display: 'optional' });

export const metadata = { title: 'Klinik Pusura (Demo)', robots: { index: false, follow: false }, icons: { icon: '/logo-pusura.png' } };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={atkinson.variable}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
