import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Empty, Modal, Space, Typography } from 'antd';
import { ArrowLeftOutlined, FlagFilled, FlagOutlined, ReloadOutlined } from '@ant-design/icons';
import Question from './Question';
import QuestionNavigator from './QuestionNavigator';
import StudyNavigation from './StudyNavigation';
import ExamTimer from './ExamTimer';
import { useCompactStudyLayout } from '../hooks/useCompactStudyLayout';
import ExplanationDialogs from './ExplanationDialogs';
import { useExplanation } from '../hooks/useExplanation';
import { useStudySession } from '../hooks/useStudySession';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../contexts/LanguageContext';
import {
  createExamSession,
  examStats,
  finishExam,
  sessionKey,
  answerExamQuestion,
} from '../utils/studySession';
import { EXAM_HISTORY_ENABLED } from '../config/examHistoryConfig';
import { useExamArchive } from '../hooks/useExamArchive';
import CertificationProfileInfo from './CertificationProfileInfo';
import ExamArchiveStatus from './ExamArchiveStatus';
import ExamReviewFilters from './ExamReviewFilters';
import { isAnswerComplete, isAnswerCorrect } from '../utils/questionModel';
import { EXAM_REVIEW_FILTERS, matchesExamReviewFilter } from '../utils/examReviewFilters.js';
import { scrollToTop } from '../utils/scroll';
import { getExamFeedbackMode } from '../data/examModes';
import { STUDY_NOTEBOOK_ENABLED } from '../config/studyNotebookConfig';
import { QUESTION_REPORTS_ENABLED } from '../config/questionReportConfig';
import { notebookSession } from '../utils/studyNotebookCapture.js';
import { useNotebookCapture } from '../hooks/useNotebookCapture';
import NotebookCaptureStatus from './NotebookCaptureStatus';
import NotebookQuestionTools from './NotebookQuestionTools';
import QuestionReportTool from './QuestionReportTool';

const { Title, Text, Paragraph } = Typography;

