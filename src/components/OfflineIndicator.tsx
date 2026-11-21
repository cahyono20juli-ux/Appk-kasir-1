import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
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
      <div className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-lg border border-slate-700">
        <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" />
        <span>
          Menyinkronkan ke {connectedEmail || 'Google Mail'}...
        </span>
      </div>
    );
  }

  return null;
};
