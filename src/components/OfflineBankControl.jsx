import React, { useEffect, useState, useRef } from 'react';
import { Button, Space, Typography } from 'antd';
import { useLanguage } from '../contexts/LanguageContext';
import {
  bankVersion,
  downloadOfflineBank,
  observeDownloads,
  offlineSupported,
  readOfflineMeta,
  removeOfflineBank,
} from '../services/offlineBanks.js';

function Download({ quiz }) {
  const { t } = useLanguage();
  const [meta, setMeta] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const pending = useRef(null);
  useEffect(() => {
    let current = true;
    const refresh = () =>
      readOfflineMeta(quiz.id).then(
        (value) => {
          if (current) setMeta(value);
        },
        () => {
          if (current) setStatus(t('Offline downloads are unavailable.'));
        }
      );
    refresh();
    const unsubscribe = observeDownloads(refresh);
    return () => {
      current = false;
      unsubscribe();
      pending.current?.abort();
    };
  }, [quiz.id, t]);
  async function change(remove) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setStatus('');
    try {
      if (remove) await removeOfflineBank(quiz.id, meta);
      else
        await downloadOfflineBank(
          quiz.id,
          meta,
          (count, total) =>
            setStatus(t('Downloading illustrations: {count}/{total}', { count, total })),
          controller.signal
        );
      setStatus('');
    } catch (error) {
      if (!controller.signal.aborted)
        setStatus(
          t(
            error.message.includes('offline') ||
              error.message.startsWith('A new version') ||
              error.message.startsWith('Download changed')
              ? error.message
              : 'Download failed. Check your connection and retry.'
          )
        );
    } finally {
      pending.current = null;
      setBusy(false);
    }
  }
  const latest = meta && meta.version === bankVersion(quiz.id).version;
  return (
    <Space wrap>
      {meta && (
        <Typography.Text>
          {t('Available offline')} · {(meta.bytes / 1048576).toFixed(1)} MB
        </Typography.Text>
      )}
      {meta && !latest && <Typography.Text>{t('Offline update available')}</Typography.Text>}
      {
        <Button disabled={busy} onClick={() => change(false)}>
          {t(meta ? 'Update download' : 'Download for offline practice')}
        </Button>
      }
      {meta && (
        <Button disabled={busy} onClick={() => change(true)}>
          {t('Remove download')}
        </Button>
      )}
      {status && <span role="status">{status}</span>}
    </Space>
  );
}
export default function OfflineBankControl({ quiz }) {
  return offlineSupported ? <Download key={quiz.id} quiz={quiz} /> : null;
}
