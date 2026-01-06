const API_URL = import.meta.env.VITE_API_URL || 'http://138.197.94.166:8080';

export type MessageObject = {
  texto?: string;
  text?: string;
  message?: string;
  [key: string]: unknown;
};

export type MessageLike = string | MessageObject;

export interface AstroPortalResponse {
  sessionId?: string | null;
  zodiacSign?: string;
  zodiacMessage?: MessageLike;
  sign?: string;
  message?: MessageLike;
  signo?: string;
  mensagem?: MessageLike;
}

export async function postAstroPortal(nome: string, dataNascimento: string): Promise<AstroPortalResponse> {
  const res = await fetch(`${API_URL}/astro/portal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nome, dataNascimento }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Falha no /astro/portal: HTTP ${res.status} ${text}`);
  }

  // se o backend retornar vazio `{}`, ainda garantimos um objeto
  const json = await res.json().catch(() => ({}));
  return json ?? {};
}

export interface QuizWhatsAppPayload {
  nome: string;
  telefone: string;
  signo: string;
  quizId: string; // ainda definido, mas deixaremos de usar no front
}

export interface QuizWhatsAppResponse {
  status?: 'success' | 'warning';
  redirect?: string | null;
  message?: string | null;
}

export async function postQuizWhatsApp(
  payload: QuizWhatsAppPayload,
  timeoutMs = 8000
): Promise<QuizWhatsAppResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_URL}/quiz/whatsapp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timer);

    const text = await res.text().catch(() => '');
    if (!res.ok) {
      return { status: 'warning', message: text || `HTTP ${res.status}` };
    }

    try {
      const json = JSON.parse(text || '{}');
      return {
        status: (json.status as 'success' | 'warning') ?? 'success',
        redirect: (json.redirect as string) ?? null,
        message: (json.message as string) ?? null,
      };
    } catch {
      return { status: 'success', redirect: null, message: text || null };
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return { status: 'warning', message: 'Tempo esgotado ao contatar a API' };
    }
    return { status: 'warning', message: err?.message ?? 'Falha ao enviar WhatsApp' };
  }
}

