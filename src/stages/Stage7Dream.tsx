import { useState } from 'react';
import { useQuiz } from '../contexts/QuizContext';
import { MysticalButton } from '../components/MysticalButton';

export function Stage7Dream() {
  const { updateQuizData, nextStage, quizData } = useQuiz();
  const [dream, setDream] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    updateQuizData({ stage7Dream: dream });
    // Removido o setTimeout: avanço será manual via botão
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative z-10">
      <div className="max-w-3xl w-full">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-serif mb-4 text-gradient">
            Descreva Seu Sonho
          </h2>
          <p className="text-ethereal/80">
            Conte tudo que lembrar. Cada detalhe é uma mensagem.
          </p>
        </div>

        {!isSubmitting ? (
          <div className="space-y-6">
            <div className="relative">
              <textarea
                value={dream}
                onChange={(e) => setDream(e.target.value)}
                rows={10}
                className="w-full px-6 py-6 rounded-2xl bg-white/5 border border-ethereal/30 text-white placeholder-ethereal/50 focus:outline-none focus:border-ethereal focus:ring-2 focus:ring-ethereal/20 transition-all resize-none leading-relaxed"
                placeholder="Descreva o que viu, sentiu e lembrou..."
              />
              <p className="text-ethereal/50 text-sm mt-2 text-right">
                {dream.length} caracteres
              </p>
            </div>

            <MysticalButton
              onClick={handleSubmit}
              disabled={dream.length < 50}
              className="w-full"
            >
              {dream.length < 50
                ? `Continue escrevendo (mínimo 50 caracteres)`
                : 'Revelar interpretação'}
            </MysticalButton>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-mystical to-golden animate-spin" />
              <p className="text-ethereal text-xl font-serif">
                Sonhos são mensagens codificadas — e o seu está pronto para ser traduzido.
              </p>
            </div>
            <div className="mt-6">
              <MysticalButton onClick={() => nextStage()} className="w-full">
                Avançar
              </MysticalButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
