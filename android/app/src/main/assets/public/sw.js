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
    "revision": "d4b602a77b728a49b1837ece2e0ed324"
  }, {
    "url": "icon.svg",
    "revision": "2e1dbc71b525463f1a8950d4c33fa435"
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
    "url": "assets/vendor-react-gOlkdnj1.js",
    "revision": null
  }, {
    "url": "assets/vendor-motion-BuCsX2zL.js",
    "revision": null
  }, {
    "url": "assets/vendor-icons-Cj63bi_S.js",
    "revision": null
  }, {
    "url": "assets/vendor-charts-DsEUCGcC.js",
    "revision": null
  }, {
    "url": "assets/index-CAnYjkT0.css",
    "revision": null
  }, {
    "url": "assets/index-BNRRmhC5.js",
    "revision": null
  }, {
    "url": "assets/ReportsView-DJ-aQ2Un.js",
    "revision": null
  }, {
    "url": "assets/ReceiptSettingsModal-CvYawn0d.js",
    "revision": null
  }, {
    "url": "assets/ReceiptModal-Ct67beP8.js",
    "revision": null
  }, {
    "url": "assets/PurchaseView-VQkQOoyg.js",
    "revision": null
  }, {
    "url": "assets/InventoryView-DgghWZF-.js",
    "revision": null
  }, {
    "url": "assets/GoogleSheetsView-DgERhR9n.js",
    "revision": null
  }, {
    "url": "assets/ExpensesView-CPUZbR5U.js",
    "revision": null
  }, {
    "url": "assets/ExcelUploadView-DRZIppoH.js",
    "revision": null
  }, {
    "url": "assets/EmployeeAttendanceView-BfhEYQGK.js",
    "revision": null
  }, {
    "url": "assets/DepositView-DdGXM8cv.js",
    "revision": null
  }, {
    "url": "assets/CustomerView-DbRHpT3o.js",
    "revision": null
  }, {
    "url": "assets/BackupView-DMPPU8A0.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "1eed242ab2f201ef8439d4d66486ca27"
  }, {
    "url": "icon.svg",
    "revision": "2e1dbc71b525463f1a8950d4c33fa435"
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
