import type { Metadata } from 'next';
import {
  Instrument_Sans,
  Instrument_Serif,
  Spline_Sans_Mono,
} from 'next/font/google';
import './globals.css';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-spline-sans-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Sigilcraft — Deterministic Cipher Forge',
  description:
    'Deterministic zero-knowledge cipher forge for deriving strong, reproducible passphrases and sigils entirely from your keyboard.',
  openGraph: {
    title: 'Sigilcraft — Deterministic Cipher Forge',
    description:
      'Deterministic zero-knowledge cipher forge for deriving strong, reproducible passphrases and sigils entirely from your keyboard.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sigilcraft — Deterministic Cipher Forge',
    description:
      'Deterministic zero-knowledge cipher forge for deriving strong, reproducible passphrases and sigils entirely from your keyboard.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${instrumentSans.variable} ${splineSansMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="bg-light-surface text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
