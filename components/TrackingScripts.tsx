'use client';

import { useEffect } from 'react';
import Script from 'next/script';

interface TrackingConfig {
  meta_pixel_id?: string;
  gtm_id?: string;
  ga4_id?: string;
  tiktok_pixel_id?: string;
  head_scripts?: string;
  body_scripts?: string;
}

export default function TrackingScripts({ config }: { config: TrackingConfig }) {
  useEffect(() => {
    // 1. Capture UTM parameters & fbclid and store in sessionStorage
    try {
      const url = new URL(window.location.href);
      const params: Record<string, string> = {};
      const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'];
      let found = false;

      keys.forEach((k) => {
        const val = url.searchParams.get(k);
        if (val) {
          params[k] = val;
          found = true;
        }
      });

      if (found) {
        sessionStorage.setItem('ecom_tracking_params', JSON.stringify(params));
      }
    } catch {}

    // 2. Dispatch client-side PageView to dataLayer
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'page_view',
      page_location: window.location.href,
      page_path: window.location.pathname,
    });
  }, []);

  return (
    <>
      {/* Google Tag Manager (GTM) */}
      {config.gtm_id && (
        <>
          <Script id="gtm-script" strategy="afterInteractive">
            {`
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'dataLayer','${config.gtm_id}');
            `}
          </Script>
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${config.gtm_id}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        </>
      )}

      {/* Meta Pixel */}
      {config.meta_pixel_id && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${config.meta_pixel_id}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {/* GA4 Direct Measurement */}
      {config.ga4_id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${config.ga4_id}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-script" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${config.ga4_id}');
            `}
          </Script>
        </>
      )}

      {/* TikTok Pixel */}
      {config.tiktok_pixel_id && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
              ttq.load('${config.tiktok_pixel_id}');
              ttq.page();
            }(window, document, 'ttq');
          `}
        </Script>
      )}

      {/* Custom Head Scripts */}
      {config.head_scripts && (
        <div
          id="custom-head-scripts"
          dangerouslySetInnerHTML={{ __html: config.head_scripts }}
        />
      )}

      {/* Custom Body Scripts */}
      {config.body_scripts && (
        <div
          id="custom-body-scripts"
          dangerouslySetInnerHTML={{ __html: config.body_scripts }}
        />
      )}
    </>
  );
}
