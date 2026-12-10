import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Upload,
  CheckCircle,
  AlertCircle,
  Loader2,
  UserCheck,
  X,
  FileText,
  Image as ImageIcon,
  Puzzle,
  Smartphone
} from 'lucide-react';
import { auth } from '../firebase';
import { Button } from './Button';
import { obterPrecoSeloEmpresa } from '../services/seloEmpresaConfig';
import { enviarSolicitacaoSelo } from '../services/empresaVerificacaoService';
import { User } from '../types';




interface SeloEmpresaRequestProps {
  currentUser: User;
  onClose?: () => void;
  onGooglePlayPurchase?: (
    productId: string,
    price: number
  ) => Promise<boolean>;
}


export const SeloEmpresaRequest: React.FC<SeloEmpresaRequestProps> = ({ currentUser, onClose, onGooglePlayPurchase }) => {
  const [tipo, setTipo] = useState<'empresa' | 'usuario'>('empresa');
  const [preco, setPreco] = useState<number | null>(null);
  const [loadingPreco, setLoadingPreco] = useState(true);
  const [documentoIdentificacao, setDocumentoIdentificacao] = useState('');
  const [documentoUrl, setDocumentoUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState<'image' | 'pdf' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [hasPaid, setHasPaid] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');

  useEffect(() => {
    const fetchPreco = async () => {
      try {
        const valor = await obterPrecoSeloEmpresa();
        setPreco(valor);
      } catch (err) {
        console.error("Erro ao carregar preço:", err);
        setPreco(29.99);
      } finally {
        setLoadingPreco(false);
      }
    };
    fetchPreco();
  }, []);

  const handlePaymentAndProceed = async (selectedTipo: 'empresa' | 'usuario', selectedPreco: number) => {
    setTipo(selectedTipo);
    setPreco(selectedPreco);
    if (onGooglePlayPurchase) {
      const productId = selectedTipo === 'empresa'
  ? 'verificacao_empresa_tea:empresa-mensal'
: 'verificacao_perfil_tea:perfil-mensal';

const success = await onGooglePlayPurchase(productId, selectedPreco);
      if (success) {
        setHasPaid(true);
        setViewMode('form');
      }
    } else {
      setHasPaid(true);
      setViewMode('form');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasPaid) {
      setError('Por favor, realize o pagamento antes de enviar a solicitação.');
      return;
    }
    if (!documentoIdentificacao || !documentoUrl) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const firebaseUid = auth.currentUser?.uid;

if (!firebaseUid) {
  throw new Error('Usuário não está autenticado no Firebase.');
}

await enviarSolicitacaoSelo(
  firebaseUid,
  tipo,
  documentoIdentificacao,
  documentoUrl
);
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError('Erro ao enviar solicitação. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const isPdf = file.type === 'application/pdf';
    setFileType(isPdf ? 'pdf' : 'image');

    const reader = new FileReader();
    reader.onload = (event) => {
      setDocumentoUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

 if (currentUser.seloEmpresa && tipo === 'empresa') {
  return (
    <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
      <div className="flex justify-center mb-4">
        <div className="flex items-center">
          <Puzzle size={32} className="text-red-500 fill-current" />
          <Puzzle size={32} className="text-blue-500 fill-current -ml-4" />
          <Puzzle size={32} className="text-yellow-500 fill-current -ml-4" />
        </div>
      </div>

      <h3 className="text-xl font-black text-green-800 mb-2">
        Você já possui o Selo Empresa!
      </h3>

      <p className="text-green-600 font-medium">
        Sua conta já está verificada como empresa.
      </p>

      {onClose && (
        <Button onClick={onClose} className="mt-6" variant="secondary">
          Fechar
        </Button>
      )}
    </div>
  );
}

if (currentUser.seloUsuario && tipo === 'usuario') {
  return (
    <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
      <div className="flex justify-center mb-4">
        <div className="flex items-center">
          <Puzzle size={32} className="text-red-500 fill-current" />
          <Puzzle size={32} className="text-blue-500 fill-current -ml-4" />
          <Puzzle size={32} className="text-yellow-500 fill-current -ml-4" />
        </div>
      </div>

      <h3 className="text-xl font-black text-green-800 mb-2">
        Você já possui o Selo Usuário!
      </h3>

      <p className="text-green-600 font-medium">
        Sua conta já está verificada com documento.
      </p>

      {onClose && (
        <Button onClick={onClose} className="mt-6" variant="secondary">
          Fechar
        </Button>
      )}
    </div>
  );
}

  if (success) {
    return (
      <div className="bg-white border border-gray-100 shadow-sm rounded-3xl p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-500">
            <CheckCircle size={40} />
          </div>
        </div>
        <h3 className="text-2xl font-black text-gray-800 mb-3">Solicitação Enviada!</h3>
        <p className="text-gray-500 font-medium mb-6">
          Sua documentação foi recebida e está em análise. Você será notificado assim que o administrador aprovar o seu Selo.
        </p>
        {onClose && (
          <Button onClick={onClose} className="w-full py-4 text-lg">Entendi</Button>
        )}
      </div>
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden relative">
        {onClose && (
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-10 bg-gray-100 p-2 rounded-full"><X size={20} /></button>
        )}
        <div className="p-6 md:p-8">
          <h2 className="text-xl md:text-2xl font-black text-gray-800 mb-1 flex items-center gap-2"><Shield size={24} className="text-blue-600" /> Central de Verificação</h2>
          <p className="text-sm text-gray-500 font-medium mb-6">Uma área onde você vê tudo que pode verificar.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card Usuário */}
            <div className="border-2 border-gray-100 rounded-2xl p-5 hover:border-blue-200 transition-colors flex flex-col">
              <h3 className="text-lg font-black text-gray-800 mb-1 flex items-center gap-2">👤 Verificação de Perfil</h3>
              <p className="text-xs text-gray-600 font-medium mb-4">Confirme sua identidade para aumentar a confiança na plataforma.</p>
              
              <div className="mb-4 flex-1">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">O que será verificado</h4>
                <ul className="text-xs text-gray-700 space-y-1 font-medium">
                  <li>📧 Email & 📱 Telefone</li>
                  <li>🪪 Documento de identidade</li>
                  <li>🤳 Selfie de confirmação</li>
                </ul>
              </div>

              <div className="flex items-center justify-between mb-4 bg-gray-50 p-2 rounded-xl">
                <div className="text-xs font-bold text-gray-500 flex items-center gap-1">💰 Plano</div>
                <div className="text-right">
                  <div className="text-lg font-black text-blue-600">R$ 9,90</div>
                  <div className="text-[9px] uppercase font-black text-gray-400">/ mês</div>
                </div>
              </div>

              <Button onClick={() => handlePaymentAndProceed('usuario', 9.90)} className="w-full py-2.5 text-sm bg-blue-600 hover:bg-blue-700">Pagar R$ 9,90 e Verificar</Button>
            </div>

            {/* Card Empresa */}
            <div className="border-2 border-gray-100 rounded-2xl p-5 hover:border-purple-200 transition-colors flex flex-col">
              <h3 className="text-lg font-black text-gray-800 mb-1 flex items-center gap-2">🏢 Verificação de Empresa</h3>
              <p className="text-xs text-gray-600 font-medium mb-4">Para empresas que desejam validar seu negócio.</p>
              
              <div className="mb-4 flex-1">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Documentos necessários</h4>
                <ul className="text-xs text-gray-700 space-y-1 font-medium">
                  <li>CNPJ da empresa</li>
                  <li>Contrato Social ou Comprovante</li>
                </ul>
              </div>

              <div className="flex items-center justify-between mb-4 bg-gray-50 p-2 rounded-xl">
                <div className="text-xs font-bold text-gray-500 flex items-center gap-1">💰 Plano</div>
                <div className="text-right">
                  <div className="text-lg font-black text-purple-600">R$ 29,99</div>
                  <div className="text-[9px] uppercase font-black text-gray-400">/ mês</div>
                </div>
              </div>

              <Button onClick={() => handlePaymentAndProceed('empresa', 29.99)} className="w-full py-2.5 text-sm bg-purple-600 hover:bg-purple-700">Pagar R$ 29,99 e Solicitar</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden relative">
      <button 
        onClick={() => setViewMode('list')}
        className="absolute top-4 left-4 text-white/70 hover:text-white transition-colors z-10 font-bold text-sm"
      >
        ← Voltar
      </button>
      {onClose && (
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors z-10"
        >
          <X size={24} />
        </button>
      )}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 p-8 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="relative z-10">
          <div className="flex justify-center mb-4">
            <Shield size={48} className="text-blue-200" />
          </div>
          <h2 className="text-3xl font-black mb-2">
            {tipo === 'empresa' ? 'Selo de Empresa Verificada' : 'Selo de Usuário Verificado'}
          </h2>
          <p className="text-blue-100 font-medium text-lg">
            {tipo === 'empresa' 
              ? 'Verifique os dados da sua empresa enviando documentos oficiais para aumentar a confiança e transparência dentro da nossa plataforma.'
              : 'Verifique sua identidade enviando um documento oficial para aumentar a confiança e transparência dentro da nossa plataforma.'}
          </p>
        </div>
      </div>

      <div className="p-8">
        <div className="flex gap-2 mb-8 bg-gray-100 p-1 rounded-xl">
          <button 
            onClick={() => { setTipo('empresa'); setDocumentoIdentificacao(''); setDocumentoUrl(''); setError(''); }}
            className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${tipo === 'empresa' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Selo Empresa
          </button>
          <button 
            onClick={() => { setTipo('usuario'); setDocumentoIdentificacao(''); setDocumentoUrl(''); setError(''); }}
            className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${tipo === 'usuario' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Selo Usuário
          </button>
        </div>

        <div className="mb-8 space-y-6">
          <div>
            <h3 className="text-lg font-black text-gray-800 mb-3 flex items-center gap-2">
              <CheckCircle size={20} className="text-blue-600" /> Como funciona
            </h3>
            <ol className="list-decimal list-inside text-sm text-gray-600 space-y-2 font-medium ml-2">
              {tipo === 'empresa' ? (
                <>
                  <li>Informar o CNPJ da empresa</li>
                  <li>Enviar documento comprobatório (Contrato Social ou Comprovante de CNPJ)</li>
                </>
              ) : (
                <>
                  <li>Informar o CPF do usuário</li>
                  <li>Enviar documento de identidade com foto</li>
                  <li>Enviar uma selfie de confirmação (opcional nesta etapa)</li>
                </>
              )}
              <li>Nossa equipe analisa e valida os dados internamente</li>
            </ol>
          </div>

          <div>
            <h3 className="text-lg font-black text-gray-800 mb-3 flex items-center gap-2">
              <Shield size={20} className="text-blue-600" /> Benefícios
            </h3>
            <ul className="list-disc list-inside text-sm text-gray-600 space-y-2 font-medium ml-2">
              {tipo === 'empresa' ? (
                <>
                  <li>✔ Selo de Empresa Verificada</li>
                  <li>✔ Mais confiança para clientes</li>
                  <li>✔ Destaque nos resultados</li>
                </>
              ) : (
                <>
                  <li>✔ Perfil mais confiável</li>
                  <li>✔ Mais visibilidade na plataforma</li>
                  <li>✔ Maior segurança nas interações</li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="bg-blue-50 rounded-2xl p-6 mb-8 flex items-center justify-between border border-blue-100">
          <div>
            <h4 className="font-bold text-blue-900 text-lg">Plano de Verificação</h4>
            <p className="text-blue-700 text-sm">Assinatura mensal recorrente</p>
          </div>
          <div className="text-right">
            <div className="flex flex-col items-end">
              <span className="text-3xl font-black text-blue-600">
                R$ {preco?.toFixed(2).replace('.', ',')}
              </span>
              <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">por mês</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 flex items-center gap-3 font-medium">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">
              {tipo === 'empresa' ? 'CNPJ da Empresa' : 'CPF do Usuário'}
            </label>
            <input 
              type="text" 
              value={documentoIdentificacao}
              onChange={(e) => setDocumentoIdentificacao(e.target.value)}
              placeholder={tipo === 'empresa' ? "00.000.000/0000-00" : "000.000.000-00"}
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-5 py-4 font-bold text-gray-800 outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Documento Comprobatório (Foto ou PDF)</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-full min-h-[120px] bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 transition-all p-4"
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/*,application/pdf"
                className="hidden"
              />
              
              {documentoUrl ? (
                <div className="flex flex-col items-center gap-2">
                  {fileType === 'pdf' ? (
                    <FileText size={40} className="text-red-500" />
                  ) : (
                    <div className="w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                      <img src={documentoUrl} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <span className="text-sm font-bold text-gray-700 truncate max-w-[200px]">{fileName}</span>
                  <span className="text-[10px] font-black text-blue-600 uppercase">Toque para trocar</span>
                </div>
              ) : (
                <div className="text-center">
                  <div className="flex justify-center gap-3 mb-2 text-gray-400">
                    <ImageIcon size={24} />
                    <FileText size={24} />
                  </div>
                  <p className="text-sm font-bold text-gray-500">Toque para carregar Foto ou PDF</p>
                  <p className="text-[10px] text-gray-400 mt-1 uppercase font-black">Tamanho máximo 5MB</p>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2 ml-1 font-medium">
              {tipo === 'empresa' 
                ? 'Anexe o contrato social ou comprovante de CNPJ.'
                : 'Anexe um documento de identidade com foto (RG/CNH).'}
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mt-6">
            <p className="text-[11px] text-gray-500 leading-relaxed text-center font-medium">
              O Selo de {tipo === 'empresa' ? 'Empresa Verificada' : 'Usuário Verificado'} representa uma verificação realizada pela nossa plataforma e não possui vínculo com serviços de verificação do Google ou outras empresas externas.
            </p>
          </div>

          <Button 
            type="submit" 
            className="w-full py-4 text-lg mt-4 bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-100"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="animate-spin" size={20} /> Processando...
              </span>
            ) : (
              'Enviar Documentos'
            )}
          </Button>

          {onClose && (
            <button 
              type="button"
              onClick={onClose}
              className="w-full py-3 text-gray-500 font-bold hover:text-gray-700 transition-colors"
            >
              Voltar / Sair
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
