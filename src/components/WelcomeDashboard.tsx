import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Mail,
  ShieldAlert,
  KeyRound,
  Delete,
  LogIn,
  ArrowLeft,
  WifiOff,
  UserPlus2,
  Lock,
} from 'lucide-react';
import { StoreConfig, Transaction, UserAccount } from '../types';
import { BrandLogo } from './BrandLogo';
import {
  authenticateUserWithPin,
  isUserAccessConfigured,
  resolveGmailUserAccount,
} from '../utils/authSession';
import {
  signInOrRegisterDirectEmail,
  sendDirectEmailPasswordReset,
  signInWithGmailPopup,
} from '../services/firebaseAuthService';
import {
  buildSimpleSalesChartSummary,
  formatCompactRupiah,
} from '../utils/welcomeChartHelpers';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface WelcomeDashboardProps {
  config: StoreConfig;
  users: UserAccount[];
  transactions: Transaction[];
  materialsCount: number;
  onGmailLoginSuccess: (params: {
    firebaseUser: User | null;
    uid: string;
    email: string;
    displayName: string;
    photoUrl?: string;
    resolvedUser: UserAccount;
  }) => void;
  onPinLoginSuccess: (user: UserAccount) => void;
}

function getTimeGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 19) return 'Selamat Sore';
  return 'Selamat Malam';
}