export async function postAstroAtmosfera(
  climaVisual: string,
  sensacaoDominante: string,
  timeoutMs = 8000
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_URL}/astro/atmosfera`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/plain',
      },
      body: JSON.stringify({ climaVisual, sensacaoDominante }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const text = await res.text().catch(() => '');
    if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
    return text || '';
  } catch (err: any) {
    if (err?.name === 'AbortError') throw new Error('Tempo esgotado ao contatar a API');
    throw err;
  }
}

// Sessão do quiz: criação/atualização, consulta e conclusão
export type QuizStatus = 'IN_PROGRESS' | 'COMPLETED';

export interface QuizIdentity {
  name?: string;
  birthDate?: string; // yyyy-MM-dd
}

export interface QuizAstro {
  zodiacSign?: string;
  zodiacMessage?: MessageLike;
}

export interface QuizAnswers {
  stage1?: { climateLabel?: string; atmosphereLabel?: string };
  stage2?: { symbols?: unknown } | unknown; // aceita array/obj; backend salva JSON texto
  stage3?: { emotionLabel?: string; intensityLabel?: string };
  stage4?: { characters?: unknown } | unknown; // aceita array/obj; backend salva JSON texto
  stage5?: { endingLabel?: string };
  stage6?: { intuitionTitle?: string; intuitionThemeLabel?: string };
  stage7?: { dreamText?: string };
  stage8?: { phone?: string }; // somente em POST /quiz/complete
}

export interface QuizSessionPayload {
  quizId?: string | null;
  status?: QuizStatus;
  currentStage?: number;
  identity?: QuizIdentity;
  astro?: QuizAstro;
  answers?: QuizAnswers;
}

export interface QuizSessionResponse {
  quizId?: string;
  id?: string;
  status?: QuizStatus;
  currentStage?: number;
  identity?: QuizIdentity;
  astro?: QuizAstro;
  answers?: QuizAnswers;
}

export async function postQuizSession(
  payload: QuizSessionPayload,
  timeoutMs = 8000
): Promise<QuizSessionResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}/quiz/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    const text = await res.text().catch(() => '');
    if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
    try {
      return JSON.parse(text || '{}');
    } catch {
      return { quizId: undefined, status: 'IN_PROGRESS' };
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') throw new Error('Tempo esgotado ao contatar a API');
    throw err;
  }
}

export async function getQuizById(
  id: string,
  timeoutMs = 8000
): Promise<QuizSessionResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}/quiz/${id}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    const text = await res.text().catch(() => '');
    if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
    try {
      return JSON.parse(text || '{}');
    } catch {
      return { quizId: id, status: 'IN_PROGRESS' };
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') throw new Error('Tempo esgotado ao contatar a API');
    throw err;
  }
}

export async function postQuizComplete(
  payload: QuizSessionPayload,
  timeoutMs = 8000
): Promise<{ quizId?: string; status?: QuizStatus; wppFailed?: boolean; redirect?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}/quiz/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    const text = await res.text().catch(() => '');
    if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
    try {
      return JSON.parse(text || '{}');
    } catch {
      return { status: 'COMPLETED' };
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') throw new Error('Tempo esgotado ao contatar a API');
    throw err;
  }
}

// Novo endpoint único: /quiz/finalize
export interface QuizFinalizePayload {
  quizId: string;
  nome: string;
  telefone: string;
  signo: string;
}

export interface QuizFinalizeResponse {
  success?: boolean;
  status?: 'IN_PROGRESS' | 'COMPLETED';
  redirect?: string | null;
  message?: string | null;
}

export async function postQuizFinalize(
  payload: QuizFinalizePayload,
  timeoutMs = 10000
): Promise<QuizFinalizeResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_URL}/quiz/finalize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timer);

    const text = await res.text().catch(() => '');
    if (!res.ok) {
      return {
        success: false,
        status: 'IN_PROGRESS',
        message: text || `HTTP ${res.status}`,
      };
    }

    try {
      const json = JSON.parse(text || '{}');
      return {
        success: Boolean(json.success ?? true),
        status: (json.status as 'IN_PROGRESS' | 'COMPLETED') ?? 'COMPLETED',
        redirect: (json.redirect as string) ?? null,
        message: (json.message as string) ?? null,
      };
    } catch {
      return { success: true, status: 'COMPLETED', redirect: null, message: text || null };
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return { success: false, status: 'IN_PROGRESS', message: 'Tempo esgotado ao contatar a API' };
    }
    return { success: false, status: 'IN_PROGRESS', message: err?.message ?? 'Falha na finalização' };
  }
}

export interface AuditSummaryResponse {
  totalQuizzes: number;
  completed: number;
  inProgress: number;
  whatsapp: { success: number; failed: number };
  uniquePhones: number;
  averageStage: number;
}

export async function getAuditSummary(timeoutMs = 10000): Promise<AuditSummaryResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_URL}/api/quiz/audit/summary`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    clearTimeout(timer);

    const text = await res.text().catch(() => '');
    if (!res.ok) throw new Error(text || `HTTP ${res.status}`);

    try {
      return JSON.parse(text || '{}') as AuditSummaryResponse;
    } catch {
      throw new Error('Resposta inválida do resumo de auditoria');
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') throw new Error('Tempo esgotado ao contatar a API');
    throw new Error(err?.message || 'Falha ao carregar resumo');
  }
}

export interface AuditQuiz {
  id: string;
  nome?: string;
  telefone?: string;
  birthDate?: string;   // yyyy-MM-dd
  createdAt?: string;   // ISO datetime
  updatedAt?: string;   // ISO datetime
  status?: 'IN_PROGRESS' | 'COMPLETED';
  whatsappSent?: boolean;
}

export interface AuditAllFilters {
  status?: 'COMPLETED' | 'IN_PROGRESS';
  telefone?: string;
  dataInicio?: string; // yyyy-MM-dd
  dataFim?: string;    // yyyy-MM-dd
  page?: number;       // default 0
  size?: number;       // default 20
}

export interface AuditAllResult {
  items: AuditQuiz[];
  page: number;
  size: number;
}

