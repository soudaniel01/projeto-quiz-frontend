import { Check, Sparkles, Shield } from 'lucide-react';
import { useQuiz } from '../contexts/QuizContext';
import { MysticalButton } from '../components/MysticalButton';
import { supabase } from '../lib/supabase';

const benefits = [
  'Interpretação completa do sonho',
  'Influência astrológica da Lua atual',
  '3 sinais para os próximos 7 dias',
  'Ritual de 7 minutos',
];

export function Stage9Offer() {
  const { quizData } = useQuiz();

  const handleCheckout = async () => {
    await supabase
      .from('quiz_sessions')
      .update({ completed_at: new Date().toISOString() })
      .eq('id', quizData.sessionId);

    console.log('Redirecting to checkout...');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative z-10">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8 animate-float">
          <Sparkles className="w-20 h-20 mx-auto mb-6 text-golden" />
          <h2 className="text-4xl md:text-5xl font-serif mb-4 text-gradient">
            Sua Revelação Completa
          </h2>
          <p className="text-ethereal/80 text-lg">
            está pronta para ser desbloqueada
          </p>
        </div>

        <div className="bg-gradient-to-br from-mystical/20 to-cosmic border-2 border-golden/50 rounded-3xl p-8 md:p-12 card-glow mb-8">
          <div className="space-y-6 mb-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-start gap-4">
                <Check className="w-6 h-6 text-golden flex-shrink-0 mt-1" />
                <p className="text-white text-lg">{benefit}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-ethereal/30 pt-6 mb-8">
            <div className="flex items-baseline justify-center gap-2">
              <span className="text-ethereal/60 line-through text-2xl">R$ 47</span>
              <span className="text-golden text-5xl font-serif font-bold">R$ 27</span>
            </div>
            <p className="text-ethereal/60 text-center mt-2 text-sm">
              Oferta disponível apenas hoje
            </p>
          </div>

          <MysticalButton onClick={handleCheckout} className="w-full text-lg py-5">
            <span className="flex items-center justify-center gap-2">
              <Sparkles className="w-6 h-6" />
              Gerar minha Revelação Completa agora
            </span>
          </MysticalButton>

          <div className="flex items-center justify-center gap-2 mt-6 text-ethereal/60 text-sm">
            <Shield className="w-4 h-4" />
            <span>7 dias para despertar sem riscos</span>
          </div>
        </div>

        <div className="text-center space-y-4">
          <p className="text-ethereal/60 text-sm">
            Olá {quizData.name}, sua jornada pelos sonhos e astros revelou mensagens
            profundas. Desbloqueie agora a interpretação completa e os próximos passos da
            sua evolução espiritual.
          </p>
        </div>
      </div>
    </div>
  );
}
