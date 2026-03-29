'use client';

import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePreferences } from '@/components/providers/preferences-provider';
import { Input } from '@/components/ui/input';
import { useProfile } from '@/hooks/use-profile';
import { authService, settingsService } from '@/services';
import { parseApiError } from '@/utils/format';
import { useToast } from '@/components/ui/toast-provider';

export default function SettingsPage() {
  const router = useRouter();
  const toast = useToast();
  const { t } = usePreferences();
  const { profile, setProfile, loading } = useProfile();
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    setName(profile?.fullName || '');
  }, [profile]);

  const onSave = async () => {
    try {
      setSaving(true);
      const res = await settingsService.updateProfile({ fullName: name });
      setProfile(res.data);
      setName(res.data.fullName || '');
      toast.success(t('profileUpdated'));
    } catch (error) {
      toast.error(parseApiError(error, t('failedProfileUpdate')));
    } finally {
      setSaving(false);
    }
  };

  const onLogout = async () => {
    try {
      await authService.logout();
      router.push('/login');
      router.refresh();
    } catch (error) {
      toast.error(parseApiError(error, t('logoutFailed')));
    }
  };

  if (loading) {
    return (
      <div className="space-y-3 rounded-2xl bg-white p-6 shadow-soft">
        <div className="shimmer h-5 w-36 rounded-lg" />
        <div className="shimmer h-11 w-full rounded-xl" />
        <div className="shimmer h-11 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <Card>
        <h2 className="text-lg font-bold">{t('userProfile')}</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Input
            label={t('fullName')}
            placeholder={t('ownerName')}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input label={t('identifier')} value={profile?.identifier || ''} disabled />
        </div>
        <p className="mt-2 text-xs text-slate-500">{t('joined')} {dayjs(profile?.createdAt).format('DD MMM YYYY')}</p>
        <Button className="mt-4" onClick={onSave} disabled={saving}>
          {saving ? t('saving') : t('saveChanges')}
        </Button>
      </Card>

      <Card className="border border-rose-100">
        <h3 className="text-base font-bold text-ink">{t('session')}</h3>
        <p className="mt-1 text-sm text-slate-500">{t('logoutSecurely')}</p>
        <Button variant="danger" className="mt-4" onClick={onLogout}>
          {t('logout')}
        </Button>
      </Card>
    </div>
  );
}
