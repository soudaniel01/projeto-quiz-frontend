// imports do topo
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useQuiz } from '../contexts/QuizContext';
import { MysticalButton } from '../components/MysticalButton';
import { RevealMessage } from '../components/RevealMessage';
import { calculateZodiacSign } from '../lib/zodiac';
import { postAstroPortal } from '../lib/api';
import { useQuizSession } from '../hooks/useQuizSession';

export function Stage0Portal() {
  const { updateQuizData, nextStage } = useQuiz();
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [showRevelation, setShowRevelation] = useState(false);
  const [zodiacInfo, setZodiacInfo] = useState({ sign: '', message: '' });
  const { saveProgress } = useQuizSession();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const date = new Date(birthDate);
    const localZodiac = calculateZodiacSign(date);

    try {
      const result = await postAstroPortal(name, birthDate);

      const sign =
        result.zodiacSign ?? result.signo ?? result.sign ?? localZodiac.sign;

      const rawMessage =
        result.zodiacMessage ?? result.mensagem ?? result.message ?? localZodiac.message;

      const message =
        typeof rawMessage === 'string'
          ? rawMessage
          : typeof rawMessage === 'object'
          ? (rawMessage.texto ??
             rawMessage.text ??
             rawMessage.message ??
             JSON.stringify(rawMessage))
          : localZodiac.message;

      updateQuizData({
        sessionId: result.sessionId ?? null,
        name,
        birthDate,
        zodiacSign: sign,
        zodiacMessage: message,
      });

      setZodiacInfo({ sign, message });
      setShowRevelation(true);

      // criação/atualização imediata da sessão na etapa 0 com identity+astro
      await saveProgress(0, result.sessionId ?? undefined);
      // Removido o setTimeout: avanço será manual via botão
    } catch (err) {
      console.error(err);
      alert('Não foi possível contatar o endpoint /astro/portal em localhost:8080. Verifique se o backend está rodando e CORS está habilitado.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative z-10">
      <div className="max-w-lg w-full">
        <div className="text-center mb-12 animate-float">
          <Sparkles className="w-20 h-20 mx-auto mb-6 text-ethereal" />
          <h1 className="text-5xl md:text-6xl font-serif mb-4 glow-effect text-gradient">
            Portal Astral
          </h1>
          <p className="text-ethereal/80 text-lg leading-relaxed">
            O universo desperta em ciclos, e há sinais que apenas alguns conseguem perceber.
            <br />
            Escreva seu nome e data de nascimento, o céu precisa reconhecer sua vibração.
            <br />
            Entre teus sonhos e as estrelas, um eco começou a se repetir.
          </p>
        </div>

        {!showRevelation ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-ethereal">
                Seu nome
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-6 py-4 rounded-xl bg-white/5 border border-ethereal/30 text-white placeholder-ethereal/50 focus:outline-none focus:border-ethereal focus:ring-2 focus:ring-ethereal/20 transition-all"
                placeholder="Como os astros te conhecem?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-ethereal">
                Data de nascimento
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                required
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-6 py-4 rounded-xl bg-white/5 border border-ethereal/30 text-white focus:outline-none focus:border-ethereal focus:ring-2 focus:ring-ethereal/20 transition-all"
              />
            </div>

            <MysticalButton type="submit" className="w-full">
              <span className="flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5" />
                Revelar minha energia astral
              </span>
            </MysticalButton>
          </form>
        ) : (
          <>
            <RevealMessage>
              {name}, o céu te reconhece. Sol em {zodiacInfo.sign}, {zodiacInfo.message}.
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