export default function ExamMode({
  questions,
  quizId,
  quizName,
  onExit,
  onRestart,
  onRunningChange,
  examTimeMinutes,
  examQuestionCount = 50,
  feedbackMode,
  selectionQuestions,
  sessionSettings,
  restoredSession,
  fresh,
  historySource,
  onHistory,
  onSignIn,
  sourceQuiz,
  notebook,
}) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const compact = useCompactStudyLayout();
  const [session, setSession, draftSaved] = useStudySession(
    sessionKey(user?.uid, quizId, 'exam'),
    questions,
    'exam',
    () => {
      if (restoredSession) return restoredSession;
      const created = createExamSession(questions, examQuestionCount, examTimeMinutes, {
        feedbackMode,
        selectionQuestions,
        sessionSettings,
        historyOwner: user?.uid || null,
        captureHistory: EXAM_HISTORY_ENABLED && !!historySource,
        historySource,
      });
      return {
        ...created,
        notebook: notebookSession(
          user?.uid,
          STUDY_NOTEBOOK_ENABLED &&
            !user?.isAnonymous &&
            !!sourceQuiz &&
            sourceQuiz.kind !== 'tab-upload',
          created.attemptId
        ),
      };
    },
    {
      fresh,
      historyOwner: user?.uid || null,
      captureHistory: EXAM_HISTORY_ENABLED && !!historySource,
      historySource,
    }
  );
  const archive = useExamArchive(session, user?.uid, questions);
  const capture = useNotebookCapture(session, sourceQuiz, user?.uid, 'exam');
  const [submitOpen, setSubmitOpen] = useState(false);
  const filter = EXAM_REVIEW_FILTERS.some(([value]) => value === session.reviewFilter)
    ? session.reviewFilter
    : 'all';
  const stats = useMemo(() => examStats(session), [session]);
  const question = session.questions[session.index];
  const feedback = getExamFeedbackMode(session.feedbackMode);
  const showFeedback =
    session.submitted ||
    (feedback.perQuestion && isAnswerComplete(question, session.answers[session.index]));
  const ai = useExplanation(question, user?.uid);
  const finish = (expired) => {
    setSubmitOpen(false);
    setSession((previous) => finishExam(previous, Date.now(), !expired));
  };
  useEffect(() => {
    onRunningChange(!session.submitted);
    return () => onRunningChange(false);
  }, [session.submitted, onRunningChange]);
  useEffect(() => {
    if (session.submitted) {
      setSubmitOpen(false);
      return;
    }
    const check = () => {
      if (Date.now() >= session.deadline) setSession((previous) => finishExam(previous));
    };
    check();
    const timer = setInterval(check, 1000);
    return () => clearInterval(timer);
  }, [session.deadline, session.submitted, setSession]);
  const matches = (index, type) => {
    const complete = isAnswerComplete(session.questions[index], session.answers[index]);
    const correct = isAnswerCorrect(session.questions[index], session.answers[index]);
    return matchesExamReviewFilter(type, { complete, correct }, session.flags.includes(index));
  };
  const indexes = session.questions
    .map((_, index) => index)
    .filter((index) => !session.submitted || matches(index, filter));
  const go = (index) => {
    setSession((previous) => ({
      ...previous,
      index,
      ...(previous.submitted && !matches(index, filter) ? { reviewFilter: 'all' } : {}),
    }));
    scrollToTop();
  };
  const selectFilter = (value) => {
    const first = session.questions.findIndex((_, index) => matches(index, value));
    setSession((previous) => ({
      ...previous,
      reviewFilter: value,
      index: first >= 0 ? first : previous.index,
    }));
  };
  const position = indexes.indexOf(session.index);
  const answer = (value) => setSession((previous) => answerExamQuestion(previous, value));
  const toggleFlag = () =>
    setSession((previous) => ({
      ...previous,
      flags: previous.flags.includes(previous.index)
        ? previous.flags.filter((index) => index !== previous.index)
        : [...previous.flags, previous.index],
    }));
  const score = (stats.correct / session.questions.length) * 100;
  return (
    <div className="study-page exam-page">
      <div className="study-heading">
        <div>
          <Button type="text" icon={<ArrowLeftOutlined aria-hidden="true" />} onClick={onExit}>
            {t('Back to quiz overview')}
          </Button>
          <Title level={1}>{t(session.submitted ? 'Exam results' : 'Mock exam')}</Title>
          <Text type="secondary">{quizName}</Text>
          <Paragraph>
            {t(
              session.sessionSettings?.kind === 'cert'
                ? 'Certification format'
                : 'Custom timed training'
            )}
          </Paragraph>
          <Paragraph className="exam-mode-label">
            {t('Exam mode')}: <strong>{t(feedback.label)}</strong>
          </Paragraph>
        </div>
      </div>
      {session.submitted && (
        <>
          {session.timeExpired && <Alert type="info" showIcon message={t('Time is up')} />}
          <ExamArchiveStatus state={archive} onHistory={onHistory} onSignIn={onSignIn} />
          <CertificationProfileInfo profile={session.sessionSettings?.profile} />
          <NotebookCaptureStatus capture={capture} />
          <section className="exam-score">
            <div>
              <Text type="secondary">{t('Raw accuracy')}</Text>
              <div className="score-number">
                {stats.correct}
                <small> / {session.questions.length}</small>
              </div>
              <Text strong>
                {score.toFixed(1)}% ·{' '}
                {t(score > 80 ? 'QuizMos benchmark met' : 'QuizMos benchmark not met')}
              </Text>
              <Paragraph type="secondary">
                {t(
                  'QuizMos study benchmark: more than 80% raw accuracy. This is not an official certification result.'
                )}
              </Paragraph>
              {feedback.perQuestion && (
                <Paragraph type="secondary">
                  {t('Learning exam score uses your final answers.')}
                </Paragraph>
              )}
            </div>
            <div className="score-stats">
              <div>
                <strong>{stats.correct}</strong>
                <span>{t('Correct')}</span>
              </div>
              <div>
                <strong>{stats.incorrect}</strong>
                <span>{t('Incorrect')}</span>
              </div>
              <div>
                <strong>{stats.unanswered}</strong>
                <span>{t('Unanswered')}</span>
              </div>
            </div>
            <Space wrap>
              <Button type="primary" onClick={() => selectFilter('missed')}>
                {t('Review missed questions')}
              </Button>
              <Button icon={<ReloadOutlined aria-hidden="true" />} onClick={onRestart}>
                {t('Start a new exam')}
              </Button>
            </Space>
          </section>
          <ExamReviewFilters label="Exam results" value={filter} onChange={selectFilter} />
        </>
      )}
      <div className="study-workspace">
        <div className="study-main">
          {indexes.length ? (
            <>
              <div className="study-position">
                <Text strong>
                  {t('Question {number} of {total}', {
                    number: session.index + 1,
                    total: session.questions.length,
                  })}
                </Text>
                <Text type="secondary">
                  {t('{count} of {total} answered', {
                    count: stats.answered,
                    total: session.questions.length,
                  })}
                </Text>
              </div>
              {(session.submitted || (QUESTION_REPORTS_ENABLED && sourceQuiz)) && (
                <div className="study-question-tools">
                  {session.submitted && (
                    <NotebookQuestionTools
                      key={`${user?.uid || 'guest'}:${session.index}:${question.id}`}
                      quiz={sourceQuiz}
                      question={question}
                      notebook={notebook}
                      onSignIn={onSignIn}
                    />
                  )}
                  <QuestionReportTool
                    user={user}
                    quiz={sourceQuiz}
                    question={question}
                    onSignIn={onSignIn}
                    explanationsAllowed={session.submitted}
                  />
                </div>
              )}
              <Question
                data={question}
                publicBankId={sourceQuiz?.kind === 'bank' ? sourceQuiz.id : undefined}
                question={question.question}
                imageUrl={question.imageUrl}
                options={question.options}
                selectedAnswer={session.answers[session.index]}
                onSelectAnswer={answer}
                showFeedback={showFeedback}
                isCorrect={isAnswerCorrect(question, session.answers[session.index])}
                correctOptions={question.answer}
                readOnly={session.submitted}
                showOptionKey={false}
                sortOptions={false}
              />
              <div className="study-secondary-actions">
                {!session.submitted && (
                  <>
                    <Button
                      icon={
                        session.flags.includes(session.index) ? (
                          <FlagFilled aria-hidden="true" />
                        ) : (
                          <FlagOutlined aria-hidden="true" />
                        )
                      }
                      aria-pressed={session.flags.includes(session.index)}
                      onClick={toggleFlag}
                    >
                      {t(session.flags.includes(session.index) ? 'Unflag' : 'Flag')}
                    </Button>
                    <Button type="primary" onClick={() => setSubmitOpen(true)}>
                      {t('Submit exam')}
                    </Button>
                  </>
                )}
              </div>
              {session.submitted && <ExplanationDialogs question={question} state={ai} inline />}
              <StudyNavigation
                label={t(session.submitted ? 'Exam results' : 'Mock exam')}
                previousDisabled={position <= 0}
                nextDisabled={position < 0 || position === indexes.length - 1}
                onPrevious={() => go(indexes[position - 1])}
                onNext={() => go(indexes[position + 1])}
                explanation={session.submitted ? ai : null}
                timer={
                  compact && !session.submitted ? <ExamTimer deadline={session.deadline} /> : null
                }
              />
            </>
          ) : (
            <Empty description={t('No questions match this filter.')} />
          )}
          <div className="draft-status">
            <Text type="secondary" role="status">
              {t(
                draftSaved
                  ? 'Draft saved in this tab'
                  : 'Draft storage is unavailable in this browser.'
              )}
            </Text>
          </div>
        </div>
        <div className="exam-sidebar">
          {!compact && !session.submitted && <ExamTimer deadline={session.deadline} />}
          <QuestionNavigator
            questions={session.questions}
            answers={session.answers}
            index={session.index}
            onNavigate={go}
            flags={session.flags}
            review={session.submitted}
            indexes={indexes}
          />
        </div>
      </div>
      <Modal
        title={t('Review before submitting')}
        open={submitOpen && !session.submitted}
        onCancel={() => setSubmitOpen(false)}
        onOk={() => finish(false)}
        okText={t('Submit and view results')}
        cancelText={t('Continue exam')}
      >
        <div className="submit-stats">
          <div>
            <strong>{stats.answered}</strong>
            <span>{t('Answered')}</span>
          </div>
          <div>
            <strong>{stats.unanswered}</strong>
            <span>{t('Unanswered')}</span>
          </div>
          <div>
            <strong>{session.flags.length}</strong>
            <span>{t('Flagged')}</span>
          </div>
        </div>
        <Paragraph>{t('Answers are locked after submission.')}</Paragraph>
        {stats.unanswered > 0 && (
          <Alert
            type="warning"
            showIcon
            message={t('You have {count} unanswered questions. They receive no points.', {
              count: stats.unanswered,
            })}
          />
        )}
      </Modal>
    </div>
  );
}
