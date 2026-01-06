import { useState } from 'react';
import { MessageCircle, Check } from 'lucide-react';
import { useQuiz } from '../contexts/QuizContext';
import { MysticalButton } from '../components/MysticalButton';
import { supabase } from '../lib/supabase';
import { postQuizWhatsApp } from '../lib/api';
import { useQuizSession } from '../hooks/useQuizSession';
import { postQuizFinalize } from '../lib/api'; // <-- usar apenas finalize

export function Stage8WhatsApp() {
  const { updateQuizData, nextStage, quizData } = useQuiz();
  const { clearQuizId, quizId } = useQuizSession();
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+55'); // BR selecionado por padrão
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Opções de país (pode expandir conforme necessário)
  // Tipagem com regra de remoção do '0' (trunk prefix)
  type CountryOption = {
    code: string;
    label: string;
    placeholder: string;
    stripTrunkZero?: boolean; // remove '0' inicial
    minDigits: number;        // comprimento mínimo (após normalização local)
    maxDigits: number;        // comprimento máximo (após normalização local)
  };

  const COUNTRY_OPTIONS: CountryOption[] = [
    { code: '+55',  label: '🇧🇷 Brasil (+55)',       placeholder: '(21) 99844-8429', minDigits: 10, maxDigits: 11 },
    { code: '+1',   label: '🇺🇸 Estados Unidos (+1)', placeholder: '(202) 555-0110', minDigits: 10, maxDigits: 10 },
    { code: '+34',  label: '🇪🇸 Espanha (+34)',      placeholder: '612 34 56 78',    minDigits: 9,  maxDigits: 9  },
    { code: '+33',  label: '🇫🇷 França (+33)',        placeholder: '6 12 34 56 78',   stripTrunkZero: true, minDigits: 9,  maxDigits: 9  },
    { code: '+351', label: '🇵🇹 Portugal (+351)',    placeholder: '912 345 678',     minDigits: 9,  maxDigits: 9  },
    { code: '+44',  label: '🇬🇧 Reino Unido (+44)',   placeholder: '7123 456789',     stripTrunkZero: true, minDigits: 10, maxDigits: 10 },
    { code: '+353', label: '🇮🇪 Irlanda (+353)',      placeholder: '83 111 0000',     stripTrunkZero: true, minDigits: 9,  maxDigits: 9  },
    { code: '+49',  label: '🇩🇪 Alemanha (+49)',      placeholder: '151 1234567',     stripTrunkZero: true, minDigits: 10, maxDigits: 11 },
    { code: '+39',  label: '🇮🇹 Itália (+39)',        placeholder: '312 345 6789',    stripTrunkZero: true, minDigits: 9,  maxDigits: 10 },
    { code: '+52',  label: '🇲🇽 México (+52)',        placeholder: '55 1234 5678',    minDigits: 10, maxDigits: 10 },
  ];

  const currentOpt = COUNTRY_OPTIONS.find((c) => c.code === countryCode);
  const currentPlaceholder = currentOpt?.placeholder || 'Número do WhatsApp';

  function normalizeLocalForCountry(code: string, localDigits: string): string {
    const opt = COUNTRY_OPTIONS.find((c) => c.code === code);
    let digits = localDigits.replace(/\D/g, '');
    if (opt?.stripTrunkZero) digits = digits.replace(/^0+/, '');
    return digits;
  }

  // Limita o input ao máximo permitido (considerando 1 dígito extra de '0' quando há trunk)
  const maxInputLength = (currentOpt?.maxDigits ?? 15) + (currentOpt?.stripTrunkZero ? 1 : 0);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, maxInputLength);
    setPhone(digitsOnly);
  };

  const normalizedLocal = normalizeLocalForCountry(countryCode, phone);
  const minDigits = currentOpt?.minDigits ?? 8;
  const maxDigits = currentOpt?.maxDigits ?? 15;
  const isValidDigits = normalizedLocal.length >= minDigits && normalizedLocal.length <= maxDigits;

  const buildE164 = (code: string, localDigits: string) => {
    const ddi = code.startsWith('+') ? code : `+${code}`;
    return `${ddi}${normalizeLocalForCountry(code, localDigits)}`;
  };

  const normalizedPhone = buildE164(countryCode, phone);

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);

    const effectiveQuizId = quizId || quizData.sessionId;
    if (!effectiveQuizId) {
      setIsSubmitting(false);
      setError('Sessão ainda não carregada. Tente novamente em alguns segundos.');
      return;
    }

    if (!isValidDigits) {
      setIsSubmitting(false);
      setError('Número inválido para o país selecionado.');
      return;
    }

    try {
      // Persistência local (opcional)
      await supabase.from('quiz_sessions').update({ phone: normalizedPhone }).eq('id', quizData.sessionId);

      await supabase.from('dream_entries').insert([
        {
          session_id: quizData.sessionId,
          dream_title: quizData.stage6Title,
          dream_description: quizData.stage7Dream,
          intuition_theme: quizData.stage6Intuition,
        },
      ]);

      updateQuizData({ stage8Phone: normalizedPhone });

      // Envia número já normalizado no padrão E.164
      const result = await postQuizFinalize({
        quizId: effectiveQuizId,
        nome: quizData.name,
        telefone: normalizedPhone,
        signo: quizData.zodiacSign,
      });

      if (result.success === true) {
        setSubmitted(true);
        clearQuizId();
        nextStage();
        return;
      }

      const msg = result.message || 'Falha ao enviar WhatsApp. Tente novamente.';
      setError(msg);
    } catch (err: any) {
      console.error(err);
      setError('Falha inesperada. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative z-10">
      <div className="max-w-lg w-full">
        <div className="text-center mb-12">
          {!submitted ? (
            <>
              <MessageCircle className="w-16 h-16 mx-auto mb-6 text-ethereal animate-float" />
              <h2 className="text-3xl md:text-4xl font-serif mb-4 text-gradient">
                Receba sua Revelação Inicial
              </h2>
              <p className="text-ethereal/80 leading-relaxed">
                Quer receber o resumo da sua energia astral e a primeira parte da revelação
                no WhatsApp?
              </p>
            </>
          ) : (
            <>
              <Check className="w-16 h-16 mx-auto mb-6 text-golden animate-pulse" />
              <h2 className="text-3xl md:text-4xl font-serif mb-4 text-gradient">
                Enviado!
              </h2>
              <p className="text-ethereal/80">Aguarde sua mensagem astral.</p>
            </>
          )}
        </div>

        {!submitted && (
          <div className="space-y-6">
            {/* Seleção de país (DDI) */}
            <div>
              <label className="block text-sm font-medium mb-2 text-ethereal/80">Selecione seu país</label>
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full px-6 py-4 rounded-xl bg-white/5 border border-ethereal/30 text-white focus:outline-none focus:border-ethereal focus:ring-2 focus:ring-ethereal/20 transition-all"
              >
                {COUNTRY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code} className="bg-[#0b0b0f] text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-ethereal/80">Número do WhatsApp</label>
              <input
                type="tel"
                value={phone}
                onChange={handlePhoneChange}
                placeholder={currentPlaceholder}
                maxLength={maxInputLength}
                className="w-full px-6 py-4 rounded-xl bg-white/5 border border-ethereal/30 text-white placeholder-ethereal/50 focus:outline-none focus:border-ethereal focus:ring-2 focus:ring-ethereal/20 transition-all"
              />
              {phone && (
                <div className={`mt-2 text-sm ${isValidDigits ? 'text-green-300' : 'text-red-300'}`}>
                  {isValidDigits
                    ? `📱 Número final: ${normalizedPhone}`
                    : `Número inválido: esperado entre ${minDigits} e ${maxDigits} dígitos para o país selecionado.`}
                </div>
              )}
              {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            </div>

            <MysticalButton
              onClick={handleSubmit}
              disabled={
                isSubmitting ||
                !(quizId || quizData.sessionId) ||
                !isValidDigits
              }
              className="w-full"
            >
              {isSubmitting ? 'Enviando mensagem...' : 'Enviar'}
            </MysticalButton>
          </div>
        )}

        {submitted && (
          <>
            <div className="text-center mb-12">
              <Check className="w-16 h-16 mx-auto mb-6 text-golden animate-pulse" />
              <h2 className="text-3xl md:text-4xl font-serif mb-4 text-gradient">
                Mensagem enviada com sucesso!
              </h2>
              <p className="text-ethereal/80">Você receberá a revelação pelo WhatsApp.</p>
            </div>
          </>
        )}

        <button
          onClick={() => nextStage()}
          className="w-full text-ethereal/60 text-sm hover:text-ethereal transition-colors"
        >
          Pular esta etapa
        </button>
      </div>
    </div>
  );
}
