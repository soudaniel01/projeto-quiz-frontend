import { useState } from 'react';
import { Heart, Briefcase, Users, Sparkles, Leaf, Moon } from 'lucide-react';
import { useQuiz } from '../contexts/QuizContext';
import { MysticalButton } from '../components/MysticalButton';
import { RevealMessage } from '../components/RevealMessage';

const themes = [
  { id: 'love', label: 'Amor', icon: Heart },
  { id: 'work', label: 'Trabalho', icon: Briefcase },
  { id: 'family', label: 'Família', icon: Users },
  { id: 'spirituality', label: 'Espiritualidade', icon: Sparkles },
  { id: 'health', label: 'Saúde', icon: Leaf },
  { id: 'purpose', label: 'Propósito', icon: Moon },
];

export function Stage6Intuition() {
  const { updateQuizData, nextStage } = useQuiz();
  const [title, setTitle] = useState('');
  const [intuition, setIntuition] = useState('');
  const [showRevelation, setShowRevelation] = useState(false);

  const handleSubmit = () => {
    updateQuizData({ stage6Title: title, stage6Intuition: intuition });
    setShowRevelation(true);
    // Removido o setTimeout: avanço será manual via botão
  };

  const selectedTheme = themes.find((t) => t.id === intuition);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative z-10">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-serif mb-4 text-gradient">
            Intuição do Sonhador
          </h2>
          <p className="text-ethereal/80">O que seu coração já sabe?</p>
        </div>

        {!showRevelation ? (
          <div className="space-y-8">
            <div>
              <label className="block text-sm font-medium mb-3 text-ethereal">
                Dê um título para seu sonho
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-6 py-4 rounded-xl bg-white/5 border border-ethereal/30 text-white placeholder-ethereal/50 focus:outline-none focus:border-ethereal focus:ring-2 focus:ring-ethereal/20 transition-all"
                placeholder="Ex: A ponte sobre o rio..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-4 text-ethereal text-center">
                O que você sente que o sonho quer dizer?
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {themes.map((theme) => {
                  const Icon = theme.icon;
                  return (
                    <button
                      key={theme.id}
                      onClick={() => setIntuition(theme.id)}
                      className={`p-6 rounded-2xl border-2 transition-all duration-300 ${
                        intuition === theme.id
                          ? 'border-golden bg-golden/10 card-glow'
                          : 'border-ethereal/30 bg-white/5 hover:border-ethereal/60'
                      }`}
                    >
                      <Icon className="w-10 h-10 mx-auto mb-2 text-ethereal" />
                      <p className="text-white font-medium text-sm">{theme.label}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <MysticalButton
              onClick={handleSubmit}
              disabled={!title || !intuition}
              className="w-full"
            >
              Continuar
            </MysticalButton>
          </div>
        ) : (
          <>
            <RevealMessage>
              Sua própria intuição apontou o caminho: {selectedTheme?.label}. O universo
              apenas confirmou.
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
