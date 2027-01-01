import type { AppProps } from 'next/app';
import Head from 'next/head';
import { Inter, Playfair_Display } from 'next/font/google';
import '@/styles/globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import { SITE_URL } from '@/lib/site';

const OG_IMAGE = `${SITE_URL}/og-image.png`;
const OG_IMAGE_ALT = 'HolyShirtBalls: a fictional profanity dictionary';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <div className={`${inter.variable} ${playfair.variable} min-h-screen flex flex-col`}>
      {/* Site-wide defaults. A page overrides one by rendering the same key (or meta name) in its own Head. */}
      <Head>
        <meta name="description" content="The definitive archive of fictional profanity from film, TV, books, comics, and games." />
        <meta key="og:site_name" property="og:site_name" content="HolyShirtBalls" />
        <meta key="og:type" property="og:type" content="website" />
        <meta key="og:image" property="og:image" content={OG_IMAGE} />
        <meta key="og:image:width" property="og:image:width" content="1200" />
        <meta key="og:image:height" property="og:image:height" content="630" />
        <meta key="og:image:alt" property="og:image:alt" content={OG_IMAGE_ALT} />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <Header />
      <main className="flex-1">
        <GoogleAnalytics />
        <Component {...pageProps} />
      </main>
      <Footer />
    </div>
  );
}
