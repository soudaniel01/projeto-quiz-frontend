import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuditContainer from './AuditContainer';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function AuditLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    if (!email.trim() || !senha.trim()) {
      setErro('Informe e-mail e senha.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), senha.trim(), remember);
      navigate('/admin/audit');
    } catch (err: any) {
      // tenta extrair mensagem do JSON retornado pelo backend
      const raw = err?.message || '';
      try {
        const data = JSON.parse(raw);
        const msg =
          data?.validationErrors?.email ||
          data?.validationErrors?.password ||
          data?.message ||
          'Falha no login';
        setErro(String(msg));
      } catch {
        setErro(raw || 'Falha no login');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuditContainer>
      <section className="py-8 md:py-12">
        <div className="max-w-sm mx-auto">
          <h2 className="text-2xl font-semibold mb-2">Login de Auditoria</h2>
          <p className="text-sm text-gray-600 mb-6">
            Acesse o painel executivo com suas credenciais.
          </p>

          <form onSubmit={handleSubmit} className="rounded-2xl border border-gray-200 bg-white shadow-sm p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 rounded-lg border border-gray-300 px-3 py-2 bg-white"
                  placeholder="usuario@empresa.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full pl-9 rounded-lg border border-gray-300 px-3 py-2 bg-white"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Lembrar sessão (usa sessionStorage)
            </label>

            {erro && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 text-rose-700 px-3 py-2 text-sm">
                {erro}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg ${
                loading ? 'bg-gray-300 text-gray-700' : 'bg-ethereal text-white hover:opacity-90'
              }`}
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </section>
    </AuditContainer>
  );
}