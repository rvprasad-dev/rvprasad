import type { Metadata } from 'next';
import { Cinzel, Inter, JetBrains_Mono } from 'next/font/google';
import { GlassCapsule } from '@/components/capsule/GlassCapsule';
import { MotionProvider } from '@/components/providers/MotionProvider';
import { MagneticStarCursor } from '@/components/ui/MagneticStarCursor';
import { IslandProvider } from '@/context/IslandContext';
import { ThemeProvider } from '@/context/ThemeContext';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-cinzel',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Prasad — Ixoriee AI Studio | Full-Stack Engineer & UI Architect',
  description:
    'I build digital experiences that turn visitors into customers. Full-stack web systems, conversion interfaces, and deterministic AI workflows at Ixoriee AI Studio.',
  openGraph: {
    title: 'Prasad — Ixoriee AI Studio | Full-Stack Engineer & UI Architect',
    description:
      'I build digital experiences that turn visitors into customers. Full-stack web systems, conversion interfaces, and deterministic AI workflows.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Prasad — Ixoriee AI Studio | Full-Stack Engineer & UI Architect',
    description:
      'I build digital experiences that turn visitors into customers. Full-stack web systems, conversion interfaces, and deterministic AI workflows.',
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('portfolio-theme-preference');
    var theme = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} ${cinzel.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink-primary)] antialiased"
      >
        <ThemeProvider>
          <IslandProvider>
            <MotionProvider>
              <MagneticStarCursor />
              <GlassCapsule />
              {children}
            </MotionProvider>
          </IslandProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
