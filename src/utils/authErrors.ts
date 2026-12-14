export interface FriendlyAuthError {
  code: string;
  message: string;
  isCancelled: boolean;
  suggestDirectEmail?: boolean;
}

export function formatFirebaseAuthError(error: unknown): FriendlyAuthError {
  const errObj = error as { code?: string; message?: string } | null | undefined;
  const code = errObj?.code || '';
  const rawMsg = errObj?.message || '';
  const lowerMsg = rawMsg.toLowerCase();

  if (
    code === 'auth/popup-closed-by-user' ||
    rawMsg.includes('auth/popup-closed-by-user')
  ) {
    return {
      code: 'auth/popup-closed-by-user',
      message: 'Login pop-up Google dibatalkan, silakan coba lagi atau masuk langsung dengan alamat Gmail di bawah.',
      isCancelled: true,
    };
  }

  if (
    code === 'auth/cancelled-popup-request' ||
    rawMsg.includes('auth/cancelled-popup-request')
  ) {
    return {
      code: 'auth/cancelled-popup-request',
      message: 'Permintaan login sebelumnya dibatalkan, silakan coba lagi.',
      isCancelled: true,
    };
  }

  if (
    code === 'auth/access-denied' ||
    code === 'auth/unverified-oauth-app' ||
    lowerMsg.includes('access_denied') ||
    lowerMsg.includes('verifikasi google') ||
    lowerMsg.includes('verification') ||
    lowerMsg.includes('org_internal')
  ) {
    return {
      code: code || 'auth/access-denied',
      message:
        'Pop-up Google membatasi akun ini karena proses verifikasi Google Cloud masih mode pengujian. Silakan langsung gunakan form "Masuk / Buat Akun Alamat Gmail" di bawah agar akun berbeda tetap bisa masuk penuh.',
      isCancelled: false,
      suggestDirectEmail: true,
    };
  }

  if (code === 'auth/popup-blocked' || rawMsg.includes('auth/popup-blocked')) {
    return {
      code: 'auth/popup-blocked',
      message:
        'Pop-up login diblokir browser. Izinkan pop-up atau gunakan login langsung dengan Alamat Gmail di bawah.',
      isCancelled: false,
      suggestDirectEmail: true,
    };
  }

  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return {
      code,
      message: 'Email atau kata sandi tidak sesuai. Periksa kembali lalu coba lagi.',
      isCancelled: false,
    };
  }

  if (code === 'auth/user-not-found') {
    return {
      code,
      message: 'Akun email belum terdaftar. Pilih "Buat Akun Baru" untuk mendaftarkan akun ini.',
      isCancelled: false,
    };
  }

  if (code === 'auth/email-already-in-use') {
    return {
      code,
      message: 'Alamat email ini sudah terdaftar. Silakan masuk dengan mode "Masuk Akun".',
      isCancelled: false,
    };
  }

  if (code === 'auth/weak-password') {
    return {
      code,
      message: 'Kata sandi terlalu pendek. Gunakan minimal 6 karakter.',
      isCancelled: false,
    };
  }

  if (code === 'auth/network-request-failed' || rawMsg.includes('auth/network-request-failed')) {
    return {
      code: 'auth/network-request-failed',
      message: 'Koneksi internet terganggu. Anda tetap bisa masuk menggunakan form Alamat Gmail di bawah.',
      isCancelled: false,
      suggestDirectEmail: true,
    };
  }

  if (code === 'auth/unauthorized-domain' || rawMsg.includes('auth/unauthorized-domain')) {
    const currentHost =
      typeof window !== 'undefined' && window.location?.hostname
        ? window.location.hostname
        : 'domain aplikasi';
    return {
      code: 'auth/unauthorized-domain',
      message: `Login Google ditolak karena domain "${currentHost}" belum diizinkan Firebase. Pemilik aplikasi perlu menambahkan erinamajubangunan.online di Firebase Console > Authentication > Settings > Authorized domains. Sementara itu, gunakan Masuk Akun dengan email dan kata sandi yang sudah terdaftar.`,
      isCancelled: false,
      suggestDirectEmail: true,
    };
  }

  if (code === 'auth/operation-not-allowed') {
    return {
      code,
      message: 'Metode Email/Kata Sandi belum diaktifkan di Firebase Authentication. Pemilik aplikasi perlu membuka Firebase Console > Authentication > Sign-in method, lalu mengaktifkan Email/Password. Akun tidak dibuat lokal agar tetap aman dan bisa sinkron antarperangkat.',
      isCancelled: false,
      suggestDirectEmail: true,
    };
  }

  return {
    code: code || 'auth/unknown',
    message: rawMsg || 'Gagal login dengan akun Google. Silakan gunakan form Alamat Gmail di bawah.',
    isCancelled: false,
  };
}
