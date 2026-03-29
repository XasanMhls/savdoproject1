'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { usePreferences } from '@/components/providers/preferences-provider';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast-provider';
import { authService } from '@/services';
import { parseApiError } from '@/utils/format';

export default function VerifyPage() {
  const router = useRouter();
  const toast = useToast();
  const { t } = usePreferences();
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem('savdo_identifier');
    if (!saved) {
      router.replace('/login');
      return;
    }
    setIdentifier(saved);
    setDevOtp(sessionStorage.getItem('savdo_dev_otp') || '');
  }, [router]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (code.length < 4) {
      toast.error(t('otpInvalid'));
      return;
    }

    try {
      setLoading(true);
      await authService.verifyOtp(identifier, code.trim());
      sessionStorage.removeItem('savdo_dev_otp');
      toast.success(t('welcomeBack'));
      router.push('/dashboard');
      router.refresh();
    } catch (error) {
      toast.error(parseApiError(error, t('otpVerifyFailed')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('verification')}</p>
      <h1 className="mt-1 text-2xl font-bold text-ink">{t('enterOtp')}</h1>
      <p className="mt-2 text-sm text-slate-500">{t('sentCodeTo')} {identifier || t('yourAccount')}.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Input
          label={t('sixDigitCode')}
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        />
        <Button className="w-full" disabled={loading}>
          {loading ? t('verifying') : t('verifyContinue')}
        </Button>
      </form>

      {devOtp && (
        <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
          {t('devOtp')}: <strong>{devOtp}</strong>
        </p>
      )}
    </div>
  );
}
