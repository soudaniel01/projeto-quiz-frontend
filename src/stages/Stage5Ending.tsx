import { useState } from 'react';
import { useQuiz } from '../contexts/QuizContext';
import { MysticalButton } from '../components/MysticalButton';
import { RevealMessage } from '../components/RevealMessage';

const endings = [
  { id: 'peace', label: 'Paz e Resolução', oracle: 'O ciclo se completa em harmonia' },
  { id: 'suspended', label: 'Suspenso ou Inacabado', oracle: 'A jornada ainda não terminou' },
  { id: 'fear', label: 'Medo ou Alerta', oracle: 'Algo pede sua atenção urgente' },
  { id: 'continuation', label: 'Continuação Natural', oracle: 'Novos caminhos se revelam' },
];

export function Stage5Ending() {
  const { updateQuizData, nextStage } = useQuiz();
  const [ending, setEnding] = useState('');
  const [showRevelation, setShowRevelation] = useState(false);
  const [oracle, setOracle] = useState('');

  const handleSubmit = () => {
    updateQuizData({ stage5: ending });

    const selectedEnding = endings.find((e) => e.id === ending);
    setOracle(selectedEnding?.oracle || '');
    setShowRevelation(true);
    // Removido o setTimeout: avanço será manual via botão
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative z-10">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-serif mb-4 text-gradient">
            Desfecho do Sonho
          </h2>
          <p className="text-ethereal/80">Como seu sonho terminou?</p>
        </div>

        {!showRevelation ? (
          <div className="space-y-6">
            {endings.map((end) => (
              <button
                key={end.id}
                onClick={() => setEnding(end.id)}
                className={`w-full p-6 rounded-xl border-2 transition-all duration-300 ${
                  ending === end.id
                    ? 'border-golden bg-golden/10 card-glow'
                    : 'border-ethereal/30 bg-white/5 hover:border-ethereal/60'
                }`}
              >
                <p className="text-white font-medium text-lg">{end.label}</p>
              </button>
            ))}

            <MysticalButton onClick={handleSubmit} disabled={!ending} className="w-full mt-8">
              Descobrir a Intuição por trás do sonho
            </MysticalButton>
          </div>
        ) : (
          <div className="text-center space-y-6">
            <RevealMessage>
              <span className="text-2xl font-serif block mb-2">{oracle}</span>
              <span className="text-sm">O universo sussurra através dos seus sonhos</span>
            </RevealMessage>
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
