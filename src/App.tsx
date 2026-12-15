import LoadingSpinner from '@app/components/Common/LoadingSpinner';
import Layout from '@app/components/Layout';
import LoadingBar from '@app/components/LoadingBar';
import PWAHeader from '@app/components/PWAHeader';
import ServiceWorkerSetup from '@app/components/ServiceWorkerSetup';
import StatusChecker from '@app/components/StatusChecker';
import { InteractionProvider } from '@app/context/InteractionContext';
import { LanguageContext } from '@app/context/LanguageContext';
import { SettingsProvider } from '@app/context/SettingsContext';
import { UserContext } from '@app/context/UserContext';
import { Permission, useUser } from '@app/hooks/useUser';
import '@app/styles/globals.css';
import { initialSettings, initialUser } from '@app/utils/documentData';
import { polyfillIntl } from '@app/utils/polyfillIntl';
import '@fontsource-variable/inter';
import type { AvailableLocale } from '@server/types/languages';
import { Outlet, useLocation } from '@tanstack/react-router';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { IntlProvider } from 'react-intl';
import { SWRConfig } from 'swr';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const loadLocaleData = (locale: AvailableLocale): Promise<any> => {
  switch (locale) {
    case 'ar':
      return import('./i18n/locale/ar.json');
    case 'bg':
      return import('./i18n/locale/bg.json');
    case 'ca':
      return import('./i18n/locale/ca.json');
    case 'cs':
      return import('./i18n/locale/cs.json');
    case 'da':
      return import('./i18n/locale/da.json');
    case 'de':
      return import('./i18n/locale/de.json');
    case 'el':
      return import('./i18n/locale/el.json');
    case 'es':
      return import('./i18n/locale/es.json');
    case 'es-MX':
      return import('./i18n/locale/es_MX.json');
    case 'et':
      return import('./i18n/locale/et.json');
    case 'fi':
      return import('./i18n/locale/fi.json');
    case 'fr':
      return import('./i18n/locale/fr.json');
    case 'he':
      return import('./i18n/locale/he.json');
    case 'hi':
      return import('./i18n/locale/hi.json');
    case 'hr':
      return import('./i18n/locale/hr.json');
    case 'hu':
      return import('./i18n/locale/hu.json');
    case 'it':
      return import('./i18n/locale/it.json');
    case 'ja':
      return import('./i18n/locale/ja.json');
    case 'ko':
      return import('./i18n/locale/ko.json');
    case 'lb':
      return import('./i18n/locale/lb.json');
    case 'lt':
      return import('./i18n/locale/lt.json');
    case 'nb-NO':
      return import('./i18n/locale/nb_NO.json');
    case 'nl':
      return import('./i18n/locale/nl.json');
    case 'pl':
      return import('./i18n/locale/pl.json');
    case 'pt-BR':
      return import('./i18n/locale/pt_BR.json');
    case 'pt-PT':
      return import('./i18n/locale/pt_PT.json');
    case 'ro':
      return import('./i18n/locale/ro.json');
    case 'ru':
      return import('./i18n/locale/ru.json');
    case 'sq':
      return import('./i18n/locale/sq.json');
    case 'sr':
      return import('./i18n/locale/sr.json');
    case 'sv':
      return import('./i18n/locale/sv.json');
    case 'tr':
      return import('./i18n/locale/tr.json');
    case 'uk':
      return import('./i18n/locale/uk.json');
    case 'vi':
      return import('./i18n/locale/vi.json');
    case 'zh-CN':
      return import('./i18n/locale/zh_Hans.json');
    case 'zh-TW':
      return import('./i18n/locale/zh_Hant.json');
    default:
      return import('./i18n/locale/en.json');
  }
};

type MessagesType = Record<string, string>;

const AppBadgeUpdater = () => {
  const pathname = useLocation({ select: (location) => location.pathname });
  const { hasPermission } = useUser();

  useEffect(() => {
    const requestsCount = async () => {
      const response = await axios.get('/api/v1/request/count');
      return response.data;
    };

    const newNavigator = navigator as unknown as {
      setAppBadge?: (count: number) => Promise<void>;
      clearAppBadge?: () => Promise<void>;
    };

    const handleBadgeUpdate = () => {
      if ('setAppBadge' in newNavigator) {
        if (
          !pathname.match(/(login|setup|resetpassword)/) &&
          hasPermission(Permission.ADMIN)
        ) {
          requestsCount().then((data) => {
            if (data.pending > 0) {
              newNavigator.setAppBadge?.(data.pending);
            } else {
              newNavigator.clearAppBadge?.();
            }
          });
        } else {
          newNavigator.clearAppBadge?.();
        }
      }
    };

    handleBadgeUpdate();
    window.addEventListener('focus', handleBadgeUpdate);

    return () => {
      window.removeEventListener('focus', handleBadgeUpdate);
    };
  }, [hasPermission, pathname]);

  return null;
};

const initialLocale = (initialUser?.settings?.locale ||
  initialSettings.locale) as AvailableLocale;

const App = () => {
  const pathname = useLocation({ select: (location) => location.pathname });
  const [loadedMessages, setMessages] = useState<MessagesType>();
  const [currentLocale, setLocale] = useState<AvailableLocale>(initialLocale);

  useEffect(() => {
    let cancelled = false;

    Promise.all([loadLocaleData(currentLocale), polyfillIntl()]).then(
      ([messages]) => {
        if (!cancelled) {
          setMessages(messages.default ?? messages);
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [currentLocale]);

  if (!loadedMessages) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900">
        <LoadingSpinner />
      </div>
    );
  }

  const isBareRoute = Boolean(pathname.match(/(login|setup|resetpassword)/));

  return (
    <SWRConfig
      value={{
        fetcher: (url) => axios.get(url).then((res) => res.data),
        fallback: initialUser
          ? {
              '/api/v1/auth/me': initialUser,
            }
          : {},
      }}
    >
      <LanguageContext.Provider value={{ locale: currentLocale, setLocale }}>
        <IntlProvider
          locale={currentLocale}
          defaultLocale="en"
          messages={loadedMessages}
        >
          <LoadingBar />
          <SettingsProvider currentSettings={initialSettings}>
            <InteractionProvider>
              <PWAHeader applicationTitle={initialSettings.applicationTitle} />
              <AppBadgeUpdater />
              <StatusChecker />
              <ServiceWorkerSetup />
              <UserContext initialUser={initialUser}>
                {isBareRoute ? (
                  <Outlet />
                ) : (
                  <Layout>
                    <Outlet />
                  </Layout>
                )}
              </UserContext>
              <Toaster
                position="top-right"
                toastOptions={{ duration: 4000 }}
                containerStyle={{
                  zIndex: 10000,
                  paddingTop: 'env(safe-area-inset-top)',
                }}
              />
            </InteractionProvider>
          </SettingsProvider>
        </IntlProvider>
      </LanguageContext.Provider>
    </SWRConfig>
  );
};

export default App;
