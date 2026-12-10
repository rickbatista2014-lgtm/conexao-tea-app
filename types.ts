export interface User {
  id: string;
  name: string;
  avatar: string;
  role: 'Autista' | 'Familiar' | 'Profissional' | 'Simpatizante' | 'Governo';
  city?: string;
  state?: string;
  phone?: string;
  email?: string;
  followers?: number;
  following?: number;
  likes?: number;
  shares?: number;
  postsCount?: number;
  pixKey?: string;
  teaBalance?: number;
  isVerified?: boolean;
  phoneVerified?: boolean;
  blockedUsers?: string[];
  security?: {
    threeFactorEnabled?: boolean;
  };
  password?: string;
  diarySubscriptionActive?: boolean;
  reportSubscriptionActive?: boolean;
  avatarFrame?: string;
  ownedFrames?: string[];
  seloEmpresa?: boolean;
  seloUsuario?: boolean;
  friends?: string[];
  lastDiaryPostDate?: number;
  lastReportPostDate?: number;
}

export interface PostComment {
  id: string;
  author: User;
  content: string;
  timestamp: string;
}

export interface GovernmentResponse {
  id: string;
  cnpj: string;
  content: string;
  city: string;
  state: string;
  timestamp: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface ReportedItem {
  id: string;
  type: 'post' | 'profile' | 'user';
  targetId: string;
  targetData: any;
  reason: string;
  reporterId: string;
  timestamp: string;
  status?: string;
  reviewedAt?: any;
  reviewedBy?: string;
  action?: string;
}

export interface Post {
  id: string;
  author: User;
  content: string;
  image?: string;
  video?: string;
  likes: number;
  likedBy?: string[];
  views?: number;
  shares?: number;
  comments: PostComment[];
  timestamp: string;
  tags: string[];
  
  type?: 'regular' | 'diary' | 'report' | 'shared' | 'ad';
  groupId?: string;
  isSuggested?: boolean;
  diaryPage?: number;
  diaryFor?: string;
  diaryCategory?: string;
  diaryFrameStyle?: 'polaroid' | 'rainbow' | 'tape' | 'cute' | 'sketch';
  reportType?: string;
  reportLocation?: string;
  reportScope?: 'Municipal' | 'Estadual' | 'Federal';
  governmentResponse?: GovernmentResponse;
  
  originalPost?: Post;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'share' | 'system' | 'alert' | 'message';
  content: string;
  read: boolean;
  timestamp: string;
  user?: User;
}

export interface AdItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  expiration: number;
  clientName?: string;
  description?: string;
  paymentNotes?: string;
  link?: string;

  // ✅ CORRIGIDO AQUI
  title?: string;
}

export interface AdRequest {
  id: string;
  userId: string;
  userName: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: number;

  // ✅ CORRIGIDO AQUI
  proofUrl?: string;
}

export interface TeaPlusAd {
  id: string;
  titulo: string;
  descricao: string;
  categoria: 'Psicólogos' | 'Neuropsicólogos' | 'Fonoaudiólogos' | 'Terapeutas ABA' | 'Escolas Inclusivas' | 'Brinquedos Educativos' | 'Materiais Pedagógicos' | 'Cursos' | 'Serviços' | 'Outros';
  tipo: 'Produto' | 'Serviço' | 'Profissional';
  cidade: string;
  estado: string;
  whatsapp: string;
  nome: string;
  email: string;
  cpf_cnpj: string;
  fotos: string[];
  data_criacao: number;
  data_expiracao: number;
  status: 'pendente_pagamento' | 'ativo' | 'expirado' | 'removido';
  plano: 'basico' | 'destaque' | 'premium';
  userId: string;
}

export enum ViewState {
  FEED = 'FEED',
  MESSAGES = 'MESSAGES',
  PROFILE = 'PROFILE',
  RIGHTS = 'RIGHTS',
  GROUPS = 'GROUPS',
  LED_ADMIN = 'LED_ADMIN',
  ADM_LOGIN = 'ADM_LOGIN',
  ADM_DASHBOARD = 'ADM_DASHBOARD',
  AD_REQUEST = 'AD_REQUEST',
  AD_PLANS = 'AD_PLANS',
  POST_DETAIL = 'POST_DETAIL',
  TEA_PLUS = 'TEA_PLUS',
  TEA_PLUS_FORM = 'TEA_PLUS_FORM',
  GAMES = 'GAMES'
}

export interface Group {
  id: string;
  name: string;
  description: string;
  members: string[];
  createdBy: string;
  createdAt: string;
}

export interface PostCardProps {
  post: Post;
  currentUser: User;
  onLike?: (postId: string) => void;
  onComment: (postId: string, text: string) => void;
  onShare: (postId: string) => void;

  // ✅ CORRIGIDO AQUI
  onReport?: (type: 'post' | 'profile' | 'user', reason: string) => void;

  onBlock?: (userId: string) => void;
  onViewProfile?: (user: User) => void;
  onViewPost?: (post: Post) => void;
  onGooglePlayPurchase?: (productId: string, price: number) => void;
  onGovResponse?: (postId: string) => void;
  onIncrementView?: (postId: string) => void;
    onEdit?: (postId: string, content: string) => void;
  onDelete?: (postId: string) => void;
  isNested?: boolean;
}