export default function WelcomeDashboard({
  config,
  users,
  transactions,
  materialsCount,
  onGmailLoginSuccess,
  onPinLoginSuccess,
}: WelcomeDashboardProps) {
  const isOnline = useOnlineStatus();
  const [now, setNow] = useState<Date>(() => new Date());
  const [isGmailLoading, setIsGmailLoading] = useState(false);
  const [gmailError, setGmailError] = useState<string | null>(null);

  // Direct Gmail + Password sign-in / account creation (works for any Gmail without Google OAuth verification blocks)
  const [directMode, setDirectMode] = useState<'login' | 'register'>('register');
  const [directName, setDirectName] = useState('');
  const [directEmail, setDirectEmail] = useState('');
  const [directPassword, setDirectPassword] = useState('');
  const [isDirectLoading, setIsDirectLoading] = useState(false);

  // Conditional PIN access only shown if owner already configured & created user access
  const userAccessActive = isUserAccessConfigured(config) && users.length > 0;
  const [showPinAccess, setShowPinAccess] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>(() => users[0]?.id || '');
  const [pin, setPin] = useState('');
  const [pinErrorMsg, setPinErrorMsg] = useState<string | null>(null);

  const selectedUser = users.find((u) => u.id === selectedUserId) || users[0] || null;

  useEffect(() => {
    if (!selectedUser && users[0]) {
      setSelectedUserId(users[0].id);
    }
  }, [users, selectedUser]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const chartSummary = useMemo(
    () => buildSimpleSalesChartSummary(transactions, 7),
    [transactions]
  );

  const handleGmailSignIn = async () => {
    if (isGmailLoading || isDirectLoading) return;
    setIsGmailLoading(true);
    setGmailError(null);

    try {
      const res = await signInWithGmailPopup();
      const resolved = resolveGmailUserAccount({
        users,
        firebaseUid: res.uid,
        email: res.email,
        displayName: res.existingProfile?.displayName || res.displayName,
        roleOverride: res.existingProfile?.role,
        userAccessConfigured: isUserAccessConfigured(config),
      });

      onGmailLoginSuccess({
        firebaseUser: res.firebaseUser,
        uid: res.uid,
        email: res.email,
        displayName: res.displayName,
        photoUrl: res.photoUrl,
        resolvedUser: resolved.user,
      });
    } catch (err) {
      const authErr = err as Error & { suggestDirectEmail?: boolean };
      setGmailError(
        authErr.message ||
          'Gagal masuk via pop-up Google. Gunakan form Alamat Gmail di bawah untuk akses penuh semua akun.'
      );
      if (authErr.suggestDirectEmail) {
        setDirectMode('register');
      }
    } finally {
      setIsGmailLoading(false);
    }
  };

  const handleDirectEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDirectLoading || isGmailLoading) return;

    setIsDirectLoading(true);
    setGmailError(null);

    try {
      const res = await signInOrRegisterDirectEmail({
        mode: directMode,
        email: directEmail,
        password: directPassword,
        displayName: directName,
      });

      const resolved = resolveGmailUserAccount({
        users,
        firebaseUid: res.uid,
        email: res.email,
        displayName: res.existingProfile?.displayName || res.displayName,
        roleOverride: res.existingProfile?.role,
        userAccessConfigured: isUserAccessConfigured(config),
      });

      onGmailLoginSuccess({
        firebaseUser: res.firebaseUser,
        uid: res.uid,
        email: res.email,
        displayName: res.displayName,
        photoUrl: res.photoUrl,
        resolvedUser: resolved.user,
      });
    } catch (err) {
      setGmailError(
        err instanceof Error
          ? err.message
          : 'Gagal memproses akun email. Periksa email dan kata sandi Anda.'
      );
    } finally {
      setIsDirectLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!directEmail.trim()) {
      setGmailError('Masukkan alamat email terlebih dahulu, lalu tekan Lupa Kata Sandi.');
      return;
    }
    setIsDirectLoading(true);
    setGmailError(null);
    try {
      await sendDirectEmailPasswordReset(directEmail);
      setGmailError('Jika email tersebut terdaftar pada sistem Firebase, tautan reset kata sandi telah dikirim. Periksa Kotak Masuk atau Spam.');
    } catch (err) {
      setGmailError(err instanceof Error ? err.message : 'Gagal mengirim tautan reset. Periksa koneksi dan email.');
    } finally {
      setIsDirectLoading(false);
    }
  };

  const attemptPinLogin = (candidatePin: string) => {
    if (!selectedUser) {
      setPinErrorMsg('Pilih akun terlebih dahulu.');
      return;
    }
    const result = authenticateUserWithPin(users, selectedUser.id, candidatePin);
    if ('user' in result) {
      setPinErrorMsg(null);
      setPin('');
      onPinLoginSuccess(result.user);
    } else {
      setPinErrorMsg(result.error);
      setTimeout(() => setPin(''), 450);
    }
  };

  const handleDigitPress = (digit: string) => {
    if (pin.length >= 4) return;
    setPinErrorMsg(null);
    const nextPin = pin + digit;
    setPin(nextPin);
    if (nextPin.length === 4) {
      attemptPinLogin(nextPin);
    }
  };

  const handleBackspace = () => {
    setPinErrorMsg(null);
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClearPin = () => {
    setPinErrorMsg(null);
    setPin('');
  };

  useEffect(() => {
    if (!showPinAccess || !userAccessActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key >= '0' && e.key <= '9') {
        handleDigitPress(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        handleClearPin();
      } else if (e.key === 'Enter' && pin.length === 4) {
        attemptPinLogin(pin);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const formattedDate = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      id="welcome-locked-dashboard"
      className="min-h-screen bg-slate-100 text-slate-900 flex flex-col justify-between p-4 sm:p-6 md:p-8"
    >
      {/* Top Minimal Brand Bar */}
      <header className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl px-5 py-3">
        <BrandLogo
          variant="full"
          size="sm"
          storeName={config.name || 'Bangunan POS'}
          tagline="Material Siap Kirim Kilat"
          customLogoUrl={config.logoUrl}
        />
        <div className="flex items-center gap-3 text-xs text-slate-500 font-medium tabular-nums">
          <span className="hidden sm:inline">{formattedDate}</span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span className="font-mono font-bold text-slate-700">{formattedTime}</span>
          {!isOnline && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-amber-700 font-bold">
                <WifiOff className="w-3.5 h-3.5" />
                <span>Offline</span>
              </span>
            </>
          )}
        </div>
      </header>

      {/* Main Content: Welcome Greeting + Simple Chart + Multi-Account Gmail Login */}
      <main className="max-w-5xl w-full mx-auto my-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Ucapan Selamat Datang & Grafik Simpel */}
        <section className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#184070]">
              {config.name}
            </p>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 text-balance">
              {getTimeGreeting(now)}, Selamat Datang di Bangunan POS
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
              Buat akun atau masuk saat pertama kali membuka aplikasi. Seluruh transaksi, stok material, pengaturan, dan berkas di dalamnya otomatis tersinkron ke akun awal Anda.
            </p>
          </div>

          {/* Simple SVG Sales Chart */}
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Grafik Simpel Penjualan (Data Lokal)
              </h2>
              <span className="text-xs font-mono font-bold text-slate-700 tabular-nums">
                {chartSummary.points.length} hari tercatat
              </span>
            </div>

            {chartSummary.points.length > 0 ? (
              <div className="border border-slate-200/80 rounded-2xl p-4 bg-slate-50/50">
                <div className="h-40 flex items-end justify-between gap-2 sm:gap-3 pt-4">
                  {chartSummary.points.map((point) => (
                    <div
                      key={point.dateKey}
                      className="flex-1 flex flex-col items-center justify-end h-full gap-1.5 min-w-0"
                    >
                      <span className="text-[10px] font-mono font-bold text-slate-600 tabular-nums truncate max-w-full">
                        {formatCompactRupiah(point.revenue)}
                      </span>
                      <div className="w-full max-w-[40px] flex-1 flex items-end">
                        <div
                          className="w-full rounded-t-lg bg-[#184070] transition-all duration-300"
                          style={{ height: `${point.heightPct}%` }}
                          title={`${point.label}: Rp ${point.revenue.toLocaleString('id-ID')} (${point.count} nota)`}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500 truncate max-w-full">
                        {point.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="border border-slate-200/80 rounded-2xl p-6 bg-slate-50/50 text-center text-xs text-slate-500">
                Belum ada transaksi tercatat di perangkat ini. Grafik akan tampil otomatis setelah transaksi pertama dibuat.
              </div>
            )}

            {/* Concise 3-Metric Row with Tabular Numerals */}
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              <div>
                <div className="text-[11px] font-semibold text-slate-500">Total Omzet</div>
                <div className="text-sm sm:text-base font-black text-slate-900 font-mono tabular-nums mt-0.5 truncate">
                  {formatCompactRupiah(chartSummary.totalRevenue)}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500">Nota Tercatat</div>
                <div className="text-sm sm:text-base font-black text-slate-900 font-mono tabular-nums mt-0.5">
                  {chartSummary.totalTransactions}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500">Material Aktif</div>
                <div className="text-sm sm:text-base font-black text-slate-900 font-mono tabular-nums mt-0.5">
                  {materialsCount}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Multi-Account Gmail Login (Google Popup + Direct Gmail & Password without Verification Block) */}
        <section className="lg:col-span-5 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
          {!showPinAccess ? (
            <>
              <div className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-black text-slate-900">
                    Akun Utama &amp; Sinkronisasi
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Buat akun di awal untuk langsung menautkan seluruh data &amp; berkas aplikasi secara permanen, atau ubah akun sinkronisasi kapan saja dari dalam aplikasi.
                  </p>
                </div>

                {gmailError && (
                  <div
                    id="welcome-gmail-error"
                    className="px-3.5 py-2.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-start gap-2"
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="leading-snug">{gmailError}</span>
                  </div>
                )}

                {/* Option 1: Direct Email + Password (Firebase account, separate from Google password) */}
                <p className="text-[11px] text-slate-500">Gunakan alamat Gmail Anda, lalu buat kata sandi khusus untuk aplikasi ini. Jangan masukkan kata sandi akun Google.</p>
                <form onSubmit={handleDirectEmailSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/70">
                    <button
                      id="welcome-direct-mode-register"
                      type="button"
                      onClick={() => {
                        setDirectMode('register');
                        setGmailError(null);
                      }}
                      className={`py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        directMode === 'register'
                          ? 'bg-white text-[#184070] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Buat Akun Baru
                    </button>
                    <button
                      id="welcome-direct-mode-login"
                      type="button"
                      onClick={() => {
                        setDirectMode('login');
                        setGmailError(null);
                      }}
                      className={`py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        directMode === 'login'
                          ? 'bg-white text-[#184070] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Masuk Akun
                    </button>
                  </div>

                  {directMode === 'register' && (
                    <div>
                      <label
                        htmlFor="welcome-direct-name"
                        className="text-[11px] font-bold text-slate-600 block mb-1"
                      >
                        Nama Pengguna / Toko
                      </label>
                      <input
                        id="welcome-direct-name"
                        type="text"
                        value={directName}
                        onChange={(e) => setDirectName(e.target.value)}
                        placeholder="Contoh: Toko Maju / Budi"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#184070]"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="welcome-direct-email"
                      className="text-[11px] font-bold text-slate-600 block mb-1"
                    >
                      Alamat Google Mail / Email
                    </label>
                    <input
                      id="welcome-direct-email"
                      type="email"
                      required
                      value={directEmail}
                      onChange={(e) => setDirectEmail(e.target.value)}
                      placeholder="nama@gmail.com"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#184070]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="welcome-direct-password"
                      className="text-[11px] font-bold text-slate-600 block mb-1"
                    >
                      Kata Sandi Aplikasi (bukan sandi Gmail)
                    </label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="welcome-direct-password"
                        type="password"
                        required
                        minLength={6}
                        value={directPassword}
                        onChange={(e) => setDirectPassword(e.target.value)}
                        placeholder="Buat kata sandi khusus aplikasi"
                        className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#184070]"
                      />
                    </div>
                  </div>

                  <button
                    id="welcome-btn-direct-submit"
                    type="submit"
                    disabled={isDirectLoading || isGmailLoading}
                    className="w-full py-3 px-4 rounded-2xl bg-[#184070] hover:bg-[#093B6E] disabled:opacity-60 text-white font-black text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {isDirectLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Memproses Akun...</span>
                      </>
                    ) : directMode === 'register' ? (
                      <>
                        <UserPlus2 className="w-4 h-4" />
                        <span>Daftar &amp; Masuk dengan Email & Kata Sandi</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        <span>Masuk dengan Email Gmail</span>
                      </>
                    )}
                  </button>
                </form>

                {directMode === 'login' && (
                  <button
                    id="welcome-btn-password-reset"
                    type="button"
                    disabled={isDirectLoading || isGmailLoading}
                    onClick={handlePasswordReset}
                    className="w-full text-sm font-bold text-[#184070] hover:underline disabled:opacity-60"
                  >
                    Lupa Kata Sandi?
                  </button>
                )}

                {/* Divider */}
                <div className="flex items-center gap-2.5 text-[11px] text-slate-400 font-semibold">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span>atau pop-up Google</span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                {/* Option 2: Google OAuth Popup (for verified/test users) */}
                <button
                  id="welcome-btn-gmail-signin"
                  type="button"
                  disabled={isGmailLoading || isDirectLoading}
                  onClick={handleGmailSignIn}
                  className="w-full py-2.5 px-4 rounded-2xl bg-slate-50 hover:bg-slate-100 disabled:opacity-60 border border-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isGmailLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-[#184070] border-t-transparent rounded-full animate-spin" />
                      <span>Menghubungkan Pop-up Google...</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-3.5 h-3.5 text-[#184070]" />
                      <span>Masuk Cepat via Pop-up Google</span>
                    </>
                  )}
                </button>
              </div>

              {userAccessActive && (
                <div className="pt-3 border-t border-slate-100">
                  <button
                    id="welcome-btn-open-pin-access"
                    type="button"
                    onClick={() => {
                      setShowPinAccess(true);
                      setGmailError(null);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#184070]" />
                    <span>Masuk dengan PIN Hak Akses User</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPinAccess(false);
                      setPin('');
                      setPinErrorMsg(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali ke Login Gmail</span>
                  </button>
                  <span className="text-[11px] font-bold text-[#184070]">PIN Hak Akses</span>
                </div>

                <div className="grid grid-cols-1 gap-1.5 max-h-36 overflow-y-auto pr-0.5">
                  {users.map((u) => {
                    const active = selectedUser?.id === u.id;
                    return (
                      <button
                        key={u.id}
                        id={`welcome-select-user-${u.id}`}
                        type="button"
                        onClick={() => {
                          setSelectedUserId(u.id);
                          setPin('');
                          setPinErrorMsg(null);
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#184070]/5 border-[#184070]'
                            : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">{u.username}</div>
                          <div className="text-[10px] font-semibold text-slate-500 uppercase truncate">
                            {u.role}
                            {u.email ? ` · ${u.email}` : ''}
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold ${active ? 'text-[#184070]' : 'text-slate-400'}`}>
                          {active ? 'Dipilih' : 'Pilih'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="text-center space-y-2">
                  <div className="text-xs font-semibold text-slate-600">
                    PIN untuk <span className="font-bold text-slate-900">{selectedUser?.username}</span>
                  </div>
                  <div className="flex justify-center gap-4 py-1">
                    {[0, 1, 2, 3].map((idx) => (
                      <div
                        key={idx}
                        className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-150 ${
                          pin.length > idx
                            ? 'bg-[#184070] border-[#184070] scale-110'
                            : 'border-slate-300 bg-white'
                        } ${pinErrorMsg ? 'border-red-500 bg-red-500' : ''}`}
                      />
                    ))}
                  </div>
                  {pinErrorMsg && (
                    <div
                      id="welcome-login-error"
                      className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold"
                    >
                      {pinErrorMsg}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 max-w-[220px] mx-auto">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                    <button
                      key={digit}
                      id={`welcome-pin-key-${digit}`}
                      type="button"
                      onClick={() => handleDigitPress(digit)}
                      className="h-11 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl font-mono text-base font-black text-slate-800 cursor-pointer"
                    >
                      {digit}
                    </button>
                  ))}
                  <button
                    id="welcome-pin-clear"
                    type="button"
                    onClick={handleClearPin}
                    className="h-11 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-[11px] cursor-pointer"
                  >
                    RESET
                  </button>
                  <button
                    id="welcome-pin-key-0"
                    type="button"
                    onClick={() => handleDigitPress('0')}
                    className="h-11 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl font-mono text-base font-black text-slate-800 cursor-pointer"
                  >
                    0
                  </button>
                  <button
                    id="welcome-pin-backspace"
                    type="button"
                    onClick={handleBackspace}
                    className="h-11 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold rounded-xl text-xs flex items-center justify-center cursor-pointer"
                    aria-label="Hapus digit PIN"
                  >
                    <Delete className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                id="welcome-login-submit"
                type="button"
                disabled={pin.length < 4}
                onClick={() => attemptPinLogin(pin)}
                className={`w-full py-3 rounded-2xl font-black text-xs flex items-center justify-center gap-2 transition-colors ${
                  pin.length === 4
                    ? 'bg-[#184070] hover:bg-[#093B6E] text-white cursor-pointer'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk Aplikasi</span>
              </button>
            </>
          )}
        </section>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center text-[11px] text-slate-500">
        {config.address} · {config.phone}
      </footer>
    </div>
  );
}
