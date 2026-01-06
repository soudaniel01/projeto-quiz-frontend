import AuditContainer from './audit/AuditContainer';
import AuditCard from './audit/AuditCard';
import { BarChart3, ListOrdered, MessageCircle, List } from 'lucide-react';

export default function AuditHome() {
  return (
    <AuditContainer>
      <section className="py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          <AuditCard
            icon={<BarChart3 className="w-6 h-6 text-ethereal" />}
            title="Resumo Geral"
            description="Totais, status e métricas globais."
            to="/admin/audit/summary"
          />
          <AuditCard
            icon={<ListOrdered className="w-6 h-6 text-ethereal" />}
            title="Progresso por Etapa"
            description="Até qual etapa os usuários chegam."
            to="/admin/audit/stages"
          />
          <AuditCard
            icon={<MessageCircle className="w-6 h-6 text-ethereal" />}
            title="Status WhatsApp"
            description="Taxa de sucesso e falhas no envio."
            to="/admin/audit/whatsapp"
          />
          <AuditCard
            icon={<List className="w-6 h-6 text-ethereal" />}
            title="Respostas dos Usuários"
            description="Todas as respostas detalhadas."
            to="/admin/audit/responses"
          />
        </div>
      </section>
    </AuditContainer>
  );
}