import { QuizProvider, useQuiz } from './contexts/QuizContext';
import { CosmicBackground } from './components/CosmicBackground';
import { ProgressBar } from './components/ProgressBar';
import { Stage0Portal } from './stages/Stage0Portal';
import { Stage1Climate } from './stages/Stage1Climate';
import { Stage2Symbols } from './stages/Stage2Symbols';
import { Stage3Emotions } from './stages/Stage3Emotions';
import { Stage4Characters } from './stages/Stage4Characters';
import { Stage5Ending } from './stages/Stage5Ending';
import { Stage6Intuition } from './stages/Stage6Intuition';
import { Stage7Dream } from './stages/Stage7Dream';
import { Stage8WhatsApp } from './stages/Stage8WhatsApp';
import { Stage9Offer } from './stages/Stage9Offer';

// Integração de sessão: salvamento por etapa e retomada
import { useEffect, useRef } from 'react';
import { useQuizSession } from './hooks/useQuizSession';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuditHome from './pages/AuditHome';
import AuditResponses from './pages/audit/AuditResponses';
import AuditLogin from './pages/audit/AuditLogin';

function QuizFlow() {
  const { currentStage } = useQuiz();

  const { resumePrompt, resume, restart, saveProgress } = useQuizSession();
  const prevStageRef = useRef<number>(0);

  useEffect(() => {
    // quando muda de etapa, salva a etapa anterior como concluída
    const prev = prevStageRef.current;
    if (currentStage !== prev && prev >= 0) {
      // salva a etapa prev (concluída)
      saveProgress(prev);
      prevStageRef.current = currentStage;
    }
  }, [currentStage, saveProgress]);

  const stages = [
    <Stage0Portal key="0" />,
    <Stage1Climate key="1" />,
    <Stage2Symbols key="2" />,
    <Stage3Emotions key="3" />,
    <Stage4Characters key="4" />,
    <Stage5Ending key="5" />,
    <Stage6Intuition key="6" />,
    <Stage7Dream key="7" />,
    <Stage8WhatsApp key="8" />,
    <Stage9Offer key="9" />,
  ];

  return (
    <div className="relative pt-6 md:pt-8">
      {/* Prompt de retomada */}
      {resumePrompt.visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="max-w-md w-full bg-white/10 border border-ethereal/30 rounded-xl p-6 backdrop-blur">
            <h3 className="text-xl font-serif text-ethereal mb-3">
              Parece que você iniciou uma revelação astral.
            </h3>
            <p className="text-ethereal/80 mb-6">
              Deseja continuar de onde parou?
            </p>
            <div className="flex gap-3">
              <button
                onClick={resume}
                className="flex-1 px-4 py-2 rounded-lg bg-ethereal text-black font-medium"
              >
                Sim, continuar
              </button>
              <button
                onClick={restart}
                className="flex-1 px-4 py-2 rounded-lg border border-ethereal/40 text-ethereal font-medium"
              >
                Não, começar novamente
              </button>
            </div>
          </div>
        </div>
      )}

      <CosmicBackground />
      <ProgressBar />
      <div className="relative z-10 transition-all duration-500">
        {stages[currentStage]}
      </div>
    </div>
  );
}

function RequireAuth({ role, children }: { role?: 'SUPER_ADMIN' | 'ADMIN' | 'USER'; children: JSX.Element }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/admin/audit/login" replace />;

  // Hierarquia: SUPER_ADMIN >= ADMIN >= USER
  const ranks = { USER: 1, ADMIN: 2, SUPER_ADMIN: 3 } as const;
  if (role) {
    const userRole = user?.role;
    if (!userRole || ranks[userRole] < ranks[role]) {
      return <Navigate to="/admin/audit/denied" replace />;
    }
  }

  return children;
}

function AccessDenied() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-8 text-center">
        <h2 className="text-xl font-semibold mb-2">Acesso negado</h2>
        <p className="text-gray-600">Você não possui permissão para acessar esta área.</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <QuizProvider>
        <Routes>
          <Route path="/" element={<QuizFlow />} />
          <Route path="/admin/audit/login" element={<AuditLogin />} />
          <Route
            path="/admin/audit"
            element={
              <RequireAuth role="USER">
                <AuditHome />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/audit/responses"
            element={
              <RequireAuth role="SUPER_ADMIN">
                <AuditResponses />
              </RequireAuth>
            }
          />
          <Route path="/admin/audit/denied" element={<AccessDenied />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </QuizProvider>
    </AuthProvider>
  );
}
