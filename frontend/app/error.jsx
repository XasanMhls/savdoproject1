'use client';

import { useEffect } from 'react';
import { usePreferences } from '@/components/providers/preferences-provider';

export default function GlobalError({ error, reset }) {
  const { t } = usePreferences();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html>
      <body className="flex min-h-screen items-center justify-center bg-mist p-6">
        <div className="rounded-2xl bg-white p-8 shadow-soft">
          <h2 className="text-xl font-bold text-ink">{t('somethingWrong')}</h2>
          <p className="mt-2 text-sm text-slate-500">{t('tryAgain')}</p>
          <button
            onClick={reset}
            className="mt-4 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white"
          >
            {t('retry')}
          </button>
        </div>
      </body>
    </html>
  );
}
