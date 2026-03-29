'use client';

import { WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePreferences } from '@/components/providers/preferences-provider';

export default function OfflineBanner() {
  const [online, setOnline] = useState(true);
  const { t } = usePreferences();

  useEffect(() => {
    setOnline(navigator.onLine);

    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-center bg-amber-500 px-4 py-2 text-sm font-semibold text-ink">
      <WifiOff className="mr-2 h-4 w-4" />
      {t('offlineBanner')}
    </div>
  );
}
