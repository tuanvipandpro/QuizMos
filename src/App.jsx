import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Button,
  ConfigProvider,
  Layout,
  Modal,
  Space,
  Spin,
  Typography,
  message,
  theme as antdTheme,
} from 'antd';
import enUS from 'antd/locale/en_US';
import viVN from 'antd/locale/vi_VN';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useAuth } from './contexts/AuthContext';
import { useLanguage } from './contexts/LanguageContext';
import { useSignIn } from './hooks/useSignIn';
import { usePublicQuizRefresh } from './hooks/usePublicQuizRefresh';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useHashRoute } from './hooks/useHashRoute';
import { useQuizProgress } from './hooks/useQuizProgress';
import { useStudyNotebook } from './hooks/useStudyNotebook';
import { useCustomQuizzes, customQuizProgress } from './hooks/useCustomQuizzes';
import {
  TAB_UPLOAD_KEY as UPLOAD_KEY,
  commitGuestStudyTransfer,
  prepareGuestStudyTransfer,
} from './services/guestStudyStorage.js';
import {
  parseCloudQuizId,
  customDraftId,
  CUSTOM_QUIZ_MESSAGES,
  validateCustomQuestions,
} from './utils/customQuizModel';
import QuizLibrary from './components/QuizLibrary';
import MyQuizzes from './components/MyQuizzes';
import { OfflineImages } from './contexts/OfflineImages';
import { readOfflineBank } from './services/offlineBanks';
import OfflineNotice from './components/OfflineNotice';
import QuizMode from './components/QuizMode';
import { AB_100_ASSOCIATE_CERTIFICATIONS } from './data/certificationProfiles.js';
import SignInModal from './components/SignInModal';
import AppHeader from './components/AppHeader';
import AppFooter from './components/AppFooter';
import ProviderIdentity from './components/ProviderIdentity';
import { findQuiz } from './data/quizzes';
import { getQuickSummary } from './data/quickSummaries';
import { getExamFeedbackMode } from './data/examModes';
import { appBrand } from './data/appBrand';
import { resolveCheckpoint } from './utils/quizProgress';
import { questionIndexById } from './utils/ab100Revision';
import { validateQuizQuestions } from './utils/questionModel';
import {
  clearStudySessions,
  examEligibleQuestions,
  readStudySession,
  sessionKey,
} from './utils/studySession';
import { canonicalQuizHash, DEFAULT_HASH, quizUrl, resolveLoadedQuiz } from './utils/navigation';
import { readDarkMode, THEME_KEY } from './utils/appearance';
import { examHistorySource } from './utils/examHistory.js';
import { EXAM_HISTORY_ENABLED } from './config/examHistoryConfig';
import { STUDY_NOTEBOOK_ENABLED } from './config/studyNotebookConfig';
import 'antd/dist/reset.css';
import './App.css';
import './markdown.css';

const { Content } = Layout;
const { Title, Text } = Typography;
const BankDiscussion = lazy(() => import('./components/BankDiscussion'));
const QuizPdfExport = lazy(() => import('./components/QuizPdfExport'));
const PracticeMode = lazy(() => import('./components/PracticeMode'));
const ExamMode = lazy(() => import('./components/ConfiguredExam'));
const QuickPracticeMode = lazy(() => import('./components/QuickPracticeMode'));
const QuickSummaryMode = lazy(() => import('./components/QuickSummaryMode'));
const SettingsModal = lazy(() => import('./components/SettingsModal'));
const ExamHistoryPage = lazy(() => import('./components/ExamHistoryPage'));
const LandingPage = lazy(() => import('./components/LandingPage'));
const DonatePage = lazy(() => import('./components/DonatePage'));
const ProfilePage = lazy(() => import('./components/ProfilePage'));
const StudyRoadmapPage = lazy(() => import('./components/StudyRoadmapPage'));
const CertificationOutcomesPage = lazy(() => import('./components/CertificationOutcomesPage'));
const QuizUpdatesPage = lazy(() => import('./components/QuizUpdatesPage'));
const StudyNotebookWorkspace = lazy(() => import('./components/StudyNotebookWorkspace'));

function initialDarkMode() {
  let storage;
  try {
    storage = window.localStorage;
  } catch {
    /* Use the default appearance without persistence. */
  }
  return readDarkMode(
    storage,
    window.location.hash,
    window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  );
}

