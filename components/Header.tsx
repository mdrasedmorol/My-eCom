import Link from 'next/link';
import { getSettings } from '@/lib/db';
import CartBadge from './CartBadge';

export default function Header() {
  const settings = getSettings();
  const siteName = settings.site_name || 'My eCommerce';
  const siteLogo = settings.site_logo;
  const phone = settings.phone || '01700000000';
  const whatsapp = settings.whatsapp || phone;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      {/* Top emergency announcement / WhatsApp support bar */}
      <div className="bg-primary-600 text-white text-xs py-1.5 px-4 text-center flex items-center justify-center gap-2">
        <span>⚡ ক্যাশ অন ডেলিভারি (Cash on Delivery) সারাদেশে!</span>
        {phone && (
          <span className="hidden sm:inline">
            | অর্ডার করতে কল বা হোয়াটসঅ্যাপ করুন:{' '}
            <a
              href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-bold hover:text-primary-100"
            >
              {phone}
            </a>
          </span>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Logo / Brand Name */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            {siteLogo ? (
              <img
                src={siteLogo}
                alt={siteName}
                className="h-10 sm:h-12 w-auto object-contain"
              />
            ) : (
              <div className="flex items-center gap-2">
                <span className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-primary-400 text-white flex items-center justify-center font-black text-xl shadow-md">
                  {siteName.charAt(0)}
                </span>
                <span className="text-xl sm:text-2xl font-black tracking-tight text-gray-900">
                  {siteName}
                </span>
              </div>
            )}
          </Link>

          {/* Quick Contact & Action Buttons */}
          <div className="flex items-center gap-3 sm:gap-4">
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:flex items-center gap-2 px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition"
              >
                <svg className="w-4 h-4 fill-emerald-600" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/>
                </svg>
                <span>WhatsApp</span>
              </a>
            )}

            <CartBadge />
          </div>
        </div>
      </div>
    </header>
  );
}
