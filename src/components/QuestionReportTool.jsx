import React, { useEffect, useId, useRef } from 'react';
import { Alert, Button, Empty, Input, Modal, Space, Tag } from 'antd';
import { FlagOutlined } from '@ant-design/icons';
import { QUESTION_REPORTS_ENABLED } from '../config/questionReportConfig';
import { useLanguage } from '../contexts/LanguageContext';
import { quizUpdates } from '../data/quizUpdates';
import { useQuestionReports } from '../hooks/useQuestionReports';
import { canSubmitReports, REPORT_CATEGORIES } from '../utils/questionReports.js';
import { questionFingerprint } from '../utils/studySession';

const categories = {
  question: 'Question wording',
  answer: 'Marked answer',
  illustration: 'Illustration',
  explanation: 'Explanation',
};
const explanationSources = {
  none: 'None',
  included: 'Included explanation',
  'app-ai': 'App AI',
  byok: 'Your API key',
};
const statusLabels = {
  submitted: 'Report submitted',
  'in-review': 'In review',
  resolved: 'Resolved',
  rejected: 'Rejected',
};
const sourceLabels = {
  bank: 'Public quiz',
  'cloud-custom': 'Saved private quiz',
  'tab-upload': 'Tab upload',
};
const errors = {
  REPORT_REASON: 'Enter a reason between 10 and 2,000 characters.',
  REPORT_SENSITIVE: 'Remove any credentials from the reason.',
  REPORT_EXPLANATION_SOURCE: 'Select the explanation source.',
  REPORT_QUOTA: 'You can send up to 5 new reports in 24 hours. Try again later.',
  REPORT_INVALID: 'This report could not be verified. Check your input and try again.',
  REPORT_OWNER: 'This quiz belongs to a different account.',
  'permission-denied': 'Report access was denied. Check your account or reopen the current quiz.',
};

