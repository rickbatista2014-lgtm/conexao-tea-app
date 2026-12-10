import React, { useState } from 'react';
import { PostCardProps } from '../types';
import { AvatarWithFrame } from './AvatarWithFrame';
import { SeloEmpresaBadge } from './SeloEmpresaBadge';
import { Heart, MessageCircle, MoreHorizontal, Flag, Ban, AlertTriangle, CheckCircle, MapPin, DollarSign, Copy, X, Send, Repeat, Puzzle, Megaphone, ExternalLink, Eye, Smartphone, Shield, Share2, Maximize2 } from 'lucide-react';

const REPORT_REASONS = [
  "Pedido de ajuda", 
  "Possível golpe", 
  "Informação falsa", 
  "Uso indevido de imagem de criança", 
  "Conteúdo ofensivo",
  "Discriminação",
  "Racismo",
  "Spam ou conteúdo enganoso",
  "Nudez ou atividade sexual",
  "Discurso de ódio ou agressão",
  "Violência ou organização perigosa",
  "Assédio ou bullying",
  "Suicídio ou automutilação"
];

const BLOCK_REASONS = [
  "Spam ou Golpe",
  "Assédio ou Bullying",
  "Conteúdo Inadequado",
  "Discurso de Ódio",
  "Não tenho interesse",
  "Outro"
];
export const PostCard: React.FC<PostCardProps> = ({ post, currentUser, onLike, onComment, onShare, onReport, onBlock, onViewProfile, onViewPost, onIncrementView, onGooglePlayPurchase, onGovResponse, onEdit, onDelete, isNested = false }) => {

  const isLiked =
  Array.isArray(post.likedBy) && post.likedBy.includes(currentUser.id);
  
  const [showMenu, setShowMenu] = useState(false);

  const [isReported, setIsReported] = useState(false);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [showReportReasonModal, setShowReportReasonModal] = useState(false);
  const [selectedReportReason, setSelectedReportReason] = useState<string | null>(null);
  const [reportDescription, setReportDescription] = useState('');
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [selectedBlockReason, setSelectedBlockReason] = useState<string | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [expandedMedia, setExpandedMedia] = useState<{ type: 'image' | 'video', url: string } | null>(null);
  const [videoEnded, setVideoEnded] = useState(false);
  const [hasIncrementedView, setHasIncrementedView] = useState(false);

 
    const handleLike = () => {
    if (onLike) {
      onLike(post.id);
    }
  };

  const handleSubmitComment = () => {
    if (!newComment.trim()) return;
    onComment(post.id, newComment);
    setNewComment('');
  };

  const handleShareClick = () => onShare(post.id);

  // Compartilhamento externo
  const handleExternalShare = async () => {
    const shareData: ShareData = {
      title: `Post de ${post.author.name} na Conexão TEA`,
      text: post.content,
      url: window.location.href,
    };

    setShowMenu(false);

    if (!navigator.share) {
      try {
        await navigator.clipboard.writeText(
          `${shareData.title}\n${shareData.text}\n${shareData.url}`
        );

        window.alert("Link copiado para a área de transferência!");
      } catch (error) {
        console.error("Erro ao copiar link:", error);
        window.alert("Não foi possível copiar o link.");
      }

      return;
    }

    try {
      await navigator.share(shareData);
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        console.error("Erro ao compartilhar:", error);
        window.alert("Não foi possível compartilhar esta publicação.");
      }
    }
  };

  // Abrir modal de bloqueio
  const handleBlockClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    setShowBlockModal(true);
  };

  const confirmBlock = () => {
    if (onBlock) {
      onBlock(post.author.id);
    }

    setShowBlockModal(false);
    setSelectedBlockReason(null);
  };

  const isDiary = post.type === 'diary';
  const isReport = post.type === 'report';
  const isShared = post.type === 'shared';
  const isAd = post.type === 'ad';

  let containerClasses = "bg-white p-3 rounded-2xl shadow-sm border border-gray-100 mb-3 transition-all relative";

  if (isDiary) {
    containerClasses = "bg-[#FFFDE7] p-6 rounded-3xl border-l-8 border-l-tea-accent border-y-2 border-r-2 border-yellow-200 mb-6 relative shadow-md overflow-hidden";
  } else if (isReport) {
    containerClasses = "bg-red-50 p-3 rounded-2xl border-2 border-red-500 shadow-sm mb-3 relative";
  } else if (isAd) {
    containerClasses = "bg-gray-900 p-0 rounded-3xl border-4 border-gray-800 shadow-xl mb-6 relative overflow-hidden group";
  } else if (isNested) {
    containerClasses = "bg-gray-50 p-4 rounded-2xl border-2 border-gray-200 mt-3";
  }

  // Renderização específica para anúncios
  if (isAd) {
    return (
      <article className={containerClasses}>
        <div className="absolute top-4 left-4 z-20 bg-yellow-500 text-yellow-900 text-[10px] font-black px-2 py-1 rounded shadow-sm">
          PATROCINADO
        </div>

        <div className="absolute top-4 right-4 z-20 flex items-center gap-2 bg-black/60 backdrop-blur-sm p-1 pr-3 rounded-full">
          <AvatarWithFrame user={post.author} size="sm" />
          <span className="text-xs font-bold text-white">
            {post.author.name}
          </span>
        </div>

        <div className="w-full aspect-video relative">
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-black via-transparent to-black/40 pointer-events-none"></div>
{post.video ? (
  <video
    src={post.video}
    autoPlay
    muted
    loop
    playsInline
    preload="auto"
    controls
    onLoadedData={(e) => {
      e.currentTarget.play().catch(() => {});
    }}
    className="w-full h-auto max-h-[300px] object-contain bg-black rounded-xl"
  />
          ) : post.image ? (
            <img
              src={
                post.image && post.image.startsWith("http")
                  ? post.image
                  : "/default.png"
              }
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/default.png";
              }}
              alt="Anúncio"
              className="w-full h-full object-cover brightness-110"
            />
          ) : null}
        </div>

        <div className="p-5 bg-gray-900 text-white relative z-20 -mt-2">
          <div className="flex justify-between items-start">
            <p className="text-gray-200 font-medium text-sm mb-4 flex-1">
              {post.content}
            </p>

            <button
              type="button"
              className="bg-tea-primary text-white p-2 rounded-xl hover:bg-blue-600 transition-colors shadow-lg shadow-blue-900/50"
            >
              <ExternalLink size={20} />
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs font-bold text-gray-500 uppercase tracking-widest">
            <span>Parceiro Verificado</span>
            <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
            <span>Conexão TEA</span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={containerClasses}>

      {/* Expanded Media Modal */}
      {expandedMedia && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setExpandedMedia(null)}
        >
          <button
            type="button"
            className="absolute top-4 right-4 text-white hover:text-gray-300 p-2 bg-black/50 rounded-full z-50"
            onClick={() => setExpandedMedia(null)}
          >
            <X size={24} />
          </button>

          <div
            className="max-w-4xl max-h-[90vh] w-full flex items-center justify-center relative"
            onClick={(e) => e.stopPropagation()}
          >
            {expandedMedia.type === 'image' ? (
              <div className="relative">
                <img
                  src={expandedMedia.url}
                  alt="Mídia ampliada"
                  className="max-w-full max-h-[90vh] object-contain rounded-lg"
                />

                <div className="absolute bottom-4 right-4 pointer-events-none opacity-40 z-10">
                  <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded backdrop-blur-sm">
                    <Puzzle size={20} className="text-white" />
                    <span className="text-white font-black text-lg drop-shadow-md">
                      Conexão TEA
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative w-full h-full flex items-center justify-center">
                <video
                  src={expandedMedia.url}
                  controls
                  autoPlay
                  className="max-w-full max-h-[90vh] object-contain rounded-lg"
                />

                <div className="absolute bottom-16 right-4 pointer-events-none opacity-40 z-10">
                  <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded backdrop-blur-sm">
                    <Puzzle size={20} className="text-white" />
                    <span className="text-white font-black text-lg drop-shadow-md">
                      Conexão TEA
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de Motivo da Denúncia */}
      {showReportReasonModal && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowReportReasonModal(false)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gray-100 p-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="font-bold text-gray-800">
                Por que denunciar?
              </h3>

              <button
                type="button"
                onClick={() => setShowReportReasonModal(false)}
              >
                <X size={24} className="text-gray-500" />
              </button>
            </div>

            <div className="p-4 bg-gray-50 flex flex-col gap-3">
              <select
                value={selectedReportReason || ''}
                onChange={(e) => setSelectedReportReason(e.target.value)}
                className="w-full bg-white border-2 border-gray-200 rounded-xl px-4 py-3 font-medium text-gray-700 outline-none focus:border-red-400"
              >
                <option value="" disabled>
                  Selecione um motivo
                </option>

                {REPORT_REASONS.map((reason, idx) => (
                  <option key={idx} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>

              <textarea
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Descreva o problema (opcional)"
                className="w-full h-24 bg-white border-2 border-gray-200 rounded-xl p-3 font-medium text-gray-700 outline-none focus:border-red-400 resize-none"
              />

              <button
                type="button"
                disabled={!selectedReportReason}
                onClick={() => {
                  setShowReportReasonModal(false);
                  setIsReported(true);

                  if (onReport) {
                    onReport(
                      'post',
                      `${selectedReportReason}${reportDescription ? ` - ${reportDescription}` : ''}`
                    );
                  }

                  setTimeout(() => setIsReported(false), 2000);
                  setSelectedReportReason(null);
                  setReportDescription('');
                }}
                className="w-full bg-red-600 text-white font-bold py-3 rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                Enviar Denúncia para Análise
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Motivo do Bloqueio */}
      {showBlockModal && (
        <div
          className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowBlockModal(false)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl border-2 border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-xl text-gray-900 flex items-center gap-2">
                <Ban className="text-red-500" />
                Bloquear Usuário
              </h3>

              <button
                type="button"
                onClick={() => setShowBlockModal(false)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            <p className="text-sm text-gray-500 mb-4 font-bold">
              Por qual motivo você deseja bloquear{' '}
              <span className="text-gray-800">{post.author.name}</span>?
            </p>

            <div className="space-y-2 mb-6">
              {BLOCK_REASONS.map((reason) => (
                <button
                  type="button"
                  key={reason}
                  onClick={() => setSelectedBlockReason(reason)}
                  className={`w-full text-left p-3 rounded-xl font-bold text-sm border-2 transition-all flex items-center justify-between ${
                    selectedBlockReason === reason
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-100 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {reason}

                  {selectedBlockReason === reason && (
                    <CheckCircle size={16} className="text-red-500" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowBlockModal(false)}
                className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmBlock}
                disabled={!selectedBlockReason}
                className="flex-1 py-3 font-bold text-white bg-red-600 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-700 shadow-lg shadow-red-200 transition-all active:scale-95"
              >
                Confirmar Bloqueio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Doação */}
      {showDonationModal && (
        <div
          className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowDonationModal(false)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl text-center border-4 border-tea-green"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setShowDonationModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <h3 className="font-black text-xl text-tea-dark mb-2">
              Apoiar {post.author.name}
            </h3>

            <p className="text-sm text-gray-500 mb-6 font-medium">
              Sua contribuição ajuda a manter a comunidade forte e unida.
            </p>

            {post.author.pixKey ? (
              <div className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-2xl border-2 border-dashed border-gray-200">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-3">
                    Chave Pix do Autor
                  </p>

                  <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-gray-100 shadow-sm mb-4">
                    <span className="text-xs font-bold text-gray-700 truncate mr-2">
                      {post.author.pixKey}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(post.author.pixKey || '');
                        window.alert("Chave Pix copiada!");
                      }}
                      className="p-2 bg-tea-light text-tea-primary rounded-lg hover:bg-tea-accent transition-colors"
                      title="Copiar Chave"
                    >
                      <Copy size={16} />
                    </button>
                  </div>

                  <div className="flex flex-col items-center gap-3">
                    <div className="bg-white p-2 rounded-xl shadow-inner border border-gray-100">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(post.author.pixKey)}`}
                        alt="QR Code Pix"
                        className="w-32 h-32"
                      />
                    </div>

                    <span className="text-[10px] font-bold text-gray-400">
                      Consulte a chave Pix para fazer o pagamento.
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
                <p className="text-sm font-bold text-yellow-800">
                  Este usuário ainda não cadastrou uma chave Pix.
                </p>

                <p className="text-xs text-yellow-700 mt-2">
                  Oriente o autor a cadastrar sua chave Pix no perfil.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowDonationModal(false)}
              className="w-full mt-5 py-3 bg-tea-primary text-white font-bold rounded-xl hover:opacity-90"
            >
              FECHAR
            </button>
          </div>
        </div>
      )}

      {isReported && (
        <div className="absolute inset-0 z-10 bg-white/90 flex flex-col items-center justify-center rounded-3xl">
          <CheckCircle size={48} className="text-green-500 mb-2" />
          <p className="text-gray-800 font-bold text-lg">
            Denúncia Enviada
          </p>
          <p className="text-gray-500 text-sm">
            Obrigado por manter a comunidade segura.
          </p>
        </div>
      )}

      {/* Cabeçalho da publicação */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <AvatarWithFrame
            user={post.author}
            size={isNested ? 'sm' : 'lg'}
            onClick={() => onViewProfile && onViewProfile(post.author)}
          />

          <div>
            <div className="flex items-center gap-2">
              <h3
                onClick={() => onViewProfile && onViewProfile(post.author)}
                className={`font-bold text-gray-900 ${
                  isNested ? 'text-sm' : 'text-lg'
                } cursor-pointer hover:underline`}
              >
                {post.author.id === 'sys' ? (
                  <span className="flex items-center">
                    {String(post.author?.name || 'Conexão TEA').split('').map((char, index) => {
                      const colors = [
                        'text-red-500',
                        'text-orange-500',
                        'text-yellow-500',
                        'text-green-500',
                        'text-blue-500',
                        'text-indigo-500',
                        'text-purple-500'
                      ];

                      return (
                        <span
                          key={index}
                          className={char === ' ' ? 'mr-1' : colors[index % colors.length]}
                        >
                          {char}
                        </span>
                      );
                    })}
                  </span>
                ) : (
                  post.author.name
                )}
              </h3>

              {(post.author.isVerified || post.author.seloUsuario) && (
                <div className="flex items-center">
                  <Puzzle size={14} className="text-red-500 fill-current" />
                  <Puzzle size={14} className="text-blue-500 fill-current -ml-2" />
                  <Puzzle size={14} className="text-yellow-500 fill-current -ml-2" />
                </div>
              )}

              {post.author.id === 'sys' ? (
  <img
    src="/selo-oficial-conexao-tea.png"
    alt="Selo Oficial Conexão TEA"
    title="Conexão TEA — Perfil Oficial"
    className="w-7 h-7 object-contain"
  />
) : (
  <SeloEmpresaBadge show={!!post.author.seloEmpresa} />
)}

              {isReport && (
                <Megaphone size={28} className="text-red-600 animate-pulse" />
              )}
            </div>

            {isDiary && (
              <div className="flex flex-col">
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <span className="text-[10px] font-bold text-yellow-700 uppercase tracking-wide bg-yellow-200 px-1.5 py-0.5 rounded w-fit">
                    DIÁRIO
                  </span>
                </div>

                {post.timestamp.includes('Escrito') && (
                  <span className="text-black font-black text-xs">
                    {post.timestamp}
                  </span>
                )}

                {post.diaryPage && (
                  <span className="text-tea-accent font-black text-sm">
                    Página {post.diaryPage}
                  </span>
                )}

               {post.diaryCategory && (
  <div className="flex items-center gap-2 mt-1.5 mb-1">
    <span className="text-3xl leading-none drop-shadow-sm">
      {String(post.diaryCategory || '').split(' ')[0]}
    </span>

    <span className="text-sm font-black text-yellow-900 bg-yellow-400 px-3 py-1 rounded-full uppercase shadow-sm leading-none flex items-center">
      {String(post.diaryCategory || '').split(' ').slice(1).join(' ')}
    </span>
  </div>
)}

                <p className="text-xs text-gray-400 font-bold flex items-center gap-1 mt-1">
                  <Eye size={18} className="text-tea-primary" />
                  {post.views || 0} visualizações
                </p>
              </div>
            )}

            {!isDiary && (
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs text-gray-400 font-bold">
                  {post.timestamp}
                </p>

                <span className="text-xs text-gray-400 font-bold">•</span>

                <p className="text-xs text-gray-400 font-bold flex items-center gap-1">
                  <Eye size={18} className="text-tea-primary" />
                  {post.views || 0} visualizações
                </p>

                {post.groupId && (
                  <span className="text-[10px] font-black text-tea-primary bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100 uppercase">
                    Grupo
                  </span>
                )}

                {post.isSuggested && (
                  <span className="text-[10px] font-black text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100 uppercase">
                    Sugerido
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Menu de opções */}
        {!isNested && (
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu((prev) => !prev);
              }}
              className="text-gray-400 hover:text-gray-600 p-2"
            >
              <MoreHorizontal size={24} />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMenu(false)}
                ></div>

                <div className="absolute right-0 top-10 w-56 bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 overflow-hidden py-2">

                  {post.author?.id === currentUser.id && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowMenu(false);

                          const novoConteudo = window.prompt(
                            "Edite sua publicação:",
                            post.content
                          );

                          if (
                            novoConteudo !== null &&
                            novoConteudo.trim() !== ""
                          ) {
                            onEdit?.(post.id, novoConteudo.trim());
                          }
                        }}
                        className="w-full text-left px-4 py-3 text-sm font-bold text-blue-600 hover:bg-blue-50 flex items-center gap-3"
                      >
                        EDITAR PUBLICAÇÃO
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowMenu(false);
                          onDelete?.(post.id);
                        }}
                        className="w-full text-left px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-3 border-b border-gray-100"
                      >
                        EXCLUIR PUBLICAÇÃO
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={handleExternalShare}
                    className="w-full text-left px-4 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-3 border-b border-gray-100"
                  >
                    <Share2 size={18} className="text-blue-500" />
                    COMPARTILHAR
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowReportReasonModal(true);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <Flag size={13} />
                    DENUNCIAR POST
                  </button>

                  <button
                    type="button"
                    onClick={handleBlockClick}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-gray-100"
                  >
                    <Ban size={18} />
                    BLOQUEAR PERFIL
                  </button>

                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Conteúdo da publicação */}
      <div
        onClick={() => onViewPost && onViewPost(post)}
        className={`mb-4 text-base cursor-pointer ${
          isDiary
            ? 'font-serif text-lg leading-relaxed text-gray-800 italic'
            : 'text-gray-700 leading-normal'
        } ${isReport ? 'font-bold text-lg text-red-900' : ''}`}
      >
        {isReport && (
          <div className="mb-2 flex gap-2">
            <div className="bg-red-600 text-white font-black px-3 py-1 rounded text-xs uppercase shadow-sm">
              DENÚNCIA PÚBLICA
            </div>

            {post.reportScope && (
              <div className="bg-blue-600 text-white font-black px-3 py-1 rounded text-xs uppercase shadow-sm">
                ÂMBITO: {post.reportScope}
              </div>
            )}
          </div>
        )}

        {isReport && post.reportLocation && (
          <div className="mb-3 flex items-center gap-1 font-bold text-red-700 bg-red-100 p-2 rounded-lg w-fit">
            <MapPin size={16} />
            {post.reportLocation}
          </div>
        )}

        {isReport && post.reportType && (
          <div className="mb-2 font-black text-black text-xl">
            {post.reportType}
          </div>
        )}

        {post.content}
      </div>

      {/* Mídia: imagem */}
      {post.image && (
        <div
          onClick={() => setExpandedMedia({ type: 'image', url: post.image! })}
          className={`mb-4 rounded-2xl overflow-hidden cursor-pointer group relative ${
            isDiary
              ? 'border-[12px] border-white shadow-2xl rotate-2 transform max-w-sm mx-auto relative before:absolute before:top-0 before:left-1/2 before:-translate-x-1/2 before:w-20 before:h-8 before:bg-yellow-200/60 before:z-10 before:-translate-y-2 before:rotate-3 before:shadow-sm'
              : 'border border-gray-100'
          }`}
        >
          <img
            src={post.image}
            alt="Conteúdo"
            className="w-full h-auto max-h-[300px] object-contain bg-gray-100 rounded-xl"
          />

          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
            <Maximize2 size={32} className="text-white opacity-0 group-hover:opacity-100 drop-shadow-md transition-opacity" />
          </div>
        </div>
      )}

      {/* Mídia: vídeo */}
      {post.video && (
        <div className="mb-4 rounded-2xl overflow-hidden bg-black shadow-lg border-4 border-gray-800 relative group">
          <video
            src={post.video}
            controls
            className="w-full h-auto max-h-[500px]"
            onEnded={() => setVideoEnded(true)}
            onPlay={() => setVideoEnded(false)}
          />

          {!videoEnded && (
            <div className="absolute bottom-16 right-4 pointer-events-none opacity-40 z-10">
              <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded backdrop-blur-sm">
                <Puzzle size={16} className="text-white" />
                <span className="text-white font-black text-sm drop-shadow-md">
                  Conexão TEA
                </span>
              </div>
            </div>
          )}

          {videoEnded && (
            <div className="absolute inset-0 bg-blue-50/95 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
              <div className="relative w-32 h-32 mb-4 flex items-center justify-center">
                <div className="absolute inset-0 bg-blue-200 rounded-full shadow-inner"></div>

                <div className="relative z-10 flex flex-col items-center">
                  <div className="flex gap-1 mb-1">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg shadow-md"></div>
                    <div className="w-8 h-8 bg-green-500 rounded-lg shadow-md"></div>
                  </div>

                  <div className="flex gap-1">
                    <div className="w-8 h-8 bg-purple-500 rounded-lg shadow-md"></div>
                    <div className="w-8 h-8 bg-yellow-500 rounded-lg shadow-md"></div>
                  </div>
                </div>
              </div>

              <h2 className="text-3xl font-black text-blue-600 tracking-tight drop-shadow-sm mb-1">
                Conexão
              </h2>

              <h2 className="text-4xl font-black text-blue-500 tracking-widest drop-shadow-md">
                TEA
              </h2>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();

                  const videoElement =
                    e.currentTarget.parentElement?.parentElement?.querySelector('video');

                  if (videoElement) {
                    videoElement.play();
                  }
                }}
                className="mt-6 px-6 py-2 bg-blue-600 text-white font-black rounded-full hover:bg-blue-700 transition-colors shadow-lg flex items-center gap-2"
              >
                <Repeat size={18} />
                Assistir Novamente
              </button>
            </div>
          )}

          <div
            onClick={() => setExpandedMedia({ type: 'video', url: post.video! })}
            className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 transition-colors p-2 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 z-30"
          >
            <Maximize2 size={20} className="text-white drop-shadow-md" />
          </div>
        </div>
      )}

      {/* Resposta do Governo */}
      {post.governmentResponse && post.governmentResponse.status === 'approved' && (
        <div className="mb-4 p-5 bg-blue-50 border-4 border-blue-500 rounded-3xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 bg-blue-500 text-white rounded-bl-2xl">
            <Shield size={20} />
          </div>

          <div className="flex items-center gap-2 mb-3">
            <span className="font-black text-blue-800 text-sm uppercase tracking-widest">
              Resposta Oficial do Governo
            </span>
          </div>

          <p className="text-blue-900 font-bold text-base mb-4 leading-relaxed italic">
            "{post.governmentResponse.content}"
          </p>

          <div className="flex flex-wrap justify-between items-center gap-2 pt-3 border-t border-blue-200 text-[11px] font-black text-blue-600 uppercase">
            <div className="flex items-center gap-1">
              <CheckCircle size={14} />
              <span>CNPJ: {post.governmentResponse.cnpj}</span>
            </div>

            <span>
              {post.governmentResponse.city} - {post.governmentResponse.state}
            </span>
          </div>
        </div>
      )}

      {isReport && currentUser.role === 'Governo' && !post.governmentResponse && (
        <button
          type="button"
          onClick={() => onGovResponse && onGovResponse(post.id)}
          className="mb-4 w-full py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-100 active:scale-95"
        >
          <Shield size={22} />
          ENVIAR RESPOSTA OFICIAL
        </button>
      )}

      {/* Publicação compartilhada */}
      {isShared && post.originalPost && (
        <div className="mb-4">
          <PostCard
            post={post.originalPost}
            currentUser={currentUser}
            onLike={onLike}
            onComment={() => {}}
            onShare={() => {}}
            isNested={true}
          />
        </div>
      )}

      {/* Ações da publicação */}
      {!isNested && (
        <div className="flex items-center justify-between pt-4 border-t-2 border-gray-100">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleLike}
              className={`flex items-center gap-1.5 font-bold transition-colors ${
                isLiked
                  ? 'text-red-500'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Heart size={24} className={isLiked ? "fill-current" : ""} />
              <span>{post.likes}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-1.5 font-bold text-gray-400 hover:text-tea-primary transition-colors"
            >
              <MessageCircle size={24} />
              <span>{post.comments?.length || 0}</span>
            </button>

            <div className="flex items-center gap-1.5 font-bold text-tea-primary">
              <Eye size={28} />
              <span className="text-lg">{post.views || 0}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowDonationModal(true)}
              className="flex items-center gap-1 px-4 py-2 bg-tea-green text-white rounded-full text-xs font-black shadow-md hover:scale-105 transition-transform"
            >
              <CheckCircle size={16} />
              APOIO
            </button>

            <button
              type="button"
              onClick={handleShareClick}
              className="flex items-center gap-1.5 font-bold text-gray-400 hover:text-tea-primary transition-colors"
            >
              <Repeat size={24} />
              <span>{post.shares || 0}</span>
            </button>
          </div>
        </div>
      )}

      {/* Comentários */}
      {showComments && !isNested && (
        <div className="mt-4 pt-4 border-t border-gray-100 bg-gray-50 -mx-5 -mb-5 p-5 rounded-b-3xl">
          {post.comments?.length > 0 && (
            <div className="space-y-3 mb-4">
              {post.comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <AvatarWithFrame
                    user={comment.author}
                    size="sm"
                    className="mt-1"
                  />

                  <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm flex-1">
                    <span className="font-bold text-sm text-gray-800 block">
                      {comment.author.name}
                    </span>

                    <p className="text-gray-600">
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2 items-center">
            <AvatarWithFrame user={currentUser} size="sm" />

            <div className="flex-1 relative">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Escreva um comentário..."
                className="w-full bg-white border-2 border-gray-200 rounded-full py-2 px-4 pr-10 text-sm focus:outline-none focus:border-tea-primary"
                onKeyDown={(e) =>
                  e.key === 'Enter' && handleSubmitComment()
                }
              />

              <button
                type="button"
                onClick={handleSubmitComment}
                disabled={!newComment.trim()}
                className="absolute right-2 top-2 text-tea-primary disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}