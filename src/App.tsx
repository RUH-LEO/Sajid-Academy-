import { useEffect, useMemo, useState } from 'react';
import { ARCHIVED_STUDIES } from './data/studies';
import {
  CLASSROOM_SESSIONS,
  DEMO_COHORT_ROSTER,
  SYNTHETIC_EXERCISES,
  SYNTHETIC_LESSONS,
  TWIN_CHART_PAIRS,
} from './data/academyFixtures';
import {
  AcademyDemoState,
  AcademyRole,
  ActivityTab,
  AppNotification,
  AppView,
  CalibrationQueueItem,
  ChartDrawing,
  ChartLayoutMode,
  DisplayPreset,
  DraftWorkflowStatus,
  InspectorTab,
  JournalEntry,
  LayerKey,
  LayerVisibility,
  PracticeAttempt,
  TeacherCalibrationReview,
  TeacherDraft,
  ThemeMode,
  Timeframe,
  TwinLabSubmission,
  ZeelaPreferences,
} from './types/zeela';
import {
  DEFAULT_REPLAY_INDEX,
  PRESET_LAYERS,
  REPLAY_MIN_INDEX,
} from './utils/replayEngine';
import {
  DEFAULT_LAYERS,
  loadBookmarks,
  loadDrawings,
  loadJournalEntries,
  loadLayerVisibility,
  loadNotifications,
  loadPreferences,
  resetAllLocalData,
  saveBookmarks,
  saveDrawings,
  saveJournalEntries,
  saveLayerVisibility,
  saveNotifications,
  savePreferences,
  toggleBookmarkId,
} from './utils/storage';
import {
  loadAcademyState,
  resetAcademyDemoData,
  saveAcademyState,
} from './utils/academyStorage';
import {
  GUIDED_DEMO_STEPS,
  applyTeacherCalibrationReview,
  canAdvanceDraftStatus,
  draftToPreviewLesson,
} from './utils/academyEngine';
import { PanoramicHeader } from './components/PanoramicHeader';
import { CollapsibleSidebar } from './components/CollapsibleSidebar';
import { WorkspaceView } from './components/WorkspaceView';
import { StudyLibraryView } from './components/StudyLibraryView';
import { RulebookView } from './components/RulebookView';
import { JournalView } from './components/JournalView';
import { DesignSystemView } from './components/DesignSystemView';
import { SettingsView } from './components/SettingsView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { StudentHomeView } from './components/StudentHomeView';
import { CourseLibraryView } from './components/CourseLibraryView';
import { LessonReplayView } from './components/LessonReplayView';
import { PracticeView } from './components/PracticeView';
import { ProgressView } from './components/ProgressView';
import { LiveClassroomView } from './components/LiveClassroomView';
import { TeacherStudioView } from './components/TeacherStudioView';
import { AdminView } from './components/AdminView';
import { TeacherDemoGuide } from './components/TeacherDemoGuide';
import { IntroSplash } from './components/IntroSplash';
import {
  pilotApi,
  PilotStatusResponse,
  PilotUserInfo,
} from './services/pilotClient';
import { PilotGatePanel } from './components/PilotGatePanel';
import {
  PilotAdminPanel,
  PilotStudentPracticePanel,
  PilotTeacherStudioPanel,
} from './components/PilotWorkspacePanels';

