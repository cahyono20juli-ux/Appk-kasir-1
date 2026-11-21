export interface FriendlyAuthError {
  code: string;
  message: string;
  isCancelled: boolean;
}

export function formatFirebaseAuthError(error: unknown): FriendlyAuthError {
  const errObj = error as { code?: string; message?: string } | null | undefined;
  const code = errObj?.code || '';
  const rawMsg = errObj?.message || '';

  if (
    code === 'auth/popup-closed-by-user' ||
    rawMsg.includes('auth/popup-closed-by-user')
  ) {
    return {
      code: 'auth/popup-closed-by-user',
      message: 'Login dibatalkan, silakan coba lagi.',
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

  if (code === 'auth/popup-blocked' || rawMsg.includes('auth/popup-blocked')) {
    return {
      code: 'auth/popup-blocked',
      message: 'Pop-up login diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.',
      isCancelled: false,
    };
  }

  if (code === 'auth/network-request-failed' || rawMsg.includes('auth/network-request-failed')) {
    return {
      code: 'auth/network-request-failed',
      message: 'Koneksi internet terganggu saat login Google. Periksa jaringan lalu coba lagi.',
      isCancelled: false,
    };
  }

  if (code === 'auth/unauthorized-domain' || rawMsg.includes('auth/unauthorized-domain')) {
    const currentHost =
      typeof window !== 'undefined' && window.location?.hostname
        ? window.location.hostname
        : '';
    return {
      code: 'auth/unauthorized-domain',
      message: currentHost
        ? `Domain "${currentHost}" belum terdaftar di Authorized Domains Firebase Auth. Hubungi pemilik toko untuk menambahkannya di Firebase Console.`
        : 'Domain aplikasi belum terdaftar di Firebase Auth. Hubungi pemilik toko.',
      isCancelled: false,
    };
  }

  return {
    code: code || 'auth/unknown',
    message: rawMsg || 'Gagal login dengan akun Google. Pastikan pop-up diizinkan lalu coba lagi.',
    isCancelled: false,
  };
}
