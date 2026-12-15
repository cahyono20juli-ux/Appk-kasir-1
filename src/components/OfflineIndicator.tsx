import React from 'react';
import { WifiOff, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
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
  const baseClass =
    'fixed bottom-20 md:bottom-4 left-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-lg';

  if (!isOnline) {
    return (
      <div role="status" aria-live="polite" className={`${baseClass} border border-amber-500 bg-amber-600`}>
        <WifiOff className="h-3.5 w-3.5 shrink-0" />
        <span>
          Mode Offline — Data tersimpan di perangkat
          {pendingCount > 0 ? ` (${pendingCount} menunggu sinkron)` : ''}
        </span>
      </div>
    );
  }

  if (syncState === 'syncing') {
    return (
      <div role="status" aria-live="polite" className={`${baseClass} border border-slate-700 bg-slate-900`}>
        <RefreshCw className="h-3.5 w-3.5 shrink-0 animate-spin" />
        <span>Menyinkronkan data{connectedEmail ? ` — ${connectedEmail}` : ''}...</span>
      </div>
    );
  }

  if (syncState === 'error') {
    return (
      <div role="alert" className={`${baseClass} border border-rose-500 bg-rose-700`}>
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>Sinkronisasi bermasalah — data lokal tetap tersimpan</span>
      </div>
    );
  }

  if (syncState === 'pending' || pendingCount > 0) {
    return (
      <div role="status" aria-live="polite" className={`${baseClass} border border-amber-500 bg-amber-700`}>
        <RefreshCw className="h-3.5 w-3.5 shrink-0" />
        <span>{pendingCount} data menunggu sinkronisasi</span>
      </div>
    );
  }

  if (syncState === 'synced') {
    return (
      <div role="status" aria-live="polite" className={`${baseClass} border border-emerald-600 bg-emerald-700`}>
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>Data berhasil disinkronkan</span>
      </div>
    );
  }

  return null;
};
