import { Transaction, StoreConfig, Quotation } from '../types';

export const toRupiah = (value: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value);
};

export interface SuratJalanPrintOptions {
  paperSize?: '58mm' | '80mm' | 'A4';
  hidePrice?: boolean;
  vehicleNumber?: string;
  driverName?: string;
  customerAddress?: string;
  deliveryNotes?: string;
  recipientName?: string;
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent || '');
}

/**
 * Universal print trigger optimized for both Desktop and Android (Chrome / PWA / Capacitor WebView).
 * Avoids broken popups on Android & iFrames and preserves the print frame until onafterprint completes.
 */
export function triggerHtmlPrint(contentHtml: string, _documentTitle: string = 'Cetak_TB_ERINA'): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;

  const isInIframe = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  // On desktop non-iframe browsers, try popup first for dedicated preview window
  if (!isAndroidDevice() && !isInIframe) {
    try {
      const printWindow = window.open('', '_blank', 'width=820,height=680');
      if (printWindow && printWindow.document) {
        printWindow.document.open();
        printWindow.document.write(contentHtml);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          try {
            printWindow.print();
          } catch {
            // ignore
          }
        }, 350);
        return true;
      }
    } catch {
      // Fallback to iframe
    }
  }

  // Android-compatible & iFrame-safe hidden iframe printing
  try {
    const existing = document.getElementById('erina-print-iframe');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }

    const iframe = document.createElement('iframe');
    iframe.id = 'erina-print-iframe';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.opacity = '0.01';
    iframe.style.pointerEvents = 'none';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (!doc) return false;

    doc.open();
    doc.write(contentHtml);
    doc.close();

    const cleanup = () => {
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1500);
    };

    const win = iframe.contentWindow;
    if (win) {
      win.onafterprint = cleanup;
      setTimeout(() => {
        try {
          win.focus();
          win.print();
        } catch {
          // ignore
        }
      }, 400);
      // Generous fallback cleanup (Android print spooler stays open asynchronously)
      setTimeout(cleanup, 60000);
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

/**
 * CETAK SURAT JALAN PENGIRIMAN KHUSUS KERTAS STRUK THERMAL (58mm / 80mm)
 * Didesain khusus muat rapi di printer kasir mini, lengkap dengan checklist muatan & tanda tangan.
 */
export function printSuratJalanThermal(
  transaction: Transaction,
  config: StoreConfig,
  options?: SuratJalanPrintOptions
) {
  const paperSize = options?.paperSize || config.suratJalanPaperSize || config.receiptPaperSize || '80mm';
  const is58 = paperSize === '58mm';
  const paperWidth = is58 ? '52mm' : '74mm';
  const fontSize = is58 ? '9px' : '10.5px';
  const logoMaxW = config.logoSize === 'sm' ? '110px' : config.logoSize === 'lg' ? '180px' : '140px';

  const dateFormatted = new Date(transaction.date).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const vehicleNum = options?.vehicleNumber || transaction.vehicleNumber || '..................';
  const driver = options?.driverName || transaction.driverName || '..................';
  const recipient = options?.recipientName || transaction.customerName;
  const address = options?.customerAddress || transaction.customerAddress || 'Ambil Toko / Lokasi Proyek';
  const notes = options?.deliveryNotes || transaction.notes || config.suratJalanNotes || 'Periksa kondisi & jumlah barang sebelum armada pergi.';
  const hidePrice = options?.hidePrice ?? config.hidePriceOnSuratJalan ?? false;

  const totalItemCount = transaction.items.length;
  const totalVolume = transaction.items.reduce((acc, it) => acc + it.quantity, 0);
  const shippingFee = transaction.shippingFee || 0;
  const unloadingFee = transaction.unloadingFee || 0;
  const extraFee = transaction.extraDeliveryFee || 0;
  const hasDeliveryFees = shippingFee > 0 || unloadingFee > 0 || extraFee > 0;
  const itemsSubtotal = transaction.items.reduce((acc, it) => acc + it.total, 0);

  const sjNumber = transaction.invoiceNumber.startsWith('INV-')
    ? transaction.invoiceNumber.replace('INV-', 'SJ-')
    : `SJ-${transaction.invoiceNumber}`;

  const html = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>${sjNumber}_SuratJalan_Thermal</title>
      <style>
        @page {
          size: ${paperSize} auto;
          margin: 0;
        }
        body {
          font-family: 'Courier New', Courier, monospace;
          width: ${paperWidth};
          padding: ${is58 ? '2mm 1mm' : '3mm 2mm'};
          margin: 0 auto;
          font-size: ${fontSize};
          line-height: 1.25;
          color: #000;
          background-color: #fff;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .bold { font-weight: bold; }
        .uppercase { text-transform: uppercase; }
        .title { 
          font-size: ${is58 ? '11px' : '13px'}; 
          font-weight: 900; 
          letter-spacing: 0.5px;
          margin: 1.5mm 0 0.5mm 0;
        }
        .subtitle {
          font-size: ${is58 ? '8.5px' : '9.5px'};
          font-weight: bold;
          margin-bottom: 1.5mm;
        }
        .store-name { 
          font-size: ${is58 ? '13px' : '15px'}; 
          font-weight: 900; 
          margin-bottom: 0.5mm; 
        }
        .store-desc {
          font-size: ${is58 ? '8px' : '9px'};
          color: #222;
        }
        .divider { 
          border-top: 1px dashed #000; 
          margin: 1.5mm 0; 
        }
        .double-divider { 
          border-top: 2px solid #000; 
          margin: 2mm 0; 
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.8mm;
        }
        .info-label {
          font-weight: bold;
          width: 38%;
          flex-shrink: 0;
        }
        .info-value {
          width: 62%;
          text-align: right;
          word-break: break-word;
        }
        .info-block {
          margin-bottom: 1.2mm;
        }
        .item-box {
          margin-bottom: 2mm;
          padding-bottom: 1mm;
          border-bottom: 1px dotted #555;
        }
        .item-title {
          font-weight: bold;
          font-size: ${is58 ? '9.5px' : '11px'};
          word-break: break-word;
        }
        .item-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 0.5mm;
          font-size: ${is58 ? '8.5px' : '9.5px'};
        }
        .chk-box {
          display: inline-block;
          border: 1px solid #000;
          width: 9px;
          height: 9px;
          margin-right: 2px;
          vertical-align: middle;
        }
        .chk-label {
          font-size: ${is58 ? '8px' : '8.5px'};
          font-weight: bold;
          margin-left: 2px;
        }
        .sign-table {
          width: 100%;
          margin-top: 2.5mm;
          border-collapse: collapse;
          text-align: center;
          font-size: ${is58 ? '8px' : '9px'};
        }
        .sign-table td {
          vertical-align: top;
          padding: 1mm 0;
          width: 50%;
        }
        .sign-line {
          margin-top: 9mm;
          font-weight: bold;
        }
        .terms-box {
          font-size: ${is58 ? '7.5px' : '8.5px'};
          margin-top: 2.5mm;
          line-height: 1.2;
          text-align: justify;
        }
        .logo-img {
          max-width: ${logoMaxW};
          max-height: 48px;
          margin: 0 auto 1.5mm auto;
          display: block;
          object-contain: contain;
        }
      </style>
    </head>
    <body>
      <div class="text-center">
        ${config.showLogoOnReceipt && config.logoUrl ? `<img src="${config.logoUrl}" class="logo-img" alt="Logo" />` : ''}
        <div class="store-name">${config.name}</div>
        <div class="store-desc">${config.receiptSlogan || 'Pusat Bahan Bangunan & Material Konstruksi'}</div>
        <div class="store-desc">${config.address}</div>
        <div class="store-desc">Telp/WA: ${config.phone}</div>
      </div>

      <div class="double-divider"></div>

      <div class="text-center">
        <div class="title uppercase">SURAT JALAN PENGIRIMAN</div>
        <div class="subtitle">(BUKTI SERAH TERIMA MUATAN)</div>
      </div>

      <div class="divider"></div>

      <!-- Dokumen Data -->
      <div class="info-block">
        <div class="info-row">
          <span class="info-label">No. Surat Jalan:</span>
          <span class="info-value bold">${sjNumber}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Ref. Faktur:</span>
          <span class="info-value">${transaction.invoiceNumber}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Waktu Kirim:</span>
          <span class="info-value">${dateFormatted}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Status Bayar:</span>
          <span class="info-value bold">${transaction.paymentMethod === 'Piutang' ? 'TEMPO / PIUTANG' : 'LUNAS (' + transaction.paymentMethod + ')'}</span>
        </div>
      </div>

      <div class="divider"></div>

      <!-- Data Penerima & Tujuan -->
      <div class="info-block">
        <div class="bold uppercase" style="font-size: ${is58 ? '8.5px' : '9.5px'}; margin-bottom: 0.5mm;">TUJUAN PENGIRIMAN:</div>
        <div class="info-row">
          <span class="info-label">Penerima:</span>
          <span class="info-value bold">${recipient}</span>
        </div>
        ${transaction.customerPhone ? `
        <div class="info-row">
          <span class="info-label">No. HP/WA:</span>
          <span class="info-value">${transaction.customerPhone}</span>
        </div>` : ''}
        <div style="margin-top: 0.5mm;">
          <span class="bold">Alamat Proyek/Kirim:</span><br />
          ${transaction.deliveryLocationName ? `<span class="bold" style="font-size: ${is58 ? '8.5px' : '9.5px'};">[${transaction.deliveryLocationName}] </span>` : ''}
          <span style="font-size: ${is58 ? '8.5px' : '9.5px'};">${address}</span>
        </div>
        ${(transaction.deliveryZoneName || typeof transaction.deliveryDistanceKm === 'number') ? `
        <div class="info-row" style="margin-top: 0.5mm;">
          <span class="info-label">Zona / Jarak:</span>
          <span class="info-value bold">${transaction.deliveryZoneName || '-'} ${typeof transaction.deliveryDistanceKm === 'number' ? `(${transaction.deliveryDistanceKm} km)` : ''}</span>
        </div>` : ''}
      </div>

      <div class="divider"></div>

      <!-- Data Armada & Sopir -->
      <div class="info-block">
        <div class="bold uppercase" style="font-size: ${is58 ? '8.5px' : '9.5px'}; margin-bottom: 0.5mm;">ARMADA & PENGANTAR:</div>
        <div class="info-row">
          <span class="info-label">No. Polisi Plat:</span>
          <span class="info-value bold">${vehicleNum}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Sopir / Kurir:</span>
          <span class="info-value bold">${driver}</span>
        </div>
        ${notes ? `
        <div style="margin-top: 0.5mm;">
          <span class="bold">Catatan Khusus:</span><br />
          <span style="font-size: ${is58 ? '8px' : '9px'};">${notes}</span>
        </div>` : ''}
      </div>

      <div class="double-divider"></div>

      <!-- DAFTAR MATERIAL YANG DIMUAT -->
      <div class="bold uppercase text-center" style="letter-spacing: 0.5px; margin-bottom: 1.5mm;">
        DAFTAR MATERIAL DIMUAT:
      </div>

      ${transaction.items.map((item, idx) => `
        <div class="item-box">
          <div class="item-title">${idx + 1}. ${item.name}</div>
          <div class="item-meta">
            <span class="bold" style="font-size: ${is58 ? '10px' : '11px'};">
              Jumlah: ${item.quantity} ${item.unit}
            </span>
            <span>
              <span class="chk-box"></span><span class="chk-label">Muat</span> &nbsp;
              <span class="chk-box"></span><span class="chk-label">Terima</span>
            </span>
          </div>
          ${!hidePrice ? `
            <div class="info-row" style="font-size: ${is58 ? '8px' : '8.5px'}; color: #333; margin-top: 0.5mm;">
              <span>@ ${toRupiah(item.sellingPrice).replace('Rp', '')}</span>
              <span class="bold">Subtotal: ${toRupiah(item.total)}</span>
            </div>
          ` : ''}
        </div>
      `).join('')}

      <div class="divider"></div>

      <!-- Total Muatan Ringkasan -->
      <div class="info-row bold">
        <span>TOTAL MACAM BARANG:</span>
        <span>${totalItemCount} Macam Material</span>
      </div>
      <div class="info-row bold">
        <span>TOTAL VOLUME FISIK:</span>
        <span>${totalVolume} Unit / Kuantitas</span>
      </div>
      ${!hidePrice ? `
      ${hasDeliveryFees ? `
      <div class="info-row" style="font-size: ${is58 ? '8.5px' : '9.5px'}; margin-top: 1mm;">
        <span>Subtotal Barang:</span>
        <span>${toRupiah(itemsSubtotal)}</span>
      </div>` : ''}
      ${shippingFee > 0 ? `
      <div class="info-row" style="font-size: ${is58 ? '8.5px' : '9.5px'};">
        <span>Ongkos Kirim:</span>
        <span>${toRupiah(shippingFee)}</span>
      </div>` : ''}
      ${unloadingFee > 0 ? `
      <div class="info-row" style="font-size: ${is58 ? '8.5px' : '9.5px'};">
        <span>Biaya Bongkar:</span>
        <span>${toRupiah(unloadingFee)}</span>
      </div>` : ''}
      ${extraFee > 0 ? `
      <div class="info-row" style="font-size: ${is58 ? '8.5px' : '9.5px'};">
        <span>Biaya Tambahan Kirim:</span>
        <span>${toRupiah(extraFee)}</span>
      </div>` : ''}
      <div class="info-row bold" style="font-size: ${is58 ? '10px' : '11px'}; margin-top: 1mm;">
        <span>TOTAL NILAI MUATAN:</span>
        <span>${toRupiah(transaction.totalRevenue)}</span>
      </div>
      ` : ''}

      <div class="divider"></div>

      <!-- Area Tanda Tangan Ringkas Kertas Struk -->
      <table class="sign-table">
        <tr>
          <td>
            <div>Penerima Proyek,</div>
            <div class="sign-line">(....................)</div>
          </td>
          <td>
            <div>Sopir / Pengantar,</div>
            <div class="sign-line">${driver !== '..................' ? driver : '(....................)'}</div>
          </td>
        </tr>
        <tr>
          <td colspan="2" style="padding-top: 2.5mm;">
            <div>Petugas Pengawas Muat (Checker),</div>
            <div class="sign-line">Admin ${config.name || 'Bangunan POS'}</div>
          </td>
        </tr>
      </table>

      <div class="divider"></div>

      <!-- Syarat & Ketentuan Pengiriman -->
      <div class="terms-box">
        <strong>Penting:</strong><br />
        1. Harap hitung & periksa fisik material saat diturunkan.<br />
        2. Komplain kekurangan / kerusakan tidak berlaku setelah armada meninggalkan lokasi.<br />
        3. Tanda tangan di atas merupakan bukti sah penerimaan barang dalam kondisi baik dan lengkap.
      </div>

      <div class="divider"></div>
      <div class="text-center" style="font-size: ${is58 ? '7.5px' : '8.5px'}; color: #444; margin-top: 1.5mm;">
        *** Terima Kasih atas Kepercayaan Anda ***<br />
        ${config.name || 'Bangunan POS'} - Cepat, Kuat, & Terpercaya
      </div>
    </body>
    </html>
  `;

  return triggerHtmlPrint(html, `${sjNumber}_SuratJalan_Thermal`);
}

/**
 * CETAK SURAT JALAN FORMAL (KERTAS A4 / KUARTO)
 * Cocok untuk arsip kantor atau dokumen kontrak formal pengiriman proyek besar.
 */
export function printSuratJalanA4(
  transaction: Transaction,
  config: StoreConfig,
  options?: SuratJalanPrintOptions
) {
  const dateFormatted = new Date(transaction.date).toLocaleString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const vehicleNum = options?.vehicleNumber || transaction.vehicleNumber || '................................';
  const driver = options?.driverName || transaction.driverName || '................................';
  const recipient = options?.recipientName || transaction.customerName;
  const address = options?.customerAddress || transaction.customerAddress || 'Ambil di Toko / Alamat Proyek';
  const notes = options?.deliveryNotes || transaction.notes || config.suratJalanNotes || 'Harap bongkar muat hati-hati dan letakkan di tempat yang terlindung dari hujan.';
  const hidePrice = options?.hidePrice ?? config.hidePriceOnSuratJalan ?? false;
  const shippingFee = transaction.shippingFee || 0;
  const unloadingFee = transaction.unloadingFee || 0;
  const extraFee = transaction.extraDeliveryFee || 0;
  const itemsSubtotal = transaction.items.reduce((acc, it) => acc + it.total, 0);

  const sjNumber = transaction.invoiceNumber.startsWith('INV-')
    ? transaction.invoiceNumber.replace('INV-', 'SJ-')
    : `SJ-${transaction.invoiceNumber}`;

  const html = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>${sjNumber}_SuratJalan_A4</title>
      <style>
        @page {
          size: A4 portrait;
          margin: 15mm 15mm 15mm 15mm;
        }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          color: #111;
          background-color: #fff;
          font-size: 13px;
          line-height: 1.4;
          margin: 0;
          padding: 0;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .bold { font-weight: bold; }
        .header-container { 
          display: flex; 
          justify-content: space-between; 
          align-items: flex-start; 
          border-bottom: 2.5px solid #111; 
          padding-bottom: 12px; 
          margin-bottom: 16px; 
        }
        .store-info { max-width: 60%; }
        .store-name { font-size: 22px; font-weight: 900; color: #0f172a; margin-bottom: 3px; }
        .store-meta { font-size: 12px; color: #475569; line-height: 1.35; }
        .doc-title { text-align: right; }
        .doc-title h2 { 
          margin: 0; 
          font-size: 20px; 
          text-transform: uppercase; 
          letter-spacing: 1px; 
          color: #0f172a; 
          font-weight: 900; 
        }
        .doc-badge {
          display: inline-block;
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: bold;
          margin-top: 4px;
        }
        .info-grid { 
          display: grid; 
          grid-template-columns: 1fr 1fr; 
          gap: 16px; 
          margin-bottom: 18px; 
        }
        .info-box { 
          border: 1px solid #cbd5e1; 
          padding: 12px; 
          border-radius: 6px; 
          background-color: #f8fafc; 
        }
        .info-title { 
          font-weight: bold; 
          margin-bottom: 6px; 
          border-bottom: 1px solid #e2e8f0; 
          padding-bottom: 4px; 
          font-size: 11px; 
          color: #475569; 
          text-transform: uppercase; 
          letter-spacing: 0.5px; 
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin-bottom: 20px; 
        }
        th, td { 
          border: 1px solid #334155; 
          padding: 8px 10px; 
          text-align: left; 
          font-size: 12.5px; 
        }
        th { 
          background-color: #f1f5f9; 
          font-weight: 800; 
          text-transform: uppercase; 
          font-size: 11px; 
          letter-spacing: 0.5px; 
        }
        .signature-section { 
          display: grid; 
          grid-template-columns: 1fr 1fr 1fr 1fr; 
          gap: 12px; 
          text-align: center; 
          margin-top: 25px; 
        }
        .signature-box { 
          height: 110px; 
          display: flex; 
          flex-direction: column; 
          justify-content: space-between; 
          border: 1px dashed #94a3b8; 
          padding: 8px; 
          border-radius: 6px; 
          background: #fafafa; 
        }
        .footer-note { 
          font-size: 11px; 
          color: #64748b; 
          margin-top: 20px; 
          border-top: 1px dashed #cbd5e1; 
          padding-top: 10px; 
          line-height: 1.4; 
        }
        .logo-header { 
          max-height: 55px; 
          max-width: 180px; 
          margin-bottom: 5px; 
        }
        .chk-square {
          display: inline-block;
          width: 12px;
          height: 12px;
          border: 1.5px solid #000;
          margin-right: 3px;
          vertical-align: middle;
        }
      </style>
    </head>
    <body>
      <div class="header-container">
        <div class="store-info">
          ${config.showLogoOnReceipt && config.logoUrl ? `<img src="${config.logoUrl}" class="logo-header" alt="Logo Toko" />` : ''}
          <div class="store-name">${config.name}</div>
          <div class="store-meta">${config.receiptSlogan || 'Pusat Bahan Bangunan & Material Konstruksi Terpercaya'}</div>
          <div class="store-meta">${config.address} | Telp/WA: ${config.phone}</div>
        </div>
        <div class="doc-title">
          <h2>Surat Jalan Pengiriman</h2>
          <div class="bold" style="font-size: 14px; margin-top: 4px; font-family: monospace;">No. ${sjNumber}</div>
          <div class="doc-badge">Faktur: ${transaction.invoiceNumber}</div>
        </div>
      </div>

      <div class="info-grid">
        <div class="info-box">
          <div class="info-title">Penerima & Lokasi Tujuan Proyek</div>
          <div class="bold" style="font-size: 14px; color:#0f172a;">${recipient}</div>
          <div style="margin-top:2px;">Telp/HP: <span class="bold">${transaction.customerPhone || '-'}</span></div>
          ${transaction.deliveryLocationName ? `<div style="margin-top:2px;">Lokasi: <span class="bold">${transaction.deliveryLocationName}</span></div>` : ''}
          <div style="margin-top:2px;">Alamat: <span>${address}</span></div>
          ${(transaction.deliveryZoneName || typeof transaction.deliveryDistanceKm === 'number') ? `
          <div style="margin-top:2px;">Zona / Jarak: <span class="bold">${transaction.deliveryZoneName || '-'} ${typeof transaction.deliveryDistanceKm === 'number' ? `(${transaction.deliveryDistanceKm} km)` : ''}</span></div>` : ''}
          <div style="margin-top:4px; font-size:11px;">
            Status Pembayaran: <span class="bold" style="color: ${transaction.paymentMethod === 'Piutang' ? '#b91c1c' : '#15803d'};">
              ${transaction.paymentMethod === 'Piutang' ? 'TEMPO / PIUTANG' : 'LUNAS (' + transaction.paymentMethod + ')'}
            </span>
          </div>
        </div>

        <div class="info-box">
          <div class="info-title">Armada & Logistik Pengiriman</div>
          <div>Tanggal Kirim: <span class="bold">${dateFormatted}</span></div>
          <div>No. Polisi Armada: <span class="bold font-mono">${vehicleNum}</span></div>
          <div>Nama Sopir / Driver: <span class="bold">${driver}</span></div>
          <div style="margin-top:3px; font-size:11.5px; color:#334155;">
            Catatan: <em>${notes}</em>
          </div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 5%;" class="text-center">No</th>
            <th style="width: 14%;">Kode</th>
            <th>Nama Material / Spesifikasi Barang</th>
            <th style="width: 13%;" class="text-center">Jumlah</th>
            <th style="width: 10%;" class="text-center">Satuan</th>
            <th style="width: 18%;" class="text-center">Cek Fisik</th>
            ${!hidePrice ? '<th style="width: 15%;" class="text-right">Total Nilai</th>' : ''}
          </tr>
        </thead>
        <tbody>
          ${transaction.items.map((item, index) => `
            <tr>
              <td class="text-center">${index + 1}</td>
              <td style="font-family:monospace; font-size:11px;">${item.materialId}</td>
              <td><strong style="font-size:13px;">${item.name}</strong></td>
              <td class="text-center bold" style="font-size: 14px;">${item.quantity}</td>
              <td class="text-center">${item.unit}</td>
              <td class="text-center" style="font-size:11px;">
                <span class="chk-square"></span> Muat &nbsp; <span class="chk-square"></span> Terima
              </td>
              ${!hidePrice ? `<td class="text-right bold font-mono">${toRupiah(item.total)}</td>` : ''}
            </tr>
          `).join('')}
        </tbody>
      </table>

      ${!hidePrice ? `
      <div style="display:flex; justify-content:flex-end; margin-top:-10px; margin-bottom:15px;">
        <div style="width:320px; border:1px solid #334155; padding:8px 12px; border-radius:4px; background:#f8fafc; font-size:12px;">
          ${(shippingFee > 0 || unloadingFee > 0 || extraFee > 0) ? `
          <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
            <span>Subtotal Barang:</span>
            <span class="font-mono">${toRupiah(itemsSubtotal)}</span>
          </div>` : ''}
          ${shippingFee > 0 ? `
          <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
            <span>Ongkos Kirim:</span>
            <span class="font-mono">${toRupiah(shippingFee)}</span>
          </div>` : ''}
          ${unloadingFee > 0 ? `
          <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
            <span>Biaya Bongkar:</span>
            <span class="font-mono">${toRupiah(unloadingFee)}</span>
          </div>` : ''}
          ${extraFee > 0 ? `
          <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
            <span>Biaya Tambahan Kirim:</span>
            <span class="font-mono">${toRupiah(extraFee)}</span>
          </div>` : ''}
          <div style="display:flex; justify-content:space-between; font-weight:bold; font-size:13px; border-top:${(shippingFee > 0 || unloadingFee > 0 || extraFee > 0) ? '1px solid #cbd5e1; padding-top:4px;' : 'none'}">
            <span>TOTAL NILAI MUATAN:</span>
            <span class="font-mono">${toRupiah(transaction.totalRevenue)}</span>
          </div>
        </div>
      </div>
      ` : ''}

      <div class="signature-section">
        <div class="signature-box">
          <span class="bold">Penerima / Mandor,</span>
          <span style="font-size:10px; color:#64748b;">(Tanda tangan & Nama Jelas)</span>
          <span class="bold">................................</span>
        </div>
        <div class="signature-box">
          <span class="bold">Sopir / Pengirim,</span>
          <span style="font-size:10px; color:#64748b;">(Tanda tangan & Nama Jelas)</span>
          <span class="bold">${driver !== '................................' ? driver : '................................'}</span>
        </div>
        <div class="signature-box">
          <span class="bold">Petugas Gudang / Checker,</span>
          <span style="font-size:10px; color:#64748b;">(Pemuatan Barang)</span>
          <span class="bold">................................</span>
        </div>
        <div class="signature-box">
          <span class="bold">Hormat Kami,</span>
          <span style="font-size:10px; color:#64748b;">Admin ${config.name || 'Bangunan POS'}</span>
          <span class="bold">................................</span>
        </div>
      </div>

      <div class="footer-note">
        <strong>Ketentuan Pengiriman Toko Bahan Bangunan ${config.name}:</strong><br />
        1. Barang wajib diperiksa bersama sebelum armada meninggalkan lokasi tujuan.<br />
        2. Segala bentuk komplain kekurangan, salah ukuran, atau kerusakan fisik material tidak dilayani setelah tanda tangan serah terima.<br />
        3. Surat jalan ini sah sebagai bukti serah terima barang resmi dari Toko Bangunan ${config.name}.
      </div>
    </body>
    </html>
  `;

  return triggerHtmlPrint(html, `${sjNumber}_SuratJalan_A4`);
}

/**
 * CETAK STRUK PEMBELIAN KASIR (THERMAL RECEIPT)
 */
export function printReceiptThermal(
  transaction: Transaction,
  config: StoreConfig
) {
  const is58 = config.receiptPaperSize === '58mm';
  const isA4 = config.receiptPaperSize === 'A4';
  const paperWidth = is58 ? '52mm' : isA4 ? '180mm' : '74mm';
  const fontSize = is58 ? '9.5px' : isA4 ? '12px' : '11px';
  const logoMaxW = config.logoSize === 'sm' ? '120px' : config.logoSize === 'lg' ? '190px' : '150px';

  const dateFormatted = new Date(transaction.date).toLocaleString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const contentHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Struk_${transaction.invoiceNumber}</title>
      <style>
        @page { 
          size: ${isA4 ? 'A4 portrait' : `${config.receiptPaperSize || '80mm'} auto`}; 
          margin: ${isA4 ? '15mm' : '0'}; 
        }
        body {
          font-family: 'Courier New', Courier, monospace;
          width: ${paperWidth};
          padding: ${isA4 ? '0' : '3mm'};
          margin: 0 auto;
          font-size: ${fontSize};
          color: #000;
          background-color: #fff;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .bold { font-weight: bold; }
        .header { margin-bottom: 3mm; text-align: center; }
        .store-name { font-size: ${is58 ? '13px' : '16px'}; font-weight: bold; margin-bottom: 1px; }
        .divider { border-top: 1px dashed #000; margin: 2mm 0; }
        .double-divider { border-top: 2px double #000; margin: 2mm 0; }
        .item-row { margin-bottom: 1.5mm; }
        .item-name { word-break: break-all; }
        .item-details { display: flex; justify-content: space-between; padding-left: 2mm; }
        .flex-between { display: flex; justify-content: space-between; }
        .footer { margin-top: 5mm; text-align: center; font-size: ${is58 ? '8.5px' : '10px'}; }
        .logo-img { 
          max-width: ${logoMaxW}; 
          max-height: 50px; 
          margin: 0 auto 2.5mm auto; 
          display: block; 
        }
      </style>
    </head>
    <body>
      <div class="header">
        ${config.showLogoOnReceipt && config.logoUrl ? `<img src="${config.logoUrl}" class="logo-img" alt="Logo Toko" />` : ''}
        <div class="store-name">${config.name}</div>
        ${config.receiptSlogan ? `<div style="font-size: ${is58 ? '8.5px' : '10px'}; font-style: italic; margin-bottom: 2px;">${config.receiptSlogan}</div>` : ''}
        <div>${config.address}</div>
        <div>Telp/WA: ${config.phone}</div>
      </div>
      
      <div class="divider"></div>
      
      <div>No: ${transaction.invoiceNumber}</div>
      <div>Tgl: ${dateFormatted}</div>
      ${config.showCashierName !== false ? `<div>Kasir: Admin ${config.name || 'Bangunan POS'}</div>` : ''}
      <div>Pelanggan: ${transaction.customerName}</div>
      ${config.showCustomerPhone !== false && transaction.customerPhone ? `<div>Telp: ${transaction.customerPhone}</div>` : ''}
      ${transaction.isDelivered ? `
        ${transaction.deliveryLocationName ? `<div>Lokasi: ${transaction.deliveryLocationName}</div>` : ''}
        ${(transaction.deliveryZoneName || typeof transaction.deliveryDistanceKm === 'number') ? `<div>Zona/Jarak: ${transaction.deliveryZoneName || '-'} ${typeof transaction.deliveryDistanceKm === 'number' ? `(${transaction.deliveryDistanceKm} km)` : ''}</div>` : ''}
      ` : ''}
      ${transaction.paymentMethod === 'Piutang' ? `<div class="bold" style="color:red;">METODE: PIUTANG (TEMPO BELUM LUNAS)</div>` : `<div>Metode: ${transaction.paymentMethod}</div>`}
      
      <div class="double-divider"></div>
      
      <div class="bold" style="margin-bottom: 2mm;">DAFTAR MATERIAL:</div>
      ${transaction.items.map(item => `
        <div class="item-row">
          <div class="item-name bold">${item.name}</div>
          <div class="item-details">
            <span>${item.quantity} ${item.unit} x ${toRupiah(item.sellingPrice)}</span>
            <span class="text-right bold">${toRupiah(item.total)}</span>
          </div>
          ${item.normalPrice && item.normalPrice !== item.sellingPrice ? `
            <div class="item-details" style="font-size: 9px; color: #444;">
              <span>Harga Normal: ${toRupiah(item.normalPrice)}</span>
              <span>${item.adjustmentValueLabel || ''}</span>
            </div>
          ` : ''}
          ${item.discount > 0 ? `
            <div class="item-details" style="font-style: italic; font-size: 9.5px;">
              <span>Potongan harga:</span>
              <span>-${toRupiah(item.discount)}</span>
            </div>
          ` : ''}
        </div>
      `).join('')}
      
      <div class="divider"></div>

      ${(transaction.shippingFee || 0) > 0 || (transaction.unloadingFee || 0) > 0 || (transaction.extraDeliveryFee || 0) > 0 ? `
        <div class="flex-between">
          <span>Subtotal Barang:</span>
          <span>${toRupiah(transaction.items.reduce((s, it) => s + it.total, 0))}</span>
        </div>
        ${(transaction.shippingFee || 0) > 0 ? `
        <div class="flex-between">
          <span>Ongkos Kirim:</span>
          <span>${toRupiah(transaction.shippingFee || 0)}</span>
        </div>` : ''}
        ${(transaction.unloadingFee || 0) > 0 ? `
        <div class="flex-between">
          <span>Biaya Bongkar:</span>
          <span>${toRupiah(transaction.unloadingFee || 0)}</span>
        </div>` : ''}
        ${(transaction.extraDeliveryFee || 0) > 0 ? `
        <div class="flex-between">
          <span>Biaya Tambahan:</span>
          <span>${toRupiah(transaction.extraDeliveryFee || 0)}</span>
        </div>` : ''}
        <div class="divider"></div>
      ` : ''}
      
      <div class="flex-between bold">
        <span>TOTAL BELANJA:</span>
        <span>${toRupiah(transaction.totalRevenue)}</span>
      </div>
      
      <div class="flex-between">
        <span>Bayar:</span>
        <span>${toRupiah(transaction.amountPaid)}</span>
      </div>
      
      <div class="flex-between">
        <span>${transaction.amountPaid >= transaction.totalRevenue ? 'Kembali:' : 'Sisa Piutang:'}</span>
        <span>${transaction.amountPaid >= transaction.totalRevenue ? toRupiah(transaction.change) : toRupiah(transaction.totalRevenue - transaction.amountPaid)}</span>
      </div>

      ${config.bankAccountInfo ? `
        <div class="divider"></div>
        <div style="font-size: ${is58 ? '8.5px' : '9.5px'}; text-align: center;">
          <div class="bold">Rekening Pembayaran:</div>
          <div>${config.bankAccountInfo}</div>
        </div>
      ` : ''}
      
      <div class="divider"></div>
      
      <div class="footer">
        <p class="bold">TERIMA KASIH</p>
        <p>Atas Kunjungan Anda di ${config.name}</p>
        <p>${config.receiptFooterMsg || 'Barang yang sudah dibeli tidak dapat ditukar/dikembalikan kecuali dengan perjanjian sebelumnya.'}</p>
      </div>
    </body>
    </html>
  `;

  return triggerHtmlPrint(contentHtml, `Struk_${transaction.invoiceNumber}`);
}

function wrapThermalLines(lines: string[], cols: number): string[] {
  const result: string[] = [];
  for (const raw of lines) {
    if (raw.length <= cols) {
      result.push(raw);
      continue;
    }
    let remaining = raw;
    while (remaining.length > cols) {
      let splitAt = remaining.lastIndexOf(' ', cols);
      if (splitAt <= 0) splitAt = cols;
      result.push(remaining.slice(0, splitAt).trimEnd());
      remaining = remaining.slice(splitAt).trimStart();
    }
    if (remaining.length > 0) result.push(remaining);
  }
  return result;
}

/**
 * Format Plain-Text Struk Kasir untuk Printer Thermal Bluetooth Android (58mm = 32 kolom / 80mm = 42 kolom)
 */
export function formatReceiptPlainText(
  transaction: Transaction,
  config: StoreConfig,
  paperSizeOverride?: '58mm' | '80mm' | 'A4'
): string {
  const size = paperSizeOverride || config.receiptPaperSize || '80mm';
  const cols = size === '58mm' ? 32 : 42;
  const line = '-'.repeat(cols);
  const eq = '='.repeat(cols);

  const rowLR = (left: string, right: string) => {
    const gap = Math.max(1, cols - left.length - right.length);
    return `${left}${' '.repeat(gap)}${right}`;
  };

  const dateFormatted = new Date(transaction.date).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const out: string[] = [];
  out.push(config.name.toUpperCase());
  if (config.receiptSlogan) out.push(config.receiptSlogan);
  out.push(config.address);
  out.push(`Telp/WA: ${config.phone}`);
  out.push(eq);
  out.push(`No   : ${transaction.invoiceNumber}`);
  out.push(`Tgl  : ${dateFormatted}`);
  out.push(`Plg  : ${transaction.customerName}`);
  if (transaction.isDelivered) {
    if (transaction.deliveryLocationName) out.push(`Lok  : ${transaction.deliveryLocationName}`);
    if (transaction.deliveryZoneName || typeof transaction.deliveryDistanceKm === 'number') {
      out.push(`Zona : ${transaction.deliveryZoneName || '-'} (${transaction.deliveryDistanceKm ?? 0} km)`);
    }
  }
  out.push(`Bayar: ${transaction.paymentMethod}`);
  out.push(line);

  for (const item of transaction.items) {
    out.push(item.name);
    out.push(rowLR(` ${item.quantity} ${item.unit} x ${toRupiah(item.sellingPrice)}`, toRupiah(item.total)));
    if (item.normalPrice && item.normalPrice !== item.sellingPrice) {
      out.push(`  (Normal ${toRupiah(item.normalPrice)} | ${item.adjustmentValueLabel || ''})`);
    }
    if (item.discount > 0) {
      out.push(rowLR('  Diskon:', `-${toRupiah(item.discount)}`));
    }
  }

  out.push(line);
  const itemsSub = transaction.items.reduce((s, it) => s + it.total, 0);
  const ship = transaction.shippingFee || 0;
  const unload = transaction.unloadingFee || 0;
  const extra = transaction.extraDeliveryFee || 0;
  if (ship > 0 || unload > 0 || extra > 0) {
    out.push(rowLR('Subtotal Barang', toRupiah(itemsSub)));
    if (ship > 0) out.push(rowLR('Ongkos Kirim', toRupiah(ship)));
    if (unload > 0) out.push(rowLR('Biaya Bongkar', toRupiah(unload)));
    if (extra > 0) out.push(rowLR('Biaya Tambahan', toRupiah(extra)));
    out.push(line);
  }

  out.push(rowLR('TOTAL BELANJA', toRupiah(transaction.totalRevenue)));
  out.push(rowLR('Bayar', toRupiah(transaction.amountPaid)));
  out.push(
    transaction.amountPaid >= transaction.totalRevenue
      ? rowLR('Kembali', toRupiah(transaction.change))
      : rowLR('Sisa Piutang', toRupiah(transaction.totalRevenue - transaction.amountPaid))
  );

  if (config.bankAccountInfo) {
    out.push(line);
    out.push(`Rek: ${config.bankAccountInfo}`);
  }
  out.push(eq);
  out.push('TERIMA KASIH');
  if (config.receiptFooterMsg) out.push(config.receiptFooterMsg);

  return wrapThermalLines(out, cols).join('\n');
}

/**
 * Format Plain-Text Surat Jalan untuk Printer Thermal Bluetooth Android (58mm / 80mm) & Share WhatsApp
 */
export function formatSuratJalanPlainText(
  transaction: Transaction,
  config: StoreConfig,
  options?: SuratJalanPrintOptions
): string {
  const size = options?.paperSize || config.suratJalanPaperSize || '80mm';
  const cols = size === '58mm' ? 32 : 42;
  const line = '-'.repeat(cols);
  const eq = '='.repeat(cols);
  const hidePrice = options?.hidePrice ?? config.hidePriceOnSuratJalan ?? false;

  const sjNumber = transaction.invoiceNumber.startsWith('INV-')
    ? transaction.invoiceNumber.replace('INV-', 'SJ-')
    : `SJ-${transaction.invoiceNumber}`;
  const dateFormatted = new Date(transaction.date).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const out: string[] = [];
  out.push(config.name.toUpperCase());
  out.push(`Telp/WA: ${config.phone}`);
  out.push(eq);
  out.push('SURAT JALAN PENGIRIMAN');
  out.push(`No SJ  : ${sjNumber}`);
  out.push(`Faktur : ${transaction.invoiceNumber}`);
  out.push(`Waktu  : ${dateFormatted}`);
  out.push(`Status : ${transaction.paymentMethod === 'Piutang' ? 'TEMPO / PIUTANG' : 'LUNAS (' + transaction.paymentMethod + ')'}`);
  out.push(line);
  out.push(`Penerima: ${options?.recipientName || transaction.customerName}`);
  if (transaction.customerPhone) out.push(`Telp/WA : ${transaction.customerPhone}`);
  if (transaction.deliveryLocationName) out.push(`Lokasi  : ${transaction.deliveryLocationName}`);
  out.push(`Alamat  : ${options?.customerAddress || transaction.customerAddress || 'Ambil Toko'}`);
  if (transaction.deliveryZoneName || typeof transaction.deliveryDistanceKm === 'number') {
    out.push(`Zona    : ${transaction.deliveryZoneName || '-'} (${transaction.deliveryDistanceKm ?? 0} km)`);
  }
  out.push(`Armada  : ${options?.vehicleNumber || transaction.vehicleNumber || '-'}`);
  out.push(`Sopir   : ${options?.driverName || transaction.driverName || '-'}`);
  if (options?.deliveryNotes || transaction.notes) {
    out.push(`Catatan : ${options?.deliveryNotes || transaction.notes}`);
  }
  out.push(eq);
  out.push('DAFTAR MUATAN:');

  transaction.items.forEach((item, idx) => {
    out.push(`${idx + 1}. ${item.name}`);
    out.push(`   Qty: ${item.quantity} ${item.unit} [ ]Muat [ ]Trm`);
    if (!hidePrice) {
      out.push(`   Nilai: ${toRupiah(item.total)}`);
    }
  });

  out.push(line);
  const totalVolume = transaction.items.reduce((acc, it) => acc + it.quantity, 0);
  out.push(`Total Macam : ${transaction.items.length} jenis`);
  out.push(`Total Volume: ${totalVolume} unit`);
  if (!hidePrice) {
    if ((transaction.shippingFee || 0) > 0) out.push(`Ongkir      : ${toRupiah(transaction.shippingFee || 0)}`);
    if ((transaction.unloadingFee || 0) > 0) out.push(`Bongkar     : ${toRupiah(transaction.unloadingFee || 0)}`);
    out.push(`TOTAL NILAI : ${toRupiah(transaction.totalRevenue)}`);
  }
  out.push(eq);
  out.push('Penerima: (______)  Sopir: (______)');
  return wrapThermalLines(out, cols).join('\n');
}

/**
 * Kirim teks thermal langsung ke aplikasi printer Bluetooth Android (RawBT) via deep link intent.
 */
export function printViaRawBT(plainText: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const encoded = encodeURIComponent(plainText);
    window.location.href = `rawbt:${encoded}`;
    return true;
  } catch {
    return false;
  }
}

/**
 * Bagikan teks struk / surat jalan lewat Android Share Sheet atau Clipboard.
 */
export async function shareDocumentText(
  title: string,
  plainText: string
): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text: plainText });
      return 'shared';
    } catch {
      // User cancelled or Web Share unsupported in current context -> fallback to clipboard
    }
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(plainText);
      return 'copied';
    } catch {
      return 'failed';
    }
  }
  return 'failed';
}

/**
 * CETAK SURAT PENAWARAN HARGA CLIENT (FORMAT A4 RESMI TB. ERINA)
 */
export function printQuotationA4(quotation: Quotation, config: StoreConfig): boolean {
  const dateFormatted = new Date(quotation.date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const validFormatted = quotation.validUntil
    ? new Date(`${quotation.validUntil}T00:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '-';

  const html = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Penawaran_${quotation.quotationNumber}</title>
      <style>
        @page { size: A4 portrait; margin: 15mm; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #0f172a; background: #fff; font-size: 12.5px; line-height: 1.45; margin: 0; padding: 0; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #0B4A8B; padding-bottom: 12px; margin-bottom: 16px; }
        .store-name { font-size: 22px; font-weight: 900; color: #0B4A8B; }
        .store-meta { font-size: 11.5px; color: #475569; }
        .doc-title { text-align: right; }
        .doc-title h2 { margin: 0; font-size: 20px; font-weight: 900; color: #0f172a; letter-spacing: 0.5px; }
        .doc-num { font-family: monospace; font-size: 13px; font-weight: 700; margin-top: 4px; color: #0B4A8B; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; background: #f1f5f9; border: 1px solid #cbd5e1; font-size: 10.5px; font-weight: 700; margin-top: 4px; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }
        .box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; background: #f8fafc; }
        .box-title { font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 6px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        th, td { border: 1px solid #cbd5e1; padding: 7px 9px; font-size: 12px; }
        th { background: #0B4A8B; color: #fff; text-transform: uppercase; font-size: 10.5px; letter-spacing: 0.4px; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .font-mono { font-family: monospace; }
        .summary-wrap { display: flex; justify-content: flex-end; margin-bottom: 18px; }
        .summary-box { width: 320px; border: 1px solid #0B4A8B; border-radius: 6px; padding: 10px 12px; background: #f8fafc; }
        .sum-row { display: flex; justify-content: space-between; margin-bottom: 4px; font-size: 12px; }
        .sum-total { display: flex; justify-content: space-between; border-top: 2px solid #0B4A8B; padding-top: 6px; margin-top: 6px; font-weight: 900; font-size: 14px; color: #0B4A8B; }
        .sig-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 28px; text-align: center; }
        .sig-box { border: 1px dashed #94a3b8; border-radius: 6px; padding: 10px; height: 95px; display: flex; flex-direction: column; justify-content: space-between; }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          ${config.showLogoOnReceipt && config.logoUrl ? `<img src="${config.logoUrl}" style="max-height:50px;max-width:170px;margin-bottom:4px;" alt="Logo" />` : ''}
          <div class="store-name">${config.name}</div>
          <div class="store-meta">${config.receiptSlogan || 'Material Siap Kirim Kilat'}</div>
          <div class="store-meta">${config.address}</div>
          <div class="store-meta">Telp/WA: ${config.phone}</div>
        </div>
        <div class="doc-title">
          <h2>SURAT PENAWARAN HARGA</h2>
          <div class="doc-num">No: ${quotation.quotationNumber}</div>
          <div class="badge">Status: ${quotation.status.toUpperCase()}</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="box">
          <div class="box-title">Kepada Yth. Client / Pelanggan</div>
          <div style="font-size:13.5px; font-weight:800;">${quotation.customerName}</div>
          ${quotation.customerPhone ? `<div>Telp/WA: <strong>${quotation.customerPhone}</strong></div>` : ''}
          ${quotation.projectTitle ? `<div>Proyek: <strong>${quotation.projectTitle}</strong></div>` : ''}
          ${quotation.customerAddress ? `<div>Alamat: ${quotation.customerAddress}</div>` : ''}
        </div>
        <div class="box">
          <div class="box-title">Detail Penawaran & Pengiriman</div>
          <div>Tanggal Terbit: <strong>${dateFormatted}</strong></div>
          <div>Berlaku Sampai: <strong>${validFormatted}</strong></div>
          <div>Pengiriman: <strong>${quotation.isDelivered ? `Diantar Armada (${quotation.deliveryDistanceKm ?? 0} km${quotation.deliveryZoneName ? ` · ${quotation.deliveryZoneName}` : ''})` : 'Ambil Sendiri di Toko'}</strong></div>
          ${quotation.deliveryLocationName ? `<div>Lokasi: <strong>${quotation.deliveryLocationName}</strong></div>` : ''}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th class="text-center" style="width:5%;">No</th>
            <th>Nama Material / Barang</th>
            <th class="text-center" style="width:10%;">Qty</th>
            <th class="text-center" style="width:12%;">Satuan</th>
            <th class="text-right" style="width:17%;">Harga Satuan</th>
            <th class="text-right" style="width:14%;">Diskon</th>
            <th class="text-right" style="width:18%;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${quotation.items.map((item, idx) => `
            <tr>
              <td class="text-center">${idx + 1}</td>
              <td>
                <strong>${item.name}</strong>
                ${item.notes ? `<div style="font-size:10.5px;color:#64748b;">${item.notes}</div>` : ''}
              </td>
              <td class="text-center font-mono"><strong>${item.quantity}</strong></td>
              <td class="text-center">${item.unit}</td>
              <td class="text-right font-mono">${toRupiah(item.sellingPrice)}</td>
              <td class="text-right font-mono">${item.discount > 0 ? `-${toRupiah(item.discount)}` : '-'}</td>
              <td class="text-right font-mono"><strong>${toRupiah(item.total)}</strong></td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="summary-wrap">
        <div class="summary-box">
          <div class="sum-row"><span>Subtotal Barang:</span><span class="font-mono">${toRupiah(quotation.subtotal)}</span></div>
          ${quotation.shippingFee > 0 ? `<div class="sum-row"><span>Ongkos Kirim:</span><span class="font-mono">${toRupiah(quotation.shippingFee)}</span></div>` : ''}
          ${quotation.unloadingFee > 0 ? `<div class="sum-row"><span>Biaya Bongkar:</span><span class="font-mono">${toRupiah(quotation.unloadingFee)}</span></div>` : ''}
          ${quotation.extraDiscount > 0 ? `<div class="sum-row" style="color:#dc2626;"><span>Diskon Khusus Penawaran:</span><span class="font-mono">-${toRupiah(quotation.extraDiscount)}</span></div>` : ''}
          <div class="sum-total"><span>TOTAL PENAWARAN:</span><span class="font-mono">${toRupiah(quotation.totalAmount)}</span></div>
        </div>
      </div>

      ${quotation.notes ? `
      <div class="box" style="margin-bottom:14px;">
        <div class="box-title">Syarat, Ketentuan & Catatan</div>
        <div>${quotation.notes}</div>
      </div>` : ''}

      ${config.bankAccountInfo ? `
      <div style="font-size:11.5px;color:#334155;margin-bottom:12px;">
        <strong>Rekening Pembayaran Resmi:</strong> ${config.bankAccountInfo}
      </div>` : ''}

      <div class="sig-grid">
        <div class="sig-box">
          <span>Disetujui Oleh (Client),</span>
          <strong>${quotation.customerName}</strong>
        </div>
        <div class="sig-box">
          <span>Hormat Kami (${config.name}),</span>
          <strong>Admin / Pemilik Toko</strong>
        </div>
      </div>
    </body>
    </html>
  `;

  return triggerHtmlPrint(html, `Penawaran_${quotation.quotationNumber}`);
}

/**
 * Format Plain-Text Penawaran Harga untuk Kirim via WhatsApp / Share Sheet Android
 */
export function formatQuotationPlainText(quotation: Quotation, config: StoreConfig): string {
  const validStr = quotation.validUntil || '-';
  const lines: string[] = [
    `*SURAT PENAWARAN HARGA - ${config.name.toUpperCase()}*`,
    `No. Penawaran: ${quotation.quotationNumber}`,
    `Kepada: ${quotation.customerName}`,
  ];
  if (quotation.projectTitle) lines.push(`Proyek: ${quotation.projectTitle}`);
  lines.push(`Berlaku s/d: ${validStr}`);
  lines.push('--------------------------------');
  quotation.items.forEach((it, idx) => {
    lines.push(`${idx + 1}. ${it.name}`);
    lines.push(`   ${it.quantity} ${it.unit} x ${toRupiah(it.sellingPrice)} = ${toRupiah(it.total)}`);
  });
  lines.push('--------------------------------');
  lines.push(`Subtotal Barang: ${toRupiah(quotation.subtotal)}`);
  if (quotation.shippingFee > 0) lines.push(`Ongkos Kirim: ${toRupiah(quotation.shippingFee)}`);
  if (quotation.unloadingFee > 0) lines.push(`Biaya Bongkar: ${toRupiah(quotation.unloadingFee)}`);
  if (quotation.extraDiscount > 0) lines.push(`Diskon Khusus: -${toRupiah(quotation.extraDiscount)}`);
  lines.push(`*TOTAL PENAWARAN: ${toRupiah(quotation.totalAmount)}*`);
  if (quotation.notes) lines.push(`Catatan: ${quotation.notes}`);
  if (config.bankAccountInfo) lines.push(`Rek: ${config.bankAccountInfo}`);
  return lines.join('\n');
}

