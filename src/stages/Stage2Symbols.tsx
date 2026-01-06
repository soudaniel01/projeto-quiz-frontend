import { useState } from 'react';
import { Droplet, Home, Eye, Flame, Key, Heart } from 'lucide-react';
import { useQuiz } from '../contexts/QuizContext';
import { MysticalButton } from '../components/MysticalButton';
import { RevealMessage } from '../components/RevealMessage';

const symbols = [
  { id: 'water', label: 'Água', icon: Droplet, meaning: 'emoções e fluidez da alma' },
  { id: 'house', label: 'Casa', icon: Home, meaning: 'segurança e refúgio interior' },
  { id: 'mirror', label: 'Espelho', icon: Eye, meaning: 'autoconhecimento e verdade' },
  { id: 'fire', label: 'Fogo', icon: Flame, meaning: 'transformação e paixão' },
  { id: 'key', label: 'Chave', icon: Key, meaning: 'acesso a novos caminhos' },
  { id: 'heart', label: 'Coração', icon: Heart, meaning: 'amor e conexões profundas' },
];

export function Stage2Symbols() {
  const { updateQuizData, nextStage } = useQuiz();
  const [selected, setSelected] = useState<string[]>([]);
  const [showRevelation, setShowRevelation] = useState(false);
  const [revelation, setRevelation] = useState('');

  const toggleSymbol = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    updateQuizData({ stage2: selected });

    const meanings = selected
      .map((id) => symbols.find((s) => s.id === id)?.meaning)
      .filter(Boolean);
    setRevelation(meanings[0] || 'mistérios do inconsciente');
    setShowRevelation(true);
    // Removido o setTimeout: avanço será manual via botão
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative z-10">
      <div className="max-w-3xl w-full">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-serif mb-4 text-gradient">
            Símbolos do Sonho
          </h2>
          <p className="text-ethereal/80">
            Quais elementos apareceram? Selecione todos que reconhecer.
          </p>
        </div>

        {!showRevelation ? (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {symbols.map((symbol) => {
                const Icon = symbol.icon;
                const isSelected = selected.includes(symbol.id);
                return (
                  <button
                    key={symbol.id}
                    onClick={() => toggleSymbol(symbol.id)}
                    className={`p-6 rounded-2xl border-2 transition-all duration-300 transform hover:scale-105 ${
                      isSelected
                        ? 'border-golden bg-golden/10 card-glow scale-105'
                        : 'border-ethereal/30 bg-white/5 hover:border-ethereal/60'
                    }`}
                  >
                    <Icon className="w-12 h-12 mx-auto mb-3 text-ethereal" />
                    <p className="text-white font-medium">{symbol.label}</p>
                  </button>
                );
              })}
            </div>

            <MysticalButton
              onClick={handleSubmit}
              disabled={selected.length === 0}
              className="w-full"
            >
              Continuar
            </MysticalButton>
          </div>
        ) : (
          <>
            <RevealMessage>
              Os símbolos que você escolheu revelam: {revelation}. O universo fala através
              deles.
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
