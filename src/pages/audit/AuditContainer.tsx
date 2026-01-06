import { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function AuditContainer({ children }: { children: ReactNode }) {
  const { isAuthenticated, user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg md:text-xl font-semibold">Painel de Auditoria do Portal Astral</h1>
            <p className="text-sm text-gray-600">Relatórios e insights executivos sobre o desempenho do quiz.</p>
          </div>
          {isAuthenticated && (
            <button
              onClick={() => logout()}
              className="px-3 py-2 rounded-lg border border-gray-300 text-gray-800 hover:bg-gray-50"
            >
              Sair {user?.role ? `(${user.role})` : ''}
            </button>
          )}
        </div>
      </header>
      <div className="flex">
        <aside className="w-56 border-r border-gray-200 bg-white">
          <nav className="p-4 space-y-2">
            <NavLink to="/admin/audit" className={({ isActive }) => `block px-3 py-2 rounded-lg ${isActive ? 'bg-gray-100 text-gray-900 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}>Início</NavLink>
            <NavLink to="/admin/audit/responses" className={({ isActive }) => `block px-3 py-2 rounded-lg ${isActive ? 'bg-gray-100 text-gray-900 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}>Respostas dos Usuários</NavLink>
            <Link to="/" className="block px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50">Voltar ao Quiz</Link>
          </nav>
        </aside>
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}