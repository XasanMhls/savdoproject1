import './globals.css';
import { PreferencesProvider } from '@/components/providers/preferences-provider';
import OfflineBanner from '@/components/ui/offline-banner';
import { ToastProvider } from '@/components/ui/toast-provider';

export const metadata = {
  title: 'SAVDO',
  description: 'Sales management system for small businesses'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <PreferencesProvider>
          <ToastProvider>
            <OfflineBanner />
            {children}
          </ToastProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
