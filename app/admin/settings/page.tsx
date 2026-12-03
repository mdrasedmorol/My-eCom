'use client';

import { useState, useEffect } from 'react';

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<'general' | 'delivery' | 'tracking' | 'scripts'>('general');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState('');

  // Settings State
  const [settings, setSettings] = useState<Record<string, string>>({
    site_name: '',
    site_logo: '',
    site_favicon: '',
    phone: '',
    whatsapp: '',
    address: '',
    footer_text: '',
    delivery_charge_inside_dhaka: '60',
    delivery_charge_outside_dhaka: '120',
    currency: '৳',
    meta_pixel_id: '',
    gtm_id: '',
    ga4_id: '',
    tiktok_pixel_id: '',
    meta_access_token: '',
    meta_test_event_code: '',
    sgtm_endpoint: '',
    cookie_consent_enabled: 'false',
    head_scripts: '',
    body_scripts: '',
  });

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch('/api/settings');
        const json = await res.json();
        if (res.ok && json.success) {
          setSettings((prev) => ({ ...prev, ...json.data }));
        }
      } catch {
        // ignore
      } finally {
        setFetching(false);
      }
    }
    fetchSettings();
  }, []);

  const handleChange = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setMessage('✓ সেটিংস সফলভাবে সংরক্ষিত হয়েছে!');
      } else {
        setMessage('⚠️ সংরক্ষণ ব্যর্থ হয়েছে');
      }
    } catch {
      setMessage('⚠️ সার্ভার এরর');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 4000);
    }
  };

  if (fetching) {
    return <div className="p-8 text-center text-xs text-gray-500">সেটিংস লোড হচ্ছে...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
          সাইট ও ট্র্যাকিং সেটিংস
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          পিক্সেল, কনভার্সন এপিআই (CAPI), জিটিএম এবং সাধারণ তথ্য কনফিগার করুন
        </p>
      </div>

      {message && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl shadow-sm">
          {message}
        </div>
      )}

      {/* Tabs Bar */}
      <div className="flex border-b border-gray-200 gap-2 overflow-x-auto text-xs font-bold">
        <button
          onClick={() => setActiveTab('general')}
          className={`py-3 px-4 border-b-2 transition whitespace-nowrap ${
            activeTab === 'general'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          🏢 সাধারণ তথ্য (General)
        </button>
        <button
          onClick={() => setActiveTab('delivery')}
          className={`py-3 px-4 border-b-2 transition whitespace-nowrap ${
            activeTab === 'delivery'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          🚚 ডেলিভারি চার্জ (Delivery)
        </button>
        <button
          onClick={() => setActiveTab('tracking')}
          className={`py-3 px-4 border-b-2 transition whitespace-nowrap ${
            activeTab === 'tracking'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          🎯 ট্র্যাকিং ও CAPI (Facebook, GTM)
        </button>
        <button
          onClick={() => setActiveTab('scripts')}
          className={`py-3 px-4 border-b-2 transition whitespace-nowrap ${
            activeTab === 'scripts'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          📜 কাস্টম স্ক্রিপ্ট (Head & Body)
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Tab 1: General Info */}
        {activeTab === 'general' && (
          <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
            <div>
              <label className="label">সাইটের নাম</label>
              <input
                type="text"
                value={settings.site_name}
                onChange={(e) => handleChange('site_name', e.target.value)}
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">ফোন নাম্বার</label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">হোয়াটসঅ্যাপ নাম্বার</label>
                <input
                  type="text"
                  value={settings.whatsapp}
                  onChange={(e) => handleChange('whatsapp', e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="label">ঠিকানা</label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="label">ফুটার টেক্সট (Footer Copyright)</label>
              <input
                type="text"
                value={settings.footer_text}
                onChange={(e) => handleChange('footer_text', e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        )}

        {/* Tab 2: Delivery Charges */}
        {activeTab === 'delivery' && (
          <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">ঢাকার ভেতরে ডেলিভারি চার্জ (৳)</label>
                <input
                  type="number"
                  value={settings.delivery_charge_inside_dhaka}
                  onChange={(e) => handleChange('delivery_charge_inside_dhaka', e.target.value)}
                  className="input-field font-bold"
                />
              </div>
              <div>
                <label className="label">ঢাকার বাইরে ডেলিভারি চার্জ (৳)</label>
                <input
                  type="number"
                  value={settings.delivery_charge_outside_dhaka}
                  onChange={(e) => handleChange('delivery_charge_outside_dhaka', e.target.value)}
                  className="input-field font-bold"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Tracking & CAPI */}
        {activeTab === 'tracking' && (
          <div className="space-y-6">
            {/* Meta Section */}
            <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                <span className="text-xl">🔵</span>
                <h2 className="font-bold text-sm text-gray-900">
                  Meta (Facebook Pixel & Conversions API - CAPI)
                </h2>
              </div>

              <div>
                <label className="label">Meta Pixel ID</label>
                <input
                  type="text"
                  placeholder="যেমন: 123456789012345"
                  value={settings.meta_pixel_id}
                  onChange={(e) => handleChange('meta_pixel_id', e.target.value)}
                  className="input-field font-mono"
                />
              </div>

              <div>
                <label className="label">Meta Conversions API (CAPI) Access Token</label>
                <textarea
                  rows={3}
                  placeholder="EAA..."
                  value={settings.meta_access_token}
                  onChange={(e) => handleChange('meta_access_token', e.target.value)}
                  className="input-field font-mono text-xs"
                />
                <span className="text-[11px] text-gray-400 mt-1 block">
                  সার্ভার-সাইড পারচেজ ইভেন্ট পাঠানোর জন্য ফেসবুক বিজনেস ম্যানেজার থেকে অ্যাক্সেস টোকেন তৈরি করুন।
                </span>
              </div>

              <div>
                <label className="label">Meta Test Event Code (ঐচ্ছিক - টেস্ট করার জন্য)</label>
                <input
                  type="text"
                  placeholder="যেমন: TEST12345"
                  value={settings.meta_test_event_code}
                  onChange={(e) => handleChange('meta_test_event_code', e.target.value)}
                  className="input-field font-mono"
                />
              </div>
            </div>

            {/* GTM & Google Analytics */}
            <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                <span className="text-xl">📊</span>
                <h2 className="font-bold text-sm text-gray-900">
                  Google Tag Manager & GA4
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">GTM Container ID</label>
                  <input
                    type="text"
                    placeholder="GTM-XXXXXXX"
                    value={settings.gtm_id}
                    onChange={(e) => handleChange('gtm_id', e.target.value)}
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label">GA4 Measurement ID</label>
                  <input
                    type="text"
                    placeholder="G-XXXXXXXXXX"
                    value={settings.ga4_id}
                    onChange={(e) => handleChange('ga4_id', e.target.value)}
                    className="input-field font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="label">Server-side GTM (sGTM) Endpoint URL</label>
                <input
                  type="url"
                  placeholder="https://sgtm.yourdomain.com"
                  value={settings.sgtm_endpoint}
                  onChange={(e) => handleChange('sgtm_endpoint', e.target.value)}
                  className="input-field font-mono"
                />
              </div>
            </div>

            {/* TikTok & Consent */}
            <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                <span className="text-xl">🎵</span>
                <h2 className="font-bold text-sm text-gray-900">TikTok Pixel & কুকি সম্মতি</h2>
              </div>

              <div>
                <label className="label">TikTok Pixel ID</label>
                <input
                  type="text"
                  placeholder="CXXXXXXXXXXXXXXX"
                  value={settings.tiktok_pixel_id}
                  onChange={(e) => handleChange('tiktok_pixel_id', e.target.value)}
                  className="input-field font-mono"
                />
              </div>

              <div className="pt-2 flex items-center gap-3">
                <input
                  type="checkbox"
                  id="consentToggle"
                  checked={settings.cookie_consent_enabled === 'true'}
                  onChange={(e) =>
                    handleChange('cookie_consent_enabled', e.target.checked ? 'true' : 'false')
                  }
                  className="w-4 h-4 text-primary-600 rounded border-gray-300"
                />
                <label htmlFor="consentToggle" className="text-xs font-bold text-gray-800 cursor-pointer">
                  কুকি সম্মতি ব্যানার সক্রিয় করুন (Cookie Consent Banner)
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Custom Scripts */}
        {activeTab === 'scripts' && (
          <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
            <div>
              <label className="label">Custom &lt;head&gt; Scripts</label>
              <textarea
                rows={5}
                placeholder="<!-- Paste custom header scripts here -->"
                value={settings.head_scripts}
                onChange={(e) => handleChange('head_scripts', e.target.value)}
                className="input-field font-mono text-xs"
              />
            </div>

            <div>
              <label className="label">Custom &lt;body&gt; Scripts</label>
              <textarea
                rows={5}
                placeholder="<!-- Paste custom body scripts here -->"
                value={settings.body_scripts}
                onChange={(e) => handleChange('body_scripts', e.target.value)}
                className="input-field font-mono text-xs"
              />
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary py-3 px-8 text-sm font-bold shadow-lg"
          >
            {loading ? 'সংরক্ষণ হচ্ছে...' : 'সেটিংস সংরক্ষণ করুন'}
          </button>
        </div>
      </form>
    </div>
  );
}
