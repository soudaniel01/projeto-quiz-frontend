import { useQuiz } from '../contexts/QuizContext';

// Feedback opcional de salvamento
import { useQuizSession } from '../hooks/useQuizSession';

// ProgressBar (única definição, com indicador de salvamento)
export function ProgressBar() {
  const { progress, currentStage } = useQuiz();
  const { saving } = useQuizSession();

  return (
    <div className="fixed top-0 left-0 w-full z-50">
      <div className="h-3 md:h-4 bg-white/10 backdrop-blur-sm border-b border-ethereal/20">
        <div
          className="h-full cosmic-gradient transition-all duration-500 ease-out rounded-r-full shadow-[0_0_16px_rgba(227,175,255,0.6)]"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-[10px] md:text-xs text-ethereal/80">
          {Math.round(progress)}% • Etapa {Math.min(currentStage + 1, 10)} de 10
        </span>
        {saving && (
          <span className="text-[10px] md:text-xs text-ethereal/60 mt-0.5">
            Salvando progresso...
          </span>
        )}
      </div>
    </div>
  );
}
