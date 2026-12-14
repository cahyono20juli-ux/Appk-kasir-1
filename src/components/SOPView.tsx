import React, { useEffect, useMemo, useState } from 'react';
import { BookOpenCheck, CheckCircle2, ClipboardList, Printer, ShieldCheck } from 'lucide-react';
import type { Employee } from '../types';

interface SOPViewProps { employees: Employee[]; }
type SopRole = 'kasir' | 'sopir' | 'kernet' | 'gudang';

const SOP_SECTIONS: Record<SopRole, { title: string; subtitle: string; tasks: string[] }> = {
  kasir: { title: 'SOP Kasir', subtitle: 'Pelayanan pelanggan, transaksi, dan pengelolaan uang toko.', tasks: [
    'Hadir dan siap bekerja pukul 07.00 WIB; lakukan check-in sebelum mulai bekerja.',
    'Pastikan aplikasi kasir, printer nota, dan perangkat pembayaran siap digunakan.',
    'Periksa harga, jumlah, satuan, diskon, serta metode pembayaran sebelum transaksi disimpan.',
    'Konfirmasi total belanja kepada pelanggan sebelum menerima pembayaran.',
    'Cetak atau kirim nota dan serahkan bukti transaksi kepada pelanggan.',
    'Catat piutang, uang muka, pengeluaran, dan transaksi khusus sesuai prosedur toko.',
    'Jaga kerahasiaan PIN, akun, dan data pelanggan; jangan meminjamkan akun.',
    'Cocokkan uang kas dengan laporan transaksi saat pergantian shift atau tutup toko.',
    'Laporkan selisih kas, pembatalan, kesalahan transaksi, atau keluhan kepada atasan.',
    'Rapikan meja kasir dan lakukan check-out setelah pekerjaan selesai pukul 16.30 WIB.'
  ]},
  sopir: { title: 'SOP Sopir', subtitle: 'Keselamatan armada dan ketepatan pengiriman barang.', tasks: [
    'Hadir pukul 07.00 WIB dan lakukan check-in sebelum menerima tugas.',
    'Periksa kondisi kendaraan, ban, rem, lampu, bahan bakar, dan kelengkapan surat kendaraan.',
    'Pastikan muatan sesuai surat jalan, aman, seimbang, dan tidak melebihi kapasitas kendaraan.',
    'Konfirmasi alamat, nomor pelanggan, jenis barang, dan urutan pengiriman kepada gudang.',
    'Gunakan kecepatan aman dan patuhi peraturan lalu lintas selama perjalanan.',
    'Jangan mengubah tujuan, mengambil uang, atau menyerahkan barang di luar instruksi tanpa persetujuan.',
    'Minta konfirmasi penerimaan barang dari pelanggan atau penerima yang ditunjuk.',
    'Laporkan keterlambatan, kerusakan, kecelakaan, atau kendala jalan kepada atasan.',
    'Kembalikan dokumen pengiriman dan laporkan kondisi kendaraan setelah tugas selesai.',
    'Parkirkan kendaraan di tempat yang ditentukan dan lakukan check-out pukul 16.30 WIB.'
  ]},
  kernet: { title: 'SOP Kernet / Pemuat', subtitle: 'Pemeriksaan, pemuatan, pembongkaran, dan keselamatan kerja.', tasks: [
    'Hadir pukul 07.00 WIB dan lakukan check-in sebelum menerima pekerjaan.',
    'Gunakan perlengkapan keselamatan kerja yang sesuai, seperti sepatu kerja dan sarung tangan.',
    'Cocokkan jenis, jumlah, ukuran, dan kondisi barang dengan surat jalan.',
    'Periksa barang sebelum dimuat; pisahkan barang rusak dan laporkan kepada kepala gudang.',
    'Susun dan ikat muatan dengan aman agar tidak bergeser atau jatuh selama perjalanan.',
    'Gunakan teknik angkat yang benar dan minta bantuan untuk barang berat atau berukuran besar.',
    'Jaga barang pelanggan saat proses bongkar dan hindari kerusakan properti di lokasi.',
    'Pastikan jumlah barang yang diserahkan sesuai surat jalan dan minta konfirmasi penerimaan.',
    'Bersihkan area kerja, kembalikan alat, dan laporkan kerusakan atau kehilangan.',
    'Lakukan check-out setelah pekerjaan selesai pukul 16.30 WIB.'
  ]},
  gudang: { title: 'SOP Kepala Gudang', subtitle: 'Pengendalian stok, penerimaan barang, dan koordinasi tim gudang.', tasks: [
    'Hadir pukul 07.00 WIB dan lakukan check-in sebelum memulai pemeriksaan gudang.',
    'Periksa kebersihan, keamanan, akses lorong, rak, dan area penyimpanan.',
    'Cocokkan barang masuk dengan nota pembelian, surat jalan pemasok, dan jumlah fisik.',
    'Pastikan setiap barang diberi satuan, lokasi penyimpanan, dan pencatatan stok yang benar.',
    'Atur barang berdasarkan jenis, ukuran, perputaran, dan prinsip barang masuk lebih dahulu dikeluarkan.',
    'Periksa stok minimum dan laporkan kebutuhan pembelian kepada pemilik atau admin.',
    'Siapkan barang keluar berdasarkan nota atau surat jalan yang sudah disetujui.',
    'Lakukan pemeriksaan ulang jumlah dan kondisi barang sebelum diserahkan kepada sopir/kernet.',
    'Catat mutasi, barang rusak, selisih stok, dan hasil stok opname; jangan mengubah data tanpa bukti.',
    'Pastikan gudang terkunci, alat tersimpan, dan area aman sebelum check-out pukul 16.30 WIB.'
  ]}
};

