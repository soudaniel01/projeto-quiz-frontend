import { useEffect, useRef, useState } from 'react';
import { useQuiz } from '../contexts/QuizContext';
import {
  postQuizSession,
  postQuizComplete,
  getQuizById,
  QuizSessionPayload,
  QuizSessionResponse,
  QuizAnswers,
} from '../lib/api';
import type { MessageLike } from '../lib/api';

const STORAGE_KEY = 'quizId';

function formatBirthDateISO(raw?: string) {
  if (!raw) return '';
  const ddmmyyyy = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/;
  if (iso.test(raw)) return raw;
  const m = raw.match(ddmmyyyy);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  try {
    const d = new Date(raw);
    const y = d.getFullYear();
    const mth = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${mth}-${day}`;
  } catch {
    return '';
  }
}

function buildIdentity(quizData: any) {
  return {
    name: quizData?.name || '',
    birthDate: formatBirthDateISO(quizData?.birthDate || ''),
  };
}

function buildAstro(quizData: any) {
  return {
    zodiacSign: quizData?.zodiacSign || '',
    zodiacMessage: quizData?.zodiacMessage || '',
  };
}

function buildAnswers(quizData: any, includeStage8Phone = false): QuizAnswers {
  const s1 = quizData?.stage1 || {};
  const s3 = quizData?.stage3 || {};
  const answers: QuizAnswers = {
    stage1: {
      climateLabel: s1.climateLabel || s1.climate || '',
      atmosphereLabel: s1.atmosphereLabel || s1.atmosphere || '',
    },
    stage2: { symbols: Array.isArray(quizData?.stage2) ? quizData.stage2 : [] },
    stage3: {
      emotionLabel: s3.emotionLabel || s3.emotion || '',
      intensityLabel: s3.intensityLabel || s3.intensity || '',
    },
    stage4: { characters: Array.isArray(quizData?.stage4) ? quizData.stage4 : [] },
    stage5: { endingLabel: quizData?.stage5 || '' },
    stage6: {
      intuitionTitle: quizData?.stage6Title || '',
      intuitionThemeLabel: quizData?.stage6Intuition || '',
    },
    stage7: { dreamText: quizData?.stage7Dream || '' },
  };

  if (includeStage8Phone) {
    answers.stage8 = { phone: quizData?.stage8Phone || '' };
  }

  return answers;
}

function computeNextStage(
  answers?: QuizAnswers,
  identity?: { name?: string; birthDate?: string }
): number {
  if (!answers) return 0;

  const stage0Done =
    identity?.name && identity?.birthDate ? 0 : null;

  const s1Done =
    answers.stage1 &&
    (answers.stage1.climateLabel || answers.stage1.atmosphereLabel)
      ? 1
      : null;

  // aceita { symbols: [] } ou [] diretamente
  const s2Symbols = Array.isArray((answers as any).stage2?.symbols)
    ? (answers as any).stage2.symbols
    : Array.isArray((answers as any).stage2)
    ? (answers as any).stage2
    : [];
  const s2Done = s2Symbols.length ? 2 : null;

  const s3Done =
    answers.stage3 &&
    (answers.stage3.emotionLabel || answers.stage3.intensityLabel)
      ? 3
      : null;

  // aceita { characters: [] } ou [] diretamente
  const s4Characters = Array.isArray((answers as any).stage4?.characters)
    ? (answers as any).stage4.characters
    : Array.isArray((answers as any).stage4)
    ? (answers as any).stage4
    : [];
  const s4Done = s4Characters.length ? 4 : null;

  const s5Done =
    answers.stage5 && answers.stage5.endingLabel ? 5 : null;

  const s6Done =
    answers.stage6 &&
    (answers.stage6.intuitionTitle ||
      answers.stage6.intuitionThemeLabel)
      ? 6
      : null;

  const s7Done =
    answers.stage7 && answers.stage7.dreamText ? 7 : null;

  const s8Done =
    (answers as any).stage8 &&
    (answers as any).stage8.phone
      ? 8
      : null;

  const filled = [
    stage0Done,
    s1Done,
    s2Done,
    s3Done,
    s4Done,
    s5Done,
    s6Done,
    s7Done,
    s8Done,
  ].filter((x) => x !== null) as number[];

  const last = filled.length ? filled[filled.length - 1] : -1;
  return Math.min(last + 1, 9);
}

export function useQuizSession() {
  const { quizData, updateQuizData, setCurrentStage } = useQuiz();
  const [quizId, setQuizIdState] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [resumePrompt, setResumePrompt] = useState<{
    visible: boolean;
    data?: QuizSessionResponse;
  }>({ visible: false });

  const checkedOnStart = useRef(false);

  const writeStorageId = (id?: string) => {
    if (!id) return;
    setQuizIdState(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {}
    updateQuizData({ sessionId: id });
  };

  const readStorageId = (): string | null => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  };

  const clearQuizId = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setQuizIdState(null);
    updateQuizData({ sessionId: null });
  };

  // Checagem de retomada ao abrir
  useEffect(() => {
    if (checkedOnStart.current) return;
    checkedOnStart.current = true;
    const stored = readStorageId();
    if (!stored) return;

    getQuizById(stored)
      .then((res) => {
        if ((res.status || 'IN_PROGRESS') === 'IN_PROGRESS') {
          setResumePrompt({ visible: true, data: res });
        } else {
          clearQuizId();
        }
      })
      .catch(() => {
        // falha em checar, manter fluxo normal
      });
  }, []);

  const resume = () => {
    const data = resumePrompt.data;
    if (!data) {
      setResumePrompt({ visible: false });
      return;
    }
    const id = data.quizId || data.id || readStorageId();
    if (id) writeStorageId(id);

    // reidrata identity e astro do backend
    const backendName = data.identity?.name || '';
    const backendBirthDate = data.identity?.birthDate || '';
    const backendZodiacSign = data.astro?.zodiacSign || '';
    const backendZodiacMessage = toMessageString(data.astro?.zodiacMessage);
    const a = data.answers || {};

    updateQuizData({
      name: backendName || '',
      birthDate: backendBirthDate || '',
      zodiacSign: backendZodiacSign || '',
      zodiacMessage: backendZodiacMessage || '',
      stage1: {
        climateLabel: a.stage1?.climateLabel || '',
        atmosphereLabel: a.stage1?.atmosphereLabel || '',
      },
      stage2: Array.isArray((a as any).symbols)
        ? (a as any).symbols
        : (a as any).stage2?.symbols || [],
      stage3: {
        emotionLabel: a.stage3?.emotionLabel || '',
        intensityLabel: a.stage3?.intensityLabel || '',
      },
      stage4: Array.isArray((a as any).characters)
        ? (a as any).characters
        : (a as any).stage4?.characters || [],
      stage5: a.stage5?.endingLabel || '',
      stage6Title: a.stage6?.intuitionTitle || '',
      stage6Intuition: a.stage6?.intuitionThemeLabel || '',
      stage7Dream: a.stage7?.dreamText || '',
      stage8Phone: a.stage8?.phone || '',
      sessionId: id || null,
    });

    // Coerção segura para número e avanço para a próxima etapa
    const rawStage = (data as any)?.currentStage;
    const backendStage =
      typeof rawStage === 'number' ? rawStage :
      typeof rawStage === 'string' ? Number(rawStage) :
      NaN;

    const computedNext = computeNextStage(a as any, {
      name: backendName,
      birthDate: backendBirthDate,
    });

    const next =
      Number.isFinite(backendStage)
        ? Math.min(Math.max(backendStage + 1, 1), 9)
        : Math.min(Math.max(computedNext, 1), 9);

    setCurrentStage(next);
    setResumePrompt({ visible: false });
  };

  // ADICIONE ESTA FUNÇÃO
  const restart = () => {
    clearQuizId();
    updateQuizData({
      sessionId: null,
      name: '',
      birthDate: '',
      zodiacSign: '',
      zodiacMessage: '',
      stage1: {},
      stage2: [],
      stage3: {},
      stage4: [],
      stage5: '',
      stage6Title: '',
      stage6Intuition: '',
      stage7Dream: '',
      stage8Phone: '',
    });
    setCurrentStage(0);
    setResumePrompt({ visible: false });
  };

  const saveProgress = async (completedStageIndex?: number, overrideQuizId?: string) => {
    if (saving) return;
    setSaving(true);
    setSaveError(null);

    const payload: QuizSessionPayload = {
      quizId: overrideQuizId || quizId || quizData.sessionId || readStorageId(),
      status: 'IN_PROGRESS',
      currentStage: typeof completedStageIndex === 'number' ? completedStageIndex : undefined,
      identity: buildIdentity(quizData),
      astro: buildAstro(quizData),
      answers: buildAnswers(quizData, false),
    };

    try {
      const res = await postQuizSession(payload);
      const id = res.quizId || res.id;
      if (id) writeStorageId(id);
    } catch (err: any) {
      setSaveError(err?.message || 'Falha ao salvar progresso');
    } finally {
      setSaving(false);
    }
  };

  const completeQuiz = async () => {
    setSaving(true);
    setSaveError(null);

    // Prevenção extra: exige quizId e telefone válido
    const id = quizId || quizData.sessionId || readStorageId();
    const phoneDigits = (quizData.stage8Phone || '').replace(/\D/g, '');
    if (!id || phoneDigits.length < 10) {
      setSaveError('Sessão/telefone inválidos para concluir.');
      setSaving(false);
      return undefined;
    }

    const payload: QuizSessionPayload = {
      quizId: id,
      status: 'COMPLETED',
      currentStage: 8,
      identity: buildIdentity(quizData),
      astro: buildAstro(quizData),
      answers: buildAnswers(quizData, true),
    };
  
    try {
      const res = await postQuizComplete(payload);
      // somente limpa quizId após sucesso
      if (res?.status === 'COMPLETED') {
        clearQuizId();
      }
      return res; // retorna status/redirect/wppFailed
    } catch (err: any) {
      setSaveError(err?.message || 'Falha ao finalizar quiz');
      return undefined;
    } finally {
      setSaving(false);
    }
  };

  return {
    quizId,
    saving,
    saveError,
    resumePrompt,
    resume,
    restart, // <-- exporta restart para o App.tsx
    saveProgress,
    completeQuiz,
    clearQuizId,
  };
}


function toMessageString(msg?: MessageLike): string {
  if (!msg) return '';
  if (typeof msg === 'string') return msg;
  if (typeof msg === 'object') {
    const anyMsg = msg as Record<string, unknown>;
    const primary =
      (anyMsg.text as string) ??
      (anyMsg.message as string) ??
      (anyMsg.texto as string);
    return typeof primary === 'string'
      ? primary
      : JSON.stringify(anyMsg);
  }
  return String(msg);
}