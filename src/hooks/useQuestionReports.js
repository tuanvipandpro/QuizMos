import { useEffect, useRef, useState } from 'react';
import questionReportService from '../services/questionReportService';
import { canSubmitReports, createReportPayload, reportError } from '../utils/questionReports.js';

const emptyForm = { category: 'question', explanationSource: 'none', reason: '' };
const emptyList = { items: [], cursor: null };

export function useQuestionReports({ quiz, question, user }) {
  const active = useRef(null);
  const [view, setView] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState(null);
  const [list, setList] = useState(emptyList);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const [failedPage, setFailedPage] = useState(null);
  const eligible = canSubmitReports(user);

  useEffect(
    () => () => {
      active.current = null;
    },
    []
  );

  function close() {
    active.current = null;
    setView(null);
    setPending(false);
    setError(null);
  }

  async function run(operation, receive, failed = () => {}) {
    if (active.current || !eligible) return;
    const request = {};
    active.current = request;
    setPending(true);
    setError(null);
    try {
      const result = await operation();
      if (active.current === request) receive(result);
    } catch (error) {
      if (active.current === request) {
        setError(error?.code ?? 'REPORT_FAILED');
        failed();
      }
    } finally {
      if (active.current === request) {
        active.current = null;
        setPending(false);
      }
    }
  }

  function load(cursor = null) {
    setFailedPage(null);
    return run(
      () => questionReportService.list(user.uid, cursor),
      (result) =>
        setList((previous) => ({
          items: cursor ? [...previous.items, ...result.items] : result.items,
          cursor: result.cursor,
        })),
      () => setFailedPage({ cursor })
    );
  }

  return {
    view,
    form,
    preview,
    receipt,
    list,
    error,
    pending,
    eligible,
    failedPage,
    close,
    load,
    open() {
      setView('edit');
    },
    edit() {
      setView('edit');
      setError(null);
    },
    change(field, value) {
      setError(null);
      setForm((previous) => ({
        ...previous,
        [field]: value,
        ...(field === 'category' && value !== 'explanation' ? { explanationSource: 'none' } : {}),
      }));
    },
    prepare: () =>
      run(
        () => {
          if (form.category === 'explanation' && form.explanationSource === 'none')
            throw reportError('EXPLANATION_SOURCE');
          return createReportPayload({ quiz, question, user, ...form });
        },
        (payload) => {
          setPreview(payload);
          setView('preview');
        }
      ),
    submit: () =>
      run(
        () => questionReportService.submit(user.uid, preview),
        (result) => {
          setForm(emptyForm);
          setPreview(null);
          setReceipt(result);
          setView('sent');
        }
      ),
    showList() {
      setList(emptyList);
      setView('list');
      return load();
    },
  };
}
