import type { Metadata } from 'next';
import { JetBrains_Mono, Rubik_Burned } from 'next/font/google';
import './globals.css';

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin'],
  display: 'swap',
});

const rubikBurned = Rubik_Burned({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-rubik-burned',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Spicy Pixels — Thermal Vision Image Effects',
  description: 'Turn any image into a thermal vision artwork.',
  openGraph: {
    title: 'Spicy Pixels — Thermal Vision Image Effects',
    description: 'Turn any image into a thermal vision artwork.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable} ${rubikBurned.variable} h-full`}>
      <body
        className="h-full"
        style={{ fontFamily: 'var(--font-jetbrains), monospace' }}
      >
        {children}
      </body>
    </html>
  );
}
