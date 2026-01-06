import { useState } from 'react';
import { useQuiz } from '../contexts/QuizContext';
import { MysticalButton } from '../components/MysticalButton';
import { RevealMessage } from '../components/RevealMessage';
import { postAstroAtmosfera } from '../lib/api';

const emotions = [
  { id: 'joy', label: 'Alegria', color: 'from-yellow-400 to-orange-400' },
  { id: 'fear', label: 'Medo', color: 'from-purple-600 to-indigo-900' },
  { id: 'love', label: 'Amor', color: 'from-pink-400 to-rose-400' },
  { id: 'sadness', label: 'Tristeza', color: 'from-blue-600 to-cyan-700' },
  { id: 'anger', label: 'Raiva', color: 'from-red-500 to-orange-600' },
  { id: 'peace', label: 'Paz', color: 'from-green-400 to-teal-400' },
];

const intensities = [
  { id: 'subtle', label: 'Sutil', description: 'Uma presença leve' },
  { id: 'moderate', label: 'Moderada', description: 'Perceptível e clara' },
  { id: 'intense', label: 'Intensa', description: 'Avassaladora' },
];

export function Stage3Emotions() {
  const { updateQuizData, nextStage, quizData } = useQuiz();
  const [emotion, setEmotion] = useState('');
  const [intensity, setIntensity] = useState('');
  const [showRevelation, setShowRevelation] = useState(false);
  const [revelation, setRevelation] = useState(''); // mensagem do servidor
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = () => {
    const emotionLabel = emotions.find((e) => e.id === emotion)?.label || emotion;
    const intensityLabel = intensities.find((i) => i.id === intensity)?.label || intensity;

    updateQuizData({ stage3: { emotionLabel, intensityLabel } });
    setShowRevelation(true);
    // Removido o setTimeout: avanço será manual via botão
  };

  const selectedEmotion = emotions.find((e) => e.id === emotion);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative z-10">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-serif mb-4 text-gradient">
            Emoções Dominantes
          </h2>
          <p className="text-ethereal/80">O que seu coração sentiu no sonho?</p>
        </div>

        {!showRevelation ? (
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-serif text-ethereal mb-6 text-center">
                Emoção Principal
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {emotions.map((emo) => (
                  <button
                    key={emo.id}
                    onClick={() => setEmotion(emo.id)}
                    className={`relative p-8 rounded-full transition-all duration-300 ${
                      emotion === emo.id ? 'scale-110 animate-pulse-glow' : 'scale-100'
                    }`}
                  >
                    <div
                      className={`absolute inset-0 rounded-full bg-gradient-to-br ${emo.color} ${
                        emotion === emo.id ? 'opacity-100' : 'opacity-40'
                      } transition-opacity`}
                    />
                    <p className="relative text-white font-medium">{emo.label}</p>
                  </button>
                ))}
              </div>
            </div>

            {emotion && (
              <div>
                <h3 className="text-xl font-serif text-ethereal mb-6 text-center">
                  Intensidade
                </h3>
                <div className="space-y-3">
                  {intensities.map((int) => (
                    <button
                      key={int.id}
                      onClick={() => setIntensity(int.id)}
                      className={`w-full p-4 rounded-xl border-2 transition-all duration-300 ${
                        intensity === int.id
                          ? 'border-golden bg-golden/10 card-glow'
                          : 'border-ethereal/30 bg-white/5 hover:border-ethereal/60'
                      }`}
                    >
                      <p className="text-white font-medium">{int.label}</p>
                      <p className="text-ethereal/60 text-sm">{int.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <MysticalButton
              onClick={handleSubmit}
              disabled={!emotion || !intensity}
              className="w-full"
            >
              Continuar
            </MysticalButton>
          </div>
        ) : (
          <>
            <RevealMessage>
              Essa emoção é a linguagem da tua alma, {quizData.name}. Ela revela o que
              precisa ser visto.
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
