import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata = {
  title: 'Triumph Scrambler 400 X | Cinematic Engineering Experience',
  description: 'British engineering meets modern capability, delivering confidence on every journey. Experience the Scrambler 400 X through a high-fidelity interactive 3D exploded view.',
  keywords: 'Triumph, Scrambler 400 X, Luxury Motorcycle, British Engineering, Scrollytelling, Interactive Exploded View',
};

export const viewport = {
  themeColor: '#050505',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} scroll-smooth`}>
      <body className="bg-charcoal text-white/90 antialiased overflow-x-hidden selection:bg-triumph-gold selection:text-black font-sans">
        {children}
      </body>
    </html>
  );
}
