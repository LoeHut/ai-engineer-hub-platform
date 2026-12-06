import { useCallback, useEffect, useRef, useState } from 'react';
import { CapstoneView } from './components/CapstoneView';
import { DiagnosticView } from './components/DiagnosticView';
import { Footer } from './components/Footer';
import { GoogleLoginScreen } from './components/GoogleLoginScreen';
import { GuidedFlowBar } from './components/GuidedFlowBar';
import { Navbar } from './components/Navbar';
import { OverviewPage } from './components/OverviewPage';
import { PortfolioView } from './components/PortfolioView';
import { SandboxView } from './components/SandboxView';
import { SkillTreeView } from './components/SkillTreeView';
import { SplashScreen } from './components/SplashScreen';
import { INITIAL_USER_STATE } from './data/platformData';
import {
  AppView,
  AuthAccount,
  BackendHealth,
  CapstoneSubmission,
  PersonaId,
  SyncStatus,
  UserState,
} from './types/platform';
import {
  AuthResponse,
  fetchBackendHealth,
  fetchCurrentSession,
  logoutApi,
  saveProgressToMysql,
} from './utils/apiClient';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);

  const [account, setAccount] = useState<AuthAccount | null>(null);
  const [userState, setUserState] = useState<UserState>(INITIAL_USER_STATE);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [currentView, setCurrentView] = useState<AppView>('overview');
  const [activeLabId, setActiveLabId] = useState<string>('lab-1-cosine');
  const [activeCapstoneId, setActiveCapstoneId] = useState<string>('cap-rag');

  const skipNextAutoSaveRef = useRef(true);

  // Boot: check MySQL backend health and restore any saved JWT session from MySQL
  useEffect(() => {
    let active = true;
    Promise.all([fetchBackendHealth(), fetchCurrentSession()]).then(
      ([healthRes, sessionRes]) => {
        if (!active) return;
        setHealth(healthRes);
        if (sessionRes) {
          skipNextAutoSaveRef.current = true;
          setAccount(sessionRes.account);
          setUserState(sessionRes.progress);
          setLastSyncedAt(sessionRes.syncedAt);
          setSyncStatus('saved');
        }
        setSessionChecked(true);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  // Auto-save learning progress to MySQL whenever userState mutates while logged in
  useEffect(() => {
    if (!account) return;
    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      return;
    }

    setSyncStatus('syncing');
    const timer = window.setTimeout(async () => {
      try {
        const res = await saveProgressToMysql(userState);
        setLastSyncedAt(res.syncedAt);
        setSyncStatus('saved');
      } catch {
        setSyncStatus('error');
      }
    }, 500);

    return () => window.clearTimeout(timer);
  }, [userState, account]);

  const handleFinishSplash = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleAuthenticated = (auth: AuthResponse) => {
    skipNextAutoSaveRef.current = true;
    setAccount(auth.account);
    setUserState(auth.progress);
    setLastSyncedAt(auth.syncedAt);
    setSyncStatus('saved');
    setCurrentView('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await logoutApi();
    setAccount(null);
    setUserState(INITIAL_USER_STATE);
    setSyncStatus('idle');
    setLastSyncedAt(null);
    setCurrentView('overview');
    const latestHealth = await fetchBackendHealth();
    setHealth(latestHealth);
  };

  const navigate = (view: AppView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLab = (labId: string) => {
    setActiveLabId(labId);
    navigate('sandbox');
  };

  const handleOpenCapstone = (capstoneId: string) => {
    setActiveCapstoneId(capstoneId);
    navigate('capstone');
  };

  const handleSelectPersona = (persona: PersonaId) => {
    setUserState((prev) => ({ ...prev, persona }));
  };

  const handleCompleteDiagnostic = (
    diagnosticScores: Record<number, number>,
    _recommendedStage: number
  ) => {
    setUserState((prev) => ({
      ...prev,
      diagnosticCompleted: true,
      diagnosticScores,
    }));
  };

  const handleSaveDraft = (labId: string, code: string) => {
    setUserState((prev) => ({
      ...prev,
      labCodeDrafts: { ...prev.labCodeDrafts, [labId]: code },
    }));
  };

  const handleMarkLabComplete = (labId: string) => {
    setUserState((prev) => {
      if (prev.completedLabs.includes(labId)) return prev;
      return {
        ...prev,
        completedLabs: [...prev.completedLabs, labId],
        weeklyCompletedModules: prev.weeklyCompletedModules + 1,
      };
    });
  };

  const handleSpendCredits = (amount: number) => {
    setUserState((prev) => ({
      ...prev,
      llmCreditsRemaining: Math.max(0, prev.llmCreditsRemaining - amount),
    }));
  };

  const handleSaveCapstoneSubmission = (submission: CapstoneSubmission) => {
    setUserState((prev) => ({
      ...prev,
      capstoneSubmissions: {
        ...prev.capstoneSubmissions,
        [submission.capstoneId]: submission,
      },
    }));
  };

  const handleUpdateWeeklyGoal = (goal: number) => {
    setUserState((prev) => ({ ...prev, weeklyGoalModules: goal }));
  };

  const handleUpdateProfile = (profile: UserState['profile']) => {
    setUserState((prev) => ({ ...prev, profile }));
    setAccount((prev) => (prev ? { ...prev, name: profile.name } : prev));
  };

  // Stage 1 of UX Flow: Splash Screen
  if (showSplash || !sessionChecked) {
    return <SplashScreen health={health} onFinish={handleFinishSplash} />;
  }

  // Stage 2 of UX Flow: Sign In with Google Account
  if (!account) {
    return (
      <GoogleLoginScreen health={health} onAuthenticated={handleAuthenticated} />
    );
  }

  // Stage 3 of UX Flow: Authenticated Learning Hub with Guided Stepper & MySQL Auto-Save
  const verifiedCount = Object.values(userState.capstoneSubmissions).filter(
    (s) => s.verified
  ).length;

  return (
    <div className="min-h-screen py-4 px-2 sm:py-8 sm:px-6 lg:px-8">
      <div className="max-w-[1440px] mx-auto nb-frame">
        <Navbar
          currentView={currentView}
          onNavigate={navigate}
          creditsRemaining={userState.llmCreditsRemaining}
          verifiedCount={verifiedCount}
          account={account}
          onLogout={handleLogout}
        />

        <GuidedFlowBar
          currentView={currentView}
          userState={userState}
          syncStatus={syncStatus}
          lastSyncedAt={lastSyncedAt}
          onNavigate={navigate}
          onOpenLab={handleOpenLab}
          onOpenCapstone={handleOpenCapstone}
        />

        <main>
          {currentView === 'overview' && (
            <OverviewPage
              userState={userState}
              onNavigate={navigate}
              onSelectPersona={handleSelectPersona}
              onOpenLab={handleOpenLab}
              onOpenCapstone={handleOpenCapstone}
            />
          )}

          {currentView === 'diagnostic' && (
            <DiagnosticView
              userState={userState}
              onSelectPersona={handleSelectPersona}
              onCompleteDiagnostic={handleCompleteDiagnostic}
              onOpenLab={handleOpenLab}
            />
          )}

          {currentView === 'sandbox' && (
            <SandboxView
              userState={userState}
              activeLabId={activeLabId}
              onSelectLab={setActiveLabId}
              onSaveDraft={handleSaveDraft}
              onMarkLabComplete={handleMarkLabComplete}
              onSpendCredits={handleSpendCredits}
            />
          )}

          {currentView === 'capstone' && (
            <CapstoneView
              userState={userState}
              activeCapstoneId={activeCapstoneId}
              onSelectCapstone={setActiveCapstoneId}
              onSaveSubmission={handleSaveCapstoneSubmission}
              onOpenPortfolio={() => navigate('portfolio')}
            />
          )}

          {currentView === 'skill-tree' && (
            <SkillTreeView
              userState={userState}
              onOpenLab={handleOpenLab}
              onOpenCapstone={handleOpenCapstone}
              onUpdateWeeklyGoal={handleUpdateWeeklyGoal}
            />
          )}

          {currentView === 'portfolio' && (
            <PortfolioView
              userState={userState}
              onUpdateProfile={handleUpdateProfile}
              onOpenCapstone={handleOpenCapstone}
            />
          )}
        </main>

        <Footer onNavigate={navigate} />
      </div>
    </div>
  );
}
