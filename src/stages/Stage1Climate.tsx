import { useState } from 'react';
import { Cloud, Moon, Sun, Wind } from 'lucide-react';
import { useQuiz } from '../contexts/QuizContext';
import { MysticalButton } from '../components/MysticalButton';
import { RevealMessage } from '../components/RevealMessage';
import { postAstroAtmosfera } from '../lib/api';

const climateOptions = [
  { id: 'calm', label: 'Calmo e Sereno', icon: Cloud, element: 'Ar' },
  { id: 'dark', label: 'Escuro e Misterioso', icon: Moon, element: 'Água' },
  { id: 'bright', label: 'Luminoso e Claro', icon: Sun, element: 'Fogo' },
  { id: 'turbulent', label: 'Turbulento e Intenso', icon: Wind, element: 'Água' },
];

const atmosphereOptions = [
  { id: 'peaceful', label: 'Paz e Tranquilidade', message: 'equilíbrio interior' },
  { id: 'anxious', label: 'Ansiedade ou Urgência', message: 'transformação necessária' },
  { id: 'nostalgic', label: 'Nostalgia', message: 'memórias pedindo cura' },
  { id: 'magical', label: 'Magia e Encantamento', message: 'conexão espiritual ativa' },
];

export function Stage1Climate() {
  const { updateQuizData, nextStage } = useQuiz();
  const [climate, setClimate] = useState('');
  const [atmosphere, setAtmosphere] = useState('');
  const [showRevelation, setShowRevelation] = useState(false);
  const [element, setElement] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [revelation, setRevelation] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);

    const selectedClimate = climateOptions.find((opt) => opt.id === climate);
    setElement(selectedClimate?.element || '');

    const climaVisualLabel = selectedClimate?.label || climate;
    const sensacaoDominanteLabel =
      atmosphereOptions.find((opt) => opt.id === atmosphere)?.label || atmosphere;

    // envia labels canônicos ao estado global
    updateQuizData({
      stage1: { climateLabel: climaVisualLabel, atmosphereLabel: sensacaoDominanteLabel },
    });

    try {
      const msg = await postAstroAtmosfera(climaVisualLabel, sensacaoDominanteLabel);
      setRevelation(msg || '');
      setShowRevelation(true);
    } catch (err) {
      console.error(err);
      setError('Não foi possível obter a mensagem agora. Tente novamente.');
      setRevelation('');
      setShowRevelation(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative z-10">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-serif mb-4 text-gradient">
            Atmosfera do Sonho
          </h2>
          <p className="text-ethereal/80">Como era o ambiente do seu sonho?</p>
        </div>

        {!showRevelation ? (
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-serif text-ethereal mb-4">Clima Visual</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {climateOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.id}
                      onClick={() => setClimate(option.id)}
                      className={`p-6 rounded-2xl border-2 transition-all duration-300 ${
                        climate === option.id
                          ? 'border-golden bg-golden/10 card-glow'
                          : 'border-ethereal/30 bg-white/5 hover:border-ethereal/60'
                      }`}
                    >
                      <Icon className="w-10 h-10 mx-auto mb-3 text-ethereal" />
                      <p className="text-white font-medium">{option.label}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-serif text-ethereal mb-4">Sensação Dominante</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {atmosphereOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setAtmosphere(option.id)}
                    className={`p-6 rounded-2xl border-2 transition-all duration-300 ${
                      atmosphere === option.id
                        ? 'border-golden bg-golden/10 card-glow'
                        : 'border-ethereal/30 bg-white/5 hover:border-ethereal/60'
                    }`}
                  >
                    <p className="text-white font-medium">{option.label}</p>
                  </button>
                ))}
              </div>
            </div>

            <MysticalButton
              onClick={handleSubmit}
              disabled={!climate || !atmosphere || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? 'Consultando...' : 'Continuar para o símbolo do sonho'}
            </MysticalButton>
            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          </div>
        ) : (
          <>
            <RevealMessage>
              {revelation || `Seu sonho vibra na energia do ${element}.`}
            </RevealMessage>
            <div className="mt-6">
              <MysticalButton onClick={() => nextStage()} className="w-full">
                Avançar
              </MysticalButton>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
