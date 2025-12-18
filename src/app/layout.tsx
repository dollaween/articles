import type { Metadata } from 'next';
import {
  Geist,
  Bitter,
  Geist_Mono,
  Open_Sans,
  Mulish,
  Ubuntu_Sans,
  Roboto_Slab,
  Roboto,
  Wix_Madefor_Display,
  Montserrat
} from 'next/font/google';
import './globals.css';

const fontHeading = Wix_Madefor_Display({
  variable: '--font-heading',
  subsets: ['latin', 'cyrillic'],
});

const fontText = Wix_Madefor_Display({
  variable: '--font-text',
  subsets: ['latin', 'cyrillic'],
});

const fontCode = Geist_Mono({
  variable: '--font-code',
  subsets: ['latin', 'cyrillic'],
});

export const metadata: Metadata = {
  title: 'Пожарский',
  description: 'Статьи Пожарского',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body
        className={`${fontText.variable} ${fontHeading.variable} ${fontCode.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
