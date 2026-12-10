import React from 'react';
import { BookOpen, HeartPulse, ShieldCheck, GraduationCap, Bus, Briefcase, ChevronLeft } from 'lucide-react';

interface DireitosLeisProps {
  onBack: () => void;
}

export const DireitosLeis: React.FC<DireitosLeisProps> = ({ onBack }) => {
  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-3 mb-6 bg-white p-4 rounded-3xl shadow-sm border border-gray-100">
        <button onClick={onBack} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <div>
          <h2 className="text-2xl font-black text-gray-800">Direitos & Leis</h2>
          <p className="text-sm text-gray-500 font-medium">Guia completo para pessoas com TEA</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Lei Berenice Piana */}
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="absolute -right-6 -top-6 opacity-10">
            <ShieldCheck size={120} />
          </div>
          <div className="relative z-10">
            <div className="bg-white/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
              <ShieldCheck size={24} className="text-white" />
            </div>
            <h3 className="text-xl font-black mb-2">Lei Berenice Piana</h3>
            <p className="text-sm text-blue-100 font-medium mb-4">Lei nº 12.764/2012</p>
            <p className="text-sm leading-relaxed text-white/90">
              Reconhece a pessoa com Transtorno do Espectro Autista (TEA) como pessoa com deficiência para todos os efeitos legais, garantindo todos os direitos previstos no Estatuto da Pessoa com Deficiência.
            </p>
          </div>
        </div>

        {/* Saúde */}
        <div className="bg-gradient-to-br from-rose-400 to-red-500 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="absolute -right-6 -top-6 opacity-10">
            <HeartPulse size={120} />
          </div>
          <div className="relative z-10">
            <div className="bg-white/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
              <HeartPulse size={24} className="text-white" />
            </div>
            <h3 className="text-xl font-black mb-4">Direitos na Saúde</h3>
            <ul className="space-y-3 text-sm leading-relaxed text-white/90 font-medium">
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><HeartPulse size={12} /></span>
                <span>Diagnóstico precoce e atendimento multiprofissional (SUS e Planos de Saúde).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><HeartPulse size={12} /></span>
                <span>Terapias especializadas (Psicologia, Fonoaudiologia, Terapia Ocupacional) sem limite de sessões pelos planos de saúde (ANS).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><HeartPulse size={12} /></span>
                <span>Acesso a medicamentos pelo SUS.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Educação */}
        <div className="bg-gradient-to-br from-emerald-400 to-green-500 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="absolute -right-6 -top-6 opacity-10">
            <GraduationCap size={120} />
          </div>
          <div className="relative z-10">
            <div className="bg-white/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
              <GraduationCap size={24} className="text-white" />
            </div>
            <h3 className="text-xl font-black mb-4">Direitos na Educação</h3>
            <ul className="space-y-3 text-sm leading-relaxed text-white/90 font-medium">
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><GraduationCap size={12} /></span>
                <span>Matrícula obrigatória em escolas regulares (públicas ou privadas) sem cobrança de taxas extras.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><GraduationCap size={12} /></span>
                <span>Acompanhante especializado (mediador escolar) em sala de aula, quando houver necessidade comprovada.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><GraduationCap size={12} /></span>
                <span>Plano de Desenvolvimento Individual (PDI) adaptado às necessidades do aluno.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Benefícios e Transporte */}
        <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="absolute -right-6 -top-6 opacity-10">
            <Bus size={120} />
          </div>
          <div className="relative z-10">
            <div className="bg-white/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
              <Bus size={24} className="text-white" />
            </div>
            <h3 className="text-xl font-black mb-4">Benefícios e Transporte</h3>
            <ul className="space-y-3 text-sm leading-relaxed text-white/90 font-medium">
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><Bus size={12} /></span>
                <span><strong>BPC/LOAS:</strong> Benefício de um salário mínimo para famílias de baixa renda.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><Bus size={12} /></span>
                <span><strong>Passe Livre:</strong> Gratuidade no transporte interestadual para famílias de baixa renda.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><Bus size={12} /></span>
                <span><strong>Isenção de Impostos:</strong> Isenção de IPI, ICMS, IPVA na compra de veículos (conforme regras estaduais).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><Bus size={12} /></span>
                <span><strong>CIPTEA:</strong> Carteira de Identificação da Pessoa com Transtorno do Espectro Autista.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Trabalho e Outros */}
        <div className="bg-gradient-to-br from-purple-500 to-fuchsia-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="absolute -right-6 -top-6 opacity-10">
            <Briefcase size={120} />
          </div>
          <div className="relative z-10">
            <div className="bg-white/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
              <Briefcase size={24} className="text-white" />
            </div>
            <h3 className="text-xl font-black mb-4">Trabalho e Outros Direitos</h3>
            <ul className="space-y-3 text-sm leading-relaxed text-white/90 font-medium">
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><Briefcase size={12} /></span>
                <span><strong>Redução de Jornada:</strong> Servidores públicos federais (e de muitos estados/municípios) têm direito a redução da jornada de trabalho sem perda salarial para cuidar de dependente com TEA.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><Briefcase size={12} /></span>
                <span><strong>Cotas:</strong> Direito a concorrer nas vagas de cotas para PCD em concursos públicos e empresas privadas.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="bg-white/20 rounded-full p-1 mt-0.5"><Briefcase size={12} /></span>
                <span><strong>Atendimento Prioritário:</strong> Preferência em filas, bancos, hospitais e órgãos públicos (Lei 10.048/2000).</span>
              </li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};
