import { useState } from 'react';
import { User, Users, Heart, Sparkles } from 'lucide-react';
import { useQuiz } from '../contexts/QuizContext';
import { MysticalButton } from '../components/MysticalButton';
import { RevealMessage } from '../components/RevealMessage';

const characters = [
  {
    id: 'self',
    label: 'Você mesmo',
    icon: User,
    meaning: 'autoconhecimento e identidade',
  },
  {
    id: 'family',
    label: 'Família',
    icon: Users,
    meaning: 'raízes e pertencimento',
  },
  {
    id: 'partner',
    label: 'Ex-parceiro(a)',
    icon: Heart,
    meaning: 'ciclos emocionais não concluídos',
  },
  {
    id: 'spiritual',
    label: 'Figura Espiritual',
    icon: Sparkles,
    meaning: 'guia e proteção divina',
  },
];

export function Stage4Characters() {
  const { updateQuizData, nextStage } = useQuiz();
  const [selected, setSelected] = useState<string[]>([]);
  const [showRevelation, setShowRevelation] = useState(false);
  const [revelation, setRevelation] = useState('');

  const toggleCharacter = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    updateQuizData({ stage4: selected });

    const char = characters.find((c) => c.id === selected[0]);
    setRevelation(char?.meaning || 'conexões importantes');
    setShowRevelation(true);
    // Removido o setTimeout: avanço será manual via botão
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative z-10">
      <div className="max-w-3xl w-full">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-serif mb-4 text-gradient">
            Personagens
          </h2>
          <p className="text-ethereal/80">Quem estava presente no seu sonho?</p>
        </div>

        {!showRevelation ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {characters.map((character) => {
                const Icon = character.icon;
                const isSelected = selected.includes(character.id);
                return (
                  <button
                    key={character.id}
                    onClick={() => toggleCharacter(character.id)}
                    className={`p-8 rounded-2xl border-2 transition-all duration-300 transform hover:scale-105 ${
                      isSelected
                        ? 'border-golden bg-golden/10 card-glow rotate-1'
                        : 'border-ethereal/30 bg-white/5 hover:border-ethereal/60'
                    }`}
                  >
                    <Icon className="w-16 h-16 mx-auto mb-4 text-ethereal" />
                    <p className="text-white font-medium text-lg">{character.label}</p>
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
              A presença que você sentiu simboliza {revelation}. Cada encontro nos sonhos tem
              um propósito.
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