export default function App() {
  const { user, loading: authLoading, signOut } = useAuth();
  const { language, t } = useLanguage();
  const reducedMotion = useReducedMotion();
  const uid = user?.uid || null;
  const progressState = useQuizProgress(uid);
  const notebook = useStudyNotebook(user?.isAnonymous ? null : uid);
  const [isDarkMode, setIsDarkMode] = useState(initialDarkMode);
  const [modal, modalHolder] = Modal.useModal();
  const [messageApi, messageHolder] = message.useMessage();
  const [guestStudy, setGuestStudy] = useState(null);
  const signIn = useSignIn({
    onStart: () => {
      if (
        authLoading ||
        studyOwner !== null ||
        uid ||
        route.page !== 'quiz' ||
        !['practice', 'exam'].includes(route.mode) ||
        !active ||
        loaded?.id !== route.quizId ||
        !['bank', 'tab-upload'].includes(active.kind)
      )
        return null;
      const details = { hash, quiz: active, mode: route.mode, params: route.params };
      setGuestStudy({ details });
      return details;
    },
    onSettled: (details, account) => {
      if (details)
        setGuestStudy((current) =>
          current?.details === details
            ? account?.uid
              ? { details, account: account.uid }
              : null
            : current
        );
    },
    onSuccess: (account) =>
      messageApi.success(t('Welcome, {name}!', { name: account.displayName || account.email })),
  });
  const [examActive, setExamActive] = useState(false);
  const guardPending = useRef(false);
  const guard = useCallback(
    (proceed, cancelled) => {
      if (!examActive) return false;
      if (guardPending.current) return true;
      guardPending.current = true;
      modal.confirm({
        title: t('Leave this exam?'),
        content: t('Your draft will remain in this tab. The timer keeps running.'),
        okText: t('Leave exam'),
        cancelText: t('Continue exam'),
        onOk: () => {
          guardPending.current = false;
          proceed();
        },
        onCancel: () => {
          guardPending.current = false;
          cancelled?.();
        },
      });
      return true;
    },
    [examActive, modal, t]
  );
  const { hash, route, navigate, replace } = useHashRoute(guard, {
    active: examActive,
    message:
      t('Leave this exam?') +
      '\n' +
      t('Your draft will remain in this tab. The timer keeps running.'),
  });
  const cloudRoute = parseCloudQuizId(route.quizId);
  const cloud = useCustomQuizzes(
    uid,
    route.page === 'my-quizzes' || !!cloudRoute,
    cloudRoute ? route.quizId : null,
    cloudRoute ? route.mode : null
  );
  const [query, setQuery] = useState(() =>
    route.page === 'library' ? route.params.get('search') || '' : ''
  );
  const publicRefresh = usePublicQuizRefresh({
    page: route.page,
    owner: uid,
    routeHash: hash,
    query,
    examActive,
  });
  const [expanded, setExpanded] = useState({});
  const [loaded, setLoaded] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [loadRevision, setLoadRevision] = useState(0);
  const [upload, setUpload] = useState(null);
  const [uploadReady, setUploadReady] = useState(false);
  const [settingsStatus, setSettingsStatus] = useState('closed');
  const cache = useRef(new Map());
  const scrollPositions = useRef(new Map());
  // Keep study components unmounted until the account transition has been handled.
  const [studyOwner, setStudyOwner] = useState(undefined);
  const header = useRef(null);

  useEffect(() => {
    const canonical = canonicalQuizHash(hash);
    if (canonical !== hash) replace(canonical);
  }, [hash]);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (header.current)
        document.documentElement.style.setProperty(
          '--app-header-height',
          `${header.current.getBoundingClientRect().height}px`
        );
    });
    if (header.current) observer.observe(header.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = isDarkMode ? 'dark' : 'light';
    try {
      localStorage.setItem(THEME_KEY, isDarkMode ? 'dark' : 'light');
    } catch {
      /* Keep the active theme. */
    }
  }, [isDarkMode]);

  useEffect(() => {
    const beforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    if (examActive) window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [examActive]);

  useEffect(() => {
    if (authLoading || studyOwner === uid) return;
    let continued = false,
      preserveGuest = false;
    if (studyOwner !== undefined && studyOwner !== uid) {
      const localSignIn = studyOwner === null && uid && guestStudy?.details.hash === hash;
      // The observer and popup may complete in either order.
      if (localSignIn && !guestStudy.account) return;
      if (localSignIn && guestStudy.account === uid) {
        try {
          const transfer =
            guestStudy.transfer ||
            prepareGuestStudyTransfer(
              sessionStorage,
              guestStudy.details,
              uid,
              STUDY_NOTEBOOK_ENABLED && !user?.isAnonymous
            );
          if (!transfer) throw new Error('Guest draft unavailable');
          if (transfer.conflict && !guestStudy.choice) {
            if (!guestStudy.transfer) setGuestStudy({ ...guestStudy, transfer });
            return;
          }
          if (guestStudy.choice === 'account') {
            if (transfer.resumeAccount) replace(transfer.resumeHash);
            else
              replace(
                route.quizId === 'custom' ? '#/my-quizzes' : quizUrl(route.quizId, 'overview')
              );
          } else {
            commitGuestStudyTransfer(sessionStorage, transfer);
            replace(transfer.resumeHash);
          }
          continued = true;
        } catch {
          preserveGuest = true;
          messageApi.warning(t('Could not continue this study draft after signing in.'));
        }
      }
      if (guestStudy) setGuestStudy(null);
      setLoaded((previous) => (previous?.id === 'custom' ? null : previous));
      try {
        if (!preserveGuest) clearStudySessions(sessionStorage, studyOwner);
      } catch {
        /* Optional local drafts. */
      }
      if (!continued) {
        if (route.quizId === 'custom' || parseCloudQuizId(route.quizId))
          navigate('#/library', true);
        else if (route.page === 'quiz' && route.mode === 'exam')
          navigate(quizUrl(route.quizId, 'overview', { mode: 'exam' }), true);
      }
    }
    setStudyOwner(uid);
    let next = null;
    try {
      const saved = JSON.parse(sessionStorage.getItem(UPLOAD_KEY));
      if (
        saved &&
        saved.owner === uid &&
        saved.id === 'custom' &&
        typeof saved.name === 'string' &&
        saved.name.trim()
      ) {
        validateCustomQuestions(saved.questions);
        next = saved;
      }
      const retainGuestUpload =
        saved?.owner === null && (preserveGuest || studyOwner === undefined);
      if (!next && !retainGuestUpload) sessionStorage.removeItem(UPLOAD_KEY);
    } catch {
      /* A malformed or inaccessible upload is ignored. */
    }
    setUpload(next);
    setUploadReady(true);
  }, [uid, authLoading, studyOwner, guestStudy, hash]);

  useEffect(() => {
    if (route.page !== 'quiz') {
      setLoading(false);
      return;
    }
    const id = route.quizId;
    if (parseCloudQuizId(id)) {
      setLoaded(null);
      setLoading(false);
      setLoadError(null);
      return;
    }
    if (id === 'custom' && !uploadReady) return;
    const controller = new AbortController();
    let current = true;
    setLoading(true);
    setLoadError(null);
    const load = async () => {
      try {
        if (id === 'custom') {
          if (!upload) throw new Error('This quiz is no longer available.');
          if (current) setLoaded({ ...upload, kind: 'tab-upload' });
          return;
        }
        const quiz = findQuiz(id);
        if (!quiz) throw new Error('This quiz is no longer available.');
        const saved = await readOfflineBank(id).catch(() => null);
        let questions = saved?.questions || cache.current.get(id);
        if (!questions) {
          const response = await fetch(import.meta.env.BASE_URL + quiz.file, {
            signal: controller.signal,
          });
          if (!response.ok) throw new Error('Could not load this quiz.');
          questions = await response.json();
          validateQuizQuestions(questions, { allowLegacyIncomplete: true });
          cache.current.set(id, questions);
        }
        if (current) setLoaded({ ...quiz, questions, offlineImages: saved?.images, kind: 'bank' });
      } catch (error) {
        if (current && error.name !== 'AbortError') setLoadError(error.message);
      } finally {
        if (current) setLoading(false);
      }
    };
    load();
    return () => {
      current = false;
      controller.abort();
    };
  }, [route.page, route.quizId, upload, uploadReady, loadRevision]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const top = scrollPositions.current.get(hash) || 0;
      window.scrollTo({ top, behavior: 'auto' });
      document.body.scrollTo({ top, behavior: 'auto' });
      document.getElementById('main-content')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  const go = (next, bypass = false) => {
    scrollPositions.current.set(hash, Math.max(window.scrollY, document.body.scrollTop));
    navigate(next, bypass);
  };
  const openQuiz = (quiz, mode, resume = false, setupMode = null) => {
    const params = resume
      ? { resume: '1', entry: String(Date.now()) }
      : setupMode
        ? { mode: setupMode }
        : {};
    go(quizUrl(quiz.id, mode, params));
  };
  const active = resolveLoadedQuiz(
    cloudRoute ? cloud.quizzes.find((quiz) => quiz.id === route.quizId) : loaded,
    route.quizId,
    uid
  );
  const studyProgress = cloudRoute ? customQuizProgress(active, cloud) : progressState;
  const studyId = active && cloudRoute ? customDraftId(active) : active?.id;
  const practiceSize = route.params.get('size');
  const shortPractice = practiceSize !== null && practiceSize !== 'all';
  let waitingForCheckpoint = route.params.get('resume') === '1' && studyProgress.loading;
  if (
    waitingForCheckpoint &&
    route.mode === 'practice' &&
    !shortPractice &&
    !route.params.has('fresh') &&
    active?.kind === 'bank' &&
    !authLoading &&
    studyOwner === uid
  ) {
    try {
      const draft = readStudySession(
        sessionStorage,
        sessionKey(uid, studyId, 'practice'),
        active.questions,
        'practice'
      );
      // The matching entry already applied its checkpoint. A new Resume entry still waits.
      if (draft?.entryToken === canonicalQuizHash(hash)) waitingForCheckpoint = false;
    } catch {
      /* Local drafts are optional. */
    }
  }
  const cloudError =
    !cloudRoute || authLoading || studyOwner !== uid || cloud.loading
      ? null
      : cloud.error
        ? CUSTOM_QUIZ_MESSAGES[cloud.error.code] || CUSTOM_QUIZ_MESSAGES.CUSTOM_NETWORK
        : !active
          ? 'This saved quiz is no longer available. Open My quizzes to reload your list.'
          : active.invalid
            ? 'Saved content is invalid. Replace its JSON or delete this quiz.'
            : route.params.has('version') &&
                route.params.get('version') !== String(active.contentVersion)
              ? 'This quiz’s content has changed. Open My quizzes to start with the latest version.'
              : null;
  const screenError = cloudRoute ? cloudError : loadError;
  const activeQuizUrl = (mode = 'overview', params = {}) =>
    quizUrl(active.id, mode, {
      ...(cloudRoute ? { version: String(active.contentVersion) } : {}),
      ...params,
    });
  useEffect(() => {
    if (cloudRoute && active && !active.invalid && !cloud.loading && !route.params.has('version')) {
      replace(
        quizUrl(active.id, route.mode, {
          ...Object.fromEntries(route.params),
          version: String(active.contentVersion),
        })
      );
    }
  }, [hash, active?.id, active?.contentVersion, cloud.loading]);
  const guide = getQuickSummary(route.quizId);
  const outcomeView = route.page === 'outcomes' ? route.params.get('view') : null;
  useEffect(() => {
    document.title =
      (route.page === 'roadmap'
        ? t('Study roadmap')
        : route.page === 'notebook'
          ? t('Study notebook')
          : route.page === 'history'
            ? t('Exam history')
            : route.page === 'home'
              ? t('Small quizzes. Big confidence.')
              : route.page === 'donate'
                ? t('Support QuizMos')
                : route.page === 'library'
                  ? t('Quiz Bank')
                  : route.page === 'my-quizzes'
                    ? t('My quizzes')
                    : route.page === 'profile'
                      ? t('Profile')
                      : route.page === 'updates'
                        ? t('Quiz updates')
                        : route.page === 'outcomes'
                          ? t(
                              outcomeView === 'public'
                                ? 'Public certificate links'
                                : 'Certification outcomes'
                            )
                          : active?.name || t('Quiz overview')) + ` · ${appBrand.name}`;
  }, [route.page, outcomeView, active?.name, t]);
  let examDraft = null;
  if (active && ['overview', 'exam'].includes(route.mode)) {
    try {
      examDraft = readStudySession(
        sessionStorage,
        sessionKey(uid, studyId, 'exam'),
        active.questions,
        'exam'
      );
    } catch {
      /* No local draft. */
    }
  }
  const hasExamDraft = !!examDraft && !examDraft.submitted;
  const selectMode = (mode, { time, count, kind, size = 'all', feedbackMode, fresh = false }) => {
    const start = () =>
      go(
        activeQuizUrl(
          mode,
          mode === 'exam'
            ? {
                format: kind,
                time: String(time),
                count: String(count),
                feedback: getExamFeedbackMode(
                  hasExamDraft && !fresh ? examDraft.feedbackMode : feedbackMode
                ).id,
                ...(fresh || !hasExamDraft ? { fresh: String(Date.now()) } : {}),
              }
            : mode === 'practice' && size !== 'all'
              ? { size: String(size), ...(fresh ? { fresh: String(Date.now()) } : {}) }
              : {}
        )
      );
    if (mode === 'exam' && fresh && hasExamDraft)
      modal.confirm({
        title: t('Start a new exam?'),
        content: t('This replaces the draft in this tab.'),
        okText: t('Start mock exam'),
        cancelText: t('Cancel'),
        onOk: start,
      });
    else if (mode === 'practice' && fresh && size !== 'all')
      modal.confirm({
        title: t('Reset this practice session?'),
        content: t('Your cloud checkpoint is kept.'),
        okText: t('Start practice'),
        cancelText: t('Cancel'),
        onOk: start,
      });
    else start();
  };
  const useUpload = (next) => {
    const value = { ...next, owner: uid, kind: 'tab-upload' };
    try {
      sessionStorage.setItem(UPLOAD_KEY, JSON.stringify(value));
      for (const mode of ['practice', 'exam'])
        sessionStorage.removeItem(sessionKey(uid, 'custom', mode));
    } catch {
      /* The current upload still works without browser storage. */
    }
    setUpload(value);
    go(quizUrl('custom'));
  };
  const removeUpload = () => {
    try {
      sessionStorage.removeItem(UPLOAD_KEY);
      for (const mode of ['practice', 'exam'])
        sessionStorage.removeItem(sessionKey(uid, 'custom', mode));
    } catch {
      /* Remove the in-memory upload too. */
    }
    setUpload(null);
  };
  const openLogin = signIn.show;
  const logout = () => {
    modal.confirm({
      className: 'app-danger-dialog',
      title: t('Sign out?'),
      content: t(
        examActive
          ? 'Signing out will end this exam and clear its local draft. Saved checkpoints stay in your account.'
          : 'Local study drafts will be cleared. Saved checkpoints stay in your account.'
      ),
      okText: t('Sign out'),
      cancelText: t('Cancel'),
      okButtonProps: { danger: true },
      autoFocusButton: 'cancel',
      onOk: async () => {
        try {
          const result = await signOut();
          if (!result.success) throw new Error('Sign out failed');
          setExamActive(false);
          go('#/library', true);
          messageApi.success(t('Signed out successfully'));
        } catch (error) {
          messageApi.error(t('Could not sign out. Please retry.'));
          throw error;
        }
      },
    });
  };

  let screen;
  if (route.page === 'home') screen = <LandingPage onNavigate={go} />;
  else if (route.page === 'notebook')
    screen = (
      <StudyNotebookWorkspace
        key={uid || 'guest'}
        notebook={notebook}
        authLoading={authLoading}
        selectionId={route.selectionId}
        params={route.params}
        onNavigate={go}
        onSignIn={openLogin}
        progressState={progressState}
      />
    );
  else if (route.page === 'history')
    screen = (
      <ExamHistoryPage
        key={uid || 'guest'}
        user={authLoading ? null : user}
        authLoading={authLoading}
        attemptId={route.attemptId}
        pageNumber={
          Number.isInteger(Number(route.params.get('page'))) && Number(route.params.get('page')) > 0
            ? Number(route.params.get('page'))
            : 1
        }
        onNavigate={go}
        onSignIn={openLogin}
        initialScroll={scrollPositions.current.get(hash) || 0}
      />
    );
  else if (route.page === 'donate')
    screen = (
      <DonatePage
        onReturnHome={() => {
          scrollPositions.current.delete(DEFAULT_HASH);
          go(DEFAULT_HASH);
        }}
      />
    );
  else if (route.page === 'profile')
    screen = (
      <ProfilePage
        user={authLoading ? null : user}
        loading={authLoading}
        isDarkMode={isDarkMode}
        onThemeChange={(value) => setIsDarkMode(value === 'dark')}
        onSettings={() => setSettingsStatus('open')}
        onNavigate={go}
        onSignIn={openLogin}
      />
    );
  else if (route.page === 'roadmap')
    screen = (
      <StudyRoadmapPage
        initialPlanId={route.params.get('plan')}
        user={authLoading ? null : user}
        authLoading={authLoading}
        onNavigate={go}
        onSignIn={openLogin}
      />
    );
  else if (route.page === 'outcomes')
    screen = (
      <CertificationOutcomesPage
        user={authLoading ? null : user}
        authLoading={authLoading}
        params={route.params}
        onNavigate={go}
        onSignIn={openLogin}
      />
    );
  else if (route.page === 'updates')
    screen = <QuizUpdatesPage onNavigate={go} entryId={route.params.get('entry')} />;
  else if (route.page === 'library')
    screen = (
      <QuizLibrary
        query={query}
        onQueryChange={setQuery}
        expanded={expanded}
        onExpandedChange={setExpanded}
        progressState={progressState}
        onOpen={openQuiz}
        refreshState={publicRefresh}
      />
    );
  else if (route.page === 'my-quizzes')
    screen = (
      <MyQuizzes
        key={uid || 'guest'}
        upload={upload?.owner === uid ? upload : null}
        onUse={useUpload}
        onOpen={(mode) => go(quizUrl('custom', mode, mode === 'overview' ? { mode: 'exam' } : {}))}
        onRemove={removeUpload}
        cloud={cloud}
        signedIn={!!uid}
        onSignIn={openLogin}
        onOpenCloud={(quiz, mode, resume = false) =>
          go(
            quizUrl(quiz.id, mode, {
              version: String(quiz.contentVersion),
              ...(mode === 'overview' ? { mode: 'exam' } : {}),
              ...(resume ? { resume: '1', entry: String(Date.now()) } : {}),
            })
          )
        }
      />
    );
  else if (cloudRoute && !authLoading && !uid)
    screen = (
      <div className="load-state">
        <Alert type="info" showIcon message={t('Sign in to open your saved quiz.')} />
        <Button onClick={openLogin}>{t('Sign in')}</Button>
      </div>
    );
  else if (screenError)
    screen = (
      <div className="load-state">
        <Alert
          type="error"
          showIcon
          message={t(screenError)}
          description={t('Please retry or return to the library.')}
        />
        <Space wrap>
          <Button
            onClick={() => (cloudRoute ? cloud.reload() : setLoadRevision((value) => value + 1))}
          >
            {t('Retry')}
          </Button>
          <Button onClick={() => go(cloudRoute ? '#/my-quizzes' : '#/library')}>
            {t(cloudRoute ? 'My quizzes' : 'Back to library')}
          </Button>
        </Space>
      </div>
    );
  else if (
    loading ||
    (cloudRoute && cloud.loading && !active) ||
    (cloudRoute && !route.params.has('version')) ||
    !active ||
    authLoading ||
    studyOwner !== uid ||
    waitingForCheckpoint
  )
    screen = (
      <div className="load-state" role="status">
        <Spin size="large" />
        <Text>{t('Loading quiz…')}</Text>
      </div>
    );
  else if (route.mode === 'practice') {
    const questionId = route.params.get('question');
    const relatedIndex =
      questionId === null ? null : questionIndexById(active.questions, questionId, active.id);
    const checkpoint =
      route.params.get('resume') === '1'
        ? resolveCheckpoint(active.questions, studyProgress.progress[active.id], active.id)
        : null;
    const Practice = shortPractice ? QuickPracticeMode : PracticeMode;
    screen = (
      <Practice
        size={practiceSize}
        onRestart={() =>
          go(
            activeQuizUrl('practice', { size: route.params.get('size'), fresh: String(Date.now()) })
          )
        }
        key={`${studyId}:${uid || 'guest'}:${route.params.get('size') || 'all'}:${route.params.get('fresh') || ''}:${questionId || ''}:${route.params.get('entry') || ''}`}
        questions={active.questions}
        quizId={active.id === 'custom' ? null : active.id}
        sourceQuiz={active}
        notebook={notebook}
        sessionId={studyId}
        quizName={active.name}
        progressState={studyProgress}
        initialQuestionIndex={
          relatedIndex >= 0 && relatedIndex !== null ? relatedIndex : (checkpoint?.index ?? null)
        }
        adjustedCheckpoint={checkpoint?.adjusted}
        fresh={route.params.get('fresh')}
        entryToken={hash}
        onSignIn={openLogin}
        onExit={() => go(activeQuizUrl())}
        onBackToSummary={
          route.params.get('from') === 'summary' ? () => go(quizUrl(active.id, 'summary')) : null
        }
      />
    );
  } else if (
    route.mode === 'exam' &&
    !examEligibleQuestions(active.questions).length &&
    (!examDraft ||
      (route.params.get('fresh') &&
        route.params.get('fresh') !== examDraft.freshToken &&
        !(
          examDraft.freshToken && Number(route.params.get('fresh')) < Number(examDraft.freshToken)
        )))
  )
    screen = (
      <div className="load-state">
        <Alert
          type="info"
          showIcon
          message={t('No questions are available for a new mock exam.')}
        />
        <Button onClick={() => go(activeQuizUrl('practice'))}>{t('Start practice')}</Button>
        <Button onClick={() => go(activeQuizUrl())}>{t('Back to quiz overview')}</Button>
      </div>
    );
  else if (route.mode === 'exam')
    screen = (
      <ExamMode
        key={`${studyId}:${uid || 'guest'}:${route.params.get('fresh') || ''}`}
        questions={active.questions}
        quizId={studyId}
        sourceQuiz={active}
        notebook={notebook}
        quizName={active.name}
        params={route.params}
        profileId={active.id}
        feedbackMode={route.params.get('feedback')}
        fresh={route.params.get('fresh')}
        onRunningChange={setExamActive}
        historySource={examHistorySource(active, uid)}
        onHistory={(id) => go(id ? `#/history/${id}` : '#/history')}
        onSignIn={openLogin}
        onExit={() => go(activeQuizUrl('overview', { mode: 'exam' }))}
        onRestart={() => go(activeQuizUrl('overview', { mode: 'exam' }))}
      />
    );
  else if (route.mode === 'summary' && guide)
    screen = (
      <QuickSummaryMode
        key={active.id}
        quizId={active.id}
        quizName={active.name}
        questions={active.questions}
        initialScroll={scrollPositions.current.get(hash) || 0}
        onExit={() => go(quizUrl(active.id))}
        onPracticeQuestion={(id) =>
          go(
            quizUrl(active.id, 'practice', {
              question: String(id),
              from: 'summary',
              entry: String(Date.now()),
            })
          )
        }
      />
    );
  else
    screen = (
      <div className="quiz-setup">
        <div className="quiz-overview-header">
          <div className="quiz-overview-identity">
            <Button
              type="text"
              icon={<ArrowLeftOutlined aria-hidden="true" />}
              onClick={() => go(active.kind === 'bank' ? '#/library' : '#/my-quizzes')}
            >
              {t('Back to library')}
            </Button>
            <div className="quiz-provider-label">
              {active.category ? (
                <ProviderIdentity provider={active.category} />
              ) : (
                t('Your uploaded quiz')
              )}
            </div>
            <Title level={1}>{active.name}</Title>
            <Text type="secondary">
              {t('{count} questions', { count: active.questions.length })}
            </Text>
          </div>
          {active.id === 'ab-100' && active.kind === 'bank' && (
            <Typography.Paragraph className="ab100-prerequisite-note">
              <Text strong>{t('AB-100 certification prerequisite')}</Text>
              <br />
              {t(
                'To earn the Expert certification, pass AB-100 and earn at least one of these Associate certifications.'
              )}
              <br />
              {AB_100_ASSOCIATE_CERTIFICATIONS.join(' · ')}
            </Typography.Paragraph>
          )}
        </div>
        <BankDiscussion quiz={active} user={user} />
        <QuizPdfExport key={`pdf:${studyId}:${uid || 'guest'}`} quiz={active} />
        <QuizMode
          key={`${active.id}:${uid || 'guest'}`}
          onSelectMode={selectMode}
          onModeChange={(mode) => replace(activeQuizUrl('overview', { mode }))}
          totalQuestions={active.questions.length}
          questions={active.questions}
          quizId={active.id}
          quickSummary={guide}
          initialMode={
            ['exam', 'summary'].includes(route.params.get('mode'))
              ? route.params.get('mode')
              : 'practice'
          }
          hasExamDraft={hasExamDraft}
          examDraftCount={examDraft?.questions.length}
          examDraftFeedbackMode={examDraft?.feedbackMode}
        />
        {studyProgress.progress[active.id] && (
          <Button
            className="overview-resume"
            onClick={() =>
              go(activeQuizUrl('practice', { resume: '1', entry: String(Date.now()) }))
            }
          >
            {Number.isInteger(studyProgress.progress[active.id].questionIndex)
              ? t('Saved at question {number}', {
                  number: studyProgress.progress[active.id].questionIndex + 1,
                })
              : t('Saved position')}{' '}
            · {t('Resume')}
          </Button>
        )}
      </div>
    );

  const studying =
    (route.page === 'quiz' && ['practice', 'exam', 'summary'].includes(route.mode)) ||
    (EXAM_HISTORY_ENABLED && !!uid && route.page === 'history' && !!route.attemptId);
  return (
    <ConfigProvider
      locale={language === 'vi' ? viVN : enUS}
      theme={{
        algorithm: isDarkMode ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          motion: !reducedMotion,
          colorPrimary: isDarkMode ? '#91bfff' : '#245db4',
          colorLink: isDarkMode ? '#a8ceff' : '#245db4',
          colorBgContainer: isDarkMode ? '#1c2736' : '#ffffff',
          colorBgElevated: isDarkMode ? '#1c2736' : '#ffffff',
          colorText: isDarkMode ? '#ecf2fa' : '#192e49',
          colorTextSecondary: isDarkMode ? '#b0bed1' : '#586b82',
          colorTextDescription: isDarkMode ? '#b0bed1' : '#586b82',
          colorTextPlaceholder: isDarkMode ? '#b0bed1' : '#586b82',
          colorBorder: isDarkMode ? '#38485c' : '#dce4ee',
          borderRadius: 10,
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
          controlHeight: 40,
          fontSize: 15,
          fontSizeLG: 16,
        },
      }}
    >
      {modalHolder}
      {messageHolder}
      <Layout className={`layout${studying ? ' is-studying' : ''}`}>
        <a
          href="#main-content"
          className="skip-link"
          onClick={(event) => {
            event.preventDefault();
            document.getElementById('main-content')?.focus();
          }}
        >
          {language === 'vi' ? 'Đến nội dung chính' : 'Skip to content'}
        </a>
        <AppHeader
          headerRef={header}
          page={route.page}
          onNavigate={go}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode((value) => !value)}
          authLoading={authLoading}
          user={user}
          onSettings={() => setSettingsStatus('open')}
          onSignOut={logout}
          onSignIn={openLogin}
        />
        <Content
          id="main-content"
          tabIndex={-1}
          className={['home', 'donate'].includes(route.page) ? 'public-content' : undefined}
        >
          <Suspense
            fallback={
              <div className="load-state" role="status">
                <Spin />
                <Text>{t('Loading quiz…')}</Text>
              </div>
            }
          >
            <OfflineNotice />
            <OfflineImages.Provider value={active?.offlineImages}>{screen}</OfflineImages.Provider>
          </Suspense>
        </Content>
        {!studying && route.page !== 'home' && <AppFooter onNavigate={go} page={route.page} />}
      </Layout>
      <SignInModal {...signIn.modalProps} />
      <Modal
        className="app-danger-dialog"
        open={
          !!guestStudy?.transfer &&
          !guestStudy.choice &&
          guestStudy.account === uid &&
          guestStudy.details.hash === hash
        }
        title={t('Choose which study draft to keep')}
        okText={t('Continue guest draft')}
        cancelText={t('Keep account draft')}
        okButtonProps={{ danger: true }}
        cancelButtonProps={{ autoFocus: true }}
        onOk={() => setGuestStudy((current) => ({ ...current, choice: 'guest' }))}
        onCancel={() => setGuestStudy((current) => ({ ...current, choice: 'account' }))}
      >
        <Typography.Paragraph>
          {t(
            'This account already has a draft for this session. Continuing the guest draft replaces the account draft in this tab. Keeping the account draft discards the guest draft.'
          )}
        </Typography.Paragraph>
      </Modal>
      {settingsStatus !== 'closed' && (
        <Suspense fallback={null}>
          <SettingsModal
            visible={settingsStatus === 'open'}
            onClose={() => setSettingsStatus('closing')}
            afterClose={() => setSettingsStatus('closed')}
          />
        </Suspense>
      )}
    </ConfigProvider>
  );
}
