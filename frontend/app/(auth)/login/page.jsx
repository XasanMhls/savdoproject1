'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { usePreferences } from '@/components/providers/preferences-provider';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast-provider';
import { authService } from '@/services';
import { parseApiError } from '@/utils/format';

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const { t } = usePreferences();
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [devOtp, setDevOtp] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      toast.error(t('phoneRequired'));
      return;
    }

    try {
      setLoading(true);
      const res = await authService.sendOtp(identifier.trim());
      sessionStorage.setItem('savdo_identifier', identifier.trim().toLowerCase());
      if (res.data.devOtp) {
        setDevOtp(res.data.devOtp);
        sessionStorage.setItem('savdo_dev_otp', res.data.devOtp);
      }
      toast.success(t('otpSent'));
      router.push('/verify');
    } catch (error) {
      toast.error(parseApiError(error, t('otpSendFailed')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('access')}</p>
      <h1 className="mt-1 text-2xl font-bold text-ink">{t('signInOtp')}</h1>
      <p className="mt-2 text-sm text-slate-500">{t('signInHelp')}</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Input
          label={t('phoneOrEmail')}
          placeholder="+998901234567 or owner@shop.com"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />

        <Button disabled={loading} className="w-full">
          {loading ? t('sending') : t('sendOtp')}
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
