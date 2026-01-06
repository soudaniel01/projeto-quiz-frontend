import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export default function AuditCard({
  icon,
  title,
  description,
  to,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  to: string;
}) {
  return (
    <div className="group rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-ethereal/10 flex items-center justify-center">
          {icon}
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
        <Link
          to={to}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-ethereal text-white font-medium transition-opacity hover:opacity-90"
        >
          Acessar Relatório
        </Link>
      </div>
    </div>
  );
}