export async function getAuditAll(
  filters: AuditAllFilters,
  timeoutMs = 10000
): Promise<AuditAllResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const params = new URLSearchParams();
  const page = typeof filters.page === 'number' ? filters.page : 0;
  const size = typeof filters.size === 'number' ? filters.size : 20;

  params.set('page', String(page));
  params.set('size', String(size));

  if (filters.status) params.set('status', filters.status);
  if (filters.telefone) params.set('telefone', filters.telefone);
  if (filters.dataInicio) params.set('dataInicio', filters.dataInicio);
  if (filters.dataFim) params.set('dataFim', filters.dataFim);

  try {
    const res = await fetch(`${API_URL}/api/quiz/audit/all?${params.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json', Authorization: `Bearer ${(window as any).__AUTH_TOKEN__ ?? ''}` },
      signal: controller.signal,
    });

    clearTimeout(timer);

    const text = await res.text().catch(() => '');
    if (!res.ok) throw new Error(text || `HTTP ${res.status}`);

    let json: any;
    try {
      json = JSON.parse(text || '{}');
    } catch {
      throw new Error('Resposta inválida de /api/quiz/audit/all');
    }

    // Aceita 'content' (Spring Page), 'items', 'results' ou array direto
    const rawItems: any[] = Array.isArray(json)
      ? json
      : Array.isArray(json?.content)
      ? json.content
      : Array.isArray(json?.items)
      ? json.items
      : Array.isArray(json?.results)
      ? json.results
      : [];

    // Mapeia campos do backend para nosso AuditQuiz, incluindo 'enviadoPorWpp'
    const items: AuditQuiz[] = rawItems.map((it: any) => {
      const wppRaw =
        it.whatsappSent ??
        it.whatsapp ??
        it.whatsappSend ??
        it.enviadoPorWpp ??
        it.enviado_wpp ??
        it.wpp ??
        it.whatsapp_status;
    
      let wppVal: boolean | undefined;
      if (typeof wppRaw === 'boolean') {
        wppVal = wppRaw;
      } else if (typeof wppRaw === 'string') {
        const s = wppRaw.trim().toLowerCase();
        if (['sim', 'true', '1', 'yes', 'y'].includes(s)) wppVal = true;
        else if (['não', 'nao', 'false', '0', 'no', 'n'].includes(s)) wppVal = false;
      }
    
      return {
        id: String(it.id ?? it.quizId ?? it.idQuiz ?? ''),
        nome: it.nome ?? it.name ?? undefined,
        telefone: it.telefone ?? it.phone ?? it.phoneNumber ?? undefined,
        birthDate: it.birthDate ?? it.dataNascimento ?? undefined,
        createdAt: it.createdAt ?? it.dataCriacao ?? it.created ?? undefined,
        updatedAt: it.updatedAt ?? it.dataUpdate ?? it.updated ?? it.lastUpdate ?? undefined,
        status: it.status as 'IN_PROGRESS' | 'COMPLETED' | undefined,
        whatsappSent: wppVal,
      };
    });

    // Extrai paginação de formatos Spring
    const pageNumber =
      typeof json?.page === 'number'
        ? json.page
        : typeof json?.number === 'number'
        ? json.number
        : typeof json?.pageable?.pageNumber === 'number'
        ? json.pageable.pageNumber
        : page;

    const pageSize =
      typeof json?.size === 'number'
        ? json.size
        : typeof json?.pageable?.pageSize === 'number'
        ? json.pageable.pageSize
        : size;

    return { items, page: pageNumber, size: pageSize };
  } catch (err: any) {
    if (err?.name === 'AbortError') throw new Error('Tempo esgotado ao contatar a API');
    throw new Error(err?.message || 'Falha ao carregar quizzes');
  }
}

export async function postAuthLogin(
  payload: { email: string; password: string },
  timeoutMs = 10000
): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      credentials: 'include', // garante envio/recebimento do cookie HttpOnly
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const text = await res.text().catch(() => '');
    if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
    const json = JSON.parse(text || '{}');
    const token =
      json?.access_token ?? json?.token ?? json?.accessToken ?? json?.access ?? json?.jwt ?? null;
    (window as any).__AUTH_TOKEN__ = token || null;
    return json;
  } finally {
    clearTimeout(timer);
  }
}

export async function postAuthRefresh(timeoutMs = 10000): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      credentials: 'include',
      signal: controller.signal,
    });
    const text = await res.text().catch(() => '');
    if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
    const json = JSON.parse(text || '{}');
    const token =
      json?.access_token ?? json?.token ?? json?.accessToken ?? json?.access ?? json?.jwt ?? null;
    (window as any).__AUTH_TOKEN__ = token || null;
    return json;
  } finally {
    clearTimeout(timer);
  }
}

export async function postAuthLogout(timeoutMs = 10000): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    await fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      signal: controller.signal,
    });
    (window as any).__AUTH_TOKEN__ = null;
  } finally {
    clearTimeout(timer);
  }
}
export async function postAuthLogoutAll(timeoutMs = 10000): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    await fetch(`${API_URL}/api/auth/logout-all`, {
      method: 'POST',
      credentials: 'include',
      signal: controller.signal,
    });
    (window as any).__AUTH_TOKEN__ = null;
  } finally {
    clearTimeout(timer);
  }
}