function resolveSopRole(role: string): SopRole {
  const value = role.toLowerCase();
  if (value.includes('kasir')) return 'kasir';
  if (value.includes('sopir') || value.includes('driver')) return 'sopir';
  if (value.includes('kernet') || value.includes('muat') || value.includes('angkut') || value.includes('helper')) return 'kernet';
  return 'gudang';
}

export default function SOPView({ employees }: SOPViewProps) {
  const activeEmployees = useMemo(() => employees.filter(employee => employee.status === 'Aktif'), [employees]);
  const [employeeId, setEmployeeId] = useState(activeEmployees[0]?.id || '');
  const employee = activeEmployees.find(item => item.id === employeeId);
  const roleKey = resolveSopRole(employee?.role || 'Kepala Gudang');
  const sop = SOP_SECTIONS[roleKey];
  const storageKey = employee ? `tberina_sop_ack_${employee.id}_${roleKey}` : '';
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [acknowledged, setAcknowledged] = useState(false);

  useEffect(() => {
    setChecked({});
    setAcknowledged(storageKey ? localStorage.getItem(storageKey) === 'true' : false);
  }, [storageKey]);

  const completedCount = sop.tasks.filter((_, index) => checked[`${roleKey}_${index}`]).length;
  const allDone = completedCount === sop.tasks.length;
  const toggleTask = (index: number) => {
    const key = `${roleKey}_${index}`;
    setChecked(previous => ({ ...previous, [key]: !previous[key] }));
  };
  const confirmRead = () => {
    if (!employee || !allDone) return;
    localStorage.setItem(storageKey, 'true');
    setAcknowledged(true);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-24">
      <div className="rounded-2xl bg-slate-900 text-white p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-300 flex items-center justify-center"><BookOpenCheck className="w-6 h-6" /></div>
          <div>
            <p className="text-xs uppercase tracking-widest text-orange-300 font-bold">TB. ERINA • PEDOMAN KERJA</p>
            <h1 className="text-2xl font-black">SOP Karyawan</h1>
            <p className="text-sm text-slate-300 mt-1">Baca, pahami, dan centang setiap tanggung jawab pekerjaan.</p>
          </div>
        </div>
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <label className="block text-sm font-bold text-slate-700" htmlFor="sop-employee">Pilih karyawan</label>
        <select id="sop-employee" value={employeeId} onChange={event => setEmployeeId(event.target.value)} className="w-full sm:max-w-md rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-800">
          {activeEmployees.length === 0 && <option value="">Belum ada karyawan aktif</option>}
          {activeEmployees.map(item => <option key={item.id} value={item.id}>{item.name} — {item.role}</option>)}
        </select>
        {employee ? <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div><div className="font-bold text-slate-900">{employee.name}</div><div className="text-xs text-slate-500">{employee.role}</div></div>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"><Printer className="w-4 h-4" /> Cetak SOP</button>
        </div> : <p className="text-sm text-slate-500">Tambahkan data karyawan aktif pada menu Absensi & Gaji untuk menggunakan checklist SOP.</p>}
      </div>
      {employee && <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <div className="flex items-start justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-wider text-orange-600">Pedoman jabatan</p><h2 className="text-xl font-black text-slate-900 mt-1">{sop.title}</h2><p className="text-sm text-slate-500 mt-1">{sop.subtitle}</p></div>
            <span className="rounded-xl bg-orange-50 text-orange-700 p-2"><ClipboardList className="w-5 h-5" /></span>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs font-bold text-slate-600 mb-1.5"><span>Checklist dipahami</span><span>{completedCount}/{sop.tasks.length}</span></div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: `${(completedCount / sop.tasks.length) * 100}%` }} /></div>
          </div>
        </div>
        <div className="p-4 sm:p-5 space-y-2">
          {sop.tasks.map((task, index) => {
            const key = `${roleKey}_${index}`;
            return <label key={key} className="flex items-start gap-3 rounded-xl border border-slate-100 p-3.5 hover:bg-slate-50 cursor-pointer">
              <input type="checkbox" checked={!!checked[key]} onChange={() => toggleTask(index)} className="mt-0.5 h-4 w-4 accent-orange-600" />
              <span className="text-sm leading-6 text-slate-700">{task}</span>
            </label>;
          })}
        </div>
        <div className="border-t border-slate-100 bg-slate-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600"><ShieldCheck className="w-4 h-4 text-emerald-600" />{acknowledged ? 'SOP telah dikonfirmasi pada perangkat ini.' : 'Konfirmasi aktif setelah seluruh checklist dicentang.'}</div>
          <button type="button" disabled={!allDone || acknowledged} onClick={confirmRead} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed"><CheckCircle2 className="w-4 h-4" />{acknowledged ? 'Sudah Dipahami' : 'Saya Sudah Membaca & Memahami SOP'}</button>
        </div>
      </section>}
      <p className="text-[11px] leading-5 text-slate-400">Catatan: checklist dan konfirmasi SOP pada versi ini tersimpan di browser/perangkat yang digunakan. Sinkronisasi lintas perangkat memerlukan pengaturan data SOP tersendiri.</p>
    </div>
  );
}
