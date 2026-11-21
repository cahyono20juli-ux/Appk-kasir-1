/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "c0b77a67539135974523e21232cbfd0d"
  }, {
    "url": "pwa-512x512.png",
    "revision": "84a9d75fdb461f07c2cb72f344be28be"
  }, {
    "url": "pwa-192x192.png",
    "revision": "4fa1665d7985225f359df4de64a9f34f"
  }, {
    "url": "index.html",
    "revision": "31ac3e5cfdc35daee8ab25ae308f0126"
  }, {
    "url": "icon.svg",
    "revision": "8f397eb44b53e4e08a433f86f2af8dd7"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "1eed242ab2f201ef8439d4d66486ca27"
  }, {
    "url": "assets/workbox-window.prod.es5-BBnX5xw4.js",
    "revision": null
  }, {
    "url": "assets/vendor-xlsx-DSqvgYLF.js",
    "revision": null
  }, {
    "url": "assets/vendor-react-Cy6nN_Wv.js",
    "revision": null
  }, {
    "url": "assets/vendor-motion-BuCsX2zL.js",
    "revision": null
  }, {
    "url": "assets/vendor-icons-CfxfhWCO.js",
    "revision": null
  }, {
    "url": "assets/vendor-charts--qJCTtH3.js",
    "revision": null
  }, {
    "url": "assets/index-IkLQyjEB.js",
    "revision": null
  }, {
    "url": "assets/index-BtasP6Su.css",
    "revision": null
  }, {
    "url": "assets/SettingsView-ByYoH5Sd.js",
    "revision": null
  }, {
    "url": "assets/ReportsView-s3ERLfOG.js",
    "revision": null
  }, {
    "url": "assets/ReceiptSettingsModal-DAKswmcv.js",
    "revision": null
  }, {
    "url": "assets/ReceiptModal-BEPcvxT0.js",
    "revision": null
  }, {
    "url": "assets/QuotationView-rVJzpLG6.js",
    "revision": null
  }, {
    "url": "assets/PurchaseView-DXWlFXW6.js",
    "revision": null
  }, {
    "url": "assets/InventoryView-BUdumnMX.js",
    "revision": null
  }, {
    "url": "assets/GoogleSheetsView-CAxi5p7G.js",
    "revision": null
  }, {
    "url": "assets/ExpensesView-DD7ZaoGE.js",
    "revision": null
  }, {
    "url": "assets/ExcelUploadView-BUq6xe8G.js",
    "revision": null
  }, {
    "url": "assets/EmployeeAttendanceView-PIoY6LNJ.js",
    "revision": null
  }, {
    "url": "assets/DistancePricingView-BJIacVXM.js",
    "revision": null
  }, {
    "url": "assets/DepositView-o409il_q.js",
    "revision": null
  }, {
    "url": "assets/CustomerView-i9cmtU7Q.js",
    "revision": null
  }, {
    "url": "assets/BackupView-C-g_34gI.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "1eed242ab2f201ef8439d4d66486ca27"
  }, {
    "url": "icon.svg",
    "revision": "8f397eb44b53e4e08a433f86f2af8dd7"
  }, {
    "url": "pwa-192x192.png",
    "revision": "4fa1665d7985225f359df4de64a9f34f"
  }, {
    "url": "pwa-512x512.png",
    "revision": "84a9d75fdb461f07c2cb72f344be28be"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "c0b77a67539135974523e21232cbfd0d"
  }, {
    "url": "manifest.webmanifest",
    "revision": "c85dbcae2942836f53cce3eeba7ffb3f"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
