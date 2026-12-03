import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/contexts/CartContext';
import TrackingScripts from '@/components/TrackingScripts';
import CookieConsent from '@/components/CookieConsent';
import { getSettings } from '@/lib/db';

const inter = Inter({ subsets: ['latin'] });

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSettings();
  const siteName = settings.site_name || 'My eCommerce';
  return {
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    description: 'Fast, reliable e-commerce store with Cash on Delivery nationwide in Bangladesh.',
    icons: settings.site_favicon ? [{ url: settings.site_favicon }] : undefined,
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = getSettings();
  const cookieConsentEnabled = settings.cookie_consent_enabled === 'true';

  return (
    <html lang="bn" className="scroll-smooth">
      <body className={`${inter.className} min-h-screen bg-gray-50 flex flex-col text-gray-900`}>
        <CartProvider>
          {children}
          <TrackingScripts
            config={{
              meta_pixel_id: settings.meta_pixel_id,
              gtm_id: settings.gtm_id,
              ga4_id: settings.ga4_id,
              tiktok_pixel_id: settings.tiktok_pixel_id,
              head_scripts: settings.head_scripts,
              body_scripts: settings.body_scripts,
            }}
          />
          <CookieConsent enabled={cookieConsentEnabled} />
        </CartProvider>
      </body>
    </html>
  );
}
