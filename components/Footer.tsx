import Link from 'next/link';
import { getSettings } from '@/lib/db';

export default function Footer() {
  const settings = getSettings();
  const siteName = settings.site_name || 'My eCommerce';
  const phone = settings.phone || '01700000000';
  const whatsapp = settings.whatsapp || phone;
  const address = settings.address || 'Dhaka, Bangladesh';
  const footerText = settings.footer_text || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`;

  return (
    <footer className="bg-gray-900 text-gray-300 mt-20 pt-14 pb-8 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-gray-800 text-sm">
          {/* Brand Column */}
          <div className="md:col-span-2">
            <h3 className="text-xl font-black text-white tracking-tight mb-3">
              {siteName}
            </h3>
            <p className="text-gray-400 max-w-sm mb-4 leading-relaxed">
              সেরা মানের পণ্য সাশ্রয়ী দামে দ্রুততম সময়ে ডেলিভারি পেতে আমাদের সাথে থাকুন। সারাদেশে ক্যাশ অন ডেলিভারি সুবিধা।
            </p>
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-800 rounded-md text-emerald-400 font-medium">
                ✓ 100% Original Products
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-800 rounded-md text-emerald-400 font-medium">
                ✓ Fast COD Delivery
              </span>
            </div>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              যোগাযোগ
            </h4>
            <ul className="space-y-2.5 text-gray-400">
              {phone && (
                <li>
                  <span className="block text-xs text-gray-500">ফোন:</span>
                  <a href={`tel:${phone}`} className="hover:text-white font-medium">
                    {phone}
                  </a>
                </li>
              )}
              {whatsapp && (
                <li>
                  <span className="block text-xs text-gray-500">হোয়াটসঅ্যাপ:</span>
                  <a
                    href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-400 font-medium"
                  >
                    {whatsapp}
                  </a>
                </li>
              )}
              {address && (
                <li>
                  <span className="block text-xs text-gray-500">ঠিকানা:</span>
                  <span>{address}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              দ্রুত লিঙ্ক
            </h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/" className="hover:text-white transition">
                  শপ / সকল পণ্য
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition">
                  শপিং ব্যাগ
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-white transition">
                  চেকআউট
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-white transition text-xs text-gray-600">
                  অ্যাডমিন লগইন
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4 text-center sm:text-left">
          <p>{footerText}</p>
          <div className="flex items-center gap-4">
            <span>🛡️ নিরাপদ ক্যাশ অন ডেলিভারি</span>
            <span>🚀 ২৪-৭২ ঘণ্টার মধ্যে ডেলিভারি</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
