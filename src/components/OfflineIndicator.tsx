import React from 'react';
import { WifiOff, RefreshCw, AlertTriangle, CheckCircle2, CloudUpload } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  syncState?: 'idle' | 'syncing' | 'synced' | 'pending' | 'error';
  pendingCount?: number;
  connectedEmail?: string;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  syncState = 'idle',
  pendingCount = 0,
  connectedEmail,
}) => {
  const isOnline = useOnlineStatus();

  if (!isOnline) {
    return (
      <div className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg border border-amber-500">
        <WifiOff className="w-3.5 h-3.5 shrink-0" />
        <span>
          Mode Offline — Data lokal berjalan normal
          {pendingCount > 0 ? ` (${pendingCount} menunggu sinkron)` : ''}
        </span>
      </div>
    );
  }

  if (syncState === 'syncing') {
    return (
      <div role="status" aria-live="polite" className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-lg border border-slate-700">
        <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" />
        <span>Menyinkronkan ke {connectedEmail || 'akun cloud'}...</span>
      </div>
    );
  }

  if (syncState === 'error') {
    return (
      <div role="status" aria-live="polite" className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-rose-700 px-3.5 py-2 text-xs font-bold text-white shadow-lg border border-rose-600">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>Sinkronisasi gagal — data tetap tersimpan di perangkat{pendingCount > 0 ? ` (${pendingCount} antrean)` : ''}</span>
      </div>
    );
  }

  if (syncState === 'pending' || pendingCount > 0) {
    return (
      <div role="status" aria-live="polite" className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg border border-amber-500">
        <CloudUpload className="w-3.5 h-3.5 shrink-0" />
        <span>{pendingCount} perubahan menunggu sinkronisasi cloud</span>
      </div>
    );
  }

  if (syncState === 'synced') {
    return (
      <div role="status" aria-live="polite" className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-lg border border-emerald-600">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Data lokal dan cloud sudah tersinkron</span>
      </div>
    );
  }

  return null;
};