function ReportPreview({ payload, t }) {
  const { source } = payload;
  const entries = [
    ['Schema version', payload.schemaVersion],
    ['Quiz source', t(sourceLabels[source.kind])],
    ['Quiz ID', source.quizId],
    ['Question ID', source.questionId],
    ['Content version', source.contentVersion ?? t('None')],
    ['Question fingerprint', source.fingerprint],
    ['Problem type', t(categories[payload.category])],
    ['Explanation source', t(explanationSources[payload.explanationSource])],
    ['Report reason', payload.reason],
  ];
  return (
    <dl className="question-report-preview">
      {entries.map(([label, value]) => (
        <div key={label}>
          <dt>{t(label)}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ReportList({ state, language, t }) {
  const date = new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en', { dateStyle: 'medium' });
  return (
    <>
      {!state.pending && !state.error && !state.list.items.length && (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('You have no reports yet.')} />
      )}
      {!!state.list.items.length && (
        <ul className="question-report-list">
          {state.list.items.map(({ id, payload, review, createdAt }) => (
            <li key={id}>
              <Tag>{t(statusLabels[review.status])}</Tag>{' '}
              <time dateTime={new Date(createdAt).toISOString()}>{date.format(createdAt)}</time>
              <p>
                {payload.source.quizId} · {t('Question ID')} {payload.source.questionId}
              </p>
              <p>{payload.reason}</p>
              {review.note && (
                <p>
                  {t('Reviewer note')} · {review.reviewer}: {review.note}
                </p>
              )}
              {review.updateId && quizUpdates.some((entry) => entry.id === review.updateId) && (
                <a
                  href={`#/updates?entry=${encodeURIComponent(review.updateId)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('View reviewed quiz update')}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      {state.failedPage ? (
        <Button onClick={() => state.load(state.failedPage.cursor)} disabled={state.pending}>
          {t('Retry')}
        </Button>
      ) : (
        state.list.cursor && (
          <Button onClick={() => state.load(state.list.cursor)} disabled={state.pending}>
            {t('Load more')}
          </Button>
        )
      )}
    </>
  );
}

function ReportDialog({ quiz, question, user, explanationsAllowed, onSignIn }) {
  const { t, language } = useLanguage();
  const state = useQuestionReports({ quiz, question, user });
  const id = useId();
  const reason = useRef(null);
  const source = useRef(null);
  const status = useRef(null);
  const preview = useRef(null);
  const { error, view } = state;
  useEffect(() => {
    if (view === 'preview' && !error) preview.current?.focus();
    if (view === 'list' || view === 'sent') status.current?.focus();
    if (error === 'REPORT_REASON' || error === 'REPORT_SENSITIVE') reason.current?.focus();
    else if (error === 'REPORT_EXPLANATION_SOURCE') source.current?.focus();
    else if (error) status.current?.focus();
  }, [view, error]);

  return (
    <>
      <Button icon={<FlagOutlined aria-hidden="true" />} onClick={state.open}>
        {t('Report a problem')}
      </Button>
      <Modal
        title={t('Report a problem')}
        open={!!view}
        onCancel={state.close}
        destroyOnHidden
        rootClassName="question-report-modal"
        footer={
          <Space wrap>
            <Button onClick={state.close}>{t('Close')}</Button>
            {state.eligible && view === 'edit' && (
              <>
                <Button onClick={state.showList} disabled={state.pending}>
                  {t('My reports')}
                </Button>
                <Button type="primary" disabled={state.pending} htmlType="submit" form={id}>
                  {t('Preview report')}
                </Button>
              </>
            )}
            {view === 'preview' && (
              <>
                <Button onClick={state.edit} disabled={state.pending}>
                  {t('Edit report')}
                </Button>
                <Button type="primary" onClick={state.submit} disabled={state.pending}>
                  {t('Send report')}
                </Button>
              </>
            )}
            {view === 'sent' && <Button onClick={state.showList}>{t('My reports')}</Button>}
            {view === 'list' && (
              <Button onClick={state.edit} disabled={state.pending}>
                {t('New report')}
              </Button>
            )}
          </Space>
        }
      >
        <div ref={status} tabIndex={-1}>
          {state.pending && view !== 'sent' && (
            <p role="status">
              {t(
                view === 'list'
                  ? 'Loading reports…'
                  : view === 'preview'
                    ? 'Sending report…'
                    : 'Preparing report…'
              )}
            </p>
          )}
          {error && (
            <Alert
              type="error"
              message={t(errors[error] || 'Could not load or send the report. Try again.')}
            />
          )}
          {view === 'sent' && (
            <Alert
              type="success"
              role="status"
              message={t(
                state.receipt.duplicate ? 'This report was already submitted.' : 'Report submitted'
              )}
            />
          )}
          {view === 'list' && <h3>{t('My reports')}</h3>}
        </div>
        {!state.eligible && (
          <>
            <p>
              {t('Sign in with a verified account to send private reports and check their status.')}
            </p>
            {!user && onSignIn && (
              <Button
                onClick={() => {
                  state.close();
                  onSignIn();
                }}
              >
                {t('Sign in')}
              </Button>
            )}
          </>
        )}
        {state.eligible && view === 'edit' && (
          <form
            id={id}
            className="quiz-exam-fields question-report-fields"
            onSubmit={(event) => {
              event.preventDefault();
              state.prepare();
            }}
          >
            <label htmlFor={id + '-category'}>
              {t('Problem type')}
              <select
                id={id + '-category'}
                value={state.form.category}
                onChange={(event) => state.change('category', event.target.value)}
              >
                {REPORT_CATEGORIES.filter(
                  (value) => explanationsAllowed || value !== 'explanation'
                ).map((value) => (
                  <option value={value} key={value}>
                    {t(categories[value])}
                  </option>
                ))}
              </select>
            </label>
            {state.form.category === 'explanation' && (
              <label htmlFor={id + '-source'}>
                {t('Explanation source')}
                <select
                  ref={source}
                  id={id + '-source'}
                  value={state.form.explanationSource}
                  aria-invalid={error === 'REPORT_EXPLANATION_SOURCE'}
                  onChange={(event) => state.change('explanationSource', event.target.value)}
                >
                  <option value="none">{t('Choose an explanation source')}</option>
                  {Object.entries(explanationSources)
                    .filter(([key]) => key !== 'none')
                    .map(([key, label]) => (
                      <option key={key} value={key}>
                        {t(label)}
                      </option>
                    ))}
                </select>
              </label>
            )}
            <label htmlFor={id + '-reason'}>
              {t('Report reason')}
              <Input.TextArea
                id={id + '-reason'}
                ref={reason}
                rows={3}
                value={state.form.reason}
                aria-describedby={id + '-privacy'}
                aria-invalid={error === 'REPORT_REASON' || error === 'REPORT_SENSITIVE'}
                onChange={(event) => state.change('reason', event.target.value)}
              />
            </label>
            <p id={id + '-privacy'}>
              {t(
                'Use 10–2,000 characters. Leave out credentials, personal data and private quiz text.'
              )}
            </p>
          </form>
        )}
        {view === 'preview' && (
          <div ref={preview} tabIndex={-1}>
            <h3>{t('Review what will be sent')}</h3>
            <p>
              {t(
                'QuizMos sends the fields below with your signed-in account. A reviewer checks the report before any correction.'
              )}
            </p>
            <ReportPreview payload={state.preview} t={t} />
          </div>
        )}
        {view === 'list' && <ReportList state={state} language={language} t={t} />}
      </Modal>
    </>
  );
}

export default function QuestionReportTool({ quiz, question, user, ...rest }) {
  if (!QUESTION_REPORTS_ENABLED || !quiz || !question) return null;
  const key = JSON.stringify([
    user?.uid,
    canSubmitReports(user),
    quiz.kind,
    quiz.id,
    quiz.contentVersion,
    questionFingerprint([question]),
  ]);
  return <ReportDialog key={key} quiz={quiz} question={question} user={user} {...rest} />;
}
