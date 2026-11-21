import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Lock,
  ShieldCheck,
  ShieldAlert,
  Delete,
  LogIn,
  ShoppingCart,
  Package,
  Truck,
  BarChart3,
  Clock,
  Store,
  Mail,
  UserPlus2,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { StoreConfig, UserAccount } from '../types';
import { BrandLogo } from './BrandLogo';
import {
  authenticateUserWithPin,
  DEFAULT_OWNER_GMAIL,
  findUserByGmail,
  resolveGmailUserAccount,
} from '../utils/authSession';
import {
  signInWithGmailPopup,
  saveGmailUserProfileToFirestore,
  signOutFirebaseAuth,
} from '../services/firebaseAuthService';
import { firebaseAuthDomain } from '../firebase';

interface WelcomeDashboardProps {
  config: StoreConfig;
  users: UserAccount[];
  onLoginSuccess: (user: UserAccount) => void;
  onRegisterUser?: (user: UserAccount) => void;
}

interface PendingGmailSignup {
  firebaseUser: User;
  email: string;
  displayName: string;
  photoUrl?: string;
  role: UserAccount['role'];
}

const LOCKED_MODULES_PREVIEW = [
  {
    id: 'pos',
    title: 'Kasir POS & Surat Jalan',
    desc: 'Transaksi penjualan & cetak struk otomatis',
    icon: ShoppingCart,
  },
  {
    id: 'inventory',
    title: 'Inventaris & Beli Titip',
    desc: 'Pantau stok material & pengambilan bertahap',
    icon: Package,
  },
  {
    id: 'delivery',
    title: 'Harga Jarak & Armada',
    desc: 'Zona pengiriman & plat armada tersimpan',
    icon: Truck,
  },
  {
    id: 'reports',
    title: 'Laporan & Laba Bersih',
    desc: 'Analisis omzet per zona, nota & produk',
    icon: BarChart3,
  },
];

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
  onLoginSuccess,
  onRegisterUser,
}: WelcomeDashboardProps) {
  const [authMode, setAuthMode] = useState<'gmail' | 'pin'>('gmail');
  const [selectedUserId, setSelectedUserId] = useState<string>(() => users[0]?.id || '');
  const [pin, setPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  // Gmail Sign-In / Sign-Up states
  const [isGmailLoading, setIsGmailLoading] = useState(false);
  const [gmailError, setGmailError] = useState<string | null>(null);
  const [pendingGmailSignup, setPendingGmailSignup] = useState<PendingGmailSignup | null>(null);
  const [signupName, setSignupName] = useState('');
  const [signupPin, setSignupPin] = useState('1234');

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

  const attemptLogin = (candidatePin: string) => {
    if (!selectedUser) {
      setErrorMsg('Pilih akun terlebih dahulu.');
      return;
    }
    const result = authenticateUserWithPin(users, selectedUser.id, candidatePin);
    if ('user' in result) {
      setErrorMsg(null);
      setPin('');
      onLoginSuccess(result.user);
    } else {
      setErrorMsg(result.error);
      setTimeout(() => {
        setPin('');
      }, 450);
    }
  };

  const handleDigitPress = (digit: string) => {
    if (pin.length >= 4) return;
    setErrorMsg(null);
    const nextPin = pin + digit;
    setPin(nextPin);
    if (nextPin.length === 4) {
      attemptLogin(nextPin);
    }
  };

  const handleBackspace = () => {
    setErrorMsg(null);
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClearPin = () => {
    setErrorMsg(null);
    setPin('');
  };

  // Keyboard support for fast desktop PIN login (strictly disabled during Gmail / text input mode)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (authMode !== 'pin' || pendingGmailSignup) return;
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
        attemptLogin(pin);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleGmailSignIn = async () => {
    if (isGmailLoading) return;
    setIsGmailLoading(true);
    setGmailError(null);

    try {
      const res = await signInWithGmailPopup();
      const localExisting = findUserByGmail(users, res.email, res.firebaseUser.uid);

      if (localExisting || res.existingProfile) {
        const resolved = resolveGmailUserAccount({
          users,
          firebaseUid: res.firebaseUser.uid,
          email: res.email,
          displayName: res.existingProfile?.displayName || res.displayName,
          roleOverride: res.existingProfile?.role,
        });

        try {
          await saveGmailUserProfileToFirestore({
            firebaseUser: res.firebaseUser,
            displayName: resolved.user.username,
            role: resolved.user.role,
          });
        } catch (syncErr) {
          // Allow returning user login if client is temporarily offline
          const msg = syncErr instanceof Error ? syncErr.message : '';
          if (!msg.includes('offline')) {
            throw syncErr;
          }
        }

        onRegisterUser?.(resolved.user);
        onLoginSuccess(resolved.user);
        return;
      }

      // First-time Gmail user -> open quick profile completion form
      const assignedRole: UserAccount['role'] =
        res.email === DEFAULT_OWNER_GMAIL ? 'owner' : 'kasir';

      setPendingGmailSignup({
        firebaseUser: res.firebaseUser,
        email: res.email,
        displayName: res.displayName,
        photoUrl: res.photoUrl,
        role: assignedRole,
      });
      setSignupName(res.displayName);
      setSignupPin('1234');
    } catch (err) {
      setGmailError(
        err instanceof Error
          ? err.message
          : 'Gagal masuk dengan akun Gmail. Silakan coba lagi.'
      );
    } finally {
      setIsGmailLoading(false);
    }
  };

  const handleCompleteGmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingGmailSignup || isGmailLoading) return;

    const cleanName = signupName.trim();
    if (!cleanName) {
      setGmailError('Nama pengguna tidak boleh kosong.');
      return;
    }
    if (!/^\d{4}$/.test(signupPin)) {
      setGmailError('PIN cepat harus terdiri dari 4 digit angka.');
      return;
    }

    setIsGmailLoading(true);
    setGmailError(null);

    try {
      let profileRole = pendingGmailSignup.role;
      let profileName = cleanName;

      try {
        const savedProfile = await saveGmailUserProfileToFirestore({
          firebaseUser: pendingGmailSignup.firebaseUser,
          displayName: cleanName,
          role: pendingGmailSignup.role,
        });
        profileRole = savedProfile.role;
        profileName = savedProfile.displayName;
      } catch (syncErr) {
        const msg = syncErr instanceof Error ? syncErr.message : '';
        if (!msg.includes('offline')) {
          throw syncErr;
        }
      }

      const resolved = resolveGmailUserAccount({
        users,
        firebaseUid: pendingGmailSignup.firebaseUser.uid,
        email: pendingGmailSignup.email,
        displayName: profileName,
        pin: signupPin,
        roleOverride: profileRole,
      });

      onRegisterUser?.(resolved.user);
      setPendingGmailSignup(null);
      onLoginSuccess(resolved.user);
    } catch (err) {
      setGmailError(
        err instanceof Error
          ? err.message
          : 'Gagal membuat akun baru dengan Gmail. Silakan coba lagi.'
      );
    } finally {
      setIsGmailLoading(false);
    }
  };

  const handleCancelGmailSignup = async () => {
    setPendingGmailSignup(null);
    setGmailError(null);
    await signOutFirebaseAuth();
  };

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
      {/* Top Minimal Brand & Lock Status Strip */}
      <header className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl px-4 py-3 shadow-xs">
        <BrandLogo
          variant="full"
          size="sm"
          storeName={config.name}
          tagline="Material Siap Kirim Kilat"
        />
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Clock className="w-3.5 h-3.5 text-[#0B4A8B]" />
            <span>{formattedDate}</span>
            <span className="font-mono font-bold text-slate-700">· {formattedTime}</span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            Terkunci (Belum Login)
          </span>
        </div>
      </header>

      {/* Main Welcome Dashboard + Required Login Gate */}
      <main className="max-w-5xl w-full mx-auto my-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Read-Only Welcome Dashboard & Locked Feature Notice */}
        <section className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-bold">
              <Store className="w-3.5 h-3.5 text-[#56C20A]" />
              <span>Dashboard Selamat Datang • {config.name}</span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                {getTimeGreeting(now)}, Selamat Datang di ERINA POS
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sistem kasir, inventaris, penawaran, dan laporan toko saat ini{' '}
                <strong className="text-slate-900">dinonaktifkan &amp; terkunci</strong> karena Anda belum masuk ke akun pengguna. Masuk atau buat akun menggunakan <strong className="text-slate-900">alamat Gmail</strong> atau pilih akun toko dengan PIN di samping.
              </p>
            </div>

            {/* Locked Modules Status Preview (Strictly Non-Interactive) */}
            <div className="pt-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                Modul Operasional (Memerlukan Login)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 select-none">
                {LOCKED_MODULES_PREVIEW.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <div
                      key={mod.id}
                      aria-disabled="true"
                      className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 opacity-75 flex items-start justify-between gap-3 cursor-not-allowed"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-slate-200/70 text-slate-500 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-slate-700 truncate">{mod.title}</div>
                          <div className="text-[11px] text-slate-500 leading-snug mt-0.5">{mod.desc}</div>
                        </div>
                      </div>
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Store Address Footer */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="truncate">{config.address}</span>
            <span className="font-mono font-semibold text-slate-600">{config.phone}</span>
          </div>
        </section>

        {/* Right: Gmail Login / Signup & PIN Login Gate */}
        <section className="lg:col-span-5 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0B4A8B]" />
                Masuk / Buat Akun
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Gunakan akun Gmail atau pilih akun toko dengan 4 digit PIN
              </p>
            </div>

            {/* Auth Method Switcher */}
            {!pendingGmailSignup && (
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/70">
                <button
                  id="welcome-tab-gmail"
                  type="button"
                  onClick={() => {
                    setAuthMode('gmail');
                    setErrorMsg(null);
                    setGmailError(null);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    authMode === 'gmail'
                      ? 'bg-white text-[#0B4A8B] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Akun Gmail</span>
                </button>
                <button
                  id="welcome-tab-pin"
                  type="button"
                  onClick={() => {
                    setAuthMode('pin');
                    setErrorMsg(null);
                    setGmailError(null);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    authMode === 'pin'
                      ? 'bg-white text-[#0B4A8B] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>PIN Toko</span>
                </button>
              </div>
            )}

            {/* MODE 1: GMAIL LOGIN OR NEW ACCOUNT REGISTRATION */}
            {authMode === 'gmail' && !pendingGmailSignup && (
              <div className="space-y-4 pt-1">
                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-white border border-blue-200 flex items-center justify-center shrink-0">
                      <UserPlus2 className="w-4 h-4 text-[#0B4A8B]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-slate-900">
                        Masuk atau Daftar Otomatis via Gmail
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed mt-0.5">
                        Jika Gmail Anda sudah terdaftar, Anda langsung masuk. Jika belum pernah mendaftar, akun baru akan dibuatkan otomatis setelah verifikasi Gmail.
                      </p>
                    </div>
                  </div>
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

                <button
                  id="welcome-btn-gmail-signin"
                  type="button"
                  disabled={isGmailLoading}
                  onClick={handleGmailSignIn}
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#0B4A8B] hover:bg-[#093B6E] disabled:opacity-60 text-white font-black text-xs flex items-center justify-center gap-2.5 shadow-md shadow-[#0B4A8B]/20 transition-all cursor-pointer"
                >
                  {isGmailLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Menghubungkan ke Google...</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4" />
                      <span>Masuk atau Buat Akun dengan Gmail</span>
                    </>
                  )}
                </button>

                <div className="pt-2 border-t border-slate-100 space-y-1.5 text-[11px] text-slate-500">
                  <div className="flex items-center justify-between">
                    <span>Auth Domain Aktif:</span>
                    <span className="font-mono text-[10px] font-bold text-slate-700 truncate max-w-[200px]">
                      {firebaseAuthDomain}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Tips: Izinkan pop-up Google pada browser. Anda juga dapat langsung masuk dengan PIN melalui tab <strong className="text-slate-600">PIN Toko</strong> di atas.
                  </p>
                </div>
              </div>
            )}

            {/* MODE 1B: COMPLETE NEW GMAIL ACCOUNT REGISTRATION */}
            {pendingGmailSignup && (
              <form onSubmit={handleCompleteGmailSignup} className="space-y-4 pt-1">
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-emerald-900">
                      Gmail Terverifikasi — Lengkapi Akun Baru
                    </div>
                    <div className="text-xs font-mono font-bold text-emerald-700 truncate">
                      {pendingGmailSignup.email}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="welcome-signup-name"
                      className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1"
                    >
                      Nama Lengkap / Petugas
                    </label>
                    <input
                      id="welcome-signup-name"
                      type="text"
                      required
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4A8B]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="welcome-signup-pin"
                        className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1"
                      >
                        PIN Cepat (4 Digit)
                      </label>
                      <input
                        id="welcome-signup-pin"
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        required
                        value={signupPin}
                        onChange={(e) => setSignupPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="1234"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B4A8B]"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                        Peran Akun
                      </span>
                      <div className="px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-black uppercase text-slate-700">
                        {pendingGmailSignup.role}
                      </div>
                    </div>
                  </div>
                </div>

                {gmailError && (
                  <div
                    id="welcome-gmail-signup-error"
                    className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-1.5"
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{gmailError}</span>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={isGmailLoading}
                    onClick={handleCancelGmailSignup}
                    className="px-3.5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Batal</span>
                  </button>
                  <button
                    id="welcome-btn-complete-gmail-signup"
                    type="submit"
                    disabled={isGmailLoading}
                    className="flex-1 py-3 px-4 rounded-2xl bg-[#0B4A8B] hover:bg-[#093B6E] disabled:opacity-60 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md shadow-[#0B4A8B]/20 cursor-pointer"
                  >
                    {isGmailLoading ? (
                      <span>Menyimpan Akun...</span>
                    ) : (
                      <>
                        <UserPlus2 className="w-4 h-4" />
                        <span>Simpan &amp; Buka Aplikasi</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* MODE 2: EXISTING LOCAL PIN ACCOUNT SELECTION */}
            {authMode === 'pin' && !pendingGmailSignup && (
              <>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Akun Pengguna Toko
                  </label>
                  <div className="grid grid-cols-1 gap-1.5 max-h-40 overflow-y-auto pr-0.5">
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
                            setErrorMsg(null);
                          }}
                          className={`w-full px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0B4A8B]/5 border-[#0B4A8B] ring-1 ring-[#0B4A8B]/20'
                              : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                                active ? 'bg-[#0B4A8B] text-white' : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {u.username
                                .split(' ')
                                .map((n) => n[0])
                                .join('')
                                .slice(0, 2)
                                .toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 truncate">{u.username}</div>
                              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                                {u.role}
                                {u.email ? ` · ${u.email}` : ''}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-black uppercase ${
                              active ? 'text-[#0B4A8B]' : 'text-slate-400'
                            }`}
                          >
                            {active ? 'Dipilih' : 'Pilih'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4-Digit PIN Indicator */}
                <div className="pt-1 text-center space-y-2">
                  <div className="text-[11px] font-bold text-slate-600">
                    Masukkan PIN untuk <span className="text-slate-900">{selectedUser?.username}</span>
                  </div>
                  <div className="flex justify-center gap-4 py-1.5">
                    {[0, 1, 2, 3].map((idx) => (
                      <div
                        key={idx}
                        className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
                          pin.length > idx
                            ? 'bg-[#0B4A8B] border-[#0B4A8B] scale-110'
                            : 'border-slate-300 bg-white'
                        } ${errorMsg ? 'border-red-500 bg-red-500/80' : ''}`}
                      />
                    ))}
                  </div>

                  {errorMsg && (
                    <div
                      id="welcome-login-error"
                      className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                </div>

                {/* Numeric Tactile Keypad */}
                <div className="grid grid-cols-3 gap-2.5 max-w-[230px] mx-auto pt-1">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                    <button
                      key={digit}
                      id={`welcome-pin-key-${digit}`}
                      type="button"
                      onClick={() => handleDigitPress(digit)}
                      className="h-12 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200 rounded-2xl font-mono text-base font-black text-slate-800 transition-colors cursor-pointer"
                    >
                      {digit}
                    </button>
                  ))}
                  <button
                    id="welcome-pin-clear"
                    type="button"
                    onClick={handleClearPin}
                    className="h-12 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl text-[11px] transition-colors cursor-pointer"
                  >
                    RESET
                  </button>
                  <button
                    id="welcome-pin-key-0"
                    type="button"
                    onClick={() => handleDigitPress('0')}
                    className="h-12 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200 rounded-2xl font-mono text-base font-black text-slate-800 transition-colors cursor-pointer"
                  >
                    0
                  </button>
                  <button
                    id="welcome-pin-backspace"
                    type="button"
                    onClick={handleBackspace}
                    className="h-12 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold rounded-2xl text-xs flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Hapus digit PIN"
                  >
                    <Delete className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>

          {authMode === 'pin' && !pendingGmailSignup && (
            <button
              id="welcome-login-submit"
              type="button"
              disabled={pin.length < 4}
              onClick={() => attemptLogin(pin)}
              className={`w-full py-3 rounded-2xl font-black text-xs flex items-center justify-center gap-2 transition-all ${
                pin.length === 4
                  ? 'bg-[#0B4A8B] hover:bg-[#093B6E] text-white shadow-md shadow-[#0B4A8B]/20 cursor-pointer'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Buka Aplikasi ERINA POS</span>
            </button>
          )}
        </section>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center text-[11px] text-slate-400">
        Akses penuh menu Grid 4×2 dan modul transaksi hanya aktif setelah otentikasi Gmail atau PIN berhasil.
      </footer>
    </div>
  );
}
