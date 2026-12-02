import React from 'react';
import { Alert, Button, Empty, Input, Modal, Popconfirm, Space, Typography } from 'antd';
import { useLanguage } from '../contexts/LanguageContext';
import { useBankDiscussion } from '../hooks/useBankDiscussion';
import { DISCUSSIONS_ENABLED } from '../config/discussionConfig';
import '../styles/bank-discussion.css';
const views = {
  threads: 'Topics',
  mine: 'My posts',
  pending: 'Pending review',
  published: 'Published posts',
  hidden: 'Hidden posts',
  reports: 'Reported posts',
};
function Discussion({ quiz, user }) {
  const { t } = useLanguage();
  const s = useBankDiscussion(quiz, user);
  const button = (label, fn) => (
    <Button key={label} disabled={s.busy} onClick={fn}>
      {t(label)}
    </Button>
  );
  const review = (item) => (
    <Space wrap>
      {item.status !== 'published' && button('Approve', () => s.moderate(item, 'publish'))}
      {item.status !== 'hidden' && button('Hide post', () => s.moderate(item, 'hide'))}
      {item.status === 'published' &&
        !item.thread &&
        button(item.locked ? 'Unlock discussion' : 'Lock discussion', () =>
          s.moderate(item, item.locked ? 'unlock' : 'lock')
        )}
    </Space>
  );
  const reference = (item) =>
    item.questionId && (
      <p>
        {t('Question ID')} {item.questionId} · {t('Question fingerprint')}{' '}
        <code>{item.fingerprint}</code>
      </p>
    );
  return (
    <>
      <Button onClick={() => s.navigate('threads')}>{t('Discussion')}</Button>
      <Modal
        open={!!s.view}
        title={t('Discussion') + ' · ' + quiz.code}
        onCancel={s.close}
        footer={null}
        destroyOnHidden
        className="bank-discussion"
      >
        {s.error && <Alert role="alert" type="error" message={t(s.error)} />}
        {s.message && <p role="status">{t(s.message)}</p>}
        {s.draft ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              s.save();
            }}
          >
            <label>
              {t('Public alias')}
              <Input
                required
                maxLength={60}
                value={s.draft.alias}
                onChange={(e) => s.edit('alias', e.target.value)}
              />
            </label>
            <label>
              {t('Message for review')}
              <Input.TextArea
                required
                maxLength={2000}
                rows={4}
                value={s.draft.text}
                onChange={(e) => s.edit('text', e.target.value)}
              />
            </label>
            <label>
              {t('Related question')}
              <select
                value={s.draft.questionId}
                onChange={(e) => s.edit('questionId', e.target.value)}
              >
                <option value="">{t('None')}</option>
                {quiz.questions.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.id}
                  </option>
                ))}
              </select>
            </label>
            <p>
              {t(
                'Your alias and message become public after review. Leave out personal information.'
              )}
            </p>
            <Space wrap>
              {button('Cancel', s.cancelDraft)}
              <Button htmlType="submit" type="primary" disabled={s.busy}>
                {t('Submit for review')}
              </Button>
            </Space>
          </form>
        ) : (
          <>
            <Space wrap>
              {Object.entries(views)
                .filter(([key]) => key === 'threads' || (key === 'mine' ? s.verified : s.moderator))
                .map(([key, label]) => button(label, () => s.navigate(key)))}
            </Space>
            <h3>{t(s.view === 'replies' ? 'Replies' : views[s.view] || 'Topics')}</h3>
            {s.view === 'replies' && (
              <p>
                {s.thread.alias} · {s.thread.text}
              </p>
            )}
            {(s.view === 'threads' || s.view === 'replies') &&
              (s.verified ? (
                !s.thread?.locked &&
                button(s.view === 'threads' ? 'New topic' : 'Write a reply', () => s.compose())
              ) : (
                <p>{t('Sign in with a verified account to post.')}</p>
              ))}
            {s.busy && <p role="status">{t('Loading…')}</p>}
            {!s.busy && !s.error && !s.rows.length && (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('No posts here yet.')} />
            )}
            <ul>
              {s.rows.map((item) => (
                <li key={item.id}>
                  {s.view === 'reports' ? (
                    <>
                      <p>
                        {t('Reported post')} · {item.post}
                      </p>
                      {button('Inspect report', () => s.inspect(item))}{' '}
                      {button('Dismiss report', () => s.dismiss(item))}
                      {s.target?.id === item.post && (
                        <>
                          <p>{s.target.text}</p>
                          {s.target.status !== 'removed' && review(s.target)}
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <Typography.Text strong>{item.alias}</Typography.Text>
                      {item.locked && ' · ' + t('Locked')}
                      {item.status && ' · ' + t(item.status)}
                      <p>{item.text}</p>
                      {reference(item)}
                      <Space wrap>
                        {s.view === 'threads' &&
                          button('Replies', () => s.navigate('replies', item))}
                        {['threads', 'replies'].includes(s.view) &&
                          s.verified &&
                          button('Report post', () => s.report(item))}
                        {s.view === 'mine' && item.status !== 'removed' && (
                          <>
                            {button('Edit post', () => s.compose(item))}
                            <Popconfirm
                              title={t('Delete this post?')}
                              onConfirm={() => s.remove(item)}
                            >
                              <Button danger disabled={s.busy}>
                                {t('Delete')}
                              </Button>
                            </Popconfirm>
                          </>
                        )}
                        {s.moderator &&
                          ['pending', 'hidden', 'published'].includes(s.view) &&
                          review(item)}
                      </Space>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <Space wrap>
              {button('Refresh', s.refresh)}
              {s.cursor && button('Load more', s.more)}
            </Space>
          </>
        )}
      </Modal>
    </>
  );
}
export default function BankDiscussion({ quiz, user }) {
  return DISCUSSIONS_ENABLED && quiz?.kind === 'bank' ? (
    <Discussion
      key={JSON.stringify([quiz.id, user?.uid, user?.emailVerified, user?.isAnonymous])}
      quiz={quiz}
      user={user}
    />
  ) : null;
}
