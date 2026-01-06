import AuditContainer from './AuditContainer';
import { useState, useEffect } from 'react';
import { getAuditAll, AuditQuiz } from '../../lib/api';
import { Filter, Search, RefreshCcw, List, Check, X } from 'lucide-react';

export default function AuditResponses() {
  const [status, setStatus] = useState<'ALL' | 'COMPLETED' | 'IN_PROGRESS'>('ALL');
  const [telefone, setTelefone] = useState<string>('');
  const [dataInicio, setDataInicio] = useState<string>('');
  const [dataFim, setDataFim] = useState<string>('');

  const [page, setPage] = useState<number>(0);
  const size = 20;

  const [items, setItems] = useState<AuditQuiz[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  // Helpers de formatação BR
  function parseIso(iso?: string): Date | null {
    if (!iso) return null;
    // Mantém apenas 3 dígitos de fração de segundo para compatibilidade com JS Date
    const normalized = iso.replace(/(\.\d{3})\d+$/, '$1');
    const d = new Date(normalized);
    return isNaN(d.getTime()) ? null : d;
  }

  function formatDateTimeBR(iso?: string): string {
    const d = parseIso(iso);
    if (!d) return '-';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(d);
  }

  function formatDateOnlyBR(dateStr?: string): string {
    if (!dateStr) return '-';
    // Evita deslocamento de fuso convertendo manualmente yyyy-MM-dd
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const [y, m, d] = parts;
      return `${d}/${m}/${y}`;
    }
    // Fallback para strings que não estão em yyyy-MM-dd
    const d = parseIso(dateStr);
    if (!d) return '-';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(d);
  }

  async function fetchQuizzes(nextPage = 0, useCurrentFilters = true) {
    setLoading(true);
    setError(null);
    setHasSearched(true);

    const filters = {
      page: nextPage,
      size,
      status: status !== 'ALL' ? (status as 'COMPLETED' | 'IN_PROGRESS') : undefined,
      telefone: telefone || undefined,
      dataInicio: dataInicio || undefined,
      dataFim: dataFim || undefined,
    };

    const finalFilters = useCurrentFilters ? filters : { page: nextPage, size };
    console.log('🔍 Buscando quizzes com filtros:', finalFilters);

    try {
      const res = await getAuditAll(finalFilters);
      console.log('✅ Resposta recebida:', res);
      console.log('📊 Número de itens:', res.items?.length || 0);
      
      setItems(res.items || []);
      setPage(res.page ?? nextPage);
    } catch (err: any) {
      console.error('❌ Erro ao buscar quizzes:', err);
      setError(`Erro: ${err.message || 'Não foi possível carregar os dados'}`);
    } finally {
      setLoading(false);
    }
  }

  function handleBuscar() {
    fetchQuizzes(0, true);
  }

  async function handleVerTodos() {
    // Limpar filtros no estado
    setStatus('ALL');
    setTelefone('');
    setDataInicio('');
    setDataFim('');
    
    // Fazer requisição diretamente com filtros limpos
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const res = await getAuditAll({ page: 0, size });
      setItems(res.items || []);
      setPage(res.page ?? 0);
    } catch (err: any) {
      setError('Não foi possível carregar os dados. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  function handleLimpar() {
    setStatus('ALL');
    setTelefone('');
    setDataInicio('');
    setDataFim('');
    setItems([]);
    setHasSearched(false);
    setPage(0);
    setError(null);
  }

  const canPrev = page > 0;
  const canNext = items.length === size;

  return (
    <AuditContainer>
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold">Consulta de Quizzes</h2>
          <p className="text-sm text-gray-600">Visualize os quizzes cadastrados com filtros personalizados.</p>
        </div>

        {/* Filtros */}
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white"
              >
                <option value="ALL">Todos</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
              <input
                type="text"
                placeholder="+5521998765432"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data Início</label>
              <input
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data Fim</label>
              <input
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={handleBuscar}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-ethereal text-white hover:opacity-90"
            >
              <Search className="w-4 h-4" /> Buscar
            </button>
            <button
              onClick={handleVerTodos}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-900 text-white hover:opacity-90"
            >
              <List className="w-4 h-4" /> Ver Todos
            </button>
            <button
              onClick={handleLimpar}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200"
            >
              <RefreshCcw className="w-4 h-4" /> Limpar Filtros
            </button>
            <button
              onClick={async () => {
                console.log('🧪 Teste direto da API iniciado...');
                const apiUrl = import.meta.env.VITE_API_URL || 'http://138.197.94.166:8080';
                try {
                  const response = await fetch(`${apiUrl}/api/quiz/audit/all?page=0&size=5`);
                  const data = await response.text();
                  console.log('📡 Status:', response.status);
                  console.log('📄 Resposta bruta:', data);
                  
                  if (response.ok) {
                    try {
                      const json = JSON.parse(data);
                      console.log('📊 JSON parseado:', json);
                      alert(`✅ API funcionando!\nStatus: ${response.status}\nDados: ${JSON.stringify(json, null, 2)}`);
                    } catch (e) {
                      alert(`⚠️ API respondeu mas não é JSON válido:\n${data}`);
                    }
                  } else {
                    alert(`❌ Erro na API:\nStatus: ${response.status}\nResposta: ${data}`);
                  }
                } catch (err: any) {
                  console.error('❌ Erro:', err);
                  alert(`❌ Erro de conexão:\n${err.message}`);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200"
            >
              🧪 Teste API
            </button>
          </div>
        </div>

        {/* Estados */}
        {loading && (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 flex items-center justify-center">
            <div className="flex items-center gap-2 text-gray-700">
              <Filter className="w-4 h-4 animate-pulse" />
              <span>Carregando resultados...</span>
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
            <div className="text-rose-700 font-medium">❌ Erro ao carregar dados</div>
            <div className="text-rose-600 text-sm mt-1">{error}</div>
            <div className="text-rose-500 text-xs mt-2">
              API: {import.meta.env.VITE_API_URL || 'http://138.197.94.166:8080'}/api/quiz/audit/all
            </div>
          </div>
        )}

        {!loading && hasSearched && !error && items.length === 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="text-gray-600 mb-2">Nenhum quiz encontrado com os filtros aplicados.</div>
            <div className="text-xs text-gray-400">
              Debug: hasSearched={hasSearched.toString()}, items.length={items.length}, loading={loading.toString()}, error={error || 'null'}
            </div>
          </div>
        )}

        {/* Tabela */}
        {!loading && !error && items.length > 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">ID</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Nome</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Telefone</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Data de Nascimento</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Data de Criação</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Último Update</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Status do Quiz</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">WPP Enviado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {items.map((q) => (
                    <tr key={q.id} className="odd:bg-white even:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-800">{q.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-800">{q.nome ?? '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-800">{q.telefone ?? '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-800">{formatDateOnlyBR(q.birthDate)}</td>
                      <td className="px-4 py-3 text-sm text-gray-800">{formatDateTimeBR(q.createdAt)}</td>
                      <td className="px-4 py-3 text-sm text-gray-800">{formatDateTimeBR(q.updatedAt)}</td>
                      <td className="px-4 py-3 text-sm text-gray-800">{q.status ?? '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {q.whatsappSent === true ? (
                          <span className="inline-flex items-center gap-1 text-green-600">
                            <Check className="w-4 h-4" />
                            
                          </span>
                        ) : q.whatsappSent === false ? (
                          <span className="inline-flex items-center gap-1 text-rose-600">
                            <X className="w-4 h-4" />
                            
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paginação */}
            <div className="flex items-center justify-between px-4 py-3">
              <button
                onClick={() => canPrev && fetchQuizzes(page - 1, true)}
                disabled={!canPrev}
                className={`px-3 py-2 rounded-lg border ${
                  canPrev ? 'bg-white hover:bg-gray-50' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                Anterior
              </button>
              <div className="text-sm text-gray-600">Página {page + 1}</div>
              <button
                onClick={() => canNext && fetchQuizzes(page + 1, true)}
                disabled={!canNext}
                className={`px-3 py-2 rounded-lg border ${
                  canNext ? 'bg-white hover:bg-gray-50' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                Próximo
              </button>
            </div>
          </div>
        )}
      </section>
    </AuditContainer>
  );
}