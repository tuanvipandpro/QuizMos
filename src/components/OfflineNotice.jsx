import React, { useSyncExternalStore } from 'react';
import { Alert } from 'antd';
import { useLanguage } from '../contexts/LanguageContext';
function subscribe(update) {
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  return () => {
    window.removeEventListener('online', update);
    window.removeEventListener('offline', update);
  };
}
export default function OfflineNotice() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  const { t } = useLanguage();
  return online ? null : (
    <Alert
      role="status"
      type="info"
      message={t(
        'Offline. Downloaded banks support Practice. AI and cloud features require a connection.'
      )}
    />
  );
}