export default function App() {
  const [preferences, setPreferences] = useState<ZeelaPreferences>(() =>
    loadPreferences()
  );
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    loadJournalEntries()
  );
  const [layers, setLayers] = useState<LayerVisibility>(() =>
    loadLayerVisibility(loadPreferences().displayPreset)
  );
  const [drawings, setDrawings] = useState<ChartDrawing[]>(() => loadDrawings());
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadNotifications()
  );
  const [academyState, setAcademyState] = useState<AcademyDemoState>(() =>
    loadAcademyState()
  );

  const [showIntro, setShowIntro] = useState(false);
  const [activeView, setActiveView] = useState<AppView>('academy-home');
  const [activeLessonId, setActiveLessonId] = useState<string>(
    SYNTHETIC_LESSONS[0].id
  );
  const [activeStudyId, setActiveStudyId] = useState<string>(
    ARCHIVED_STUDIES[0].id
  );
  const [timeframe, setTimeframe] = useState<Timeframe>(
    () => loadPreferences().defaultTimeframe
  );
  const [studyCursors, setStudyCursors] = useState<Record<string, number>>({
    [ARCHIVED_STUDIES[0].id]: DEFAULT_REPLAY_INDEX,
  });
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [replaySpeed, setReplaySpeed] = useState<1 | 2 | 4>(
    () => loadPreferences().defaultReplaySpeed
  );

  const [showInspector, setShowInspector] = useState<boolean>(true);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('structure');
  const [activityOpen, setActivityOpen] = useState<boolean>(false);
  const [activityTab, setActivityTab] = useState<ActivityTab>('events');

  const [previewDraftId, setPreviewDraftId] = useState<string | null>(null);

  // Server-backed Invite-Only Pilot state (kept strictly in JS memory, isolated from Demo localStorage)
  const [appMode, setAppMode] = useState<'demo' | 'pilot'>('demo');
  const [pilotStatus, setPilotStatus] = useState<PilotStatusResponse | null>(null);
  const [pilotStatusError, setPilotStatusError] = useState<string | null>(null);
  const [pilotStatusLoading, setPilotStatusLoading] = useState<boolean>(false);
  const [pilotToken, setPilotToken] = useState<string | null>(null);
  const [pilotUser, setPilotUser] = useState<PilotUserInfo | null>(null);

  const allLessons = useMemo(() => {
    const visibleDrafts = academyState.teacherDrafts.filter(
      (d) => d.status === 'preview_published' || d.id === previewDraftId
    );
    const mapped = visibleDrafts.map((d) =>
      draftToPreviewLesson(d, SYNTHETIC_LESSONS[0])
    );
    return [...SYNTHETIC_LESSONS, ...mapped];
  }, [academyState.teacherDrafts, previewDraftId]);

  const activeLesson =
    allLessons.find((l) => l.id === activeLessonId) ?? allLessons[0];
  const activeLessonStudy =
    ARCHIVED_STUDIES.find((s) => s.id === activeLesson.studyId) ??
    ARCHIVED_STUDIES[0];
  const activeExercise =
    SYNTHETIC_EXERCISES.find((ex) => ex.id === activeLesson.exerciseId) ??
    SYNTHETIC_EXERCISES[0];

  const activeStudy =
    ARCHIVED_STUDIES.find((s) => s.id === activeStudyId) ?? ARCHIVED_STUDIES[0];
  const replay15mIndex =
    studyCursors[activeStudy.id] ?? DEFAULT_REPLAY_INDEX;

  // Sync theme classes & reduced-motion class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-dark', 'theme-graphite', 'theme-contrast');

    if (preferences.theme === 'dark') {
      root.classList.add('dark', 'theme-dark');
    } else if (preferences.theme === 'graphite') {
      root.classList.add('dark', 'theme-graphite');
    } else if (preferences.theme === 'contrast') {
      root.classList.add('dark', 'theme-contrast');
    }

    if (preferences.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
  }, [preferences.theme, preferences.reducedMotion]);

  // Persist changes
  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    saveBookmarks(bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    saveJournalEntries(journalEntries);
  }, [journalEntries]);

  useEffect(() => {
    saveLayerVisibility(layers);
  }, [layers]);

  useEffect(() => {
    saveDrawings(drawings);
  }, [drawings]);

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    saveAcademyState(academyState);
  }, [academyState]);

  const refreshPilotStatus = () => {
    setPilotStatusLoading(true);
    setPilotStatusError(null);
    return pilotApi
      .getStatus()
      .then((res) => {
        setPilotStatus(res);
      })
      .catch((err) => {
        setPilotStatusError(
          err instanceof Error ? err.message : 'Unable to reach Pilot server.'
        );
      })
      .finally(() => {
        setPilotStatusLoading(false);
      });
  };

  useEffect(() => {
    let cancelled = false;
    setPilotStatusLoading(true);
    setPilotStatusError(null);
    pilotApi
      .getStatus()
      .then((res) => {
        if (!cancelled) setPilotStatus(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setPilotStatusError(
            err instanceof Error ? err.message : 'Unable to reach Pilot server.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setPilotStatusLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [appMode, pilotUser?.id]);

  const handleChangeAppMode = (mode: 'demo' | 'pilot') => {
    setIsPlaying(false);
    setAppMode(mode);
  };

  const handlePilotAuthenticated = (token: string, user: PilotUserInfo) => {
    setPilotToken(token);
    setPilotUser(user);
    if (user.role === 'admin') {
      setActiveView('admin');
    } else if (user.role === 'teacher') {
      setActiveView('studio');
    } else {
      setActiveView('practice');
    }
  };

  const handlePilotLogout = async () => {
    const token = pilotToken;
    setPilotToken(null);
    setPilotUser(null);
    if (token) {
      await pilotApi.logout(token).catch(() => {});
    }
    await refreshPilotStatus();
  };

  const pilotConfigured = Boolean(pilotStatus?.configured);
  const pilotUserLabel = pilotUser
    ? `Pilot: ${pilotUser.role.toUpperCase()} · ${pilotUser.displayName}`
    : null;

  // Market replay playback loop for classic workspace
  useEffect(() => {
    if (!isPlaying) return;
    const maxIndex = activeStudy.candles15m.length - 1;
    const step = timeframe === 'H1' ? 4 : 1;
    const intervalMs = replaySpeed === 4 ? 160 : replaySpeed === 2 ? 320 : 620;

    const timer = window.setInterval(() => {
      setStudyCursors((prev) => {
        const current = prev[activeStudy.id] ?? DEFAULT_REPLAY_INDEX;
        if (current >= maxIndex) {
          setIsPlaying(false);
          return prev;
        }
        return {
          ...prev,
          [activeStudy.id]: Math.min(maxIndex, current + step),
        };
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, activeStudy.id, activeStudy.candles15m.length, timeframe, replaySpeed]);

  const handleUpdatePreferences = (patch: Partial<ZeelaPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectTheme = (theme: ThemeMode) => {
    handleUpdatePreferences({ theme });
  };

  const handleSelectView = (view: AppView) => {
    setIsPlaying(false);
    setActiveView(view);
  };

  const handleOpenLesson = (lessonId: string) => {
    setIsPlaying(false);
    setActiveLessonId(lessonId);
    setActiveView('lesson');
  };

  const handleOpenPractice = (lessonId: string) => {
    setIsPlaying(false);
    setActiveLessonId(lessonId);
    setActiveView('practice');
  };

  const handleSelectStudy = (studyId: string) => {
    setIsPlaying(false);
    setActiveStudyId(studyId);
    setStudyCursors((prev) =>
      prev[studyId] !== undefined
        ? prev
        : { ...prev, [studyId]: DEFAULT_REPLAY_INDEX }
    );
  };

  const handleOpenStudyInWorkspace = (studyId: string) => {
    setIsPlaying(false);
    setActiveStudyId(studyId);
    setStudyCursors((prev) =>
      prev[studyId] !== undefined
        ? prev
        : { ...prev, [studyId]: DEFAULT_REPLAY_INDEX }
    );
    setActiveView('workspace');
  };

  const handleJumpToStudyMoment = (
    studyId: string,
    index15m: number,
    tf: Timeframe
  ) => {
    setIsPlaying(false);
    setActiveStudyId(studyId);
    setTimeframe(tf);
    setStudyCursors((prev) => ({
      ...prev,
      [studyId]: Math.max(REPLAY_MIN_INDEX, index15m),
    }));
    setActiveView('workspace');
  };

  const handleChangeReplayIndex = (idx: number) => {
    setIsPlaying(false);
    const maxIdx = activeStudy.candles15m.length - 1;
    const clamped = Math.max(REPLAY_MIN_INDEX, Math.min(maxIdx, idx));
    setStudyCursors((prev) => ({ ...prev, [activeStudy.id]: clamped }));
  };

  const handleCycleReplaySpeed = () => {
    setReplaySpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1));
  };

  const handleToggleBookmark = (studyId: string) => {
    setBookmarks((prev) => toggleBookmarkId(prev, studyId));
  };

  const handleSelectPreset = (preset: DisplayPreset) => {
    handleUpdatePreferences({ displayPreset: preset });
    setLayers({ ...PRESET_LAYERS[preset] });
  };

  const handleToggleLayer = (key: LayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleResetLayers = () => {
    handleUpdatePreferences({ displayPreset: 'structure' });
    setLayers({ ...DEFAULT_LAYERS });
  };

  const handleAddDrawing = (
    draft: Omit<ChartDrawing, 'id' | 'createdAtMs'>
  ) => {
    const item: ChartDrawing = {
      ...draft,
      id: `drw-${Date.now()}-${Math.round(Math.random() * 1000)}`,
      createdAtMs: Date.now(),
    };
    setDrawings((prev) => [item, ...prev]);
  };

  const handleDeleteDrawing = (id: string) => {
    setDrawings((prev) => prev.filter((d) => d.id !== id));
  };

  const handleClearDrawingsForStudy = (studyId: string) => {
    setDrawings((prev) => prev.filter((d) => d.studyId !== studyId));
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleDismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleAddJournalEntry = (
    draft: Omit<JournalEntry, 'id' | 'createdAtMs' | 'updatedAtMs'>
  ) => {
    const now = Date.now();
    const newEntry: JournalEntry = {
      ...draft,
      id: `jr-${now}`,
      createdAtMs: now,
      updatedAtMs: now,
    };
    setJournalEntries((prev) => [newEntry, ...prev]);
  };

  const handleUpdateJournalEntry = (
    id: string,
    patch: Partial<JournalEntry>
  ) => {
    setJournalEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleDeleteJournalEntry = (id: string) => {
    setJournalEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetAll = () => {
    const fresh = resetAllLocalData();
    setPreferences(fresh.preferences);
    setBookmarks(fresh.bookmarks);
    setJournalEntries(fresh.journal);
    setLayers(fresh.layers);
    setDrawings(fresh.drawings);
    setNotifications(fresh.notifications);
  };

  const handleResetAcademyDemo = () => {
    const fresh = resetAcademyDemoData();
    setAcademyState(fresh);
    setActiveLessonId(SYNTHETIC_LESSONS[0].id);
  };

  const handleSelectChartLayout = (chartLayout: ChartLayoutMode) => {
    handleUpdatePreferences({ chartLayout });
  };

  // Academy state handlers
  const handleSwitchRole = (role: AcademyRole) => {
    setAcademyState((prev) => ({ ...prev, role }));
  };

  const handleMarkTutorStepCompleted = (stepId: string) => {
    setAcademyState((prev) =>
      prev.completedTutorStepIds.includes(stepId)
        ? prev
        : {
            ...prev,
            completedTutorStepIds: [...prev.completedTutorStepIds, stepId],
          }
    );
  };

  const handleToggleLessonCompleted = (lessonId: string) => {
    setAcademyState((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      return {
        ...prev,
        completedLessonIds: exists
          ? prev.completedLessonIds.filter((id) => id !== lessonId)
          : [...prev.completedLessonIds, lessonId],
      };
    });
  };

  const handleSavePracticeAttempt = (attempt: PracticeAttempt) => {
    setAcademyState((prev) => ({
      ...prev,
      practiceAttempts: [attempt, ...prev.practiceAttempts],
      completedLessonIds: prev.completedLessonIds.includes(attempt.lessonId)
        ? prev.completedLessonIds
        : [...prev.completedLessonIds, attempt.lessonId],
    }));
  };

  const handleSaveTwinSubmission = (submission: TwinLabSubmission) => {
    setAcademyState((prev) => ({
      ...prev,
      twinLabSubmissions: {
        ...prev.twinLabSubmissions,
        [submission.pairId]: submission,
      },
    }));
  };

  const handleResetTwinSubmission = (pairId: string) => {
    setAcademyState((prev) => {
      const nextSubs = { ...prev.twinLabSubmissions };
      delete nextSubs[pairId];
      return {
        ...prev,
        twinLabSubmissions: nextSubs,
      };
    });
  };

  const handleChallengeToCalibration = (item: CalibrationQueueItem) => {
    setAcademyState((prev) => ({
      ...prev,
      calibrationQueue: [item, ...prev.calibrationQueue],
    }));
  };

  const handleReviewCalibrationItem = (
    itemId: string,
    review: {
      decision: TeacherCalibrationReview['decision'];
      noteEn: string;
      noteUr?: string;
    }
  ) => {
    setAcademyState((prev) => ({
      ...prev,
      calibrationQueue: prev.calibrationQueue.map((item) =>
        item.id === itemId
          ? applyTeacherCalibrationReview(item, {
              ...review,
              reviewerLabel: 'Sajid (Teacher Demo Review)',
            })
          : item
      ),
    }));
  };

  const handleToggleClassroomRsvp = (sessionId: string) => {
    setAcademyState((prev) => {
      const exists = prev.classroomRsvpIds.includes(sessionId);
      return {
        ...prev,
        classroomRsvpIds: exists
          ? prev.classroomRsvpIds.filter((id) => id !== sessionId)
          : [...prev.classroomRsvpIds, sessionId],
      };
    });
  };

  const handleUpdateTeacherDraft = (
    draftId: string,
    patch: Partial<TeacherDraft>
  ) => {
    setAcademyState((prev) => ({
      ...prev,
      teacherDrafts: prev.teacherDrafts.map((d) =>
        d.id === draftId ? { ...d, ...patch, updatedAtMs: Date.now() } : d
      ),
    }));
  };

  const handleTransitionDraftStatus = (
    draftId: string,
    nextStatus: DraftWorkflowStatus
  ): { ok: boolean; reason?: string } => {
    const target = academyState.teacherDrafts.find((d) => d.id === draftId);
    if (!target) return { ok: false, reason: 'Draft not found.' };
    const gate = canAdvanceDraftStatus(target, nextStatus);
    if (!gate.allowed) return { ok: false, reason: gate.reason };

    const logEntry = {
      id: `apr-${Date.now()}`,
      draftId: target.id,
      draftTitle: target.title,
      fromStatus: target.status,
      toStatus: nextStatus,
      actorLabel: `${academyState.role.toUpperCase()} Demo Switch`,
      timestampUtcIso: new Date().toISOString(),
      note:
        nextStatus === 'preview_published'
          ? 'Published as local preview lesson in Course Library.'
          : `Workflow transitioned to ${nextStatus}.`,
    };

    setAcademyState((prev) => ({
      ...prev,
      teacherDrafts: prev.teacherDrafts.map((d) =>
        d.id === draftId
          ? { ...d, status: nextStatus, updatedAtMs: Date.now() }
          : d
      ),
      approvalHistory: [logEntry, ...prev.approvalHistory],
    }));

    return { ok: true };
  };

  const handleToggleChecklistGate = (gateId: string) => {
    setAcademyState((prev) => ({
      ...prev,
      checklistAck: {
        ...prev.checklistAck,
        [gateId]: !prev.checklistAck[gateId],
      },
    }));
  };

  const navigateToDemoStep = (stepIndex: number) => {
    const clamped = Math.max(
      0,
      Math.min(GUIDED_DEMO_STEPS.length - 1, stepIndex)
    );
    const step = GUIDED_DEMO_STEPS[clamped];
    setIsPlaying(false);
    setActiveView(step.targetView);
    if (step.targetView === 'lesson' || step.targetView === 'practice') {
      setActiveLessonId(SYNTHETIC_LESSONS[0].id);
    }
    setAcademyState((prev) => ({
      ...prev,
      teacherDemoTour: {
        active: true,
        stepIndex: clamped,
        hasStarted: true,
        completedStepIndices: prev.teacherDemoTour.completedStepIndices.includes(
          clamped
        )
          ? prev.teacherDemoTour.completedStepIndices
          : [...prev.teacherDemoTour.completedStepIndices, clamped],
      },
    }));

    if (step.scrollToId && typeof window !== 'undefined') {
      window.setTimeout(() => {
        document
          .getElementById(step.scrollToId!)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleStartTeacherDemo = () => {
    navigateToDemoStep(0);
  };

  const handleResumeTeacherDemo = () => {
    navigateToDemoStep(academyState.teacherDemoTour.stepIndex);
  };

  const handleExitTeacherDemo = () => {
    setAcademyState((prev) => ({
      ...prev,
      teacherDemoTour: {
        ...prev.teacherDemoTour,
        active: false,
      },
    }));
  };

  const handlePreviewDraftAsStudent = (draft: TeacherDraft) => {
    setPreviewDraftId(draft.id);
    setActiveLessonId(`preview-${draft.id}`);
    setAcademyState((prev) => ({
      ...prev,
      role: 'student',
      checklistAck: {
        ...prev.checklistAck,
        'studio-previewed': true,
      },
    }));
    setIsPlaying(false);
    setActiveView('lesson');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--zeela-bg)] text-[var(--zeela-text)]">
      {showIntro && (
        <IntroSplash brandName={preferences.brandName}
          onComplete={() => setShowIntro(false)} reducedMotion={preferences.reducedMotion} />
      )}
      <PanoramicHeader
        activeView={activeView}
        onSelectView={handleSelectView}
        theme={preferences.theme}
        onSelectTheme={handleSelectTheme}
        brandName={preferences.brandName}
        activeRole={academyState.role}
        appMode={appMode}
        onChangeAppMode={handleChangeAppMode}
        pilotConfigured={pilotConfigured}
        pilotUserLabel={pilotUserLabel}
        onPilotLogout={handlePilotLogout}
        sidebarCollapsed={preferences.sidebarCollapsed}
        onToggleSidebar={() =>
          handleUpdatePreferences({
            sidebarCollapsed: !preferences.sidebarCollapsed,
          })
        }
        notifications={notifications}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onDismissNotification={handleDismissNotification}
      />

      <div className="flex min-h-[calc(100dvh-56px)]">
        <CollapsibleSidebar
          collapsed={preferences.sidebarCollapsed}
          activeView={activeView}
          onSelectView={handleSelectView}
          activeRole={academyState.role}
          appMode={appMode}
          pilotStatusLabel={
            pilotUserLabel ||
            (pilotConfigured ? 'Pilot: Signed out' : 'Pilot: Fail-Closed')
          }
          chartLayout={preferences.chartLayout}
          onSelectChartLayout={handleSelectChartLayout}
          activeInspectorTab={inspectorTab}
          showInspector={showInspector}
          onOpenInspectorTab={(tab) => {
            setShowInspector(true);
            setInspectorTab(tab);
          }}
          activityOpen={activityOpen}
          onToggleActivityDrawer={() => setActivityOpen((o) => !o)}
        />

        <main id="main-content" className="min-w-0 flex-1">
          {appMode === 'pilot' && (
            <div
              data-testid="pilot-mode-banner"
              className="border-b border-[var(--zeela-border)] bg-[var(--zeela-surface-elevated)]/70 px-4 py-2 text-[12px] text-[var(--zeela-text-secondary)] flex flex-wrap items-center justify-between gap-2"
            >
              <span>
                <strong className="text-[var(--zeela-text)]">
                  Invite-Only Pilot Workspace:
                </strong>{' '}
                {pilotConfigured
                  ? pilotUser
                    ? `Authenticated as ${pilotUser.displayName} (${pilotUser.role.toUpperCase()}). Server RBAC & answer sealing active.`
                    : 'Auth provider active. Sign in with a test account or redeem a single-use invite.'
                  : 'Failed Closed (HTTP 503/401) — No auth provider configured. Offline Demo stays isolated.'}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectView('practice')}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                    activeView === 'practice'
                      ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                      : 'border-[var(--zeela-border)] text-[var(--zeela-text)]'
                  }`}
                >
                  Pilot Practice
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectView('studio')}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                    activeView === 'studio'
                      ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                      : 'border-[var(--zeela-border)] text-[var(--zeela-text)]'
                  }`}
                >
                  Pilot Studio
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectView('admin')}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                    activeView === 'admin'
                      ? 'border-[var(--zeela-gold)] bg-[var(--zeela-gold-soft)] text-[var(--zeela-gold)]'
                      : 'border-[var(--zeela-border)] text-[var(--zeela-text)]'
                  }`}
                >
                  Pilot Admin
                </button>
              </div>
            </div>
          )}

          {appMode === 'demo' && (
            <TeacherDemoGuide
              tour={academyState.teacherDemoTour}
              onSelectStep={navigateToDemoStep}
              onNext={() =>
                navigateToDemoStep(academyState.teacherDemoTour.stepIndex + 1)
              }
              onPrev={() =>
                navigateToDemoStep(academyState.teacherDemoTour.stepIndex - 1)
              }
              onSkip={() =>
                navigateToDemoStep(academyState.teacherDemoTour.stepIndex + 1)
              }
              onExit={handleExitTeacherDemo}
            />
          )}

          {activeView === 'academy-home' && (
            <StudentHomeView
              brandName={preferences.brandName}
              academyState={academyState}
              lessons={allLessons}
              nextSession={CLASSROOM_SESSIONS[0]}
              onNavigate={handleSelectView}
              onOpenLesson={handleOpenLesson}
              onStartTeacherDemo={handleStartTeacherDemo}
              onResumeTeacherDemo={handleResumeTeacherDemo}
            />
          )}

          {activeView === 'courses' && (
            <CourseLibraryView
              lessons={allLessons}
              completedLessonIds={academyState.completedLessonIds}
              practiceAttempts={academyState.practiceAttempts}
              onOpenLesson={handleOpenLesson}
              onOpenPractice={handleOpenPractice}
              onOpenStudiesLibrary={() => handleSelectView('library')}
            />
          )}

          {activeView === 'lesson' && (
            <LessonReplayView
              lesson={activeLesson}
              study={activeLessonStudy}
              academyState={academyState}
              theme={preferences.theme}
              layers={layers}
              onToggleLayer={handleToggleLayer}
              onResetLayers={handleResetLayers}
              showGrid={preferences.showGrid}
              showCrosshair={preferences.showCrosshair}
              isBookmarked={bookmarks.includes(activeLessonStudy.id)}
              onToggleBookmark={handleToggleBookmark}
              drawings={drawings}
              onAddDrawing={handleAddDrawing}
              onClearDrawingsForStudy={handleClearDrawingsForStudy}
              onMarkTutorStepCompleted={handleMarkTutorStepCompleted}
              onToggleLessonCompleted={handleToggleLessonCompleted}
              onToggleVoicePreview={(enabled) =>
                setAcademyState((prev) => ({
                  ...prev,
                  voicePreviewEnabled: enabled,
                }))
              }
              onOpenPractice={handleOpenPractice}
              onOpenRulebook={() => handleSelectView('rulebook')}
              onOpenJournal={() => handleSelectView('journal')}
              reducedMotion={preferences.reducedMotion}
            />
          )}

          {activeView === 'practice' && (
            <PracticeView
              exercise={activeExercise}
              study={activeLessonStudy}
              theme={preferences.theme}
              layers={layers}
              showGrid={preferences.showGrid}
              showCrosshair={preferences.showCrosshair}
              isBookmarked={bookmarks.includes(activeLessonStudy.id)}
              onToggleBookmark={handleToggleBookmark}
              drawings={drawings}
              onAddDrawing={handleAddDrawing}
              onClearDrawingsForStudy={handleClearDrawingsForStudy}
              onSaveAttempt={handleSavePracticeAttempt}
              onOpenProgress={() => handleSelectView('progress')}
              onOpenRulebook={() => handleSelectView('rulebook')}
              onOpenJournal={() => handleSelectView('journal')}
              twinPairs={TWIN_CHART_PAIRS}
              twinSubmissions={academyState.twinLabSubmissions}
              calibrationQueue={academyState.calibrationQueue}
              onSaveTwinSubmission={handleSaveTwinSubmission}
              onResetTwinSubmission={handleResetTwinSubmission}
              onChallengeToCalibration={handleChallengeToCalibration}
              pilotModeOverride={
                appMode === 'pilot' ? (
                  pilotConfigured && pilotToken && pilotUser?.role === 'student' ? (
                    <PilotStudentPracticePanel
                      token={pilotToken}
                      user={pilotUser}
                      theme={preferences.theme}
                      layers={layers}
                      showGrid={preferences.showGrid}
                      showCrosshair={preferences.showCrosshair}
                    />
                  ) : (
                    <PilotGatePanel
                      status={pilotStatus}
                      statusError={pilotStatusError}
                      loadingStatus={pilotStatusLoading}
                      currentUser={pilotUser}
                      requiredRole="student"
                      onAuthenticated={handlePilotAuthenticated}
                      onLogout={handlePilotLogout}
                      onBackToDemo={() => handleChangeAppMode('demo')}
                    />
                  )
                ) : undefined
              }
            />
          )}

          {activeView === 'progress' && (
            <ProgressView
              academyState={academyState}
              lessons={allLessons}
              sessions={CLASSROOM_SESSIONS}
              onOpenLesson={handleOpenLesson}
              onOpenPractice={handleOpenPractice}
            />
          )}

          {activeView === 'classroom' && (
            <LiveClassroomView
              sessions={CLASSROOM_SESSIONS}
              rsvpIds={academyState.classroomRsvpIds}
              onToggleRsvp={handleToggleClassroomRsvp}
              viewerTimeZoneOverride={academyState.viewerTimeZoneOverride}
              onChangeTimeZoneOverride={(tz) =>
                setAcademyState((prev) => ({
                  ...prev,
                  viewerTimeZoneOverride: tz,
                }))
              }
              onOpenLesson={handleOpenLesson}
            />
          )}

          {activeView === 'studio' &&
            (appMode === 'pilot' ? (
              pilotConfigured && pilotToken && pilotUser?.role === 'teacher' ? (
                <PilotTeacherStudioPanel token={pilotToken} user={pilotUser} />
              ) : (
                <PilotGatePanel
                  status={pilotStatus}
                  statusError={pilotStatusError}
                  loadingStatus={pilotStatusLoading}
                  currentUser={pilotUser}
                  requiredRole="teacher"
                  onAuthenticated={handlePilotAuthenticated}
                  onLogout={handlePilotLogout}
                  onBackToDemo={() => handleChangeAppMode('demo')}
                />
              )
            ) : (
              <TeacherStudioView
                drafts={academyState.teacherDrafts}
                viewerTimeZoneOverride={academyState.viewerTimeZoneOverride}
                checklistAck={academyState.checklistAck}
                calibrationQueue={academyState.calibrationQueue}
                onUpdateDraft={handleUpdateTeacherDraft}
                onTransitionDraftStatus={handleTransitionDraftStatus}
                onChangeTimeZoneOverride={(tz) =>
                  setAcademyState((prev) => ({
                    ...prev,
                    viewerTimeZoneOverride: tz,
                  }))
                }
                onToggleChecklistAck={handleToggleChecklistGate}
                onPreviewAsStudent={handlePreviewDraftAsStudent}
                onOpenCourseLibrary={() => handleSelectView('courses')}
                onReviewCalibrationItem={handleReviewCalibrationItem}
              />
            ))}

          {activeView === 'admin' &&
            (appMode === 'pilot' ? (
              pilotConfigured && pilotToken && pilotUser?.role === 'admin' ? (
                <PilotAdminPanel token={pilotToken} user={pilotUser} />
              ) : (
                <PilotGatePanel
                  status={pilotStatus}
                  statusError={pilotStatusError}
                  loadingStatus={pilotStatusLoading}
                  currentUser={pilotUser}
                  requiredRole="admin"
                  onAuthenticated={handlePilotAuthenticated}
                  onLogout={handlePilotLogout}
                  onBackToDemo={() => handleChangeAppMode('demo')}
                />
              )
            ) : (
              <AdminView
                academyState={academyState}
                cohortRoster={DEMO_COHORT_ROSTER}
                onSwitchRole={handleSwitchRole}
                onToggleChecklistGate={handleToggleChecklistGate}
                onResetAcademyDemo={handleResetAcademyDemo}
              />
            ))}

          {activeView === 'workspace' && (
            <WorkspaceView
              studies={ARCHIVED_STUDIES}
              activeStudyId={activeStudy.id}
              onSelectStudy={handleSelectStudy}
              studyCursors={studyCursors}
              timeframe={timeframe}
              onSelectTimeframe={setTimeframe}
              replay15mIndex={replay15mIndex}
              onChangeReplayIndex={handleChangeReplayIndex}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              replaySpeed={replaySpeed}
              onCycleReplaySpeed={handleCycleReplaySpeed}
              theme={preferences.theme}
              displayPreset={preferences.displayPreset}
              onSelectPreset={handleSelectPreset}
              layers={layers}
              onToggleLayer={handleToggleLayer}
              onResetLayers={handleResetLayers}
              showGrid={preferences.showGrid}
              showCrosshair={preferences.showCrosshair}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              onOpenRulebook={() => handleSelectView('rulebook')}
              onCreateJournalAtCurrent={() => handleSelectView('journal')}
              onOpenJournal={() => handleSelectView('journal')}
              journalEntries={journalEntries}
              chartLayout={preferences.chartLayout}
              onSelectChartLayout={handleSelectChartLayout}
              inspectorTab={inspectorTab}
              onSelectInspectorTab={setInspectorTab}
              showInspector={showInspector}
              onToggleInspector={setShowInspector}
              activityOpen={activityOpen}
              onToggleActivityOpen={() => setActivityOpen((o) => !o)}
              activityTab={activityTab}
              onSelectActivityTab={setActivityTab}
              drawings={drawings}
              onAddDrawing={handleAddDrawing}
              onDeleteDrawing={handleDeleteDrawing}
              onClearDrawingsForStudy={handleClearDrawingsForStudy}
              showProjectedScenario={preferences.showProjectedScenario}
              onToggleProjectedScenario={() =>
                handleUpdatePreferences({
                  showProjectedScenario: !preferences.showProjectedScenario,
                })
              }
              studentMode={academyState.role === 'student'}
            />
          )}

          {activeView === 'library' && (
            <StudyLibraryView
              studies={ARCHIVED_STUDIES}
              theme={preferences.theme}
              activeStudyId={activeStudy.id}
              studyCursors={studyCursors}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              onOpenStudy={handleOpenStudyInWorkspace}
            />
          )}

          {activeView === 'rulebook' && (
            <RulebookView onOpenStudy={handleOpenStudyInWorkspace} />
          )}

          {activeView === 'journal' && (
            <JournalView
              entries={journalEntries}
              studies={ARCHIVED_STUDIES}
              activeStudyId={activeStudy.id}
              activeTimeframe={timeframe}
              activeReplayIndex={replay15mIndex}
              onAddEntry={handleAddJournalEntry}
              onUpdateEntry={handleUpdateJournalEntry}
              onDeleteEntry={handleDeleteJournalEntry}
              onJumpToStudyMoment={handleJumpToStudyMoment}
            />
          )}

          {activeView === 'design-system' && (
            <DesignSystemView
              theme={preferences.theme}
              brandName={preferences.brandName}
              onSelectTheme={handleSelectTheme}
              onSelectBrandName={(brandName) =>
                handleUpdatePreferences({ brandName })
              }
              onBackToSettings={() => handleSelectView('settings')}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              preferences={preferences}
              onUpdatePreferences={handleUpdatePreferences}
              onReplayIntro={() => setShowIntro(true)}
              onOpenDesignSystem={() => handleSelectView('design-system')}
              journalEntries={journalEntries}
              onResetAll={handleResetAll}
              onResetAcademyDemo={handleResetAcademyDemo}
            />
          )}
        </main>
      </div>

      <MobileBottomNav
        activeView={activeView}
        onSelectView={handleSelectView}
        activeRole={academyState.role}
        onSwitchRole={handleSwitchRole}
        onResetAcademyDemo={handleResetAcademyDemo}
        appMode={appMode}
        onChangeAppMode={handleChangeAppMode}
        pilotUserLabel={pilotUserLabel}
        onPilotLogout={handlePilotLogout}
      />
    </div>
  );
}
