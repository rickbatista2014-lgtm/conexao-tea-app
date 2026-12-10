
import React from 'react';

interface SeloEmpresaBadgeProps {
  show: boolean;
  className?: string;
}

export const SeloEmpresaBadge: React.FC<SeloEmpresaBadgeProps> = ({
  show,
  className = ''
}) => {
  if (!show) return null;

  return (
    <div
      className={`inline-flex items-center ${className}`}
      title="Conexão TEA — Selo Verificado"
    >
      <img
        src="/selo-conexao-tea.png"
        alt="Selo Verificado Conexão TEA"
        className="w-6 h-6 object-contain"
      />
    </div>
  );
};

