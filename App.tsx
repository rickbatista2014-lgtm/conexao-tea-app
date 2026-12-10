


// ⚛️ REACT
// ==============================
import React, { useState, useRef, useEffect } from "react";
import BabyWorld3D from "./components/BabyWorld3D";

import { Purchases, PRODUCT_CATEGORY } from "@revenuecat/purchases-capacitor";
import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { AdMob, AdmobConsentStatus, BannerAdSize, BannerAdPosition, NativeAdFeed, NativeAdTemplate } from "@capacitor-community/admob";
// ==============================
// 🔥 FIREBASE (APP)
// ==============================
import { app, auth, db, storage } from "./firebase";

// ==============================
// 🔥 FIREBASE AUTH
// ==============================
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail
  
} from "firebase/auth";

import {
  setPersistence,
  indexedDBLocalPersistence,
  browserLocalPersistence
} from 'firebase/auth';
// ==============================
// 🔥 FIREBASE FIRESTORE
// ==============================
import { uploadImageToCloudinary } from "./cloudinary";
import {
  collection,
  addDoc,
  serverTimestamp,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  arrayRemove,
  getDoc,
  getDocs,
   
  query,
  where
} from "firebase/firestore";

import {
  ref,
  uploadBytes,
  getDownloadURL
} from "firebase/storage";


// ==============================
// 🌐 SOCKET (sempre depois dos imports)
// ==============================
import { io } from "socket.io-client";
const socket = io({
  autoConnect: false
});

// ==============================
// 📦 TIPOS
// ==============================
import {
  ViewState,
  User,
  Post,
  Notification,
  AdItem,
  AdRequest,
  TeaPlusAd,
  GovernmentResponse,
  ReportedItem
} from "./types";

// ==============================
// 🧩 COMPONENTES
// ==============================
import { PostCard } from "./components/PostCard";
import { CreatePost } from "./components/CreatePost";
import { ChatAssistant } from "./components/ChatAssistant";
import { GlobalChat } from "./components/GlobalChat";
import { MessagesView } from "./components/MessagesView";
import { CallOverlay } from "./components/CallOverlay";
import { AvatarWithFrame } from "./components/AvatarWithFrame";
import { SeloEmpresaRequest } from "./components/SeloEmpresaRequest";
import { SeloEmpresaBadge } from "./components/SeloEmpresaBadge";
import { DireitosLeis } from "./components/DireitosLeis";
import { Button } from "./components/Button";

// ==============================
// 🏢 SERVIÇOS
// ==============================
import {
  listarSolicitacoesPendentes,
  aprovarSolicitacaoSelo,
  rejeitarSolicitacaoSelo,
  buscarSeloAprovado,
  EmpresaVerificacao
} from "./services/empresaVerificacaoService";
// ==============================
// 🎨 ÍCONES
// ==============================
import {
  Search, Bell, Menu, Home, MessageCircle, Scale, Megaphone, AlertTriangle, X,
  MapPin, Video, Image as ImageIcon, Send, Calendar, CheckCircle, Puzzle,
  User as UserIcon, Lock, Mail, ChevronRight, LogIn, Settings, Shield, DollarSign,
  Trash2, Camera, CreditCard, QrCode, Phone, Smartphone, Users, Plus, Award,
  ChevronLeft, PhoneCall, UserPlus, Info, BookOpen, Heart, Clock, Car, GraduationCap,
  Stethoscope, HandCoins, Play, PlayCircle, Paperclip, Mic, Upload, Crop, Maximize,
  Move, Copy, Loader2, Save, Key, LifeBuoy, Eye, EyeOff, MonitorPlay, Check,
   LayoutGrid, Receipt, Flag, Store, Sparkles, Gamepad2
} from "lucide-react";

// 🌐 Tipagem global (recaptcha)
declare global {
  interface Window {
    recaptchaVerifier: any;
    confirmationResult: any;
  }
}





const enviarCodigo = async (phoneNumber: string) => {
  try {
    setupRecaptcha();

    const appVerifier = window.recaptchaVerifier;

    const confirmationResult = await signInWithPhoneNumber(
      auth,
      phoneNumber,
      appVerifier
    );

    window.confirmationResult = confirmationResult;

    alert("Código enviado!");
  } catch (error) {
    console.error(error);
    alert("Erro ao enviar código");
  }
};



const setupRecaptcha = () => {
  if (!(window as any).recaptchaVerifier) {
    (window as any).recaptchaVerifier = new RecaptchaVerifier(
      auth,
      "recaptcha-container",
      {
        size: "invisible",
      }
    );
  }
};
// --- SECURITY UTILS ---
const sanitizeInput = (input: string): string => {
  if (!input) return '';
  return input
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, "")
    .replace(/javascript:/gim, "")
    .replace(/on\w+=/gim, "");
};

const validateEmail = (email: string): boolean => {
  const re = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
  return re.test(email);
};

const validatePhone = (phone: string): boolean => {
  const re = /^\d{10,15}$/;
  return re.test(phone.replace(/\D/g, ''));
};

const validateStrongPassword = (password: string): boolean => {
  return password.length >= 6 && /[0-9!@#$%^&*]/.test(password);
};

/// --- CONSTANTS ---
const STORAGE_KEY = 'TEA_APP_SESSION_V1';

// Navegador: cada aba terá sua própria sessão.
// Android: mantém o login salvo mesmo após fechar o aplicativo.
const appSessionStorage = Capacitor.isNativePlatform()
  ? localStorage
  : sessionStorage;

const DB_KEY = 'TEA_USERS_DB';
const ADS_DB_KEY = 'TEA_ADS_DB';
const AD_REQUESTS_DB_KEY = 'TEA_AD_REQUESTS_DB';
const OFFICIAL_PROFILE_KEY = 'TEA_OFFICIAL_PROFILE_DB';
const ADM_PIN = 'E041824@-';

const AVATAR_FRAMES = [
  { id: 'tea_art_puzzle', name: 'Mosaico Criativo', price: 9.99, color: 'text-orange-500', bgColor: 'bg-orange-500' },
  { id: 'tea_rainbow_infinity', name: 'Infinito Arco-íris', price: 9.99, color: 'text-purple-500', bgColor: 'bg-purple-500' },
  { id: 'tea_butterfly_garden', name: 'Jardim das Borboletas', price: 9.99, color: 'text-pink-500', bgColor: 'bg-pink-500' },
  { id: 'tea_stars_galaxy', name: 'Galáxia Neurodiversa', price: 9.99, color: 'text-blue-600', bgColor: 'bg-blue-600' },
  { id: 'tea_colorido', name: 'Quebra-cabeça Colorido', price: 9.99, color: 'text-red-500', bgColor: 'bg-red-500' },
  { id: 'tea_infinito', name: 'Infinito Neurodiverso', price: 9.99, color: 'text-indigo-500', bgColor: 'bg-indigo-500' },
  { id: 'tea_natureza', name: 'Natureza & TEA', price: 9.99, color: 'text-emerald-500', bgColor: 'bg-emerald-500' },
  { id: 'tea_apoio', name: 'Apoio TEA', price: 9.99, color: 'text-blue-500', bgColor: 'bg-blue-500' },
  { id: 'ouro', name: 'Dourada Premium', price: 9.99, color: 'text-yellow-500', bgColor: 'bg-yellow-500' },
  { id: 'diamante', name: 'Diamante VIP', price: 9.99, color: 'text-cyan-400', bgColor: 'bg-cyan-400' },
  { id: 'tea_neon_vibes', name: 'Vibrações Neon', price: 9.99, color: 'text-fuchsia-500', bgColor: 'bg-fuchsia-500' },
  { id: 'tea_ocean_breeze', name: 'Brisa do Oceano', price: 9.99, color: 'text-teal-400', bgColor: 'bg-teal-400' },
  { id: 'tea_sunflower', name: 'Girassol Radiante', price: 9.99, color: 'text-yellow-400', bgColor: 'bg-yellow-400' },
  { id: 'tea_magic_forest', name: 'Floresta Mágica', price: 9.99, color: 'text-green-600', bgColor: 'bg-green-600' },
  { id: 'tea_cosmic_dust', name: 'Poeira Cósmica', price: 9.99, color: 'text-violet-600', bgColor: 'bg-violet-600' },
];


// --- MOCK DATA ---
const CURRENT_USER: User = {
  id: 'u1',
  name: '',
  avatar: '',
  role: 'Familiar',
  city: '',
  state: '',
  email: '',
  phone: '',
  isVerified: false,
  postsCount: 0,
  followers: 0,
  following: 0,
  likes: 0,
  shares: 0,
  pixKey: '',
  security: { threeFactorEnabled: false },
  blockedUsers: []
};


const SYSTEM_USER: User = {
  id: 'sys',
  name: 'Conexão TEA Oficial',
  avatar: 'https://cdn-icons-png.flaticon.com/512/4712/4712035.png',
  role: 'Profissional',
  isVerified: true,
  seloUsuario: true,
  pixKey: 'cconexaotea@gmail.com'
};

const AUTOMATIC_INFO_POSTS: Post[] = [];

const INITIAL_POSTS: Post[] = [];

const INITIAL_ADS: AdItem[] = [];

const INITIAL_GROUPS = [
  { id: 'g1', name: 'Mães Atípicas', members: 1250, desc: 'Apoio materno e troca de experiências.', joined: false },
  { id: 'g2', name: 'Dicas de Terapias', members: 890, desc: 'Compartilhando o que funciona.', joined: true },
  { id: 'g3', name: 'Autistas Adultos', members: 450, desc: 'Espaço para autistas nível 1 de suporte.', joined: false },
  { id: 'g4', name: 'Direitos & Leis', members: 620, desc: 'Tire dúvidas sobre benefícios e direitos.', joined: false },
  { id: 'g5', name: 'Alimentação Seletiva', members: 340, desc: 'Receitas e dicas para seletividade.', joined: false }
];

export default function App() {
    // --- CONFIGURAÇÃO REVENUECAT ---
  useEffect(() => {
    if (Capacitor.getPlatform() !== "android") return;

    const configurarRevenueCat = async () => {
      try {
        await Purchases.configure({
           apiKey: "goog_KRVZZoNdbUqIRqPwmVtjVtrEVLy",



        });

        console.log("RevenueCat configurado com sucesso!");
        setRevenueCatReady(true);
      } catch (error) {
        console.error("Erro ao configurar RevenueCat:", error);
      }
    };

    configurarRevenueCat();
  }, []);

    // --- CONFIGURAÇÃO ADMOB ---
  useEffect(() => {
    if (Capacitor.getPlatform() !== "android") return;

    const configurarAdMob = async () => {
      try {
        let consentInfo = await AdMob.requestConsentInfo();

        if (
          consentInfo.isConsentFormAvailable &&
          consentInfo.status === AdmobConsentStatus.REQUIRED
        ) {
          consentInfo = await AdMob.showConsentForm();
        }
        setPrivacyOptionsRequired(
  String(consentInfo.privacyOptionsRequirementStatus) === "REQUIRED"
);

               if (consentInfo.canRequestAds) {
                console.log("CONSENTIMENTO ADS:", consentInfo.canRequestAds);
          await AdMob.initialize();
          try {
  nativeAdFeedRef.current = await NativeAdFeed.create({
    feedId: "home-feed",
    template: NativeAdTemplate.Medium,
    isTesting: false,
  });

  console.log("Anúncio nativo de teste configurado!");
} catch (error) {
  console.error("Erro ao configurar anúncio nativo:", error);
}

          await AdMob.showBanner({
            adId: "ca-app-pub-5168454296961192/1739214694",
            adSize: BannerAdSize.ADAPTIVE_BANNER,
            position: BannerAdPosition.BOTTOM_CENTER,
            margin: 0,
            isTesting: false,
          });

          console.log("AdMob inicializado com sucesso!");
        }
      } catch (error) {
        console.error("Erro ao configurar AdMob:", error);
      }
    };

    configurarAdMob();
  }, []);
  // --- STATES ---
    const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'recover'>('login');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [recoverEmail, setRecoverEmail] = useState("");
  
  // Auth States
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [phone, setPhone] = useState("");
  // Register States
  const [regMethod, setRegMethod] = useState<'email' | 'phone'>('email');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regDob, setRegDob] = useState('');
  const [regPrivacyAccepted, setRegPrivacyAccepted] = useState(false);
  const [regCommunityAccepted, setRegCommunityAccepted] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
const [showCommunityModal, setShowCommunityModal] = useState(false);
  // SMS Verification States
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [inputCode, setInputCode] = useState('');

  // Navigation & View
const [view, setView] = useState<ViewState>(ViewState.FEED);
const [memoryGameOpen, setMemoryGameOpen] = useState(false);
const [emotionsGameOpen, setEmotionsGameOpen] = useState(false);
const [logicGameOpen, setLogicGameOpen] = useState(false);
const [adventureGameOpen, setAdventureGameOpen] = useState(false);


const [adventurePosition, setAdventurePosition] = useState(0);
const [adventureCollected, setAdventureCollected] = useState<number[]>([]);
const [adventureMoves, setAdventureMoves] = useState(0);
const [adventureCompleted, setAdventureCompleted] = useState(false);
const [adventureMessage, setAdventureMessage] = useState('');
const [actionGameOpen, setActionGameOpen] = useState(false);
// Estados do Jogo de Ação
const [actionPosition, setActionPosition] = useState(0);
const [actionScore, setActionScore] = useState(0);
const [actionGameOver, setActionGameOver] = useState(false);
const [actionCollected, setActionCollected] = useState<number[]>([]);
// Estados do jogo Meu Bebê
const [babyGameOpen, setBabyGameOpen] = useState(false);

const [babyProfile, setBabyProfile] = useState<{
    name: string;
    sex: 'menino' | 'menina';
    createdAtMs: number;
} | null>(null);

const [babyNameInput, setBabyNameInput] = useState('');
const [babySexInput, setBabySexInput] = useState<'menino' | 'menina'>('menino');
const [babyLoading, setBabyLoading] = useState(false);
const [babyError, setBabyError] = useState('');
const [babyNow, setBabyNow] = useState(Date.now());

const [babyCareTasks, setBabyCareTasks] = useState<string[]>([]);
const [babyStars, setBabyStars] = useState(0);
const [babyXp, setBabyXp] = useState(0);
const [babyLevel, setBabyLevel] = useState(1);
const [babyCareSaving, setBabyCareSaving] = useState(false);
const [babyOutfit, setBabyOutfit] = useState('body-azul');
const [babyEnvironment, setBabyEnvironment] = useState('quarto');

// Estados do jogo Desafios de Lógica
const [logicQuestion, setLogicQuestion] = useState(0);
const [logicScore, setLogicScore] = useState(0);
const [logicAnswered, setLogicAnswered] = useState(false);
const [logicSelected, setLogicSelected] = useState('');



const logicQuestions = [
    {
        category: 'Cores',
        question: 'Qual destas figuras é VERMELHA?',
        options: ['🔴', '🔵', '🟡', '🟢'],
        answer: '🔴',
    },
    {
        category: 'Formas',
        question: 'Qual figura tem três lados?',
        options: ['⚪', '🔺', '🟦', '⭐'],
        answer: '🔺',
    },
    {
        category: 'Sequências',
        question: 'Qual figura completa a sequência? 🔴 🔵 🔴 🔵 ?',
        options: ['🟢', '🔴', '🟡', '🟣'],
        answer: '🔴',
    },
    {
        category: 'Atenção',
        question: 'Qual figura é diferente das outras?',
        options: ['🐶', '🐶', '🐱', '🐶'],
        answer: '🐱',
    },
    {
        category: 'Formas',
        question: 'Qual figura é um círculo?',
        options: ['🟥', '🔺', '⚪', '⭐'],
        answer: '⚪',
    },
    {
        category: 'Sequências',
        question: 'Qual número vem depois? 2, 4, 6, ?',
        options: ['7', '8', '9', '10'],
        answer: '8',
    },
];


  // Jogo de Quebra-cabeça
   // Jogo de Quebra-cabeça
  const [puzzleGameOpen, setPuzzleGameOpen] = useState(false);
  const [puzzleImage, setPuzzleImage] = useState<number | null>(null);
  const [puzzleDifficulty, setPuzzleDifficulty] = useState(9);
  const [puzzleTiles, setPuzzleTiles] = useState<number[]>([]);
  const [puzzleMoves, setPuzzleMoves] = useState(0);
  const [puzzleCompleted, setPuzzleCompleted] = useState(false);
  const [puzzleSelected, setPuzzleSelected] = useState<number | null>(null);
  // Imagens do jogo de quebra-cabeça

const responderLogica = (resposta: string) => {
    if (logicAnswered) return;

    setLogicSelected(resposta);
    setLogicAnswered(true);

    if (resposta === logicQuestions[logicQuestion].answer) {
        setLogicScore(prev => prev + 1);
    }
};


const proximaLogica = () => {
    setLogicQuestion(prev => prev + 1);
    setLogicAnswered(false);
    setLogicSelected('');
};
// Objetos do Jogo de Ação
const actionObjects = [
    '⭐', '🪨', '⭐', '🌵', '⭐',
    '🪨', '⭐', '🌵', '⭐', '🪨',
    '⭐', '🌵', '⭐', '🪨', '⭐',
];

// Movimentação do Jogo de Ação
const moverPersonagemAcao = (direcao: 'cima' | 'baixo') => {
    if (actionGameOver) return;

    // Pular avança duas casas; avançar move uma casa.
    const novaPosicao = actionPosition + (direcao === 'cima' ? 2 : 1);

    if (novaPosicao >= actionObjects.length) return;

    if (
        actionObjects[novaPosicao] === '🪨' ||
        actionObjects[novaPosicao] === '🌵'
    ) {
        setActionGameOver(true);
        return;
    }

    setActionPosition(novaPosicao);

    if (
        actionObjects[novaPosicao] === '⭐' &&
        !actionCollected.includes(novaPosicao)
    ) {
        setActionCollected(prev => [...prev, novaPosicao]);
        setActionScore(prev => prev + 10);
    }

    if (novaPosicao === actionObjects.length - 1) {
        setActionGameOver(true);
    }
};

const adventureMap = [
    '🌿', '🌿', '🌳', '🌿', '🌿',
    '🌿', '💎', '🌿', '🌿', '🌿',
    '🌳', '🌿', '💎', '🌿', '🌳',
    '🌿', '🌿', '🌳', '💎', '🌿',
    '🌿', '🌳', '🌿', '💎', '🏁',
];

const moverAventureiro = (direcao: 'cima' | 'baixo' | 'esquerda' | 'direita') => {
    if (adventureCompleted) return;

    const linha = Math.floor(adventurePosition / 5);
    const coluna = adventurePosition % 5;

    let novaLinha = linha;
    let novaColuna = coluna;

    if (direcao === 'cima') novaLinha--;
    if (direcao === 'baixo') novaLinha++;
    if (direcao === 'esquerda') novaColuna--;
    if (direcao === 'direita') novaColuna++;

    if (
        novaLinha < 0 ||
        novaLinha > 4 ||
        novaColuna < 0 ||
        novaColuna > 4
    ) return;

    const novaPosicao = novaLinha * 5 + novaColuna;

    if (adventureMap[novaPosicao] === '🌳') return;

    const tesourosAtualizados =
        adventureMap[novaPosicao] === '💎' &&
        !adventureCollected.includes(novaPosicao)
            ? [...adventureCollected, novaPosicao]
            : adventureCollected;

    if (novaPosicao === 24 && tesourosAtualizados.length < 4) {
        setAdventureMessage(
            `Você ainda precisa encontrar ${4 - tesourosAtualizados.length} tesouro(s)! 💎`
        );
        return;
    }

    setAdventureMessage('');
    setAdventurePosition(novaPosicao);
    setAdventureMoves(prev => prev + 1);

    if (adventureMap[novaPosicao] === '💎') {
        setAdventureCollected(tesourosAtualizados);
    }

    if (novaPosicao === 24 && tesourosAtualizados.length === 4) {
        setAdventureCompleted(true);
    }
};

// Salvar o cadastro do Meu Bebê
const salvarCadastroBebe = async () => {
    const firebaseUser = auth.currentUser;

    if (!firebaseUser || firebaseUser.isAnonymous) {
        setBabyError('Entre em uma conta para salvar o progresso do bebê.');
        return;
    }

    if (!babyNameInput.trim()) {
        setBabyError('Digite o nome do bebê.');
        return;
    }

    setBabyLoading(true);
    setBabyError('');

    try {
        const babyRef = doc(
            db,
            'users',
            firebaseUser.uid,
            'babyGame',
            'profile'
        );

        const babyData = {
            name: babyNameInput.trim(),
            sex: babySexInput,
            createdAt: serverTimestamp()
        };

        await setDoc(babyRef, babyData);

        const savedBaby = await getDoc(babyRef);
        const savedData = savedBaby.data();

        setBabyProfile({
            name: babyNameInput.trim(),
            sex: babySexInput,
            createdAtMs: savedData?.createdAt?.toMillis?.() ?? Date.now()
        });
    } catch (error) {
        console.error('Erro ao salvar cadastro do bebê:', error);
        setBabyError('Não foi possível salvar. Tente novamente.');
    } finally {
        setBabyLoading(false);
    }
};
// Carregar o cadastro do Meu Bebê
const carregarCadastroBebe = async () => {
    const firebaseUser = auth.currentUser;

    if (!firebaseUser || firebaseUser.isAnonymous) {
        setBabyProfile(null);
        return;
    }

    setBabyLoading(true);
    setBabyError('');

    try {
        const babyRef = doc(
            db,
            'users',
            firebaseUser.uid,
            'babyGame',
            'profile'
        );

        const babySnapshot = await getDoc(babyRef);

        if (babySnapshot.exists()) {
        
const data = babySnapshot.data();

const createdAtMs =
    data.createdAt?.toMillis?.() ?? Date.now();

const currentBabyDay = Math.max(
    1,
    1 + Math.floor(
        (Date.now() - createdAtMs) / 86400000
    )
);


setBabyCareTasks(
    data.careDay === babyAgeDays &&
    Array.isArray(data.careTasks)
        ? data.careTasks
        : []
);



setBabyStars(typeof data.stars === 'number' ? data.stars : 0);
setBabyXp(typeof data.xp === 'number' ? data.xp : 0);
setBabyLevel(typeof data.level === 'number' ? data.level : 1);
setBabyOutfit(data.outfit || 'body-azul');

            setBabyProfile({
                name: data.name || '',
                sex: data.sex === 'menina' ? 'menina' : 'menino',
                createdAtMs: createdAtMs
                  
            });

            setBabyNameInput(data.name || '');
            setBabySexInput(
                data.sex === 'menina' ? 'menina' : 'menino'
            );
        } else {
            setBabyProfile(null);
        }
    } catch (error) {
        console.error('Erro ao carregar cadastro do bebê:', error);
        setBabyError('Não foi possível carregar os dados do bebê.');
    } finally {
        setBabyLoading(false);
    }
};



const registrarCuidadoBebe = async (cuidado: string) => {
    const firebaseUser = auth.currentUser;

    if (!firebaseUser || firebaseUser.isAnonymous || !babyProfile) {
        setBabyError('Entre em uma conta para salvar os cuidados.');
        return;
    }

    setBabyCareSaving(true);
    setBabyError('');

    try {
        const token = await firebaseUser.getIdToken();

        const response = await fetch('/api/baby-care/reward', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ cuidado })
        });

        const resultado = await response.json();

        if (!response.ok) {
            throw new Error(
                resultado.error || 'Não foi possível registrar o cuidado.'
            );
        }

        setBabyCareTasks(resultado.tarefasDoDia);
        setBabyStars(resultado.novasEstrelas);
        setBabyXp(resultado.novoTotalXp);
        setBabyLevel(resultado.novoNivel);

        setUser(prev => {
            const updatedUser = {
                ...prev,
                teaBalance: resultado.novoSaldo
            };

            appSessionStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(updatedUser)
            );

            return updatedUser;
        });

    } catch (error) {
        console.error('Erro ao salvar cuidado do bebê:', error);

        setBabyError(
            error instanceof Error
                ? error.message
                : 'Não foi possível salvar este cuidado.'
        );
    } finally {
        setBabyCareSaving(false);
    }
};



// Atualizar o relógio do bebê enquanto o jogo estiver aberto
useEffect(() => {
    if (!babyProfile || !babyGameOpen) return;

    setBabyNow(Date.now());

    const timer = window.setInterval(() => {
        setBabyNow(Date.now());
    }, 60000);

    return () => window.clearInterval(timer);
}, [babyProfile, babyGameOpen]);

// Idade do bebê em dias reais
const babyAgeDays = babyProfile
    ? Math.max(
        1,
        1 + Math.floor(
            (babyNow - babyProfile.createdAtMs) / 86400000
        )
    )
    : 1;

const babyCareDay = babyAgeDays;

const puzzleImages = [
    {
        nome: 'Leãozinho',
        emoji: '🦁',
        src: '/puzzles/leaozinho.jpg'
    },
    {
        nome: 'Elefantinho',
        emoji: '🐘',
        src: '/puzzles/elefantinho.jpg'
    },
    {
        nome: 'Borboleta',
        emoji: '🦋',
        src: '/puzzles/borboleta.jpg'
    },
    {
        nome: 'Trenzinho',
        emoji: '🚂',
        src: '/puzzles/trenzinho.jpg'
    },
    {
        nome: 'Arco-íris',
        emoji: '🌈',
        src: '/puzzles/arco-iris.jpg'
    }
];
const puzzleImagemSelecionada =
    puzzleImage !== null
        ? puzzleImages[puzzleImage]
        : null;

  // Jogo das Emoções
  const [emotionQuestion, setEmotionQuestion] = useState(0);
  const [emotionScore, setEmotionScore] = useState(0);
  const [emotionAnswered, setEmotionAnswered] = useState(false);
  const [emotionSelected, setEmotionSelected] = useState('');

  const emotionQuestions = [
    { emoji: '😊', question: 'Qual emoção este rosto representa?', answer: 'Alegria', options: ['Alegria', 'Tristeza', 'Raiva'] },
    { emoji: '😢', question: 'Qual emoção este rosto representa?', answer: 'Tristeza', options: ['Medo', 'Tristeza', 'Calma'] },
    { emoji: '😡', question: 'Qual emoção este rosto representa?', answer: 'Raiva', options: ['Surpresa', 'Alegria', 'Raiva'] },
    { emoji: '😨', question: 'Qual emoção este rosto representa?', answer: 'Medo', options: ['Medo', 'Calma', 'Alegria'] },
    { emoji: '😲', question: 'Qual emoção este rosto representa?', answer: 'Surpresa', options: ['Tristeza', 'Surpresa', 'Raiva'] },
    { emoji: '😌', question: 'Qual emoção este rosto representa?', answer: 'Calma', options: ['Raiva', 'Medo', 'Calma'] }
  ];
  // Jogo da Memória
  const [memoryCards, setMemoryCards] = useState<string[]>([
    '🐶', '🐱', '🐸', '🦋', '🐶', '🐱',
    '🐸', '🦋', '⭐', '🌈', '⭐', '🌈'
  ]);
  const [memoryFlipped, setMemoryFlipped] = useState<number[]>([]);
  const [memoryMatched, setMemoryMatched] = useState<number[]>([]);
  const [memoryAttempts, setMemoryAttempts] = useState(0);
  const [memoryLocked, setMemoryLocked] = useState(false);

  const [feedTab, setFeedTab] = useState<'all' | 'friends' | 'groups' | 'suggested'>('all');
  const [profileTab, setProfileTab] = useState<'stats' | 'diary' | 'report' | 'followers' | 'following' | 'posts'>('stats');
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
const [followersCount, setFollowersCount] = useState(0);
const [followingCount, setFollowingCount] = useState(0);
useEffect(() => {
  if (!viewingUser?.id) {
    setFollowersCount(0);
    setFollowingCount(0);
    return;
  }

  const followersQuery = query(
    collection(db, "users"),
    where("friends", "array-contains", viewingUser.id)
  );

  const unsubscribeFollowers = onSnapshot(
    followersQuery,
    (snapshot) => {
      setFollowersCount(snapshot.size);
    },
    (error) => {
      console.error("Erro ao acompanhar seguidores:", error);
    }
  );

  const unsubscribeFollowing = onSnapshot(
    doc(db, "users", viewingUser.id),
    (snapshot) => {
      if (snapshot.exists()) {
        const friends = snapshot.data().friends || [];
        setFollowingCount(friends.length);
      } else {
        setFollowingCount(0);
      }
    },
    (error) => {
      console.error("Erro ao acompanhar pessoas seguidas:", error);
    }
  );

  return () => {
    unsubscribeFollowers();
    unsubscribeFollowing();
  };
}, [viewingUser?.id]);


const loginGoogle = async () => {
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);

    console.log("Usuário:", result.user);
    setIsAuthenticated(true);
  } catch (error) {
    console.error("Erro:", error);
  }
};

  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoadingMorePosts, setIsLoadingMorePosts] = useState(false);
  
 // Notifications
const [notifications, setNotifications] = useState<Notification[]>([]);
const [unreadMessages, setUnreadMessages] = useState(0);
  
  // Modals & Features
  const [showAdModal, setShowAdModal] = useState(false);
  const [showDiaryModal, setShowDiaryModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [privacyOptionsRequired, setPrivacyOptionsRequired] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  
  // Settings Sub-Modals
  const [settingsModalType, setSettingsModalType] = useState<'none' | 'profile' | 'frames' | 'security' | 'financial' | 'delete_account' | 'selo_empresa'>('none');
  const [tempUserData, setTempUserData] = useState<User>(CURRENT_USER);
  const [tempPixKey, setTempPixKey] = useState('');
  const [deleteReason, setDeleteReason] = useState('');

  // Security Change Password Flow
  const [securityCodeSent, setSecurityCodeSent] = useState(false);
  const [securityCodeInput, setSecurityCodeInput] = useState('');
  const [isPasswordChangeAllowed, setIsPasswordChangeAllowed] = useState(false);

  // Chat Features
  const [chatInput, setChatInput] = useState('');
  const [showChatPlusMenu, setShowChatPlusMenu] = useState(false);
  const [chatMessages, setChatMessages] = useState<{id: string, text: string, sender: 'me' | 'other'}[]>([
      { id: '1', text: 'Olá! Tudo bem?', sender: 'other' },
      { id: '2', text: 'Oi! Tudo ótimo por aqui.', sender: 'me' }
  ]);
  
  // Data
  const [adPlaylist, setAdPlaylist] = useState<AdItem[]>(INITIAL_ADS);
  const [adRequests, setAdRequests] = useState<AdRequest[]>([]);
  const [pendingVerifications, setPendingVerifications] = useState<EmpresaVerificacao[]>([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [accountDeletionRequests, setAccountDeletionRequests] = useState<any[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
const nativeAdFeedRef = useRef<any>(null);
useEffect(() => {
  if (!isAuthenticated) return;

  const unsubscribe = onSnapshot(collection(db, "posts"), (snapshot) => {
    const postsData: Post[] = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
     postsData.push({
  ...data,
  id: doc.id,
  author: data.author || {
    id: data.authorId || data.userId || 'unknown',
    name: data.userName || 'Usuário',
    avatar: data.userAvatar || 'https://cdn-icons-png.flaticon.com/512/847/847969.png',
    role: 'Autista'
  }
} as Post);
    });

    // Sort posts by createdAt descending
    postsData.sort((a, b) => {
      const timeA = (a as any).createdAt?.toMillis?.() || 0;
      const timeB = (b as any).createdAt?.toMillis?.() || 0;
      return timeB - timeA;
    });

    setPosts(postsData);
  }, (error) => {
    console.error("Erro ao buscar posts:", error);
  });

  return () => unsubscribe();
}, [isAuthenticated]);

// Buscar denúncias de violação para o painel ADM
useEffect(() => {
  if (!isAuthenticated) return;

  const unsubscribe = onSnapshot(
    collection(db, "reportedItems"),
    (snapshot) => {
      const reportsData = snapshot.docs
       .filter((reportDoc) => {
  const data = reportDoc.data();

  return data.source === "violation" &&
         data.status !== "reviewed";
})
        .map((reportDoc) => ({
          ...reportDoc.data(),
          id: reportDoc.id
        } as ReportedItem));

      setReportedItems(reportsData);
    },
    (error) => {
      console.error("Erro ao buscar denúncias de violação:", error);
    }
  );

  return () => unsubscribe();
}, [isAuthenticated]);
const isRemotePostsUpdate = useRef(false);
  const isInitializedRef = useRef(false);
  const [teaPlusAds, setTeaPlusAds] = useState<TeaPlusAd[]>([]);
const activeTeaPlusAds = teaPlusAds.filter(ad =>
  ad.data_expiracao > Date.now()
);
  useEffect(() => {
  if (!isAuthenticated) return;

  const unsubscribe = onSnapshot(
    collection(db, "teaPlusAds"),
    (snapshot) => {
      const adsData: TeaPlusAd[] = [];

      snapshot.forEach((document) => {
        adsData.push({
          id: document.id,
          ...document.data()
        } as TeaPlusAd);
      });

      adsData.sort(
        (a, b) => (b.data_criacao || 0) - (a.data_criacao || 0)
      );

      setTeaPlusAds(adsData);
    },
    (error) => {
      console.error("Erro ao buscar anúncios TEA+:", error);
    }
  );

  return () => unsubscribe();
}, [isAuthenticated]);



// SINCRONIZAR ANÚNCIOS COMUNS DO FIRESTORE
useEffect(() => {
    if (!isAuthenticated) {
    setAdPlaylist([]);
    return;
  }

  const unsubscribe = onSnapshot(
    collection(db, "ads"),
    (snapshot) => {
      const adsData: AdItem[] = [];

      snapshot.forEach((document) => {
        adsData.push({
          id: document.id,
          ...document.data()
        } as AdItem);
      });

      adsData.sort(
        (a, b) => (b.expiration || 0) - (a.expiration || 0)
      );

      setAdPlaylist(adsData);
      setCurrentAdIndex(0);
    },
    (error) => {
      console.error("Erro ao buscar anúncios:", error);
    }
  );

  return () => unsubscribe();
}, [isAuthenticated]);


  const [reportedItems, setReportedItems] = useState<ReportedItem[]>([]);
  const [reportResponses, setReportResponses] = useState<Record<string, string>>({});
  const [user, setUser] = useState<User>(CURRENT_USER);
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [followingList, setFollowingList] = useState<string[]>([]);
  const [groups, setGroups] = useState(INITIAL_GROUPS);

  const updateUserAndPersist = (updatedUser: User, updatePosts: boolean = false) => {
    setUser(updatedUser);
    appSessionStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
    
    if (updatePosts) {
      setPosts(prev => prev.map(post => {
        if (post.author.id === updatedUser.id) {
          return { ...post, author: updatedUser };
        }
        return post;
      }));
    }

    const dbUsersStr = localStorage.getItem(DB_KEY);
    if (dbUsersStr) {
      const dbUsers: User[] = JSON.parse(dbUsersStr);
      const index = dbUsers.findIndex(u => u.id === updatedUser.id);
      if (index !== -1) {
        dbUsers[index] = updatedUser;
        localStorage.setItem(DB_KEY, JSON.stringify(dbUsers));
        setAllUsers(dbUsers);
      }
    }
  };

  // ADM System States
  const [admPinInput, setAdmPinInput] = useState('');
  const [admFormClient, setAdmFormClient] = useState('');
  const [admFormDesc, setAdmFormDesc] = useState('');
  const [admFormLink, setAdmFormLink] = useState('');
  const [admMedia, setAdmMedia] = useState<{type: 'image' | 'video', url: string} | null>(null);

  // Official Profile States
 const [officialProfile, setOfficialProfile] = useState<User>(SYSTEM_USER);
const [officialPostContent, setOfficialPostContent] = useState('');

const [officialPostMedia, setOfficialPostMedia] = useState<{
  type: 'image' | 'video';
  url: string;
  file: File;
} | null>(null);
  // Ad Request User Form States
  const [requestAdName, setRequestAdName] = useState('');
  const [requestAdDesc, setRequestAdDesc] = useState('');
  const [requestAdLink, setRequestAdLink] = useState('');
  const [requestAdMedia, setRequestAdMedia] = useState<{type: 'image' | 'video', url: string} | null>(null);
  const [requestAdStatus, setRequestAdStatus] = useState<'idle' | 'pending' | 'success'>('idle');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  // Forms
  const [diaryContent, setDiaryContent] = useState('');
  const [diaryFor, setDiaryFor] = useState('');
  const [diaryCategory, setDiaryCategory] = useState('');
  const [reportType, setReportType] = useState('');
  const [reportCity, setReportCity] = useState(user.city || '');
  const [reportState, setReportState] = useState(user.state || '');
  const [reportDescription, setReportDescription] = useState('');
  const [reportScope, setReportScope] = useState<'Municipal' | 'Estadual' | 'Federal' | ''>('');
 const [draftMedia, setDraftMedia] = useState<{
  type: 'image' | 'video';
  url: string;
  file?: File;
} | null>(null);
  // Security Flags
  const [securityScan, setSecurityScan] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [revenueCatReady, setRevenueCatReady] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);
  
  // Government Response States
  const [showGovResponseModal, setShowGovResponseModal] = useState(false);
  const [govResponsePostId, setGovResponsePostId] = useState('');
  const [govResponseCnpj, setGovResponseCnpj] = useState('');
  const [govResponseContent, setGovResponseContent] = useState('');
  const [govResponseCity, setGovResponseCity] = useState('');
  const [govResponseState, setGovResponseState] = useState('');
  const [incomingCall, setIncomingCall] = useState<{ from: User, type: 'audio' | 'video' } | null>(null);
  const [callActive, setCallActive] = useState(false);
  const [callType, setCallType] = useState<'audio' | 'video'>('audio');
  const [isCalling, setIsCalling] = useState(false);

  // TEA+ Form States
  const [teaPlusFormTitle, setTeaPlusFormTitle] = useState('');
  const [teaPlusFormCategory, setTeaPlusFormCategory] = useState<any>('Psicólogos');
  const [teaPlusFormType, setTeaPlusFormType] = useState<any>('Profissional');
  const [teaPlusFormDesc, setTeaPlusFormDesc] = useState('');
  const [teaPlusFormMedia, setTeaPlusFormMedia] = useState<{
  type: 'image' | 'video' | 'slide';
  url: string;
  file?: File;
}[]>([]);
  const [teaPlusFormCity, setTeaPlusFormCity] = useState('');
  const [teaPlusFormState, setTeaPlusFormState] = useState('');
  const [teaPlusFormWhatsapp, setTeaPlusFormWhatsapp] = useState('');
  const [teaPlusFormName, setTeaPlusFormName] = useState('');
  const [teaPlusFormEmail, setTeaPlusFormEmail] = useState('');
  const [teaPlusFormCpf, setTeaPlusFormCpf] = useState('');
  const [teaPlusFormPlan, setTeaPlusFormPlan] = useState<any>('basico');
  const [teaPlusTab, setTeaPlusTab] = useState<'all' | 'medical'>('all');

  // Refs
  const admFileRef = useRef<HTMLInputElement>(null);
  const admVideoRef = useRef<HTMLInputElement>(null);
  const requestAdFileRef = useRef<HTMLInputElement>(null);
  const settingsAvatarInputRef = useRef<HTMLInputElement>(null);
  const officialAvatarRef = useRef<HTMLInputElement>(null);
  const officialPostMediaRef = useRef<HTMLInputElement>(null);
  const officialPostVideoRef = useRef<HTMLInputElement>(null);
  const diaryFileRef = useRef<HTMLInputElement>(null);
  const reportFileRef = useRef<HTMLInputElement>(null);
  const isRemoteUpdate = useRef(false);

  const handleStartCall = (type: 'audio' | 'video') => {
    setCallType(type);
    setIsCalling(true);
    socket.emit("call_user", { from: user, type });
  };

  const handleAcceptCall = () => {
    setCallActive(true);
    setIncomingCall(null);
    socket.emit("answer_call", { to: incomingCall?.from.id });
  };

  const handleRejectCall = () => {
    setIncomingCall(null);
    socket.emit("end_call");
  };

  const handleEndCall = () => {
    setCallActive(false);
    setIsCalling(false);
    socket.emit("end_call");
  };

  // --- EFFECTS ---
  useEffect(() => {
    if (isAuthenticated && user) {
      socket.emit("join_user_room", user.id);
    }
    
    socket.on("init_state", (state) => {
      isRemoteUpdate.current = true;
      isInitializedRef.current = true;
      if (state.posts && state.posts.length > 0) {
  isRemotePostsUpdate.current = true;
  setPosts(state.posts);
}
      
      if (state.adRequests && state.adRequests.length > 0) setAdRequests(state.adRequests);
      if (state.teaPlusAds && state.teaPlusAds.length > 0) setTeaPlusAds(state.teaPlusAds);
      if (state.groups && state.groups.length > 0) setGroups(state.groups);
      setTimeout(() => { isRemoteUpdate.current = false; }, 50);
    });

   socket.on("state_update", (data) => {
  isRemoteUpdate.current = true;

  if (data.type === "posts") {
    isRemotePostsUpdate.current = true;
    setPosts(data.payload);
  }

  if (data.type === "adRequests") setAdRequests(data.payload);
  if (data.type === "teaPlusAds") setTeaPlusAds(data.payload);
  if (data.type === "groups") setGroups(data.payload);

  setTimeout(() => {
    isRemoteUpdate.current = false;
  }, 50);
});

    socket.on("online_count", (count) => {
      setOnlineCount(count);
    });

    socket.on("incoming_call", (data) => {
      if (!callActive && !isCalling) {
        setIncomingCall({ from: data.from, type: data.type });
      }
    });

    socket.on("call_accepted", () => {
      setCallActive(true);
      setIsCalling(false);
    });

    socket.on("call_ended", () => {
      setCallActive(false);
      setIsCalling(false);
      setIncomingCall(null);
    });

    socket.emit("set_initial_state", { posts: INITIAL_POSTS, adPlaylist: INITIAL_ADS, adRequests: [], teaPlusAds: [], groups: INITIAL_GROUPS });

    return () => {
      socket.off("init_state");
      socket.off("state_update");
      socket.off("online_count");
      socket.off("incoming_call");
      socket.off("call_accepted");
      socket.off("call_ended");
    };
  }, []);

 
useEffect(() => {
  if (!isRemoteUpdate.current) {
    socket.emit("action", {
      type: "UPDATE_AD_REQUESTS",
      payload: adRequests
    });
  }
}, [adRequests]);

useEffect(() => {
  if (!isRemoteUpdate.current) {
    socket.emit("action", {
      type: "UPDATE_TEA_PLUS_ADS",
      payload: teaPlusAds
    });
  }
}, [teaPlusAds]);

useEffect(() => {
  if (!isRemoteUpdate.current) {
    socket.emit("action", {
      type: "UPDATE_GROUPS",
      payload: groups
    });
  }
}, [groups]);
  

  
useEffect(() => {
  const timer = setTimeout(() => setShowSplash(false), 4000);

  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    console.log("Usuário logado:", firebaseUser);
    console.log("UID DO USUÁRIO:", auth.currentUser?.uid);

    if (firebaseUser) {
      try {
        const token = await firebaseUser.getIdToken();
        socket.auth = { token };
        socket.connect();
        console.log("Socket autenticado pelo Firebase.");
      } catch (error) {
        console.error("Erro ao autenticar Socket:", error);
        socket.disconnect();
      }

      const isAdmin = firebaseUser.email === "rickbatista2014@gmail.com";

      const dbUsersStr = localStorage.getItem(DB_KEY);
      const dbUsers: (User & { password?: string })[] = dbUsersStr
        ? JSON.parse(dbUsersStr)
        : [];

     const localUser = dbUsers.find(u => u.id === firebaseUser.uid);

let foundUser: User | undefined = localUser;

console.log("USUÁRIO ENCONTRADO NO LOCALSTORAGE:", localUser);
console.log("USUÁRIO ENCONTRADO NO FIRESTORE:", foundUser);
      if (!firebaseUser.isAnonymous) {
        try {
       
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));

        if (userDoc.exists()) {
          foundUser = {
            ...localUser,
            ...userDoc.data(),
            id: firebaseUser.uid
          } as User;
        } else {
          console.log("Perfil não encontrado no Firestore:", firebaseUser.uid);
        }

        if (isAdmin) {
          const usersSnapshot = await getDocs(collection(db, "users"));

          const firestoreUsers = usersSnapshot.docs.map(userDoc => ({
            ...userDoc.data(),
            id: userDoc.id
          })) as User[];

          setAllUsers(firestoreUsers);
        }

      } catch (error) {
        console.error("Erro ao buscar usuários no Firestore:", error);
      }
    }

    if (foundUser) {
      try {
        const selos = await buscarSeloAprovado(firebaseUser.uid);

        foundUser = {
          ...foundUser,
          seloEmpresa: selos.seloEmpresa,
          seloUsuario: selos.seloUsuario,
        };
      } catch (error) {
        console.error("Erro ao consultar selo aprovado:", error);
      }

      setUser(foundUser);
      setIsAuthenticated(true);
      appSessionStorage.setItem(STORAGE_KEY, JSON.stringify(foundUser));

    } else if (firebaseUser.isAnonymous) {
      const isGuest = appSessionStorage.getItem("guest") === "true";

      if (isGuest) {
        setIsAuthenticated(true);
      }
    }

  } else {
    socket.disconnect();

    const isGuest = appSessionStorage.getItem("guest") === "true";

    if (isGuest) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
      appSessionStorage.removeItem(STORAGE_KEY);
    }
  }
});

const savedOfficialProfile = localStorage.getItem(OFFICIAL_PROFILE_KEY);

if (savedOfficialProfile) {
  try {
    setOfficialProfile(JSON.parse(savedOfficialProfile));
  } catch (e) {
    console.error("Erro ao recuperar perfil oficial", e);
  }
}

  const dbUsersStr = localStorage.getItem(DB_KEY);

  if (dbUsersStr) {
    try {
      setAllUsers(JSON.parse(dbUsersStr));
    } catch (e) {
      console.error("Erro ao recuperar banco de usuários", e);
    }
  }

  return () => {
    clearTimeout(timer);
    unsubscribe();
  };
}, []);
// REGISTRAR NOTIFICAÇÕES PUSH NO ANDROID
useEffect(() => {
  if (Capacitor.getPlatform() !== "android") return;
  if (!isAuthenticated) return;

  const firebaseUser = auth.currentUser;

  if (
    !firebaseUser ||
    firebaseUser.isAnonymous ||
    firebaseUser.uid !== user.id
  ) return;

  let ativo = true;
  let registrationListener: { remove: () => Promise<void> } | undefined;
  let errorListener: { remove: () => Promise<void> } | undefined;

  const registrarPush = async () => {
    try {
      registrationListener = await PushNotifications.addListener(
        "registration",
        async (token) => {
          if (!ativo) return;

          try {
            const tokenId = btoa(token.value)
              .replace(/\+/g, "-")
              .replace(/\//g, "_")
              .replace(/=+$/g, "");

            await setDoc(
              doc(db, "users", firebaseUser.uid, "pushTokens", tokenId),
              {
                token: token.value,
                platform: "android",
                updatedAt: serverTimestamp()
              },
              { merge: true }
            );

            console.log("Token push registrado com sucesso.");
          } catch (error) {
            console.error("Erro ao salvar token push:", error);
          }
        }
      );

      errorListener = await PushNotifications.addListener(
        "registrationError",
        (error) => {
          console.error("Erro no registro push:", error);
        }
      );

      const permission = await PushNotifications.requestPermissions();

      if (!ativo || permission.receive !== "granted") {
        console.log("Permissão de notificações não concedida.");
        return;
      }

      await PushNotifications.register();

    } catch (error) {
      console.error("Erro ao configurar notificações push:", error);
    }
  };

  registrarPush();

  return () => {
    ativo = false;
    registrationListener?.remove();
    errorListener?.remove();
  };
}, [isAuthenticated, user.id]);

// RECEBER NOTIFICAÇÕES GERAIS EM TEMPO REAL
useEffect(() => {
  const uid = auth.currentUser?.uid;

  if (!isAuthenticated || !uid || auth.currentUser?.isAnonymous) {
    return;
  }

  const notificationsQuery = query(
    collection(db, "notifications"),
    where("userId", "==", uid)
  );

  const unsubscribeNotifications = onSnapshot(
    notificationsQuery,
    (snapshot) => {
      const firestoreNotifications: Notification[] =
        snapshot.docs.map((notificationDoc) => {
          const data = notificationDoc.data();

          const createdAt = data.createdAt?.toDate
            ? data.createdAt.toDate().toLocaleString("pt-BR")
            : "Agora";

          const validTypes = [
            "like",
            "comment",
            "share",
            "system",
            "alert",
            "message"
          ] as const;

          const type = validTypes.includes(data.type)
            ? data.type
            : "system";

          return {
            id: notificationDoc.id,
            type,
            content: data.content || "Você recebeu uma nova notificação.",
            read: data.read === true,
            timestamp: createdAt
          };
        });

      setNotifications((previous) => [
        ...previous.filter(
          (notification) => notification.type === "alert"
        ),
        ...firestoreNotifications
      ]);
    },
    (error) => {
      console.error(
        "Erro ao receber notificações do Firestore:",
        error
      );
    }
  );

  return () => unsubscribeNotifications();
}, [isAuthenticated, user.id]);

  // --- SECRET ADM ACCESS EFFECT ---
  useEffect(() => {
    if (searchQuery === 'foto_cache_2091.tmp') {
      if (user && user.email === 'rickbatista2014@gmail.com') {
        setView(ViewState.ADM_LOGIN);
        setSearchQuery(''); 
        setShowSearch(false);
      }
    }
  }, [searchQuery, user]);

  useEffect(() => {
    if (settingsModalType !== 'none') {
        setTempUserData({...user});
        setSecurityCodeSent(false);
        setSecurityCodeInput('');
        setIsPasswordChangeAllowed(false);
        setDeleteReason('');
    }
  }, [settingsModalType, user]);

  useEffect(() => {
     if (adPlaylist.length > 0) {
         localStorage.setItem(ADS_DB_KEY, JSON.stringify(adPlaylist));
     }
  }, [adPlaylist]);

  useEffect(() => {
     if (adRequests.length > 0 || adRequests.length === 0) { // Update even if empty
         localStorage.setItem(AD_REQUESTS_DB_KEY, JSON.stringify(adRequests));
     }
  }, [adRequests]);

  useEffect(() => {
    const handleScroll = () => {
      if (view !== ViewState.FEED || isLoadingMorePosts) return;
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
        loadMorePosts();
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [view, isLoadingMorePosts, posts]);

  const loadMorePosts = () => {
    setIsLoadingMorePosts(true);
    setTimeout(() => {
      const newMockPosts: Post[] = [];
      setPosts(prev => [...prev, ...newMockPosts]);
      setIsLoadingMorePosts(false);
    }, 1500);
  };

    

  useEffect(() => {
      if (adPlaylist.length > 0 && currentAdIndex >= adPlaylist.length) {
          setCurrentAdIndex(0);
      }
  }, [adPlaylist.length, currentAdIndex]);

 
useEffect(() => {
  if (view === ViewState.ADM_DASHBOARD) {
    // Buscar solicitações de selo
    listarSolicitacoesPendentes()
      .then(setPendingVerifications)
      .catch((error) => {
        console.error("ERRO AO BUSCAR SOLICITAÇÕES DE SELO:", error);
        console.error("CÓDIGO DO ERRO:", error?.code);
        console.error("MENSAGEM:", error?.message);
      });

    // Buscar solicitações de exclusão de conta
    getDocs(collection(db, "accountDeletionRequests"))
      .then((snapshot) => {
        const requests = snapshot.docs.map((requestDoc) => ({
          id: requestDoc.id,
          ...requestDoc.data()
        }));

        setAccountDeletionRequests(requests);
        console.log("SOLICITAÇÕES DE EXCLUSÃO:", requests);
      })
      .catch((error) => {
        console.error("ERRO AO BUSCAR SOLICITAÇÕES DE EXCLUSÃO:", error);
        console.error("CÓDIGO DO ERRO:", error?.code);
        console.error("MENSAGEM:", error?.message);
      });
  }
}, [view]);

  // AVANÇAR ANÚNCIOS AUTOMATICAMENTE A CADA 30 SEGUNDOS
  useEffect(() => {
    if (!adPlaylist || adPlaylist.length <= 1) return;

    const timer = setTimeout(() => {
      setCurrentAdIndex(prev => (prev + 1) % adPlaylist.length);
    }, 30000);

    return () => clearTimeout(timer);
  }, [adPlaylist, currentAdIndex]);
  // --- HANDLERS ---
  const handleApproveVerification = async (req: EmpresaVerificacao) => {
    if (!req.id) return;
    try {
      await aprovarSolicitacaoSelo(req.id, req.userId, req.tipo);
      setPendingVerifications(prev => prev.filter(v => v.id !== req.id));
      window.alert("Selo aprovado com sucesso!");
    } catch (err) {
      console.error(err);
      window.alert("Erro ao aprovar selo.");
    }
  };

  const handleRejectVerification = async (req: EmpresaVerificacao) => {
    if (!req.id) return;
    try {
      await rejeitarSolicitacaoSelo(req.id, req.userId, req.tipo);
      setPendingVerifications(prev => prev.filter(v => v.id !== req.id));
      window.alert("Solicitação rejeitada.");
    } catch (err) {
      console.error(err);
      window.alert("Erro ao rejeitar solicitação.");
    }
  };

  const handleSendSms = () => {
    if (!validatePhone(regPhone)) {
        window.alert("Insira um número válido para enviar o SMS.");
        return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(code);
    window.alert(`[SIMULAÇÃO SMS]\nSeu código de verificação é: ${code}`);
    setShowVerificationInput(true);
  };

  const handleVerifyCode = () => {
      if (inputCode === generatedCode) {
          setIsPhoneVerified(true);
          setShowVerificationInput(false);
          window.alert("Telefone verificado com sucesso!");
      } else {
          window.alert("Código incorreto, tente novamente.");
          setInputCode('');
      }
  };

const handleRecoverPassword = async () => {
  console.log("BOTÃO RECUPERAR FOI CLICADO");

  const emailToRecover = recoverEmail.trim();

  console.log("E-MAIL PARA RECUPERAÇÃO:", emailToRecover);
  console.log("PROJETO FIREBASE:", auth.app.options.projectId);

  if (!emailToRecover) {
    window.alert("Digite seu e-mail cadastrado.");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, emailToRecover);

    window.alert(
      "Se esse e-mail estiver cadastrado, você receberá um link para redefinir sua senha. Verifique também a caixa de spam."
    );

    setRecoverEmail("");
    setAuthMode("login");

  } catch (error: any) {
    console.error("Erro ao recuperar senha:", error);

    window.alert(
      "ERRO FIREBASE: " + error.code + "\n" + error.message
    );
  }
};
  const handleRegister = async () => {
    const cleanName = sanitizeInput(regName);
    
    if (!regDob) {
        window.alert("A data de nascimento é obrigatória.");
        return;
    }
    
    const dobDate = new Date(regDob);
    const today = new Date();
    let age = today.getFullYear() - dobDate.getFullYear();
    const m = today.getMonth() - dobDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dobDate.getDate())) {
        age--;
    }
    
    if (age < 13) {
        window.alert("Você não atende a idade mínima para criar uma conta");
        return;
    }

    if (!regPrivacyAccepted) {
        window.alert("Você deve aceitar a Política de Privacidade para continuar.");
        return;
    }
if (!regCommunityAccepted) {
    window.alert("Você deve aceitar as Regras da Comunidade e o Aviso Legal para continuar.");
    return;
}
    if (regMethod === 'email') {
        if (!validateEmail(regEmail)) {
            window.alert("Insira um email válido.");
            return;
        }
    } else {
        if (!validatePhone(regPhone)) {
            window.alert("Insira um telefone válido (apenas números, DDD + Número).");
            return;
        }
        if (!isPhoneVerified) {
            window.alert("Você precisa verificar seu número de telefone via SMS antes de continuar.");
            return;
        }
    }
    if (!validateStrongPassword(regPass)) {
        window.alert("Sua senha é fraca. Ela deve ter pelo menos 6 caracteres e incluir um número ou caractere especial.");
        return;
    }
    
    if (cleanName) {
      try {
        let firebaseUser;
        if (regMethod === 'email') {
          
          const userCredential = await createUserWithEmailAndPassword(auth, regEmail, regPass);
          firebaseUser = userCredential.user;
        } else {
          // For phone registration, we'll just use a mock email for Firebase Auth since we don't have phone auth setup
          const mockEmail = `${regPhone}@conexaotea.app`;
           
          const userCredential = await createUserWithEmailAndPassword(auth, mockEmail, regPass);
          firebaseUser = userCredential.user;
        }

        const dbUsersStr = localStorage.getItem(DB_KEY);
        const dbUsers: (User & {password: string})[] = dbUsersStr ? JSON.parse(dbUsersStr) : [];

        const defaultAvatar = 'https://cdn-icons-png.flaticon.com/512/847/847969.png';
        const newUser = {
            ...CURRENT_USER, 
            id: firebaseUser.uid,
            name: cleanName,
            avatar: defaultAvatar,
            email: regMethod === 'email' ? regEmail : '',
            phone: regMethod === 'phone' ? regPhone : '',
            password: regPass,
            phoneVerified: regMethod === 'phone' ? true : false
        };
        dbUsers.push(newUser);
        localStorage.setItem(DB_KEY, JSON.stringify(dbUsers));
        setAllUsers(dbUsers);
        setUser(newUser);
        setIsAuthenticated(true);
        appSessionStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
        window.alert("Conta criada com sucesso!");
        setView(ViewState.FEED);
      } catch (error: any) {
        if (error.code === 'auth/email-already-in-use') {
          window.alert("Este email já está em uso.");
        } else {
          window.alert("Erro ao criar conta: " + error.message);
        }
      }
    } else {
      window.alert("Preencha todos os campos corretamente.");
    }
  };

  const handleLogout = async () => {
      try {
        await signOut(auth);
        
      } catch (error) {
        console.error("Erro ao deslogar do Firebase:", error);
      }
     appSessionStorage.removeItem(STORAGE_KEY);
appSessionStorage.removeItem("guest");
      setIsAuthenticated(false);
      setAuthMode('login');
      setLoginIdentifier('');
      setLoginPass('');
      setView(ViewState.FEED);
  };

  const handleLogin = async () => {
    const identifier = String(sanitizeInput(loginIdentifier) ?? "").trim();
    console.log("E-mail digitado no login:", identifier);

    if (!validateEmail(identifier)) {
      window.alert("Por favor, insira um email válido para login.");
      return;
    }

    if (!loginPass) {
      window.alert("Por favor, insira sua senha.");
      return;
    }

    try {
    const persistence = Capacitor.isNativePlatform()
  ? indexedDBLocalPersistence
  : browserLocalPersistence;

await setPersistence(auth, persistence);

      const userCredential = await signInWithEmailAndPassword(
        auth,
        identifier.trim(),
        loginPass
      );

      const firebaseUser = userCredential.user;

      console.log("EMAIL:", firebaseUser.email);
      console.log("UID:", firebaseUser.uid);

      const dbUsersStr = localStorage.getItem(DB_KEY);

      const dbUsers: (User & { password?: string })[] =
        dbUsersStr ? JSON.parse(dbUsersStr) : [];

      let foundUser = dbUsers.find(
        u => u.id === firebaseUser.uid
      );

      if (!foundUser) {
        foundUser = {
          ...CURRENT_USER,
          id: firebaseUser.uid,
          name: firebaseUser.displayName || identifier.split("@")[0],
          email: identifier.trim(),
          avatar:
            firebaseUser.photoURL ||
            "https://cdn-icons-png.flaticon.com/512/847/847969.png"
        };
        dbUsers.push(foundUser);
      }

      const safeDbUsers = dbUsers.map(({ password, ...item }) => item);
      const { password, ...safeUser } = foundUser;

      localStorage.setItem(DB_KEY, JSON.stringify(safeDbUsers));
      appSessionStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser));

      setAllUsers(safeDbUsers);
      setUser(safeUser);
      setIsAuthenticated(true);
      setSecurityScan(true);

      console.log("PERFIL CARREGADO:", safeUser);

      setTimeout(() => setSecurityScan(false), 2000);

    } catch (error: any) {
      console.error("ERRO NO LOGIN:", error);

      if (
        error.code === "auth/user-not-found" ||
        error.code === "auth/invalid-credential"
      ) {
        window.alert("Usuário não encontrado ou senha incorreta.");
      } else {
        window.alert("Erro ao fazer login: " + error.message);
      }
    }
  };







  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (settingsModalType === 'profile') {
          setTempUserData(prev => ({ ...prev, avatar: base64String }));
        } else {
          const updatedUser = { ...user, avatar: base64String };
          updateUserAndPersist(updatedUser, true);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdmLogin = () => {
      if (admPinInput === ADM_PIN) {
          setView(ViewState.ADM_DASHBOARD);
          setAdmPinInput('');
      } else {
          window.alert("PIN Inválido!");
      }
  };

  const handleAdmMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const type = file.type.startsWith('video') ? 'video' : 'image';
        setAdmMedia({ type, url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdmPublish = async () => {
      if (!admMedia) {
          window.alert("É necessário carregar uma imagem ou vídeo.");
          return;
      }
      if (!admFormClient) {
          window.alert("Nome do cliente é obrigatório.");
          return;
      }
      
      const newAd: AdItem = {
          id: `adm_${Date.now()}`,
          type: admMedia.type,
          url: admMedia.url,
          expiration: Date.now() + (30 * 24 * 60 * 60 * 1000), 
          clientName: admFormClient,
          description: admFormDesc,
          link: admFormLink || undefined
      };

      setAdPlaylist(prev => [newAd, ...prev]);
      setCurrentAdIndex(0);
      window.alert("Anúncio publicado com sucesso!");
      setAdmMedia(null);
      setAdmFormClient('');
      setAdmFormDesc('');
      setAdmFormLink('');
  };
const handleAdmDelete = async (id: string) => {
    if (window.confirm("Tem certeza que deseja apagar este anúncio?")) {
        try {
            await deleteDoc(doc(db, "ads", id));

            setAdPlaylist(prev => prev.filter(ad => ad.id !== id));

            window.alert("Anúncio removido para todos os usuários!");
        } catch (error) {
            console.error("Erro ao excluir anúncio:", error);
            window.alert("Não foi possível excluir o anúncio.");
        }
    }
};

const handleOfficialAvatarSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  try {
    const imageUrl = await uploadImageToCloudinary(file);
    console.log("FOTO OFICIAL RECEBIDA:", imageUrl);

    const newProfile = {
      ...officialProfile,
      avatar: imageUrl
    };

    setOfficialProfile(newProfile);
    localStorage.setItem(OFFICIAL_PROFILE_KEY, JSON.stringify(newProfile));

  } catch (error) {
    console.error("Erro ao enviar foto oficial:", error);
    alert("Não foi possível enviar a foto. Tente novamente.");
  }
};


  const handleOfficialPostMediaSelect = (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const file = e.target.files?.[0];

  if (!file) return;

  const type = file.type.startsWith('video/') ? 'video' : 'image';

  if (type === 'video') {
    setOfficialPostMedia({
      type: 'video',
      url: URL.createObjectURL(file),
      file
    });

    return;
  }

  const reader = new FileReader();

  reader.onloadend = () => {
    setOfficialPostMedia({
      type: 'image',
      url: reader.result as string,
      file
    });
  };

  reader.readAsDataURL(file);
};

  
const handleOfficialPublish = async () => {
  if (!officialPostContent.trim() && !officialPostMedia) {
    window.alert("Escreva algo ou adicione uma mídia.");
    return;
  }

  
try {
  let officialImageUrl = "";
  let officialVideoUrl = "";

  if (officialPostMedia?.type === "image" && officialPostMedia.file) {
  officialImageUrl = await uploadImageToCloudinary(
    officialPostMedia.file
  );
}

  if (officialPostMedia?.type === "video" && officialPostMedia.file) {
    officialVideoUrl = await uploadImageToCloudinary(
      officialPostMedia.file
    );
  }

 const newPost = {
  author: {
    id: "sys",
    name: "Conexão TEA Oficial",
    avatar: officialProfile.avatar,
    role: "Profissional",
    isVerified: true,
    seloUsuario: true
  },
  authorId: auth.currentUser?.uid,
  userId: auth.currentUser?.uid,
  userName: officialProfile.name,
  content: officialPostContent.trim(),
  image: officialImageUrl,
  video: officialVideoUrl,
  likes: 0,
  likedBy: [],
  shares: 0,
  comments: [],
  timestamp: new Date().toLocaleString(),
  createdAt: serverTimestamp(),
  tags: ["oficial", "conexaotea"],
  type: "regular"
};

  const docRef = await addDoc(collection(db, "posts"), newPost);

  const savedPost = {
    ...newPost,
    id: docRef.id
  } as Post;

  setPosts(prev => [savedPost, ...prev]);

  setOfficialPostContent("");
  setOfficialPostMedia(null);

  window.alert("Publicação enviada para o Feed com sucesso!");

} catch (error) {
  console.error("Erro ao publicar no Feed:", error);
  window.alert("Não foi possível publicar no Feed. Verifique o console.");
}
};

  const handleGovResponseSubmit = () => {
    if (!govResponseCnpj || !govResponseContent || !govResponseCity || !govResponseState) {
      window.alert("Por favor, preencha todos os campos.");
      return;
    }

    const response: GovernmentResponse = {
      id: `gov_${Date.now()}`,
      cnpj: govResponseCnpj,
      content: govResponseContent,
      city: govResponseCity,
      state: govResponseState,
      timestamp: new Date().toISOString(),
      status: 'pending'
    };

    setPosts(prev => prev.map(p => {
      if (p.id === govResponsePostId) {
        return { ...p, governmentResponse: response };
      }
      return p;
    }));
    
    setShowGovResponseModal(false);
    setGovResponseCnpj('');
    setGovResponseContent('');
    setGovResponseCity('');
    setGovResponseState('');
    window.alert("Sua resposta foi enviada para aprovação do ADM.");
  };

  const handleApproveGovResponse = (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId && p.governmentResponse) {
        return { ...p, governmentResponse: { ...p.governmentResponse, status: 'approved' } };
      }
      return p;
    }));
    window.alert("Resposta do governo aprovada!");
  };

  const handleRejectGovResponse = (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const { governmentResponse, ...rest } = p;
        return rest;
      }
      return p;
    }));
    window.alert("Resposta do governo rejeitada.");
  };

  // --- AD REQUEST HANDLERS (USER) ---
  const handleRequestAdMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if(file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const type = file.type.startsWith('video') ? 'video' : 'image';
              setRequestAdMedia({ type, url: reader.result as string });
          };
          reader.readAsDataURL(file);
      }
  };

 
const handleSubmitAdRequest = async () => {
  if (!requestAdName.trim() || !requestAdDesc.trim() || !requestAdMedia) {
    window.alert("Por favor, preencha todos os campos obrigatórios.");
    return;
  }

  const currentUser = auth.currentUser;

  if (!currentUser) {
    window.alert("Você precisa estar conectado para publicar um anúncio.");
    return;
  }

  if (!selectedPlanId) {
    window.alert("Selecione um plano antes de publicar.");
    return;
  }

  try {
   
const now = Date.now();

// Duração de cada plano contratado
let durationMs = 1 * 24 * 60 * 60 * 1000;

if (selectedPlanId === "destaque_outdoor_1_dia") {
  durationMs = 1 * 24 * 60 * 60 * 1000;

} else if (selectedPlanId === "	destaque_outdoor_2_dias") {
  durationMs = 2 * 24 * 60 * 60 * 1000;

} else if (selectedPlanId === "	destaque_outdoor_3_dias") {
  durationMs = 15 * 24 * 60 * 60 * 1000;

} else if (selectedPlanId === "	destaque_outdoor_5_dias") {
  durationMs = 30 * 24 * 60 * 60 * 1000;
}


    // Converter a mídia selecionada em arquivo
    const mediaResponse = await fetch(requestAdMedia.url);
    const mediaBlob = await mediaResponse.blob();
console.log("TIPO DA MÍDIA:", mediaBlob.type);
    const extension =
      requestAdMedia.type === "video"
        ? (mediaBlob.type.split("/")[1] || "mp4")
        : (mediaBlob.type.split("/")[1] || "jpg");

   // Enviar imagem ou vídeo para o Cloudinary
const mediaFile = new File(
  [mediaBlob],
  `${now}.${extension}`,
  { type: mediaBlob.type }
);

const mediaUrl = await uploadImageToCloudinary(mediaFile);

    // Salvar anúncio na coleção pública do Firestore
    const adData = {
      type: requestAdMedia.type,
      url: mediaUrl,
      expiration: now + durationMs,
      clientName: requestAdName.trim(),
      description: requestAdDesc.trim(),
      link: requestAdLink.trim() || "",
      paymentNotes: `Plano selecionado: ${selectedPlanId}`,
      ownerId: currentUser.uid,
      status: "active",
      createdAt: serverTimestamp()
    };

    const savedAd = await addDoc(collection(db, "ads"), adData);

    // Atualizar a lista local
    const newAd: AdItem = {
      id: savedAd.id,
      type: requestAdMedia.type,
      url: mediaUrl,
      expiration: now + durationMs,
      clientName: requestAdName.trim(),
      description: requestAdDesc.trim(),
      link: requestAdLink.trim() || undefined,
      paymentNotes: `Plano selecionado: ${selectedPlanId}`
    };

    try {
    const { id, ...adData } = newAd;

    const savedAd = await addDoc(collection(db, "ads"), {
        ...adData,
        ownerId: auth.currentUser?.uid || "",
        status: "active",
        createdAt: serverTimestamp()
    });
console.log("ANÚNCIO ADM SALVO NO FIRESTORE:", savedAd.id);
    setAdPlaylist(prev => [
        { ...newAd, id: savedAd.id },
        ...prev
    ]);

} catch (error) {
    console.error("Erro ao publicar anúncio gratuito:", error);
    window.alert("Não foi possível publicar o anúncio. Tente novamente.");
    return;
}

    window.alert("Anúncio enviado e salvo na nuvem com sucesso!");

    setView(ViewState.FEED);

    // Limpar formulário
    setRequestAdName("");
    setRequestAdDesc("");
    setRequestAdLink("");
    setRequestAdMedia(null);
    setSelectedPlanId(null);

  } catch (error) {
    console.error("Erro ao publicar anúncio:", error);

    window.alert(
      "Não foi possível publicar o anúncio. Verifique sua conexão e as permissões do Firebase Storage e Firestore."
    );
  }
};



  // --- AD REQUEST HANDLERS (ADM) ---
  const handleApproveRequest = async (request: AdRequest) => {
    try {
      const newAd = {
        type: request.mediaType,
        url: request.mediaUrl,
        expiration: Date.now() + (30 * 24 * 60 * 60 * 1000),
        clientName: request.userName,
        description: request.description,
        paymentNotes: "Aprovado via Sistema de Pedidos",
        ownerId: auth.currentUser?.uid || "",
        status: "active",
        createdAt: serverTimestamp()
      };

      // Salvar anúncio no Firebase Firestore
      const savedAd = await addDoc(collection(db, "ads"), newAd);

      // Atualizar lista local com o ID real do Firebase
      setAdPlaylist(prev => [
        { ...newAd, id: savedAd.id } as AdItem,
        ...prev
      ]);

      // Remover pedido da lista
      setAdRequests(prev =>
        prev.filter(r => r.id !== request.id)
      );

      window.alert("Anúncio aprovado e salvo no Firebase!");

    } catch (error) {
      console.error("Erro ao aprovar anúncio:", error);
      window.alert("Erro ao salvar anúncio no Firebase.");
    }
  };

  const handleRejectRequest = (id: string) => {
    if (window.confirm("Rejeitar e apagar este pedido?")) {
      setAdRequests(prev => prev.filter(r => r.id !== id));
    }
  };

  const handleSOS = () => {
    if (window.confirm("Você quer acionar o botão de Pânico/SOS? Isso criará um alerta no feed.")) {
      const newPost: Post = {
        id: Date.now().toString(),
        author: user,
        content: "🚨 PEDIDO DE AJUDA / SOS 🚨\nPreciso de suporte imediato da comunidade.",
        type: 'regular',
        likes: 0,
        shares: 0,
        comments: [],
        timestamp: new Date().toLocaleString(),
        tags: ['SOS', 'URGENTE']
      };

      setPosts(prev => [newPost, ...prev]);
      window.alert("Alerta enviado!");
    }
  };


  
const handleGooglePlayPurchase = async (
  productId: string,
  price: number
): Promise<boolean> => {
  if (Capacitor.getPlatform() !== "android") {
    window.alert("As compras estão disponíveis somente no aplicativo Android.");
    return false;
  }

  if (!revenueCatReady) {
    window.alert("O sistema de compras ainda está carregando. Tente novamente em instantes.");
    return false;
  }

  setIsPurchasing(true);

  try {
    console.log(
      `Buscando produto no RevenueCat: ${productId} - R$ ${price.toFixed(2)}`
    );

    const { products } = await Purchases.getProducts({
      productIdentifiers: [productId],
      type: PRODUCT_CATEGORY.NON_SUBSCRIPTION,
    });
console.log("PRODUTOS RETORNADOS PELO REVENUECAT:", products);
    const product = products.find(
      item => item.identifier === productId
    );

    if (!product) {
      console.error("Produto não encontrado no RevenueCat:", productId);
      window.alert("Este produto não está disponível para compra no momento.");
      return false;
    }

    console.log("Produto encontrado:", product);

    const result = await Purchases.purchaseStoreProduct({
      product,
    });

    if (result.productIdentifier !== productId) {
      console.error("Produto retornado diferente do solicitado:", result);
      window.alert("Não foi possível confirmar o produto comprado.");
      return false;
    }

    console.log("Compra confirmada pelo RevenueCat:", result);

    setPurchaseSuccess(true);
    setSelectedPlanId(productId);

    window.alert("Compra realizada com sucesso pelo Google Play!");

    // Redireciona para o formulário dos anúncios Outdoor
    const outdoorProducts = [
      "destaque_outdoor_1_dia",
      "destaque_outdoor_2_dias",
      "destaque_outdoor_3_dias",
      "destaque_outdoor_5_dias",
    ];

    if (outdoorProducts.includes(productId)) {
      setView(ViewState.AD_REQUEST);
    }

    return true;

  } catch (error) {
    console.error("Erro na compra pelo RevenueCat:", error);
    window.alert(
      "Compra não concluída. Se você cancelou ou ocorreu um erro, nenhum benefício foi liberado."
    );
    return false;

  } finally {
    setIsPurchasing(false);
    setTimeout(() => setPurchaseSuccess(false), 3000);
  }
};

  const handleGooglePlaySubscription = async (
  productId: string,
  price: number
): Promise<boolean> => {
  if (Capacitor.getPlatform() !== "android") {
    window.alert("As assinaturas estão disponíveis somente no aplicativo Android.");
    return false;
  }

  if (!revenueCatReady) {
    window.alert("O sistema de compras ainda está carregando. Tente novamente.");
    return false;
  }

  setIsPurchasing(true);

  try {
    const { products } = await Purchases.getProducts({
      productIdentifiers: [productId],
      type: PRODUCT_CATEGORY.SUBSCRIPTION,
    });
console.log("PRODUTOS DE ASSINATURA RETORNADOS:", products);
    const product = products.find(
      item => item.identifier === productId
    );

    if (!product) {
      window.alert("Assinatura não encontrada no Google Play.");
      return false;
    }

    const result = await Purchases.purchaseStoreProduct({
      product,
    });

    if (result.productIdentifier !== productId) {
      window.alert("Não foi possível confirmar a assinatura.");
      return false;
    }

    console.log("Assinatura confirmada:", result);

    setPurchaseSuccess(true);
    setSelectedPlanId(productId);

    window.alert("Assinatura realizada com sucesso!");

    return true;

  } catch (error) {
    console.error("Erro na assinatura:", error);
    window.alert("Assinatura não concluída. Nenhum benefício foi liberado.");
    return false;

  } finally {
    setIsPurchasing(false);
    setTimeout(() => setPurchaseSuccess(false), 3000);
  }
}; 

  const handlePixKeyPurchase = async () => {
    if (!tempPixKey.trim()) {
      window.alert("Por favor, insira uma chave Pix válida.");
      return;
    }

    const success = await handleGooglePlayPurchase('taxa_chave_pix', 29.99);
    if (success) {
      const updatedUser = { ...user, pixKey: tempPixKey };
      updateUserAndPersist(updatedUser);
      setTempUserData(updatedUser);
      setSettingsModalType('none');
      window.alert("Chave Pix cadastrada com sucesso!");
    }
  };

 
const handleBuyFrame = async (frameId: string) => {
  try {
    // No navegador do PC, não permitir desbloqueio.
    if (!Capacitor.isNativePlatform()) {
      window.alert(
        "Para desbloquear esta moldura, acesse o Conexão TEA pelo aplicativo Android e assista ao anúncio."
      );
      return;
    }

    if (!user?.id) {
      window.alert("Faça login para desbloquear a moldura.");
      return;
    }

    // Preparar anúncio recompensado
    await AdMob.prepareRewardVideoAd({
      adId: "ca-app-pub-5168454296961192/1736851867",
      isTesting: false,
    });

    // Aguardar a recompensa real do AdMob
    const reward = await AdMob.showRewardVideoAd();

    // Não liberar se não houver recompensa válida
    if (
      !reward ||
      !reward.type ||
      Number(reward.amount) <= 0
    ) {
      window.alert(
        "Você ainda não recebeu a recompensa. Assista ao anúncio para desbloquear a moldura."
      );
      return;
    }

    // Registrar a moldura desbloqueada
    const updatedOwnedFrames = user.ownedFrames?.includes(frameId)
      ? user.ownedFrames
      : [...(user.ownedFrames || []), frameId];

    const updatedUser = {
      ...user,
      ownedFrames: updatedOwnedFrames,
      avatarFrame: frameId,
    };

    updateUserAndPersist(updatedUser, true);

    window.alert(
      `Moldura "${frameId}" desbloqueada e aplicada com sucesso!`
    );

  } catch (error) {
    console.error("Erro no anúncio recompensado:", error);

    window.alert(
      "Não foi possível concluir o anúncio. Tente novamente."
    );
  }
};


  const handleSelectFrame = (frameId: string) => {
    const updatedUser = { ...user, avatarFrame: frameId };
    updateUserAndPersist(updatedUser, true);
  };

  const handleTeaPlusSubmit = async () => {
    if (!teaPlusFormTitle || !teaPlusFormDesc || !teaPlusFormCity || !teaPlusFormState || !teaPlusFormWhatsapp || !teaPlusFormName || !teaPlusFormEmail || !teaPlusFormCpf) {
      window.alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    let price = 19.99;
let productId = 'anuncio_basico_tea_30dias';

if (teaPlusFormPlan === 'destaque') {
  price = 39.99;
  productId = 'anuncio_basico_30_dias';
}

if (teaPlusFormPlan === 'premium') {
  price = 59.99;
  productId = 'anuncio_premium_30_dias';
}

const success = await handleGooglePlayPurchase(productId, price);
    if (success) {
      const newAd: TeaPlusAd = {
        id: `tpad_${Date.now()}`,
        userId: user.id,
        titulo: teaPlusFormTitle,
        descricao: teaPlusFormDesc,
        categoria: teaPlusFormCategory,
        tipo: teaPlusFormType,
        cidade: teaPlusFormCity,
        estado: teaPlusFormState,
        whatsapp: teaPlusFormWhatsapp,
        nome: teaPlusFormName,
        email: teaPlusFormEmail,
        cpf_cnpj: teaPlusFormCpf,
        fotos: await Promise.all(
  teaPlusFormMedia.map(async (media) => {
    if (media.file) {
      return await uploadImageToCloudinary(media.file);
    }

    return media.url;
  })
),
        data_criacao: Date.now(),
        data_expiracao: Date.now() + 30 * 24 * 60 * 60 * 1000,
        status: 'ativo',
        plano: teaPlusFormPlan
      };

      const savedAd = await addDoc(collection(db, "teaPlusAds"), {
  userId: newAd.userId,
  titulo: newAd.titulo,
  descricao: newAd.descricao,
  categoria: newAd.categoria,
  tipo: newAd.tipo,
  cidade: newAd.cidade,
  estado: newAd.estado,
  whatsapp: newAd.whatsapp,
  nome: newAd.nome,
  fotos: newAd.fotos,
  data_criacao: newAd.data_criacao,
  data_expiracao: newAd.data_expiracao,
  status: newAd.status,
  plano: newAd.plano
});

setTeaPlusAds(prev => [
  { ...newAd, id: savedAd.id },
  ...prev
]);
      window.alert("Anúncio publicado com sucesso no TEA+!");
      setView(ViewState.TEA_PLUS);
      // Reset form
      setTeaPlusFormTitle('');
      setTeaPlusFormDesc('');
      setTeaPlusFormCity('');
      setTeaPlusFormState('');
      setTeaPlusFormWhatsapp('');
      setTeaPlusFormName('');
      setTeaPlusFormEmail('');
      setTeaPlusFormCpf('');
      setTeaPlusFormMedia([]);
      setTeaPlusFormPlan('basico');
    }
  };

  const closeDiaryModal = () => {
    setShowDiaryModal(false);
    setDraftMedia(null);
    setDiaryContent('');
    setDiaryCategory('');
  };

  const closeReportModal = () => {
    setShowReportModal(false);
    setDraftMedia(null);
    setReportDescription('');
    setReportType('');
    setReportCity('');
    setReportState('');
  };

const handleDiarySubmit = async () => {
  const cleanContent = sanitizeInput(diaryContent);

  if (!cleanContent && !draftMedia) return;

  try {

    const firebaseUid = auth.currentUser?.uid;

if (!firebaseUid) {
  throw new Error("Usuário não está autenticado.");
}
    const author =
      view === ViewState.ADM_DASHBOARD
        ? officialProfile
        : user;

    if (!author?.id) {
      window.alert("Você precisa estar conectado para publicar.");
      return;
    }
let diaryImageUrl: string | null = null;
let diaryVideoUrl: string | null = null;

if (draftMedia?.file) {
  const mediaUrl = await uploadImageToCloudinary(
    draftMedia.file
  );
console.log("UPLOAD CLOUDINARY:", mediaUrl);
  if (draftMedia.type === "image") {
    diaryImageUrl = mediaUrl;
  } else if (draftMedia.type === "video") {
    diaryVideoUrl = mediaUrl;
  }
}
    console.log("VERIFICAÇÃO DA MÍDIA DO DIÁRIO:", {
  tipo: draftMedia?.type,
  temArquivo: !!draftMedia?.file,
  imagem: diaryImageUrl,
  video: diaryVideoUrl
});
   
const newPost = {
  author,
  authorId: firebaseUid,
  userId: firebaseUid,
  userName: author.name,
  content: cleanContent,
  type: "diary" as const,
  diaryFor: diaryFor || author.name,
  diaryCategory: diaryCategory || null,
  diaryPage:
    posts.filter(
      p => p.type === "diary" && p.author?.id === firebaseUid
    ).length + 1,
  image: diaryImageUrl,
  video: diaryVideoUrl,
  timestamp: `Escrito em: ${new Date().toLocaleString()}`,
  createdAt: serverTimestamp(),
  likes: 0,
  shares: 0,
  comments: [],
  tags: []
};

    // Salva a postagem no Firebase Firestore
    console.log("DADOS DO DIÁRIO:", newPost);
    const docRef = await addDoc(collection(db, "posts"), newPost);

    // Atualiza a lista local com o ID real do Firebase
    const savedPost = {
      ...newPost,
      id: docRef.id
    } as Post;

    setPosts(prev => [savedPost, ...prev]);

    // Atualiza a contagem de postagens do usuário
    const updatedUser = {
      ...user,
      postsCount: (user.postsCount || 0) + 1
    };

    updateUserAndPersist(updatedUser);

    closeDiaryModal();

    window.alert("Página do diário salva com sucesso!");
  } catch (error) {
    console.error("Erro ao salvar página do diário no Firebase:", error);
    window.alert(
      "Erro ao salvar a página. Verifique as regras do Firebase e o console."
    );
  }
};


const handleReportSubmit = async () => {
  const cleanDescription = sanitizeInput(reportDescription);

  if (!cleanDescription && !draftMedia) return;

  try {
    const author =
      view === ViewState.ADM_DASHBOARD ? officialProfile : user;

   let imageUrl: string | null = null;
let videoUrl: string | null = null;

if (draftMedia?.file) {
  const mediaUrl = await uploadImageToCloudinary(
    draftMedia.file
  );

  if (draftMedia.type === "image") {
    imageUrl = mediaUrl;
  } else if (draftMedia.type === "video") {
    videoUrl = mediaUrl;
  }
}

const currentUid = auth.currentUser?.uid;

if (!currentUid) {
  window.alert("Você precisa estar autenticado para publicar.");
  return;
}

const postData = {
  author,
  authorId: currentUid,
  userId: currentUid,
      userName: author.name,
      content: cleanDescription,
      type: "report",
      reportType,
      reportLocation: `${reportCity} - ${reportState}`,
      reportScope: reportScope as "Municipal" | "Estadual" | "Federal",
      image: imageUrl,
      video: videoUrl,
      timestamp: new Date().toLocaleString(),
      createdAt: serverTimestamp(),
      likes: 0,
      likedBy: [],
      shares: 0,
      comments: [],
      tags: []
    };

    const postRef = await addDoc(collection(db, "posts"), postData);

    console.log("Denúncia salva em posts:", postRef.id);

    const savedPost = {
      ...postData,
      id: postRef.id
    } as Post;

    const reportData = {
      type: "post",
      targetId: postRef.id,
      targetData: savedPost,
      reason: `Denúncia Pública: ${reportType} em ${reportCity} - ${reportState} (${reportScope})`,
      reporterId: currentUid,
      timestamp: new Date().toISOString(),
      createdAt: serverTimestamp()
    };

    await addDoc(collection(db, "reportedItems"), reportData);

    setPosts(prev => [savedPost, ...prev]);

    const updatedUser = {
      ...user,
      postsCount: (user.postsCount || 0) + 1
    };

    updateUserAndPersist(updatedUser);

    closeReportModal();

    window.alert("Denúncia publicada e enviada para análise do administrador.");

  } catch (error) {
    console.error("Erro ao publicar denúncia:", error);
    window.alert("Não foi possível publicar. Verifique o Firebase e as regras de acesso.");
  }
};
 const handleMediaSelect = (
  e: React.ChangeEvent<HTMLInputElement>,
  type: 'image' | 'video'
) => {
  const file = e.target.files?.[0];

  if (!file) return;

  if (type === 'video') {
    const previewUrl = URL.createObjectURL(file);

    setDraftMedia({
      type: 'video',
      url: previewUrl,
      file: file
    });

    return;
  }

  const reader = new FileReader();

  reader.onloadend = () => {
    setDraftMedia({
      type: 'image',
      url: reader.result as string,
      file: file
    });
  };

  reader.readAsDataURL(file);
};


const handleLike = async (postId: string) => {
  try {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const likedBy = Array.isArray(post.likedBy) ? post.likedBy : [];
    const alreadyLiked = likedBy.includes(user.id);

    await updateDoc(doc(db, "posts", postId), {
      likes: Math.max(0, (post.likes || 0) + (alreadyLiked ? -1 : 1)),
      likedBy: alreadyLiked
        ? arrayRemove(user.id)
        : arrayUnion(user.id)
    });

    // Notificar o autor somente quando receber uma nova curtida
    if (!alreadyLiked && post.author?.id && post.author.id !== user.id) {
      try {
        await addDoc(collection(db, "notifications"), {
          userId: post.author.id,
          senderId: user.id,
          senderName: user.name,
          type: "like",
          content: `${user.name} curtiu sua publicação.`,
          read: false,
          createdAt: serverTimestamp()
        });
      } catch (notificationError) {
        console.error("Erro ao criar notificação de curtida:", notificationError);
      }
    }

  } catch (error) {
    console.error("Erro ao atualizar curtida:", error);
    window.alert("Não foi possível registrar a curtida.");
  }
};

  
const handleComment = async (postId: string, text: string) => {
  const cleanText = sanitizeInput(text);
  if (!cleanText) return;

  try {
    const newComment = {
      id: `${Date.now()}_${user.id}`,
      author: user,
      content: cleanText,
      timestamp: new Date().toLocaleString()
    };

    await updateDoc(doc(db, "posts", postId), {
      comments: arrayUnion(newComment)
    });
  } catch (error) {
    console.error("Erro ao publicar comentário:", error);
    window.alert("Não foi possível publicar o comentário.");
  }
};

  
const handleShare = async (postId: string) => {
  const original = posts.find(p => p.id === postId);
  if (!original) return;

  try {
    const shareData = {
      author: user,
      userId: user.id,
      userName: user.name,
      content: "Compartilhou",
      type: "shared",
      originalPost: original,
      originalPostId: postId,
      likes: 0,
      likedBy: [],
      shares: 0,
      comments: [],
      timestamp: new Date().toLocaleString(),
      createdAt: serverTimestamp(),
      tags: []
    };

    await addDoc(collection(db, "posts"), shareData);

    await updateDoc(doc(db, "posts", postId), {
      shares: (original.shares || 0) + 1
    });

    window.alert("Publicação compartilhada!");
  } catch (error) {
    console.error("Erro ao compartilhar:", error);
    window.alert("Não foi possível compartilhar a publicação.");
  }
};
const handleEditPost = async (postId: string, newContent: string) => {
  try {
    const post = posts.find(p => p.id === postId);

    if (!post || post.author?.id !== user.id) {
      window.alert("Você só pode editar suas próprias publicações.");
      return;
    }

    await updateDoc(doc(db, "posts", postId), {
      content: newContent
    });

    setPosts(prev =>
      prev.map(p =>
        p.id === postId ? { ...p, content: newContent } : p
      )
    );

    window.alert("Publicação editada com sucesso!");
  } catch (error) {
    console.error("Erro ao editar publicação:", error);
    window.alert("Não foi possível editar a publicação.");
  }
};


const handleDeletePost = async (postId: string) => {
  try {
    const firebaseUser = auth.currentUser;

    if (!firebaseUser) {
      window.alert("Você precisa estar conectado para excluir uma publicação.");
      return;
    }

    const post = posts.find(p => p.id === postId);

    if (!post) {
      window.alert("Publicação não encontrada.");
      return;
    }

   const isOwner =
  post.author?.id === firebaseUser.uid ||
  post.author?.id === user?.id;

    if (!isOwner) {
      window.alert("Você só pode excluir suas próprias publicações.");
      return;
    }

    if (!window.confirm("Tem certeza que deseja excluir esta publicação?")) {
      return;
    }
console.log("UID Firebase:", auth.currentUser?.uid);
console.log("ID usuário app:", user?.id);
console.log("Dados da publicação:", post);

console.log("ID recebido para excluir:", postId);
console.log("ID dentro da publicação:", post.id);

    await deleteDoc(doc(db, "posts", postId));

    setPosts(prev => prev.filter(p => p.id !== postId));

    window.alert("Publicação excluída com sucesso!");

  } catch (error) {
    console.error("Erro ao excluir publicação:", error);
    window.alert("Não foi possível excluir. Verifique as permissões do Firebase.");
  }
};

 
const handleFollowUser = async (targetUserId: string) => {
  if (!user || user.id === targetUserId) return;

  
const isFollowing = user.friends?.includes(targetUserId);
let updatedFriends = user.friends || [];

if (isFollowing) {
  updatedFriends = updatedFriends.filter(
    id => id !== targetUserId
  );
} else {
  updatedFriends = [...updatedFriends, targetUserId];
}

try {
  await setDoc(
    doc(db, "users", user.id),
    {
      friends: updatedFriends
    },
    { merge: true }
  );

  const updatedUser = {
    ...user,
    friends: updatedFriends
  };

  updateUserAndPersist(updatedUser);

} catch (error) {
  console.error("Erro ao atualizar seguidores:", error);
  alert("Não foi possível atualizar. Tente novamente.");
}
};

 
  const handleReportItem = async (
    type: 'post' | 'profile' | 'user',
    targetId: string,
    targetData: any,
    reason: string
  ) => {
    if (!user?.id) {
      window.alert("Você precisa estar conectado para denunciar.");
      return;
    }

    try {
  const newReport = {
    source: "violation",
    type,
    targetId,
    targetData,
    reason: sanitizeInput(reason),
    reporterId: auth.currentUser?.uid || '',
    reporterName: user.name || "Usuário",
    status: "pending",
    timestamp: new Date().toISOString(),
    createdAt: serverTimestamp()
  };

  await addDoc(collection(db, "reportedItems"), newReport);

  window.alert("Denúncia enviada para análise do administrador!");

} catch (error) {
  console.error("Erro ao enviar denúncia:", error);
  window.alert("Não foi possível enviar a denúncia. Verifique o Firebase.");
}
};

  const handleSaveProfile = () => {
    const updatedUser = { ...user, ...tempUserData };
    updateUserAndPersist(updatedUser, true);
    setSettingsModalType('none');
    window.alert("Dados atualizados!");
  };

  const handleSecurityCodeRequest = () => {
    setSecurityCodeSent(true);
    window.alert("Código enviado para seu email/SMS: 123456");
  };

  const handleVerifySecurityCode = () => {
    if (securityCodeInput === '123456') {
      setIsPasswordChangeAllowed(true);
      window.alert("Código validado. Você pode alterar sua senha agora.");
    } else {
      window.alert("Código incorreto.");
    }
  };

 
const handleDeleteAccount = async () => {
  if (!deleteReason) {
    window.alert("Por favor, selecione um motivo.");
    return;
  }

  const firebaseUser = auth.currentUser;

  if (!firebaseUser || firebaseUser.isAnonymous) {
    window.alert("Não foi possível identificar sua conta. Entre novamente.");
    return;
  }

  if (!window.confirm(
    "Deseja realmente enviar uma solicitação de exclusão da sua conta? A exclusão dependerá da aprovação do administrador."
  )) {
    return;
  }

  try {
    // Verifica se já existe uma solicitação pendente
    const existingRequests = await getDocs(
      query(
        collection(db, "accountDeletionRequests"),
        where("userId", "==", firebaseUser.uid)
      )
    );

    const hasPendingRequest = existingRequests.docs.some(
      (requestDoc) => requestDoc.data().status === "pendente"
    );

    if (hasPendingRequest) {
      window.alert("Você já possui uma solicitação de exclusão pendente.");
      return;
    }

    // Registra a solicitação no Firestore
    await addDoc(collection(db, "accountDeletionRequests"), {
      userId: firebaseUser.uid,
      reason: deleteReason,
      status: "pendente",
      createdAt: serverTimestamp()
    });

    setSettingsModalType("none");
    setDeleteReason("");

    window.alert(
      "Sua solicitação foi enviada com sucesso! Aguarde a análise do administrador."
    );

  } catch (error) {
    console.error("Erro ao solicitar exclusão da conta:", error);

    window.alert(
      "Não foi possível enviar sua solicitação. Tente novamente."
    );
  }
};


  const handleJoinGroup = (groupId: string) => {
    setGroups(prev =>
      prev.map(g => {
        if (g.id === groupId) {
          const newJoined = !g.joined;

          return {
            ...g,
            joined: newJoined,
            members: newJoined ? g.members + 1 : g.members - 1
          };
        }

        return g;
      })
    );
  };

  
const handleViewProfile = (targetUser: User) => {
    setViewingUser(targetUser);
    setProfileTab('stats');
    setView(ViewState.PROFILE);
};

  const incrementPostView = (postId: string) => {
    setPosts(prev =>
      prev.map(p =>
        p.id === postId
          ? { ...p, views: (p.views || 0) + 1 }
          : p
      )
    );
  };

  const handleViewPost = (post: Post) => {
    incrementPostView(post.id);

    setSelectedPost({
      ...post,
      views: (post.views || 0) + 1
    });

    setView(ViewState.POST_DETAIL);
  };

  const currentAd =
    adPlaylist && adPlaylist.length > 0
      ? adPlaylist[currentAdIndex]
      : null;

  if (showSplash) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center">
        <h2 className="font-display font-black text-2xl text-tea-primary mb-8 animate-pulse">Bem-vindo(a)</h2>
        <div className="scene-3d"><div className="cube-3d"><div className="cube-face face-front"><Puzzle size={40} className="text-white"/></div><div className="cube-face face-back"><Puzzle size={40} className="text-white"/></div><div className="cube-face face-right"><Puzzle size={40} className="text-white"/></div><div className="cube-face face-left"><Puzzle size={40} className="text-white"/></div><div className="cube-face face-top"><Puzzle size={40} className="text-white"/></div><div className="cube-face face-bottom"><Puzzle size={40} className="text-white"/></div></div></div>
        <div className="text-center mt-8">
          <h1 className="font-display font-black text-4xl text-tea-primary tracking-tight mb-2">Conexão TEA</h1>
          <p className="text-gray-500 font-bold px-6">a sua comunidade de apoio 
            
            e troca de experiências.</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
      return (
      <div className="fixed inset-0 z-40 bg-tea-light flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
             <h1 className="font-display font-black text-3xl text-tea-primary mb-2">Conexão TEA</h1>
             <p className="text-gray-500 font-medium">á sua comunidade de apoio e troca de experiências.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-soft border-2 border-gray-100">
            {authMode === 'login' ? (
              <div className="space-y-4">
                <input type="text" placeholder="Email ou Telefone" className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-4 font-black text-gray-900 text-lg outline-none focus:border-tea-primary" value={loginIdentifier} onChange={e => setLoginIdentifier(e.target.value)} />
                <div className="relative">
                  <input type={showLoginPass ? "text" : "password"} placeholder="Senha" className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-4 font-black text-gray-900 text-lg outline-none focus:border-tea-primary pr-12" value={loginPass} onChange={e => setLoginPass(e.target.value)} />
                  <button type="button" onClick={() => setShowLoginPass(!showLoginPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 p-2">{showLoginPass ? <EyeOff size={24} /> : <Eye size={24} />}</button>
                </div>
               
<Button onClick={handleLogin} className="w-full py-4 text-lg">
  ENTRAR
</Button>

<Button
  onClick={loginGoogle}
  className="w-full py-4 mt-2 border border-gray-300 rounded-xl"
>
  Login com Google
</Button>



                <div className="flex justify-between mt-4">
                   <button className="text-sm font-bold text-gray-400" onClick={() => setAuthMode('recover')}>Esqueci a senha</button>
                   <button className="text-sm font-bold text-tea-primary" onClick={() => setAuthMode('register')}>Criar conta</button>
                </div>
              </div>
            ) : authMode === 'register' ? (
               <div className="space-y-4">
                  <div className="flex gap-2 p-1 bg-gray-100 rounded-xl mb-4">
                      <button onClick={() => { setRegMethod('email'); setShowVerificationInput(false); }} className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${regMethod === 'email' ? 'bg-white shadow text-tea-primary' : 'text-gray-500'}`}>Email</button>
                      <button onClick={() => setRegMethod('phone')} className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${regMethod === 'phone' ? 'bg-white shadow text-tea-primary' : 'text-gray-500'}`}>Telefone</button>
                  </div>
                  
                  <input type="text" placeholder="Nome Completo" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none" value={regName} onChange={e => setRegName(e.target.value)} />
                  
                  {regMethod === 'email' ? (
                      <input type="email" placeholder="Email" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none" value={regEmail} onChange={e => setRegEmail(e.target.value)} />
                  ) : (
                      <>
                        {!showVerificationInput ? (
                             <div className="flex gap-2">
                                <input type="tel" placeholder="Telefone (DDD + Núm)" className="flex-1 bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none" value={regPhone} onChange={e => setRegPhone(e.target.value)} />
                                <Button onClick={handleSendSms} className="w-auto px-4 text-xs">ENVIAR CÓDIGO</Button>
                             </div>
                        ) : (
                             <div className="space-y-2 bg-blue-50 p-3 rounded-xl border border-blue-200">
                                <p className="text-xs text-blue-800 font-bold mb-1">Código enviado para {regPhone}</p>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        placeholder="000000" 
                                        maxLength={6}
                                        className="flex-1 bg-white border-2 border-blue-300 rounded-xl px-4 py-3 font-black text-center text-lg tracking-widest outline-none" 
                                        value={inputCode} 
                                        onChange={e => setInputCode(e.target.value)} 
                                    />
                                    <Button onClick={handleVerifyCode} className="w-auto px-4 text-xs bg-blue-600 hover:bg-blue-700">VERIFICAR</Button>
                                </div>
                             </div>
                        )}
                        {isPhoneVerified && <div className="text-xs text-green-600 font-bold flex items-center gap-1"><Check size={12}/> Telefone Verificado</div>}
                      </>
                  )}
                  
                 <input
  type="password"
  placeholder="Senha"
  className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none"
  value={regPass}
  onChange={e => setRegPass(e.target.value)}
/>


<div className="space-y-2">
  <label className="block text-sm font-bold text-gray-700">
    Data de Nascimento
  </label>

  <div className="grid grid-cols-3 gap-2">
    <input
      type="text"
      inputMode="numeric"
      placeholder="Dia"
      maxLength={2}
      className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-3 py-3 font-bold outline-none text-gray-700"
      value={regDob.split("-")[2] || ""}
      onChange={e => {
        const day = e.target.value.replace(/\D/g, "").slice(0, 2);
        const [year = "", month = ""] = regDob.split("-");
        setRegDob(`${year}-${month}-${day}`);
      }}
    />

    <input
      type="text"
      inputMode="numeric"
      placeholder="Mês"
      maxLength={2}
      className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-3 py-3 font-bold outline-none text-gray-700"
      value={regDob.split("-")[1] || ""}
      onChange={e => {
        const month = e.target.value.replace(/\D/g, "").slice(0, 2);
        const [year = "", , day = ""] = regDob.split("-");
        setRegDob(`${year}-${month}-${day}`);
      }}
    />

    <input
      type="text"
      inputMode="numeric"
      placeholder="Ano"
      maxLength={4}
      className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-3 py-3 font-bold outline-none text-gray-700"
      value={regDob.split("-")[0] || ""}
      onChange={e => {
        const year = e.target.value.replace(/\D/g, "").slice(0, 4);
        const [, month = "", day = ""] = regDob.split("-");
        setRegDob(`${year}-${month}-${day}`);
      }}
    />
  </div>

  <p className="text-xs text-gray-500">
    Digite o dia, mês e ano do seu nascimento.
  </p>
</div>


<div className="flex items-start gap-2 pt-2">
  <input
    type="checkbox"
    id="privacy"
    className="mt-1"
    checked={regPrivacyAccepted}
    onChange={e => setRegPrivacyAccepted(e.target.checked)}
  />
  <label htmlFor="privacy" className="text-sm text-gray-600">
    Li e aceito a{" "}
    <button
      type="button"
      onClick={() => setShowPrivacyModal(true)}
      className="text-tea-primary font-bold underline"
    >
      Política de Privacidade
    </button>
  </label>
</div>

<div className="flex items-start gap-2 pt-2">
  <input
    type="checkbox"
    id="community"
    className="mt-1"
    checked={regCommunityAccepted}
    onChange={e => setRegCommunityAccepted(e.target.checked)}
  />
  <label htmlFor="community" className="text-sm text-gray-600">
    Li e aceito as{" "}
    <button
      type="button"
      onClick={() => setShowCommunityModal(true)}
      className="text-tea-primary font-bold underline"
    >
      Regras da Comunidade e o Aviso Legal
    </button>.
  </label>
</div>

<div className="space-y-2">
  

 

<Button onClick={handleRegister} className="w-full py-4">
  CRIAR CONTA
</Button>


      
</div>
                  <button className="w-full text-sm font-bold text-gray-400 mt-2" onClick={() => setAuthMode('login')}>Voltar</button>
               </div>
            ) : (
                <div className="space-y-4 text-center">
                    <h3 className="font-bold text-gray-800">Recuperar Senha</h3>
                    <input type="email" placeholder="Email" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none" />
                    <Button onClick={() => window.alert("Código enviado!")} className="w-full">ENVIAR</Button>
                    <button className="text-sm font-bold text-gray-400" onClick={() => setAuthMode('login')}>Cancelar</button>
                </div>
            )}
          </div>
        </div>

        {showPrivacyModal && (
          <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg max-h-[85vh] rounded-2xl shadow-xl flex flex-col">
              <div className="p-5 border-b flex items-center justify-between">
                <h2 className="font-black text-lg text-tea-primary">
                  Política de Privacidade
                </h2>
                <button
                  type="button"
                  onClick={() => setShowPrivacyModal(false)}
                  className="text-gray-500 font-bold text-xl"
                >
                  ×
                </button>
              </div>

              <div className="p-5 overflow-y-auto text-sm text-gray-700 space-y-4">
                <p><strong>Última atualização:</strong> 9 de novembro de 2026</p>

                <p>
                  O Conexão TEA respeita a privacidade dos usuários e busca
                  proteger as informações pessoais compartilhadas durante
                  o uso do aplicativo.
                </p>

                <h3 className="font-black">1. Informações coletadas</h3>
                <p>
                  Podemos coletar nome, e-mail, telefone, data de nascimento,
                  informações de autenticação, publicações, comentários,
                  fotos, vídeos, denúncias e informações técnicas necessárias
                  ao funcionamento do aplicativo.
                </p>

                <h3 className="font-black">2. Uso das informações</h3>
                <p>
                  Utilizamos essas informações para administrar contas,
                  permitir interações, exibir publicações, analisar denúncias,
                  proteger a comunidade e melhorar o aplicativo.
                </p>

                <h3 className="font-black">3. Fotos, vídeos e publicações</h3>
                <p>
                  O usuário é responsável pelo conteúdo que publica.
                  Publicações destinadas ao espaço público podem ser vistas
                  por outros usuários. Não publique senhas, documentos ou
                  informações particulares de terceiros sem autorização.
                </p>

                <h3 className="font-black">4. Serviços de terceiros</h3>
                <p>
                  O aplicativo pode utilizar Firebase/Google para autenticação
                  e infraestrutura, Cloudinary para imagens e vídeos,
                  Google Play para compras e serviços de publicidade,
                  quando integrados.
                </p>

                <h3 className="font-black">5. Compartilhamento de informações</h3>
                <p>
                  Não temos como objetivo comercializar dados pessoais.
                  O compartilhamento poderá ocorrer com prestadores de
                  serviços necessários ao funcionamento do aplicativo ou
                  quando exigido por lei.
                </p>

                <h3 className="font-black">6. Segurança</h3>
                <p>
                  Adotamos medidas técnicas e administrativas destinadas
                  a proteger as informações. Nenhum sistema conectado
                  à internet possui segurança absolutamente garantida.
                </p>

                <h3 className="font-black">7. Crianças e adolescentes</h3>
                <p>
                  A idade mínima de cadastro é de 13 anos. O uso por
                  crianças e adolescentes deve respeitar a legislação
                  aplicável e a participação dos responsáveis legais,
                  quando exigida.
                </p>

                <h3 className="font-black">8. Direitos previstos na LGPD</h3>
                <p>
                  Conforme a Lei nº 13.709/2018, o usuário poderá solicitar
                  acesso, correção, informações sobre o tratamento e
                  exclusão de dados, observadas as hipóteses legais de
                  conservação.
                </p>

                <h3 className="font-black">9. Exclusão da conta</h3>
                <p>
                  O usuário poderá solicitar a exclusão da conta e dos
                  dados pessoais pelos canais disponibilizados pelo
                  Conexão TEA. Informações poderão ser conservadas
                  quando a legislação permitir ou exigir.
                </p>

                <h3 className="font-black">10. Alterações</h3>
                <p>
                  Esta Política poderá ser atualizada. A versão vigente
                  será disponibilizada no aplicativo.
                </p>

                <h3 className="font-black">11. Contato</h3>
                <p>
                  Para dúvidas e solicitações relacionadas aos dados
                  pessoais, entre em contato:
                </p>
                <p className="font-bold text-tea-primary">
                  conexaotea@gmail.com
                </p>

                <p className="font-bold">
                  Conexão TEA — Respeito, acolhimento e proteção da comunidade.
                </p>
              </div>

              <div className="p-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowPrivacyModal(false)}
                  className="w-full bg-tea-primary text-white font-bold py-3 rounded-xl"
                >
                  FECHAR
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  // --- NEW SCREEN: AD PLANS ---
  if (view === ViewState.AD_PLANS) {
    return (
      <div className="min-h-screen bg-gray-50 font-sans pb-24">
        <header className="bg-white p-4 sticky top-0 z-40 flex items-center gap-3 shadow-sm border-b border-gray-100">
          <button onClick={() => setView(ViewState.FEED)}><ChevronLeft size={24} className="text-gray-600"/></button>
          <h1 className="font-black text-lg text-gray-800">Planos de Divulgação</h1>
        </header>
        <main className="p-4 max-w-lg mx-auto space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 text-center">
            <h2 className="font-black text-2xl text-tea-primary mb-4">Escolha seu Plano</h2>
            
            {/* PLANO 1 - 35 Reais */}
            <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 mb-6">
              <h3 className="text-lg font-black text-blue-600 mb-1">Destaque 1 Dia</h3>
              <p className="text-4xl font-black text-gray-900 mb-2">R$ 35,00</p>
              <p className="text-sm text-gray-600 font-bold mb-4">30 segundos de vídeo no Outdoor LED</p>
              <div className="flex items-center justify-center gap-2 text-green-600 text-xs font-bold bg-white py-2 rounded-full shadow-sm mb-6">
                <CheckCircle size={14}/> Rotação 24 Horas
              </div>

              <Button 
                onClick={() => handleGooglePlayPurchase('destaque_outdoor_1_dia', 35.00)}
                disabled={isPurchasing}
                className="w-full bg-black text-white flex items-center justify-center gap-2 py-3 rounded-2xl shadow-lg active:scale-95 transition-all"
              >
                {isPurchasing ? <Loader2 className="animate-spin" size={18} /> : <Smartphone size={18} />}
                Pagar com Google Play
              </Button>
            </div>

            {/* PLANO 2 - 45 Reais */}
            <div className="bg-purple-50 p-6 rounded-3xl border border-purple-100 mb-6">
              <div className="inline-block bg-purple-200 text-purple-800 text-xs font-black px-2 py-0.5 rounded mb-2">MAIS POPULAR</div>
              <h3 className="text-lg font-black text-purple-600 mb-1">Destaque 2 Dias</h3>
              <p className="text-4xl font-black text-gray-900 mb-2">R$ 45,00</p>
              <p className="text-sm text-gray-600 font-bold mb-4">30 segundos de vídeo no Outdoor LED</p>
              <div className="flex items-center justify-center gap-2 text-green-600 text-xs font-bold bg-white py-2 rounded-full shadow-sm mb-6">
                <CheckCircle size={14}/> Rotação 48 Horas
              </div>

              <Button 
                onClick={() => handleGooglePlayPurchase('destaque_outdoor_2_dias', 45.00)}
                disabled={isPurchasing}
                className="w-full bg-black text-white flex items-center justify-center gap-2 py-3 rounded-2xl shadow-lg active:scale-95 transition-all"
              >
                {isPurchasing ? <Loader2 className="animate-spin" size={18} /> : <Smartphone size={18} />}
                Pagar com Google Play
              </Button>
            </div>

            {/* PLANO 3 - 65 Reais */}
            <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100 mb-6">
              <div className="inline-block bg-orange-200 text-orange-800 text-xs font-black px-2 py-0.5 rounded mb-2">MELHOR CUSTO-BENEFÍCIO</div>
              <h3 className="text-lg font-black text-orange-600 mb-1">Destaque 3 Dias</h3>
              <p className="text-4xl font-black text-gray-900 mb-2">R$ 65,00</p>
              <p className="text-sm text-gray-600 font-bold mb-4">30 segundos de vídeo no Outdoor LED</p>
              <div className="flex items-center justify-center gap-2 text-green-600 text-xs font-bold bg-white py-2 rounded-full shadow-sm mb-6">
                <CheckCircle size={14}/> Rotação 3 Dias
              </div>

              <Button 
                onClick={() => handleGooglePlayPurchase('destaque_outdoor_3_dias', 65.00)}
                disabled={isPurchasing}
                className="w-full bg-black text-white flex items-center justify-center gap-2 py-3 rounded-2xl shadow-lg active:scale-95 transition-all"
              >
                {isPurchasing ? <Loader2 className="animate-spin" size={18} /> : <Smartphone size={18} />}
                Pagar com Google Play
              </Button>
            </div>

            {/* NOVO PLANO 4 - 80 Reais */}
            <div className="bg-teal-50 p-6 rounded-3xl border border-teal-100 mb-6">
              <div className="inline-block bg-teal-200 text-teal-800 text-xs font-black px-2 py-0.5 rounded mb-2">Destaque 5 Dias</div>
              <h3 className="text-lg font-black text-teal-600 mb-1">Destaque 5 Dias</h3>
              <p className="text-4xl font-black text-gray-900 mb-2">R$ 80,00</p>
              <p className="text-sm text-gray-600 font-bold mb-4">30 segundos de vídeo no Outdoor LED</p>
              <div className="flex items-center justify-center gap-2 text-green-600 text-xs font-bold bg-white py-2 rounded-full shadow-sm mb-6">
                <CheckCircle size={14}/> Rotação 5 Dias
              </div>

              <Button 
                onClick={() => handleGooglePlayPurchase('destaque_outdoor_5_dias', 80.00)}
                disabled={isPurchasing}
                className="w-full bg-black text-white flex items-center justify-center gap-2 py-3 rounded-2xl shadow-lg active:scale-95 transition-all"
              >
                {isPurchasing ? <Loader2 className="animate-spin" size={18} /> : <Smartphone size={18} />}
                Pagar com Google Play
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (view === ViewState.ADM_LOGIN) {
      return (
          <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
              <div className="bg-gray-800 p-8 rounded-3xl w-full max-w-sm text-center border border-gray-700">
                  <div className="mb-6 flex justify-center">
                      <div className="p-4 bg-gray-700 rounded-full text-tea-primary">
                          <Lock size={32} />
                      </div>
                  </div>
                  <h2 className="text-2xl font-black text-white mb-2">Acesso Restrito</h2>
                  <p className="text-gray-400 text-sm mb-6">Área Administrativa Conexão TEA</p>
                  <input type="password" placeholder="PIN Secreto" value={admPinInput} onChange={e => setAdmPinInput(e.target.value)} className="w-full bg-gray-900 border border-gray-600 rounded-xl px-4 py-4 text-center text-lg font-black text-white outline-none focus:border-tea-primary mb-6" />
                  <div className="flex gap-3">
                      <button onClick={() => setView(ViewState.FEED)} className="flex-1 py-3 text-gray-400 font-bold hover:text-white">Cancelar</button>
                      <Button onClick={handleAdmLogin} className="flex-1">ENTRAR</Button>
                  </div>
              </div>
          </div>
      );
  }

  if (view === ViewState.ADM_DASHBOARD) {
      return (
          <div className="min-h-screen bg-gray-50 font-sans pb-20">
              <header className="bg-gray-900 text-white p-4 sticky top-0 z-40 flex justify-between items-center shadow-lg">
                  <h1 className="font-black text-xl flex items-center gap-2"><MonitorPlay /> Painel ADM</h1>
                  <button onClick={() => setView(ViewState.FEED)} className="text-sm font-bold bg-gray-800 px-3 py-1 rounded hover:bg-gray-700">Sair</button>
              </header>
              <main className="p-4 max-w-2xl mx-auto space-y-6">
                  {/* OFFICIAL PROFILE MANAGEMENT */}
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-tea-primary/20">
                      <h2 className="font-black text-lg text-tea-primary mb-4 flex items-center gap-2"><Award size={20}/> Perfil Oficial Conexão TEA</h2>
                      
                      {/* Edit Profile Info */}
                      <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                          <div className="relative group cursor-pointer" onClick={() => officialAvatarRef.current?.click()}>
                              <AvatarWithFrame user={officialProfile} size="lg" />
                              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Camera size={16} />
                              </div>
                              <input type="file" ref={officialAvatarRef} className="hidden" accept="image/*" onChange={handleOfficialAvatarSelect} />
                          </div>
                          <div className="flex-1">
                              <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Nome do Perfil Oficial</label>
                              <div className="w-full bg-gray-100 border border-gray-200 rounded-lg px-3 py-2 font-black text-lg outline-none cursor-not-allowed flex items-center">
                                  {String(officialProfile?.name || 'Conexão TEA').split('').map((char, index) => {
                                      const colors = ['text-red-500', 'text-orange-500', 'text-yellow-500', 'text-green-500', 'text-blue-500', 'text-indigo-500', 'text-purple-500'];
                                      return (
                                          <span key={index} className={char === ' ' ? 'mr-1' : colors[index % colors.length]}>
                                              {char}
                                          </span>
                                      );
                                  })}
                              </div>
                          </div>
                      </div>

                      {/* Create Official Post */}
                      <div className="space-y-4">
                          <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Nova Publicação Oficial</label>
                          <textarea 
                            placeholder="O que a Conexão TEA tem a dizer hoje?" 
                            value={officialPostContent} 
                            onChange={e => setOfficialPostContent(e.target.value)} 
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none resize-none h-24 focus:border-tea-primary"
                          />
                          
                          <div className="flex gap-2">
                              <div onClick={() => officialPostMediaRef.current?.click()} className="flex-1 h-32 bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors relative overflow-hidden">
                                  {officialPostMedia && officialPostMedia.type === 'image' ? (
                                      <img src={officialPostMedia.url} className="w-full h-full object-cover" />
                                  ) : (
                                      <div className="text-center text-gray-400">
                                          <ImageIcon className="mx-auto mb-1" size={20}/>
                                          <span className="text-[10px] font-black">Adicionar Foto</span>
                                      </div>
                                  )}
                                  <input type="file" ref={officialPostMediaRef} className="hidden" accept="image/*" onChange={handleOfficialPostMediaSelect} />
                              </div>
                              <div onClick={() => officialPostVideoRef.current?.click()} className="flex-1 h-32 bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors relative overflow-hidden">
                                  {officialPostMedia && officialPostMedia.type === 'video' ? (
                                      <video src={officialPostMedia.url} className="w-full h-full object-cover" />
                                  ) : (
                                      <div className="text-center text-gray-400">
                                          <Video className="mx-auto mb-1" size={20}/>
                                          <span className="text-[10px] font-black">Adicionar Vídeo</span>
                                      </div>
                                  )}
                                  <input type="file" ref={officialPostVideoRef} className="hidden" accept="video/*" onChange={handleOfficialPostMediaSelect} />
                              </div>
                          </div>

                          <Button onClick={handleOfficialPublish} className="w-full bg-tea-primary hover:bg-blue-600 shadow-lg shadow-blue-200">POSTAR COMO OFICIAL</Button>
                      </div>
                  </div>

                  {/* REPORTED ITEMS SECTION */}
{reportedItems.length > 0 && (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-red-200">
        <h2 className="font-black text-lg text-red-600 mb-4 flex items-center gap-2">
            <Flag size={20}/> Denúncias para Análise ({reportedItems.length})
        </h2>

        <div className="space-y-4">
            {reportedItems.map(report => (
                <div key={report.id} className="bg-red-50 p-4 rounded-xl border border-red-100">

                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <span className="font-black text-red-800 uppercase text-xs bg-red-200 px-2 py-1 rounded">
                                {report.type === 'post' ? 'Postagem' : 'Perfil'}
                            </span>

                            <p className="text-sm font-bold text-gray-800 mt-2">
                                Motivo: {report.reason}
                            </p>
                        </div>

                        <span className="text-xs text-gray-500 font-bold">
                            {report.timestamp
                                ? new Date(report.timestamp).toLocaleString()
                                : 'Data não informada'}
                        </span>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-red-100 my-3">

                        {report.type === 'post' ? (
                            <div>
                                <p className="text-xs text-gray-500 mb-1 font-bold">
                                    Autor: {report.targetData?.author?.name || 'Não identificado'}
                                </p>

                                <p className="text-sm text-gray-700">
                                    {report.targetData?.content}
                                </p>

                                {report.targetData?.image && (
                                    <img
                                        src={report.targetData.image}
                                        alt="Conteúdo denunciado"
                                        className="mt-2 rounded-lg max-h-40 object-cover w-full"
                                    />
                                )}

                                {report.targetData?.video && (
                                    <video
                                        src={report.targetData.video}
                                        controls
                                        className="mt-2 rounded-lg max-h-40 object-cover w-full"
                                    />
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <AvatarWithFrame user={report.targetData} size="sm" />

                                <div>
                                    <p className="font-bold text-gray-800">
                                        {report.targetData?.name || 'Usuário'}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {report.targetData?.role}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mb-3">
                        <textarea
                            value={reportResponses[report.id] || ''}
                            onChange={e => setReportResponses(prev => ({
                                ...prev,
                                [report.id]: e.target.value
                            }))}
                            placeholder="Mensagem complementar da advertência (opcional)"
                            className="w-full text-sm bg-white border border-gray-200 rounded-lg p-2 outline-none focus:border-red-300 resize-none h-20"
                        />
                    </div>

                    <div className="flex flex-col gap-2">

                        <button
                            disabled={report.status === 'reviewed'}
                            onClick={async () => {
                                try {
                                    const targetUserId = report.type === 'post'
                                        ? report.targetData?.authorId ||
                                          report.targetData?.userId ||
                                          report.targetData?.author?.id
                                        : report.targetId;

                                    if (!targetUserId) {
                                        window.alert("Não foi possível identificar o usuário responsável pela violação.");
                                        return;
                                    }

                                    if (targetUserId === report.reporterId) {
                                        window.alert("O usuário denunciado não pode ser confundido com quem fez a denúncia.");
                                        return;
                                    }

                                    await addDoc(collection(db, "adminWarnings"), {
                                        userId: targetUserId,
                                        reportId: report.id,
                                        reason: report.reason,
                                        message: (reportResponses[report.id] || '').trim(),
                                        createdAt: serverTimestamp(),
                                        read: false,
                                        adminId: auth.currentUser?.uid
                                    });

                                    await updateDoc(doc(db, "reportedItems", report.id), {
                                        status: "reviewed",
                                        reviewedAt: serverTimestamp(),
                                        reviewedBy: auth.currentUser?.uid
                                    });

                                    setReportResponses(prev => {
                                        const updated = {...prev};
                                        delete updated[report.id];
                                        return updated;
                                    });

                                    window.alert("Advertência enviada ao usuário responsável pela violação!");

                                } catch (error) {
                                    console.error("Erro ao enviar advertência:", error);
                                    window.alert("Não foi possível enviar a advertência. Verifique o Firebase.");
                                }
                            }}
                            className="w-full py-3 bg-orange-500 text-white font-bold rounded-lg text-xs hover:bg-orange-600 disabled:opacity-50"
                        >
                            {report.status === 'reviewed'
                                ? 'Denúncia Analisada'
                                : 'Enviar Advertência ao Infrator'}
                        </button>

                        <button
                            disabled={report.status === 'reviewed'}
                            onClick={async () => {
                                try {
                                    await updateDoc(doc(db, "reportedItems", report.id), {
                                        status: "reviewed",
                                        reviewedAt: serverTimestamp(),
                                        reviewedBy: auth.currentUser?.uid
                                    });

                                    window.alert("Denúncia marcada como analisada.");

                                } catch (error) {
                                    console.error("Erro ao atualizar denúncia:", error);
                                    window.alert("Não foi possível atualizar a denúncia.");
                                }
                            }}
                            className="w-full py-2 bg-gray-200 text-gray-700 font-bold rounded-lg text-xs hover:bg-gray-300 disabled:opacity-50"
                        >
                            Marcar como Analisada
                        </button>

                        {report.type === 'post' && (
                            <button
                                disabled={report.status === 'reviewed'}
                                onClick={async () => {
                                    if (!window.confirm("Tem certeza de que deseja excluir definitivamente esta postagem?")) {
                                        return;
                                    }

                                    try {
                                        await deleteDoc(doc(db, "posts", report.targetId));

                                        await updateDoc(doc(db, "reportedItems", report.id), {
                                            status: "reviewed",
                                            reviewedAt: serverTimestamp(),
                                            reviewedBy: auth.currentUser?.uid,
                                            action: "post_deleted"
                                        });

                                        window.alert("Postagem excluída e denúncia marcada como analisada.");

                                    } catch (error) {
                                        console.error("Erro ao excluir postagem:", error);
                                        window.alert("Não foi possível excluir a postagem.");
                                    }
                                }}
                                className="w-full py-2 bg-red-600 text-white font-bold rounded-lg text-xs hover:bg-red-700 disabled:opacity-50"
                            >
                                Excluir Postagem
                            </button>
                        )}

                    </div>
                </div>
            ))}
        </div>
    </div>
)}

                  {/* PENDING REQUESTS SECTION */}
                  {adRequests.length > 0 && (
                      <div className="bg-white p-6 rounded-3xl shadow-sm border border-yellow-200">
                          <h2 className="font-black text-lg text-yellow-800 mb-4 flex items-center gap-2"><AlertTriangle size={20}/> Pedidos Pendentes ({adRequests.length})</h2>
                          <div className="space-y-4">
                              {adRequests.map(req => (
                                  <div key={req.id} className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                                      <div className="flex justify-between mb-2">
                                          <span className="font-bold text-gray-800">{req.userName}</span>
                                          <span className="text-xs text-gray-500">{new Date(req.timestamp).toLocaleDateString()}</span>
                                      </div>
                                      <div className="flex gap-3 mb-3">
                                          <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden">
                                              


{req.mediaType === 'video' ? (
  <video
    src={req.mediaUrl}
    className="w-full h-full object-cover"
    controls
    playsInline
    preload="metadata"
  />
) : (
  <img
    src={req.mediaUrl}
    className="w-full h-full object-cover"
    alt="Mídia da publicação"
  />
)}

                                          </div>
                                          <div className="w-20 h-20 bg-white border border-gray-200 rounded-lg overflow-hidden relative group">
                                              <img src={req.proofUrl} className="w-full h-full object-cover"/>
                                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity">Comprovante</div>
                                          </div>
                                      </div>
                                      <p className="text-sm text-gray-600 mb-3 bg-white p-2 rounded border border-yellow-100">{req.description}</p>
                                      <div className="flex gap-2">
                                          <button onClick={() => handleRejectRequest(req.id)} className="flex-1 py-2 bg-red-100 text-red-600 font-bold rounded-lg text-xs hover:bg-red-200">Rejeitar</button>
                                          <button onClick={() => handleApproveRequest(req)} className="flex-1 py-2 bg-green-600 text-white font-bold rounded-lg text-xs hover:bg-green-700">Aprovar e Publicar</button>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  )}

                  {/* PENDING GOVERNMENT RESPONSES */}
                  {posts.filter(p => p.governmentResponse && p.governmentResponse.status === 'pending').length > 0 && (
                      <div className="bg-white p-6 rounded-3xl shadow-sm border border-blue-200">
                          <h2 className="font-black text-lg text-blue-800 mb-4 flex items-center gap-2"><Shield size={20}/> Respostas de Governo Pendentes</h2>
                          <div className="space-y-4">
                              {posts.filter(p => p.governmentResponse && p.governmentResponse.status === 'pending').map(p => (
                                  <div key={p.id} className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                      <div className="flex justify-between mb-2">
                                          <span className="font-bold text-gray-800">Post ID: {p.id}</span>
                                          <span className="text-xs text-gray-500">{p.governmentResponse?.city} - {p.governmentResponse?.state}</span>
                                      </div>
                                      <p className="text-xs font-black text-blue-600 mb-2">CNPJ: {p.governmentResponse?.cnpj}</p>
                                      <p className="text-sm text-gray-600 mb-3 bg-white p-2 rounded border border-blue-100 italic">"{p.governmentResponse?.content}"</p>
                                      <div className="flex gap-2">
                                          <button onClick={() => handleRejectGovResponse(p.id)} className="flex-1 py-2 bg-red-100 text-red-600 font-bold rounded-lg text-xs hover:bg-red-200">Rejeitar</button>
                                          <button onClick={() => handleApproveGovResponse(p.id)} className="flex-1 py-2 bg-green-600 text-white font-bold rounded-lg text-xs hover:bg-green-700">Aprovar Resposta</button>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  )}

                  {/* PENDING VERIFICATION REQUESTS */}
                  {pendingVerifications.length > 0 && (
                      <div className="bg-white p-6 rounded-3xl shadow-sm border border-purple-200">
                          <h2 className="font-black text-lg text-purple-800 mb-4 flex items-center gap-2"><Shield size={20}/> Solicitações de Selo Pendentes ({pendingVerifications.length})</h2>
                          <div className="space-y-4">
                              {pendingVerifications.map(req => (
                                  <div key={req.id} className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                                      <div className="flex justify-between mb-2">
                                          <span className="font-bold text-gray-800">Usuário ID: {req.userId}</span>
                                          <span className="text-xs text-gray-500 uppercase font-black bg-purple-200 text-purple-800 px-2 py-1 rounded">Selo {req.tipo}</span>
                                      </div>
                                      <p className="text-xs font-black text-purple-600 mb-2">Documento: {req.documentoIdentificacao}</p>
                                      <div className="mb-3 w-full h-32 bg-gray-200 rounded-lg overflow-hidden border border-purple-200">
                                          {req.documentoUrl.startsWith('data:application/pdf') ? (
                                              <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-500 font-bold">PDF Anexado</div>
                                          ) : (
                                              <img src={req.documentoUrl} className="w-full h-full object-cover" alt="Documento" />
                                          )}
                                      </div>
                                      <div className="flex gap-2">
                                          <button onClick={() => handleRejectVerification(req)} className="flex-1 py-2 bg-red-100 text-red-600 font-bold rounded-lg text-xs hover:bg-red-200">Rejeitar</button>
                                          <button onClick={() => handleApproveVerification(req)} className="flex-1 py-2 bg-green-600 text-white font-bold rounded-lg text-xs hover:bg-green-700">Aprovar Selo</button>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  )}

                  {/* SOLICITAÇÕES DE EXCLUSÃO DE CONTA */}
                  {accountDeletionRequests.filter(
                    req => req.status === "pendente"
                  ).length > 0 && (
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-red-200">
                      <h2 className="font-black text-lg text-red-700 mb-4">
                        Solicitações de Exclusão de Conta (
                        {accountDeletionRequests.filter(
                          req => req.status === "pendente"
                        ).length}
                        )
                      </h2>

                      <div className="space-y-4">
                        {accountDeletionRequests
                          .filter(req => req.status === "pendente")
                          .map(req => (
                            <div
                              key={req.id}
                              className="bg-red-50 p-4 rounded-xl border border-red-100"
                            >
                              <p className="font-bold text-gray-800">
                                Usuário ID: {req.userId}
                              </p>

                              <p className="text-sm text-gray-600 mt-2">
                                Motivo: {
                                  req.reason === "not_useful"
                                    ? "Não é útil"
                                    : req.reason === "privacy"
                                    ? "Privacidade"
                                    : "Outro"
                                }
                              </p>

                              <p className="text-xs text-gray-500 mt-2">
                                Status: Pendente
                              </p>

                              <div className="flex gap-2 mt-4">
                                <button
                                  onClick={async () => {
                                    if (!window.confirm("Deseja rejeitar esta solicitação?")) return;

                                    try {
                                      await updateDoc(
                                        doc(db, "accountDeletionRequests", req.id),
                                        {
                                          status: "rejeitada",
                                          reviewedAt: serverTimestamp(),
                                          reviewedBy: auth.currentUser?.uid
                                        }
                                      );

                                      setAccountDeletionRequests(prev =>
                                        prev.map(item =>
                                          item.id === req.id
                                            ? { ...item, status: "rejeitada" }
                                            : item
                                        )
                                      );

                                      window.alert("Solicitação rejeitada.");
                                    } catch (error) {
                                      console.error(error);
                                      window.alert("Erro ao rejeitar solicitação.");
                                    }
                                  }}
                                  className="flex-1 py-2 bg-gray-200 text-gray-700 font-bold rounded-lg text-xs"
                                >
                                  Rejeitar
                                </button>

                                <button
                                  onClick={async () => {
                                    if (!window.confirm("Deseja aprovar esta solicitação de exclusão?")) return;

                                    try {
                                      await updateDoc(
                                        doc(db, "accountDeletionRequests", req.id),
                                        {
                                          status: "aprovada",
                                          reviewedAt: serverTimestamp(),
                                          reviewedBy: auth.currentUser?.uid
                                        }
                                      );

                                      setAccountDeletionRequests(prev =>
                                        prev.map(item =>
                                          item.id === req.id
                                            ? { ...item, status: "aprovada" }
                                            : item
                                        )
                                      );

                                      window.alert("Solicitação aprovada. A exclusão definitiva da conta ainda precisa ser processada.");
                                    } catch (error) {
                                      console.error(error);
                                      window.alert("Erro ao aprovar solicitação.");
                                    }
                                  }}
                                  className="flex-1 py-2 bg-red-600 text-white font-bold rounded-lg text-xs"
                                >
                                  Aprovar
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}


                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
                      <h2 className="font-black text-lg text-gray-800 mb-4 flex items-center gap-2"><Plus size={20}/> Postagens Rápidas</h2>
                      <div className="flex gap-4 mb-6">
                          <button onClick={() => setShowDiaryModal(true)} className="flex-1 flex flex-col items-center gap-2 p-4 bg-yellow-50 rounded-2xl border-2 border-yellow-100 hover:bg-yellow-100 transition-colors group">
                              <div className="w-12 h-12 bg-yellow-400 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                  <BookOpen className="text-white" size={24} />
                              </div>
                              <span className="font-black text-[10px] text-yellow-800 uppercase">Diário</span>
                          </button>
                          <button onClick={() => setShowReportModal(true)} className="flex-1 flex flex-col items-center gap-2 p-4 bg-red-50 rounded-2xl border-2 border-red-100 hover:bg-red-100 transition-colors group">
                              <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                  <Megaphone className="text-white" size={24} />
                              </div>
                              <span className="font-black text-[10px] text-red-800 uppercase">Denúncia</span>
                          </button>
                      </div>

                      <h2 className="font-black text-lg text-gray-800 mb-4 flex items-center gap-2"><Plus size={20}/> Publicar Manualmente</h2>
                      <div className="space-y-4">
                          <div className="flex gap-2">
                              <div onClick={() => admFileRef.current?.click()} className="flex-1 h-40 bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors relative overflow-hidden">
                                  {admMedia && admMedia.type === 'image' ? (
                                      <img src={admMedia.url} className="w-full h-full object-cover" />
                                  ) : (
                                      <div className="text-center text-gray-400">
                                          <ImageIcon className="mx-auto mb-2" size={24}/>
                                          <span className="text-xs font-bold">Carregar Foto</span>
                                      </div>
                                  )}
                                  <input type="file" ref={admFileRef} className="hidden" accept="image/*" onChange={handleAdmMediaSelect} />
                              </div>
                              <div onClick={() => admVideoRef.current?.click()} className="flex-1 h-40 bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors relative overflow-hidden">
                                  {admMedia && admMedia.type === 'video' ? (
                                      <video src={admMedia.url} className="w-full h-full object-cover" />
                                  ) : (
                                      <div className="text-center text-gray-400">
                                          <Video className="mx-auto mb-2" size={24}/>
                                          <span className="text-xs font-bold">Carregar Vídeo</span>
                                      </div>
                                  )}
                                  <input type="file" ref={admVideoRef} className="hidden" accept="video/*" onChange={handleAdmMediaSelect} />
                              </div>
                          </div>
                          <input type="text" placeholder="Nome do Cliente" value={admFormClient} onChange={e => setAdmFormClient(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none" />
                          <input type="text" placeholder="Descrição do Anúncio (aparece no feed)" value={admFormDesc} onChange={e => setAdmFormDesc(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none" />
                          <input type="url" placeholder="Link do Anúncio (Opcional)" value={admFormLink} onChange={e => setAdmFormLink(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none" />
                          <Button onClick={handleAdmPublish} className="w-full bg-green-600 hover:bg-green-700">PUBLICAR ANÚNCIO</Button>
                      </div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
                      <h2 className="font-black text-lg text-gray-800 mb-4 flex items-center gap-2"><MonitorPlay size={20}/> Anúncios Ativos ({adPlaylist.length})</h2>
                      <div className="space-y-3">
                          {adPlaylist.map((ad) => (
                              <div key={ad.id} className="flex gap-3 items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                                  <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                      {ad.type === 'video' ? <video src={ad.url} className="w-full h-full object-cover" /> : <img src={ad.url} className="w-full h-full object-cover" />}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                      <h4 className="font-bold text-gray-800 truncate">{ad.clientName || 'Cliente Anônimo'}</h4>
                                      <p className="text-xs text-gray-500 truncate">{ad.description || 'Sem descrição'}</p>
                                  </div>
                                  <button onClick={() => handleAdmDelete(ad.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={20} /></button>
                              </div>
                          ))}
                          {adPlaylist.length === 0 && <p className="text-center text-gray-400 text-sm">Nenhum anúncio ativo.</p>}
                      </div>
                  </div>
              </main>
          </div>
      );
  }

  // USER SCREEN: AD REQUEST FORM
  if (view === ViewState.AD_REQUEST) {
      return (
          <div className="min-h-screen bg-gray-50 font-sans pb-24">
              <header className="bg-white p-4 sticky top-0 z-40 flex items-center gap-3 shadow-sm border-b border-gray-100">
                  <button onClick={() => setView(ViewState.AD_PLANS)}><ChevronLeft size={24} className="text-gray-600"/></button>
                  <h1 className="font-black text-lg text-gray-800">Enviar Anúncio</h1>
              </header>
              <main className="p-4 max-w-lg mx-auto space-y-6">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                      <div className="text-center mb-6">
                          <h2 className="font-black text-2xl text-tea-primary mb-2">Detalhes do Anúncio</h2>
                          <p className="text-sm text-gray-500">Preencha os dados abaixo para publicar seu anúncio imediatamente.</p>
                      </div>

                      <div className="space-y-4">
                          {/* Nome */}
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">SEU NOME / EMPRESA</label>
                              <input type="text" value={requestAdName} onChange={e => setRequestAdName(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none focus:border-tea-primary" placeholder="Ex: Clínica ABC"/>
                          </div>

                          {/* Mídia do Anúncio */}
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">VÍDEO OU IMAGEM DO ANÚNCIO</label>
                              <div onClick={() => requestAdFileRef.current?.click()} className="w-full h-40 bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 relative overflow-hidden">
                                  {requestAdMedia ? (
                                      requestAdMedia.type === 'video' ? <video src={requestAdMedia.url} className="w-full h-full object-cover"/> : <img src={requestAdMedia.url} className="w-full h-full object-cover"/>
                                  ) : (
                                      <div className="text-center text-gray-400">
                                          <Upload className="mx-auto mb-2"/>
                                          <span className="text-xs font-bold">Toque para carregar</span>
                                      </div>
                                  )}
                                  <input type="file" ref={requestAdFileRef} onChange={handleRequestAdMediaSelect} className="hidden" accept="image/*,video/*"/>
                              </div>
                          </div>

                          {/* Descrição */}
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">DESCRIÇÃO CURTA</label>
                              <input type="text" value={requestAdDesc} onChange={e => setRequestAdDesc(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none focus:border-tea-primary" placeholder="Ex: Promoção de inauguração"/>
                          </div>

                        

                          <Button onClick={handleSubmitAdRequest} className="w-full py-4 text-lg bg-green-600 hover:bg-green-700 uppercase font-black">PUBLICAR AGORA</Button>
                      </div>
                  </div>
              </main>
          </div>
      );
  }

  // Embaralhar e iniciar o Jogo da Memória
  const iniciarJogoMemoria = () => {
    const cartas = [
      '🐶', '🐱', '🐸', '🦋', '🐶', '🐱',
      '🐸', '🦋', '⭐', '🌈', '⭐', '🌈'
    ];

    for (let i = cartas.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
    }

    setMemoryCards(cartas);
    setMemoryFlipped([]);
    setMemoryMatched([]);
    setMemoryAttempts(0);
    setMemoryLocked(false);
  };
  // Reiniciar o Jogo das Emoções
  const iniciarJogoEmocoes = () => {
    setEmotionQuestion(0);
    setEmotionScore(0);
    setEmotionAnswered(false);
        setEmotionSelected('');
  };

  // Responder ao desafio das emoções
   const responderEmocao = (opcao: string) => {
    if (emotionAnswered) return;

    setEmotionSelected(opcao);

    if (opcao === emotionQuestions[emotionQuestion].answer) {
      setEmotionScore(prev => prev + 1);
    }

    setEmotionAnswered(true);
  };

  // Avançar para a próxima emoção
  const proximaEmocao = () => {
    setEmotionQuestion(prev => prev + 1);
    setEmotionAnswered(false);
        setEmotionSelected('');
  };
  // Virar uma carta
  const virarCartaMemoria = (index: number) => {
    if (
      memoryLocked ||
      memoryFlipped.includes(index) ||
      memoryMatched.includes(index)
    ) {
      return;
    }

    if (memoryFlipped.length === 0) {
      setMemoryFlipped([index]);
      return;
    }

    const primeiraCarta = memoryFlipped[0];
    setMemoryFlipped([primeiraCarta, index]);
    setMemoryAttempts(prev => prev + 1);
    setMemoryLocked(true);

    if (memoryCards[primeiraCarta] === memoryCards[index]) {
      setMemoryMatched(prev => [...prev, primeiraCarta, index]);

      setTimeout(() => {
        setMemoryFlipped([]);
        setMemoryLocked(false);
      }, 500);
    } else {
      setTimeout(() => {
        setMemoryFlipped([]);
        setMemoryLocked(false);
      }, 1000);
    }
  };

    // Iniciar ou reiniciar o Quebra-cabeça
  const iniciarJogoPuzzle = () => {
    const quantidade = puzzleDifficulty;

    let embaralhadas = Array.from(
      { length: quantidade },
      (_, index) => index
    );

    do {
      embaralhadas = Array.from(
        { length: quantidade },
        (_, index) => index
      );

      for (let i = embaralhadas.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [embaralhadas[i], embaralhadas[j]] = [
          embaralhadas[j],
          embaralhadas[i]
        ];
      }
    } while (
      embaralhadas.every(
        (peca, index) => peca === index
      )
    );

    setPuzzleTiles(embaralhadas);
    setPuzzleSelected(null);
    setPuzzleMoves(0);
    setPuzzleCompleted(false);
  };

  // Selecionar e trocar as peças
  const selecionarPecaPuzzle = (index: number) => {
    if (puzzleSelected === null) {
      setPuzzleSelected(index);
      return;
    }

    if (puzzleSelected === index) {
      setPuzzleSelected(null);
      return;
    }

    const novasPecas = [...puzzleTiles];

    [novasPecas[puzzleSelected], novasPecas[index]] = [
      novasPecas[index],
      novasPecas[puzzleSelected]
    ];

    setPuzzleTiles(novasPecas);
    setPuzzleMoves(prev => prev + 1);
    setPuzzleSelected(null);

    const resolvido = novasPecas.every(
      (peca, posicao) => peca === posicao
    );

    setPuzzleCompleted(resolvido);
  };

  return (
    <div className="min-h-screen bg-tea-light font-sans text-gray-800 pb-24">
      <header className="fixed top-0 left-0 right-0 bg-white border-b-2 border-gray-100 z-40 h-16 px-4 flex items-center justify-between shadow-sm">
         <div className="flex items-center gap-2">
            <h1 className="font-display font-black text-2xl text-tea-primary tracking-tight">Conexão TEA</h1>
         </div>
         <div className="flex items-center gap-3">
            <button onClick={() => setShowSearch(!showSearch)} className="p-2 text-gray-400 hover:text-tea-primary bg-gray-50 rounded-xl transition-colors"><Search size={22} /></button>
            {user.email?.toLowerCase() === 'rickbatista2014@gmail.com' && (
                <button onClick={() => setView(ViewState.ADM_LOGIN)} className="p-2 text-red-500 hover:text-red-700 bg-red-50 rounded-xl transition-colors relative">
                    <Shield size={22} />
                </button>
            )}
            <button onClick={() => setShowNotifications(!showNotifications)} className="p-2 text-gray-400 hover:text-tea-primary bg-gray-50 rounded-xl transition-colors relative">
                <Bell size={22} />
                {notifications.some(n => !n.read) && <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
            </button>
            <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-gray-400 hover:text-tea-primary bg-gray-50 rounded-xl"><Menu size={22} /></button>
         </div>
         {showSearch && (
             <div className="absolute top-16 left-0 right-0 bg-white p-3 border-b border-gray-100 shadow-md z-30 animate-in slide-in-from-top-2">
                 <input 
                    type="text" 
                    placeholder="Pesquisar..." 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-700 outline-none focus:border-tea-primary"
                    autoFocus
                 />
             </div>
         )}
         {showNotifications && (
            <div className="absolute top-16 right-4 w-80 bg-white rounded-3xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in slide-in-from-top-2">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-black text-gray-800">Notificações</h3>
                    <button onClick={() => setShowNotifications(false)}><X size={20} className="text-gray-400 hover:text-tea-primary"/></button>
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                    {notifications.map(n => (
                        <div key={n.id} className={`p-4 border-b border-gray-50 hover:bg-gray-50 flex gap-3 ${!n.read ? 'bg-blue-50/30' : ''}`}>
                            <div className="w-10 h-10 rounded-full bg-tea-light flex items-center justify-center text-tea-primary flex-shrink-0">
                                <Bell size={18} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-700 leading-snug">{n.content}</p>
                                <span className="text-[10px] font-bold text-gray-400 mt-1 block">{n.timestamp}</span>
                            </div>
                        </div>
                    ))}
                    {notifications.length === 0 && <div className="p-6 text-center text-gray-400 font-bold text-sm">Nenhuma notificação nova.</div>}
                </div>
            </div>
         )}
      </header>
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={() => setIsSettingsOpen(false)}>
           <div className="absolute right-0 top-0 bottom-0 w-80 bg-white shadow-2xl p-6 overflow-y-auto border-l-4 border-tea-primary" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-8">
                 <h2 className="font-black text-2xl text-gray-800">Menu</h2>
                 <button onClick={() => setIsSettingsOpen(false)}><X size={24} className="text-gray-400 hover:text-tea-primary"/></button>
              </div>
              <div className="space-y-2">
                 <button onClick={() => setSettingsModalType('profile')} className="w-full flex items-center gap-3 p-4 font-bold text-gray-600 hover:bg-blue-50 rounded-xl"><UserIcon size={20}/> Dados Pessoais</button>
                 <button onClick={() => setSettingsModalType('frames')} className="w-full flex items-center gap-3 p-4 font-bold text-gray-600 hover:bg-blue-50 rounded-xl"><Award size={20} className="text-pink-500"/> Molduras de Perfil</button>
                 <button onClick={() => setSettingsModalType('selo_empresa')} className="w-full flex items-center gap-3 p-4 font-bold text-gray-600 hover:bg-blue-50 rounded-xl"><Shield size={20} className="text-blue-500"/> Selos de Verificação</button>
                 <button onClick={() => { setSettingsModalType('financial'); setTempPixKey(user.pixKey || ''); }} className="w-full flex items-center gap-3 p-4 font-bold text-gray-600 hover:bg-blue-50 rounded-xl"><DollarSign size={20} className="text-green-500"/> Financeiro (Chave Pix)</button>
                 <button onClick={() => setSettingsModalType('security')} className="w-full flex items-center gap-3 p-4 font-bold text-gray-600 hover:bg-blue-50 rounded-xl"><Shield size={20} className="text-blue-900"/> Segurança</button>
                 <button onClick={() => setSettingsModalType('delete_account')} className="w-full flex items-center gap-3 p-4 font-bold text-gray-600 hover:bg-red-50 hover:text-red-500 rounded-xl transition-colors"><Trash2 size={20}/> Excluir Conta</button>
                 <div className="h-px bg-gray-200 my-4"></div>
                {true && (
  <button
    onClick={async () => {
      try {
        await AdMob.showPrivacyOptionsForm();
      } catch (error) {
        console.error("Erro ao abrir opções de privacidade:", error);
      }
    }}
    className="w-full flex items-center gap-3 p-4 font-bold text-gray-600 hover:bg-blue-50 rounded-xl"
  >
    <Shield size={20} className="text-blue-500" />
    Privacidade e consentimento
  </button>
)}

<div className="h-px bg-gray-200 my-4"></div>
<button onClick={handleLogout} className="w-full flex items-center gap-3 p-4 font-bold text-red-500 hover:bg-red-50 rounded-xl">
  <LogIn size={20} className="rotate-180"/> Sair da Conta
</button>
              </div>
           </div>
        </div>
      )}
      {settingsModalType !== 'none' && (
          <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSettingsModalType('none')}>
              <div className={`bg-white rounded-3xl w-full ${settingsModalType === 'selo_empresa' ? 'max-w-2xl' : 'max-w-sm'} p-6 shadow-2xl max-h-[90vh] overflow-y-auto`} onClick={e => e.stopPropagation()}>
                  {settingsModalType !== 'selo_empresa' && (
                      <div className="flex justify-between items-center mb-6">
                          <h3 className="font-black text-xl text-gray-800">
                              {settingsModalType === 'profile' ? 'Dados Pessoais' : 
                               settingsModalType === 'frames' ? 'Molduras de Perfil' :
                               settingsModalType === 'financial' ? 'Financeiro' :
                               settingsModalType === 'delete_account' ? 'Excluir Conta' : 'Segurança'}
                          </h3>
                          <button onClick={() => setSettingsModalType('none')}><X size={24} className="text-gray-400"/></button>
                      </div>
                  )}
                  {settingsModalType === 'profile' && (
                      <div className="space-y-4">
                           <div className="flex justify-center mb-4 relative w-fit mx-auto">
                                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-gray-100 shadow-md">
                                    <AvatarWithFrame user={user} size="xl" />
                                </div>
                                <div onClick={() => settingsAvatarInputRef.current?.click()} className="absolute bottom-0 right-0 bg-tea-primary text-white p-2 rounded-full cursor-pointer shadow-lg hover:bg-blue-600">
                                    <Camera size={16} />
                                </div>
                                <input type="file" ref={settingsAvatarInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />
                           </div>
                          <input type="text" value={tempUserData.name} onChange={e => setTempUserData({...tempUserData, name: sanitizeInput(e.target.value)})} placeholder="Nome" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold" />
                          <input type="email" value={tempUserData.email || ''} onChange={e => setTempUserData({...tempUserData, email: sanitizeInput(e.target.value)})} placeholder="Email" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold" />
                          <input type="tel" value={tempUserData.phone || ''} onChange={e => setTempUserData({...tempUserData, phone: sanitizeInput(e.target.value)})} placeholder="Telefone" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold" />
                          <Button onClick={handleSaveProfile} className="w-full mt-4 flex items-center gap-2"><Save size={18}/> Salvar</Button>
                      </div>
                  )}
                  {settingsModalType === 'frames' && (
                       <div className="space-y-6">
                           <div className="bg-yellow-50 p-4 rounded-2xl border border-yellow-100 mb-4">
                               <h4 className="font-black text-yellow-800 mb-1 flex items-center gap-2"><Award size={18}/> Molduras Exclusivas</h4>
                               <p className="text-xs text-yellow-600 font-bold leading-relaxed">Personalize seu perfil com molduras criativas e apoie a causa TEA.</p>
                           </div>

                           <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
                               <button 
                                 onClick={() => handleSelectFrame('')}
                                 className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${!user.avatarFrame ? 'border-tea-primary bg-blue-50' : 'border-gray-100 hover:bg-gray-50'}`}
                               >
                                   <AvatarWithFrame user={{...user, avatarFrame: ''}} size="md" />
                                   <span className="text-[10px] font-black uppercase">Sem Moldura</span>
                               </button>

                               {AVATAR_FRAMES.map(frame => {
                                   const isOwned = user.ownedFrames?.includes(frame.id);
                                   const isSelected = user.avatarFrame === frame.id;
                                   
                                   return (
                                       <div 
                                         key={frame.id}
                                         className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 relative ${isSelected ? 'border-tea-primary bg-blue-50' : 'border-gray-100'}`}
                                       >
                                           <AvatarWithFrame user={{...user, avatarFrame: frame.id}} size="md" />
                                           <span className="text-[10px] font-black uppercase text-center">{frame.name}</span>
                                           
                                           {isOwned ? (
                                               <button 
                                                 onClick={() => handleSelectFrame(frame.id)}
                                                 className={`w-full py-1.5 rounded-lg text-[10px] font-black uppercase transition-colors ${isSelected ? 'bg-tea-primary text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                                               >
                                                   {isSelected ? 'Selecionado' : 'Usar'}
                                               </button>
                                           ) : (
                                               <button 
                                                 onClick={() => handleBuyFrame(frame.id)}
                                                 className="w-full py-1.5 bg-yellow-500 text-white rounded-lg text-[10px] font-black uppercase hover:bg-yellow-600 shadow-sm"
                                               >
                                                   ASSISTIR ANÚNCIO
                                               </button>
                                           )}
                                       </div>
                                   );
                               })}
                           </div>
                       </div>
                  )}
                 {settingsModalType === 'financial' && (
  <div className="space-y-4">

  <div className="space-y-2">
    <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
      Sua Chave Pix
    </label>

    <input
      type="text"
      value={tempPixKey}
      onChange={e => setTempPixKey(e.target.value)}
      placeholder="CPF, E-mail, Celular ou Chave Aleatória"
      className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none focus:border-tea-primary"
    />
  </div>

  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
    <div className="flex justify-between items-center mb-2">
      <span className="text-sm font-bold text-gray-600">
        Taxa de Cadastro/Alteração
      </span>

      <span className="text-sm font-black text-gray-900">
        R$ 29,99
      </span>
    </div>

    <p className="text-[10px] text-gray-400 font-medium">
      O pagamento é processado com segurança via Google Play Billing e é necessário para cada nova chave cadastrada ou alteração.
    </p>
  </div>

  <Button
    onClick={handlePixKeyPurchase}
    disabled={isPurchasing || !tempPixKey.trim()}
    className="w-full py-4 bg-green-600 hover:bg-green-700 shadow-lg shadow-green-100 flex items-center justify-center gap-2"
  >
    {isPurchasing ? (
      <Loader2 className="animate-spin" size={20} />
    ) : (
      <Smartphone size={20} />
    )}

    {user.pixKey
      ? 'ATUALIZAR CHAVE (R$ 29,99)'
      : 'CADASTRAR CHAVE (R$ 29,99)'}
  </Button>

</div>
                  )}
                  {settingsModalType === 'security' && (
                       <div className="space-y-4">
                           <p className="text-sm text-gray-500">Para sua segurança, solicitaremos um código antes de alterar a senha.</p>
                           {!isPasswordChangeAllowed ? (
                               <>
                                   {securityCodeSent ? (
                                       <div className="space-y-2">
                                           <input type="text" placeholder="Código (123456)" value={securityCodeInput} onChange={e => setSecurityCodeInput(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-center font-black tracking-widest" />
                                           <Button onClick={handleVerifySecurityCode} className="w-full">Verificar Código</Button>
                                       </div>
                                   ) : (
                                       <Button onClick={handleSecurityCodeRequest} className="w-full">Solicitar Código de Segurança</Button>
                                   )}
                               </>
                           ) : (
                               <div className="space-y-2">
                                   <input type="password" placeholder="Nova Senha" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold" />
                                   <Button onClick={() => { window.alert("Senha alterada!"); setSettingsModalType('none'); }} className="w-full">Salvar Nova Senha</Button>
                               </div>
                           )}
                       </div>
                  )}
                  {settingsModalType === 'delete_account' && (
                      <div className="space-y-4">
                          <p className="text-sm text-gray-500">Conte-nos o motivo:</p>
                          <select value={deleteReason} onChange={e => setDeleteReason(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none">
                              <option value="">Selecione...</option>
                              <option value="not_useful">Não é útil</option>
                              <option value="privacy">Privacidade</option>
                              <option value="other">Outro</option>
                          </select>
                          <Button onClick={handleDeleteAccount} variant="danger" className="w-full" disabled={!deleteReason}>Confirmar Exclusão</Button>
                      </div>
                  )}
                  {settingsModalType === 'selo_empresa' && (
                      <div className="-m-6">
                          <SeloEmpresaRequest 
                            currentUser={user} 
                            onClose={() => setSettingsModalType('none')} 
                            onGooglePlayPurchase={handleGooglePlaySubscription}
                          />
                      </div>
                  )}
              </div>
          </div>
      )}
      <main className="pt-20 px-4 max-w-lg mx-auto pb-20">
         {view === ViewState.FEED && (
            <>
               <div className="mb-8">
                  <div className="mb-4 text-center">
                     <button onClick={() => setView(ViewState.AD_PLANS)} className="inline-block px-10 py-2 bg-red-600 text-white rounded-xl text-xs font-black shadow-md hover:bg-red-700 transition-all uppercase tracking-wider">Divulgue seu serviço aqui</button>
                   
                  </div>
                  <div className="flex items-center justify-between gap-2">
                     <div className="flex flex-col gap-3">
                        <button onClick={() => setShowDiaryModal(true)} className="flex flex-col items-center gap-1 group">
                            <div className="w-14 h-14 bg-gradient-to-br from-yellow-200 via-tea-accent to-orange-200 rounded-2xl flex items-center justify-center shadow-lg border-2 border-white ring-4 ring-yellow-400/20 group-hover:scale-110 transition-transform duration-300 relative overflow-hidden">
                               <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/notebook.png')] opacity-30"></div>
                               <BookOpen size={24} className="text-yellow-900 relative z-10" />
                            </div>
                            <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Diário</span>
                         </button>
                     </div>
                     <div className="flex-1 max-w-[310px] h-40 bg-gray-900 rounded-xl border-4 border-gray-800 shadow-2xl overflow-hidden relative group cursor-pointer" onClick={() => setShowAdModal(true)}>
                        {currentAd ? (
                            currentAd.type === 'video' ? (
                               <video src={currentAd.url} autoPlay muted playsInline className="absolute inset-0 w-full h-full object-cover brightness-110 contrast-105" />
                            ) : (
                                <img
  src={currentAd.url}
  alt="Publicidade"
  onError={() => console.error("ERRO AO CARREGAR IMAGEM DO ANÚNCIO:", currentAd.url)}
  onLoad={() => console.log("IMAGEM DO ANÚNCIO CARREGADA:", currentAd.url)}
  className="absolute inset-0 w-full h-full object-cover brightness-110 contrast-105"
/>
                            )
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-gray-600 font-bold">Sem Anúncios</div>
                        )}
                       <div className="absolute bottom-2 right-2 z-30 flex flex-col items-end gap-1">
  <span className="text-[8px] font-mono text-green-400 animate-pulse bg-black/50 px-1 rounded">
    PUBLICIDADE
  </span>

  <span
    className="text-[10px] font-black uppercase tracking-wide px-2 py-1 rounded-lg shadow-lg animate-pulse"
    style={{
      background: "linear-gradient(90deg, #2563eb, #9333ea, #ec4899, #eab308)",
      backgroundSize: "300% 300%",
      color: "#ffffff",
      textShadow: "0 1px 3px rgba(0,0,0,0.6)",
      animation: "pulse 1s infinite"
    }}
  >
    ✨ SAIBA MAIS ✨
      </span>
                        </div>
                     </div>
                     <div className="flex flex-col gap-3">
                        <button onClick={() => setShowReportModal(true)} className="flex flex-col items-center gap-1"><div className="w-14 h-14 bg-tea-secondary rounded-2xl flex items-center justify-center shadow-md"><Megaphone size={24} className="text-white" /></div><span className="text-[10px] font-black text-gray-500 uppercase">Denúncia</span></button>
                     </div>
                  </div>
               </div>
 
<CreatePost
  currentUser={
    user.email?.toLowerCase() === 'rickbatista2014@gmail.com'
      ? officialProfile
      : user
  }
  onPostCreated={async (content, image, video) => {
    const firebaseUid = auth.currentUser?.uid;

    console.log("UID FIREBASE:", firebaseUid);
    console.log("ID DO PERFIL ATUAL:", user.id);
    console.log("EMAIL DO PERFIL ATUAL:", user.email);
    console.log("AUTOR DA PUBLICAÇÃO:", user.name);

    if (!firebaseUid) {
      throw new Error("Usuário não está autenticado.");
    }

    // MANTENHA AQUI TODO O RESTANTE DO SEU CÓDIGO ATUAL
let videoUrl: string | undefined;

if (video) {
  videoUrl = await uploadImageToCloudinary(video);
}
let imageUrl: string | undefined;

if (image) {
  imageUrl = await uploadImageToCloudinary(image);
}
const newPost: Post = {
  id: "",
  content,
  ...(imageUrl ? { image: imageUrl } : {}),
  ...(videoUrl ? { video: videoUrl } : {}),
  author: user.email?.toLowerCase() === 'rickbatista2014@gmail.com'
  ? officialProfile
  : user,
  likes: 0,
  likedBy: [],
  comments: [],
  shares: 0,
  views: 0,
  timestamp: new Date().toLocaleString(),
  type: "regular",
  tags: []
};

    const docRef = await addDoc(collection(db, "posts"), {
      ...newPost,
      authorId: firebaseUid,
      userId: firebaseUid,
      createdAt: serverTimestamp()
    });

    setPosts((prev) => [
      { ...newPost, id: docRef.id },
      ...prev
    ]);
  }}
/>
               {/* Feed Tabs */}
               <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                 <button 
                   onClick={() => setFeedTab('all')}
                   className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${feedTab === 'all' ? 'bg-tea-primary text-white shadow-md' : 'bg-white text-gray-400 border border-gray-100'}`}
                 >
                   TUDO
                 </button>
                 <button 
                   onClick={() => setFeedTab('friends')}
                   className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${feedTab === 'friends' ? 'bg-tea-primary text-white shadow-md' : 'bg-white text-gray-400 border border-gray-100'}`}
                 >
                   AMIGOS
                 </button>
                 <button 
                   onClick={() => setFeedTab('groups')}
                   className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${feedTab === 'groups' ? 'bg-tea-primary text-white shadow-md' : 'bg-white text-gray-400 border border-gray-100'}`}
                 >
                   GRUPOS
                 </button>
                 <button 
                   onClick={() => setFeedTab('suggested')}
                   className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${feedTab === 'suggested' ? 'bg-tea-primary text-white shadow-md' : 'bg-white text-gray-400 border border-gray-100'}`}
                 >
                   SUGESTÕES
                 </button>
               </div>

               <div className="space-y-6">
                  {posts
                   .filter(post => {
  if (!post) return false;

  if (post.author?.id === 'sys') return true;
  if (feedTab === 'all') return true;

  if (feedTab === 'friends') 
    return !post.groupId && !post.isSuggested && post.author?.id !== 'sys';

  if (feedTab === 'groups') 
    return !!post.groupId;

  if (feedTab === 'suggested') 
    return !!post.isSuggested;

  return true;
})
                  .map((post, index) => (
  <React.Fragment key={post?.id || index}>
    <PostCard
      post={post}
      currentUser={user}
      onLike={handleLike}
      onComment={handleComment}
      onShare={handleShare}
      onReport={(type, reason) =>
        handleReportItem(type, post.id, post, reason)
      }
      onViewProfile={handleViewProfile}
      onViewPost={handleViewPost}
      onIncrementView={incrementPostView}
      onGooglePlayPurchase={handleGooglePlayPurchase}
      onGovResponse={(postId) => {
        setGovResponsePostId(postId);
        setShowGovResponseModal(true);
      }}
    />

    {index === 4 && React.createElement('capacitor-admob-native', {
  'feed-id': 'home-feed',
  'slot-key': 'anuncio-feed-apos-quinta-publicacao'
})}
  </React.Fragment>
))}
</div>

{isLoadingMorePosts && (
  <div className="flex justify-center py-6">
    <Loader2 className="animate-spin text-tea-primary" />
  </div>
)}
</>
)}
         {view === ViewState.MESSAGES && <MessagesView currentUser={user} socket={socket} onBack={() => setView(ViewState.FEED)} onStartCall={handleStartCall} />}
         {view === ViewState.TEA_PLUS && (
             <div className="space-y-4">
                 <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-3">
                       <button onClick={() => setView(ViewState.FEED)} className="p-2 bg-white rounded-full shadow-sm border border-gray-100 hover:bg-gray-50"><ChevronLeft size={24} className="text-gray-600"/></button>
                       <h2 className="text-2xl font-black text-gray-800">TEA+</h2>
                     </div>
                     <button 
                       onClick={() => setView(ViewState.TEA_PLUS_FORM)}
                       className="bg-tea-primary text-white px-4 py-2 rounded-xl text-sm font-black flex items-center gap-2 shadow-lg shadow-blue-100"
                     >
                       <Plus size={18} /> ANUNCIAR
                     </button>
                 </div>

                 <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
                     <button 
                       onClick={() => setTeaPlusTab('all')}
                       className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${teaPlusTab === 'all' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-100'}`}
                     >
                       CLASSIFICADOS
                     </button>
                     <button 
                       onClick={() => setTeaPlusTab('medical')}
                       className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${teaPlusTab === 'medical' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-100'}`}
                     >
                       MÉDICOS & ESPECIALISTAS
                     </button>
                 </div>

                 {activeTeaPlusAds.length === 0 ? (
                   <div className="bg-white p-8 rounded-3xl text-center shadow-sm border border-gray-100 mt-8">
                     <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                       <Store size={32} className="text-blue-500" />
                     </div>
                     <h3 className="text-xl font-black text-gray-800 mb-2">Nenhum anúncio encontrado</h3>
                     <p className="text-gray-500 mb-6 max-w-sm mx-auto">Encontre profissionais, serviços e produtos para a comunidade TEA ou publique seu próprio anúncio.</p>
                     <button 
                       onClick={() => setView(ViewState.TEA_PLUS_FORM)}
                       className="bg-blue-600 text-white px-6 py-3 rounded-xl font-black shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors inline-block"
                     >
                       Criar anúncio
                     </button>
                   </div>
                 ) : (
                   <div className="space-y-4">
                     {activeTeaPlusAds
                       .filter(ad => teaPlusTab === 'all' ? ad.tipo !== 'Profissional' : ad.tipo === 'Profissional')
                       .sort((a, b) => {
                         const planWeight = { premium: 3, destaque: 2, basico: 1 };
                         return (planWeight[b.plano] || 0) - (planWeight[a.plano] || 0);
                       })
                       .map(ad => (
                         <div key={ad.id} className={`bg-white rounded-3xl overflow-hidden shadow-sm border-2 transition-all ${ad.plano === 'premium' ? 'border-yellow-400 shadow-yellow-100' : ad.plano === 'destaque' ? 'border-purple-300' : 'border-gray-100'}`}>
                             {ad.plano === 'premium' && (
                               <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 text-xs font-black py-1.5 px-4 flex items-center gap-2">
                                 <Sparkles size={14} /> ANÚNCIO PREMIUM
                               </div>
                             )}
                             {ad.fotos && ad.fotos.length > 0 && (
                               <div className="aspect-video w-full bg-gray-100 relative">
                                   <img src={ad.fotos[0]} className="w-full h-full object-cover" />
                                   <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-wider">
                                     {ad.categoria}
                                   </div>
                               </div>
                             )}
                             <div className="p-5">
                             <h3 className="font-black text-xl text-gray-800 mb-2">{ad.titulo}</h3>
                             <div className="flex items-center gap-2 text-gray-500 text-sm mb-3 font-medium">
                               <MapPin size={16} /> {ad.cidade} - {ad.estado}
                             </div>
                             <p className="text-sm text-gray-600 font-medium line-clamp-2 mb-4">{ad.descricao}</p>
                             
                             <div className="flex gap-2 mt-4">
                               <a 
                                 href={`https://wa.me/55${ad.whatsapp.replace(/\D/g, '')}`} 
                                 target="_blank" 
                                 rel="noopener noreferrer"
                                 className="flex-1 bg-green-500 hover:bg-green-600 text-white font-black py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
                               >
                                 <MessageCircle size={18} /> WHATSAPP
                               </a>
                               <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-black py-3 rounded-xl flex items-center justify-center gap-2 transition-colors">
                                 VER DETALHES
                               </button>
                             </div>
                         </div>
                     </div>
                     ))}
                   </div>
                 )}
             </div>
         )}
         {view === ViewState.TEA_PLUS_FORM && (
             <div className="space-y-4">
                 <div className="flex items-center gap-3 mb-4">
                     <button onClick={() => setView(ViewState.TEA_PLUS)} className="p-2 bg-white rounded-full shadow-sm border border-gray-100 hover:bg-gray-50"><ChevronLeft size={24} className="text-gray-600"/></button>
                     <div className="flex items-center gap-3">
                       <Puzzle size={28} className="text-blue-500" />
                       <h2 className="text-2xl font-black text-gray-800">Novo Anúncio</h2>
                     </div>
                 </div>
                 
                 <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
                     <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-5 mb-6 shadow-sm">
                         <h3 className="font-black text-blue-800 mb-2 flex items-center gap-2"><Award size={20} className="text-blue-600"/> Publicação de anúncio</h3>
                        
<p className="text-sm text-blue-700 font-medium mb-4">
  Escolha seu plano de divulgação e alcance toda a comunidade Conexão TEA. Seu anúncio ficará ativo por 30 dias, com benefícios de acordo com o plano escolhido.
</p>

                         <ul className="text-sm text-blue-800 font-bold space-y-2 bg-white/50 p-3 rounded-xl">
                           <li className="flex items-center gap-2"><CheckCircle size={16} className="text-blue-500" /> Seu anúncio ficará ativo por 30 dias</li>
                           <li className="flex items-center gap-2"><CheckCircle size={16} className="text-blue-500" /> Visível para toda a comunidade</li>
                           <li className="flex items-center gap-2"><CheckCircle size={16} className="text-blue-500" /> Suporte da plataforma</li>
                         </ul>
                     </div>

                     <div>
                         <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">TÍTULO DO ANÚNCIO</label>
                         <input type="text" value={teaPlusFormTitle} onChange={e => setTeaPlusFormTitle(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none focus:border-tea-primary transition-colors" placeholder="Ex: Psicóloga especialista em autismo" />
                     </div>

                     <div>
                         <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">CATEGORIA</label>
                         <select value={teaPlusFormCategory} onChange={e => setTeaPlusFormCategory(e.target.value as any)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none focus:border-tea-primary transition-colors">
                             <option value="Psicólogos">Psicólogos</option>
                             <option value="Neuropsicólogos">Neuropsicólogos</option>
                             <option value="Fonoaudiólogos">Fonoaudiólogos</option>
                             <option value="Terapeutas ABA">Terapeutas ABA</option>
                             <option value="Escolas Inclusivas">Escolas Inclusivas</option>
                             <option value="Brinquedos Educativos">Brinquedos Educativos</option>
                             <option value="Materiais Pedagógicos">Materiais Pedagógicos</option>
                             <option value="Cursos">Cursos</option>
                             <option value="Serviços">Serviços</option>
                             <option value="Outros">Outros</option>
                         </select>
                     </div>

                     <div>
                         <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">TIPO DE ANÚNCIO</label>
                         <select value={teaPlusFormType} onChange={e => setTeaPlusFormType(e.target.value as any)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none focus:border-tea-primary transition-colors">
                             <option value="Produto">Produto</option>
                             <option value="Serviço">Serviço</option>
                             <option value="Profissional">Profissional</option>
                         </select>
                     </div>

                     <div>
                         <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">DESCRIÇÃO</label>
                         <textarea value={teaPlusFormDesc} onChange={e => setTeaPlusFormDesc(e.target.value)} rows={4} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none focus:border-tea-primary transition-colors resize-none" placeholder="Descreva o que você está anunciando..."></textarea>
                     </div>

                     <div>
                       
<label className="block text-xs font-bold text-gray-500 mb-1 ml-1">
  FOTOS OU VÍDEO (ATÉ 5)
</label>

<div className="flex gap-2">
  <label className="flex-1 bg-blue-50 border border-blue-100 rounded-xl py-3 flex items-center justify-center gap-2 text-blue-700 font-bold hover:bg-blue-100 transition-colors cursor-pointer">
    <ImageIcon size={18} />
    Adicionar Imagem

    <input
      type="file"
      accept="image/*"
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (teaPlusFormMedia.length >= 5) {
          window.alert("Máximo de 5 mídias atingido.");
          e.currentTarget.value = "";
          return;
        }

        const reader = new FileReader();

        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            setTeaPlusFormMedia(prev => [
              ...prev,
              { type: "image", url: reader.result as string, file }
            ]);
          }
        };

        reader.readAsDataURL(file);
        e.currentTarget.value = "";
      }}
    />
  </label>

  <label className="flex-1 bg-purple-50 border border-purple-100 rounded-xl py-3 flex items-center justify-center gap-2 text-purple-700 font-bold hover:bg-purple-100 transition-colors cursor-pointer">
    <Video size={18} />
    Adicionar Vídeo

    <input
      type="file"
      accept="video/*"
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (teaPlusFormMedia.length >= 5) {
          window.alert("Máximo de 5 mídias atingido.");
          e.currentTarget.value = "";
          return;
        }

        const reader = new FileReader();

        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            setTeaPlusFormMedia(prev => [
              ...prev,
              { type: "video", url: reader.result as string, file }
            ]);
          }
        };

        reader.readAsDataURL(file);
        e.currentTarget.value = "";
      }}
    />
  </label>
</div>

{teaPlusFormMedia.length > 0 && (
  <div className="mt-3 grid grid-cols-5 gap-2">
    {teaPlusFormMedia.map((media, idx) => (
      <div
        key={idx}
        className="relative rounded-lg overflow-hidden border border-gray-200 aspect-square bg-gray-100 shadow-sm"
      >
        {media.type === "video" ? (
          <video
            src={media.url}
            className="w-full h-full object-cover"
            controls
          />
        ) : (
          <img
            src={media.url}
            className="w-full h-full object-cover"
            alt="Mídia selecionada"
          />
        )}

        <button
          type="button"
          onClick={() =>
            setTeaPlusFormMedia(prev =>
              prev.filter((_, i) => i !== idx)
            )
          }
          className="absolute top-1 right-1 p-1 bg-red-500/80 text-white rounded-full backdrop-blur-sm hover:bg-red-600 transition-colors"
        >
          <X size={12} />
        </button>
      </div>
    ))}
  </div>
)}
</div>

                     <div className="grid grid-cols-2 gap-4">
                       <div>
                           <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">CIDADE</label>
                           <input type="text" value={teaPlusFormCity} onChange={e => setTeaPlusFormCity(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none focus:border-tea-primary transition-colors" placeholder="Sua cidade" />
                       </div>
                       <div>
                           <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">ESTADO</label>
                           <select value={teaPlusFormState} onChange={e => setTeaPlusFormState(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none focus:border-tea-primary transition-colors">
                               <option value="">Selecione</option>
                               <option value="SP">São Paulo</option>
                               <option value="RJ">Rio de Janeiro</option>
                               <option value="MG">Minas Gerais</option>
                               <option value="RS">Rio Grande do Sul</option>
                               <option value="PR">Paraná</option>
                               <option value="SC">Santa Catarina</option>
                               <option value="BA">Bahia</option>
                               <option value="PE">Pernambuco</option>
                               <option value="CE">Ceará</option>
                               <option value="DF">Distrito Federal</option>
                               <option value="Outro">Outro</option>
                           </select>
                       </div>
                     </div>

                     <div>
                         <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">WHATSAPP</label>
                         <input type="tel" value={teaPlusFormWhatsapp} onChange={e => setTeaPlusFormWhatsapp(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none focus:border-tea-primary transition-colors" placeholder="(00) 00000-0000" />
                     </div>

                     <div>
                         <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">NOME COMPLETO</label>
                         <input type="text" value={teaPlusFormName} onChange={e => setTeaPlusFormName(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none focus:border-tea-primary transition-colors" placeholder="Seu nome" />
                     </div>
                     <div>
                         <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">E-MAIL</label>
                         <input type="email" value={teaPlusFormEmail} onChange={e => setTeaPlusFormEmail(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none focus:border-tea-primary transition-colors" placeholder="seu@email.com" />
                     </div>
                     <div>
                         <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">CPF OU CNPJ</label>
                         <input type="text" value={teaPlusFormCpf} onChange={e => setTeaPlusFormCpf(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none focus:border-tea-primary transition-colors" placeholder="000.000.000-00" />
                     </div>

                     <div>
                         <label className="block text-xs font-bold text-gray-500 mb-2 ml-1">PLANO DE DESTAQUE</label>
                         <div className="space-y-3">
                           <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${teaPlusFormPlan === 'basico' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}>
                             <input type="radio" name="plan" value="basico" checked={teaPlusFormPlan === 'basico'} onChange={() => setTeaPlusFormPlan('basico')} className="w-5 h-5 text-blue-600" />
                             <div>
                               <div className="font-black text-gray-800">Plano Básico - R$ 19,99</div>
                               <div className="text-xs text-gray-500 font-medium">Anúncio normal na lista</div>
                             </div>
                           </label>
                           <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${teaPlusFormPlan === 'destaque' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}>
                             <input type="radio" name="plan" value="destaque" checked={teaPlusFormPlan === 'destaque'} onChange={() => setTeaPlusFormPlan('destaque')} className="w-5 h-5 text-purple-600" />
                             <div>
                               <div className="font-black text-purple-800">Plano Destaque - R$ 39,99</div>
                               <div className="text-xs text-purple-600 font-medium">Aparece no topo da lista</div>
                             </div>
                           </label>
                           <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${teaPlusFormPlan === 'premium' ? 'border-yellow-500 bg-yellow-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}>
                             <input type="radio" name="plan" value="premium" checked={teaPlusFormPlan === 'premium'} onChange={() => setTeaPlusFormPlan('premium')} className="w-5 h-5 text-yellow-600" />
                             <div>
                               <div className="font-black text-yellow-800 flex items-center gap-2">Plano Premium - R$ 59,99 <Sparkles size={14} className="text-yellow-500" /></div>
                               <div className="text-xs text-yellow-600 font-medium">Topo da lista + Selo de destaque</div>
                             </div>
                           </label>
                         </div>
                     </div>
                     
                     <button onClick={handleTeaPlusSubmit} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 mt-4">
                         <Award size={20} /> PUBLICAR ANÚNCIO - {teaPlusFormPlan === 'basico' ? 'R$ 19,99' : teaPlusFormPlan === 'destaque' ? 'R$ 39,99' : 'R$ 59,99'}
                     </button>
                 </div>
             </div>
         )}
       
         
         {view === ViewState.GAMES && (
             <div className="space-y-5 pb-6">
                 <div className="flex items-center gap-3">
                     <button
                         onClick={() => setView(ViewState.FEED)}
                         className="p-2 bg-white rounded-full shadow-sm border border-gray-100 hover:bg-gray-50"
                     >
                         <ChevronLeft size={24} className="text-gray-600" />
                     </button>
                     <div>
                         <h2 className="text-2xl font-black text-gray-800">Jogos</h2>
                         <p className="text-sm text-gray-500">Aprender e brincar no Conexão TEA</p>
                     </div>
                 </div>

                 <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-3xl p-6 text-white shadow-lg">
                     <Gamepad2 size={38} className="mb-3" />
                     <h3 className="text-xl font-black mb-2">Bem-vindo à área de jogos!</h3>
                     <p className="text-sm text-blue-50">
                         Um espaço de diversão, aprendizado e desenvolvimento,
                         com atividades feitas para jogar dentro do próprio aplicativo.
                     </p>
                 </div>

                                  {memoryGameOpen ? (
                     <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                         <div className="flex items-center justify-between mb-5">
                             <button
                                 onClick={() => setMemoryGameOpen(false)}
                                 className="flex items-center gap-2 text-gray-600 font-bold"
                             >
                                 <ChevronLeft size={22} />
                                 Voltar aos jogos
                             </button>

                             <button
                                 onClick={iniciarJogoMemoria}
                                 className="bg-blue-600 text-white px-4 py-2 rounded-xl font-bold text-sm"
                             >
                                 Reiniciar
                             </button>
                         </div>

                         <h2 className="text-2xl font-black text-center text-gray-800 mb-2">
                             Jogo da Memória
                         </h2>

                         <p className="text-sm text-gray-500 text-center mb-5">
                             Encontre os seis pares de figuras!
                         </p>

                         <div className="flex justify-center gap-6 mb-5">
                             <div className="text-center">
                                 <p className="text-xs text-gray-500">Tentativas</p>
                                 <p className="text-2xl font-black text-blue-600">{memoryAttempts}</p>
                             </div>

                             <div className="text-center">
                                 <p className="text-xs text-gray-500">Pares encontrados</p>
                                 <p className="text-2xl font-black text-green-600">
                                     {memoryMatched.length / 2} / 6
                                 </p>
                             </div>
                         </div>

                         <div className="grid grid-cols-3 gap-3">
                             {memoryCards.map((carta, index) => {
                                 const revelada =
                                     memoryFlipped.includes(index) ||
                                     memoryMatched.includes(index);

                                 return (
                                     <button
                                         key={index}
                                         onClick={() => virarCartaMemoria(index)}
                                         disabled={revelada || memoryLocked}
                                         className={`aspect-square rounded-2xl text-4xl flex items-center justify-center shadow-sm border-2 transition-all ${
                                             revelada
                                                 ? 'bg-blue-50 border-blue-300'
                                                 : 'bg-indigo-600 border-indigo-700 text-white hover:bg-indigo-500'
                                         }`}
                                     >
                                         {revelada ? carta : '❔'}
                                     </button>
                                 );
                             })}
                         </div>

                         {memoryMatched.length === memoryCards.length && (
                             <div className="mt-6 text-center bg-green-50 rounded-2xl p-5">
                                 <div className="text-4xl mb-2">🏆</div>
                                 <h3 className="text-xl font-black text-green-700">
                                     Parabéns! Você venceu!
                                 </h3>
                                 <p className="text-sm text-green-600 mt-1">
                                     Você encontrou todos os pares em {memoryAttempts} tentativas.
                                 </p>
                                 <button
                                     onClick={iniciarJogoMemoria}
                                     className="mt-4 bg-green-600 text-white px-6 py-3 rounded-xl font-bold"
                                 >
                                     Jogar novamente
                                 </button>
                             </div>
                         )}
                     </div>
                                 ) : emotionsGameOpen ? (
                      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">

                          <div className="flex items-center justify-between mb-5">
                              <button
                                  onClick={() => setEmotionsGameOpen(false)}
                                  className="flex items-center gap-2 text-gray-600 font-bold"
                              >
                                  <ChevronLeft size={22} />
                                  Voltar aos jogos
                              </button>

                              <button
                                  onClick={iniciarJogoEmocoes}
                                  className="bg-blue-600 text-white px-4 py-2 rounded-xl font-bold text-sm"
                              >
                                  Reiniciar
                              </button>
                          </div>

                          {emotionQuestion < emotionQuestions.length ? (
                              <>
                                  <h2 className="text-2xl font-black text-center text-gray-800 mb-2">
                                      Jogo das Emoções
                                  </h2>

                                  <p className="text-sm text-gray-500 text-center mb-5">
                                      Observe o rosto e descubra qual é a emoção!
                                  </p>

<div className="mb-6">
    <div className="flex justify-between text-xs font-bold text-gray-600 mb-2">
        <span>Seu progresso</span>
        <span>{emotionQuestion} de {emotionQuestions.length} concluídas</span>
    </div>

    <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
            className="h-full bg-green-500 rounded-full transition-all duration-500"
            style={{
                width: `${(emotionQuestion / emotionQuestions.length) * 100}%`
            }}
        />
    </div>
</div>

                                  <div className="text-center mb-6">
                                      <p className="text-sm font-bold text-blue-600 mb-3">
                                          Pergunta {emotionQuestion + 1} de {emotionQuestions.length}
                                      </p>

                                      <div className="text-8xl mb-4">
                                          {emotionQuestions[emotionQuestion].emoji}
                                      </div>

                                      <h3 className="text-lg font-bold text-gray-800">
                                          {emotionQuestions[emotionQuestion].question}
                                      </h3>
                                  </div>

                                 
<div className="grid grid-cols-1 gap-3">
    {emotionQuestions[emotionQuestion].options.map((opcao) => {
        const respostaCorreta =
            opcao === emotionQuestions[emotionQuestion].answer;

        const respostaSelecionada =
            opcao === emotionSelected;

        let estiloBotao =
            'bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100';

        if (emotionAnswered && respostaCorreta) {
            estiloBotao =
                'bg-green-100 border-green-500 text-green-800';
        } else if (emotionAnswered && respostaSelecionada) {
            estiloBotao =
                'bg-orange-100 border-orange-500 text-orange-800';
        }

        return (
            <button
                key={opcao}
                onClick={() => responderEmocao(opcao)}
                disabled={emotionAnswered}
                className={`${estiloBotao} border-2 rounded-2xl p-4 font-bold transition-all disabled:cursor-default`}
            >
                {opcao}

                {emotionAnswered && respostaCorreta && (
                    <span className="ml-2">✓</span>
                )}

                {emotionAnswered && respostaSelecionada && !respostaCorreta && (
                    <span className="ml-2">✗</span>
                )}
            </button>
        );
    })}
</div>


                                 
                                  {emotionAnswered && (
                                      <div className={`mt-5 text-center rounded-2xl p-4 ${
                                          emotionSelected === emotionQuestions[emotionQuestion].answer
                                              ? 'bg-green-50'
                                              : 'bg-orange-50'
                                      }`}>
                                          <p className={`font-black text-lg mb-2 ${
                                              emotionSelected === emotionQuestions[emotionQuestion].answer
                                                  ? 'text-green-700'
                                                  : 'text-orange-700'
                                          }`}>
                                              {emotionSelected === emotionQuestions[emotionQuestion].answer
                                                  ? '🎉 Muito bem! Você acertou!'
                                                  : '💛 Vamos aprender juntos!'}
                                          </p>

                                          {emotionSelected !== emotionQuestions[emotionQuestion].answer && (
                                              <p className="text-sm text-gray-700 mb-2">
                                                  A resposta correta é: <strong>{emotionQuestions[emotionQuestion].answer}</strong>
                                              </p>
                                          )}

                                          <p className="text-sm text-gray-700 mb-4">
                                              {emotionQuestions[emotionQuestion].answer === 'Alegria'
                                                  ? 'A alegria aparece quando estamos felizes.'
                                                  : emotionQuestions[emotionQuestion].answer === 'Tristeza'
                                                  ? 'A tristeza pode aparecer quando algo nos deixa chateados.'
                                                  : emotionQuestions[emotionQuestion].answer === 'Raiva'
                                                  ? 'A raiva pode aparecer quando algo nos incomoda.'
                                                  : emotionQuestions[emotionQuestion].answer === 'Medo'
                                                  ? 'O medo pode aparecer quando sentimos que algo é assustador.'
                                                  : emotionQuestions[emotionQuestion].answer === 'Surpresa'
                                                  ? 'A surpresa aparece quando acontece algo inesperado.'
                                                  : 'A calma aparece quando estamos tranquilos e relaxados.'}
                                          </p>

                                          <button
                                              onClick={proximaEmocao}
                                              className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold"
                                          >
                                              Próxima pergunta
                                          </button>
                                      </div>
                                  )}


                                  <p className="text-center text-sm font-bold text-gray-600 mt-5">
                                      Pontuação: {emotionScore} pontos
                                  </p>
                              </>
                          ) : (
                              <div className="text-center py-6">
                                  <div className="text-6xl mb-4">🏆</div>


<h2 className="text-2xl font-black text-green-700">
    {emotionScore === 6
        ? '🌟 Excelente! Você acertou tudo!'
        : emotionScore >= 4
        ? '👏 Muito bem! Você está indo muito bem!'
        : emotionScore >= 2
        ? '💛 Você está aprendendo! Continue!'
        : '❤️ Vamos tentar novamente! Você consegue!'}
</h2>


                                  <p className="text-gray-600 mt-3">
                                      Sua pontuação foi:
                                  </p>

                                  <p className="text-4xl font-black text-blue-600 my-4">
                                      {emotionScore} / 6
                                  </p>

<div className="flex justify-center gap-2 my-4">
    {Array.from({ length: 6 }, (_, index) => (
        <span
            key={index}
            className={`text-3xl ${
                index < emotionScore
                    ? 'text-yellow-400'
                    : 'text-gray-300'
            }`}
        >
            ★
        </span>
    ))}
</div>

<p className="text-sm font-bold text-gray-600 mb-4">
    {emotionScore} de 6 estrelas conquistadas!
</p>

                                  <button
                                      onClick={iniciarJogoEmocoes}
                                      className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold"
                                  >
                                      Jogar novamente
                                  </button>
                              </div>
                          )}
                    
                      </div>
                
) : puzzleGameOpen ? (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-5">
            <button
                onClick={() => setPuzzleGameOpen(false)}
                className="flex items-center gap-2 text-gray-600 font-bold"
            >
                <ChevronLeft size={20} />
                Voltar
            </button>

            {puzzleImage !== null && puzzleTiles.length > 0 && (
                <button
                    onClick={iniciarJogoPuzzle}
                    className="text-blue-600 font-bold text-sm"
                >
                    Reiniciar
                </button>
            )}
        </div>
{puzzleImage === null ? (
    <>
        <div className="text-center mb-5">
            <div className="text-4xl mb-2">🧩</div>
            <h2 className="text-xl font-black text-gray-800">
                Escolha uma imagem
            </h2>
            <p className="text-sm text-gray-500 mt-2">
                Qual figura você deseja montar?
            </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
           {puzzleImages.map((imagem, index) => (
                <button
                    key={index}
                    onClick={() => setPuzzleImage(index)}
                    className="bg-blue-50 border-2 border-blue-100 rounded-2xl p-4 text-center hover:border-blue-400 transition-all"
                >
                    <img
    src={imagem.src}
    alt={imagem.nome}
    className="w-full aspect-square object-cover rounded-xl mb-2"
/>
                    <span className="font-bold text-gray-700">
                        {imagem.nome}
                    </span>
                </button>
            ))}
        </div>
    </>
) : puzzleTiles.length === 0 ? (
    <>
        <div className="text-center mb-5">
            <div className="text-4xl mb-2">🎯</div>
            <h2 className="text-xl font-black text-gray-800">
                Escolha a dificuldade
            </h2>
            <p className="text-sm text-gray-500 mt-2">
                Selecione quantas peças deseja montar.
            </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
            {[
                { nome: 'Fácil', quantidade: 4 },
                { nome: 'Médio', quantidade: 9 },
                { nome: 'Difícil', quantidade: 16 },
                { nome: 'Desafio', quantidade: 25 }
            ].map((nivel) => (
                <button
                    key={nivel.quantidade}
                    onClick={() => setPuzzleDifficulty(nivel.quantidade)}
                    className={`rounded-xl p-3 border-2 font-bold ${
                        puzzleDifficulty === nivel.quantidade
                            ? 'border-blue-500 bg-blue-100 text-blue-700'
                            : 'border-gray-200 bg-gray-50 text-gray-600'
                    }`}
                >
                    {nivel.nome}
                    <span className="block text-xs font-normal mt-1">
                        {nivel.quantidade} peças
                    </span>
                </button>
            ))}
        </div>

        <button
            onClick={iniciarJogoPuzzle}
            className="w-full mt-6 bg-blue-600 text-white rounded-xl py-4 font-black"
        >
            Começar a jogar
        </button>

        <button
            onClick={() => setPuzzleImage(null)}
            className="w-full mt-3 text-gray-500 font-bold py-2"
        >
            Escolher outra imagem
        </button>
    </>
) : (
    <>
        <div className="text-center mb-5">
            <h2 className="text-xl font-black text-gray-800">
                Monte seu quebra-cabeça!
            </h2>
            <p className="text-sm text-blue-600 font-bold mt-2">
                Movimentos: {puzzleMoves}
                    </p>
                </div>
{puzzleImagemSelecionada && (
    <div className="mb-4">
        <p className="text-sm text-gray-500 font-bold mb-2">
            Imagem para montar
        </p>

        <img
            src={puzzleImagemSelecionada.src}
            alt={puzzleImagemSelecionada.nome}
            className="w-full max-w-xs mx-auto rounded-xl object-cover"
        />
    </div>
)}
                {puzzleCompleted ? (
                    <div className="text-center py-6">
                        <div className="text-5xl mb-3">🎉</div>
                        <h3 className="text-xl font-black text-green-600">
                            Parabéns!
                        </h3>
                        <p className="text-gray-600 mt-2">
                            Você montou o quebra-cabeça!
                        </p>
                        <button
                            onClick={iniciarJogoPuzzle}
                            className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold mt-5"
                        >
                            Jogar novamente
                        </button>
                    </div>
                ) : (
                    <div
                        className="grid gap-2"
                        style={{
                            gridTemplateColumns: `repeat(${Math.sqrt(puzzleDifficulty)}, minmax(0, 1fr))`
                        }}
                    >
                       
{puzzleTiles.map((peca, index) => {
    const tamanho = Math.sqrt(puzzleDifficulty);
    const coluna = peca % tamanho;
    const linha = Math.floor(peca / tamanho);

    const posicaoX = (coluna / (tamanho - 1)) * 100;
    const posicaoY = (linha / (tamanho - 1)) * 100;

    return (
        <button
            key={index}
            onClick={() => selecionarPecaPuzzle(index)}
            aria-label={`Peça ${index + 1}`}
            className={`aspect-square rounded-xl border-2 overflow-hidden transition-all ${
                puzzleSelected === index
                    ? 'border-blue-500 scale-95'
                    : 'border-gray-200'
            }`}
            style={{
                backgroundImage: puzzleImagemSelecionada
                    ? `url("${puzzleImagemSelecionada.src}")`
                    : 'none',
                backgroundSize: `${tamanho * 100}% ${tamanho * 100}%`,
                backgroundPosition: `${posicaoX}% ${posicaoY}%`,
                backgroundRepeat: 'no-repeat'
            }}
        />
    );
})}

                    </div>
                )}
            </>
        )}
      </div>

) : babyGameOpen ? (
    <div className="fixed inset-0 z-50 w-full h-[100dvh] overflow-y-auto overscroll-contain bg-white p-2 sm:p-3">
        <div className="flex items-center justify-between mb-5">
            <button
                onClick={() => setBabyGameOpen(false)}
                className="flex items-center gap-2 text-gray-600 font-bold"
            >
                <ChevronLeft size={20} />
                Voltar aos jogos
            </button>
            <span className="text-pink-600 font-black">👶 Meu Bebê</span>
        </div>

        <div className="text-center mb-2">
            <div className="hidden">
                {babyProfile
                    ? babyProfile.sex === 'menino' ? '👶🏻' : '👶🏻'
                    : '🍼'}
            </div>
            <h2 className="text-2xl font-black text-gray-800">
                Meu Bebê – Uma Jornada de Amor
            </h2>
            <p className="text-sm text-gray-500 mt-2">
                Cuide, acompanhe o crescimento e conquiste recompensas!
            </p>

{babyProfile && (
    <div className="mt-2 grid grid-cols-1 gap-3 w-full items-start">
<BabyWorld3D
    environment={babyEnvironment}
    outfit={babyOutfit}
    sex={babyProfile.sex}
    ageDays={babyAgeDays}
/>
<div className="rounded-2xl overflow-hidden border border-pink-200">
    <div className="bg-gradient-to-b from-sky-100 to-pink-50 p-5 text-center">
        <div className="text-5xl mb-2">
            {babyEnvironment === 'quarto' ? '🛏️' :
             babyEnvironment === 'sala' ? '🛋️' :
             babyEnvironment === 'cozinha' ? '🍽️' :
             babyEnvironment === 'banheiro' ? '🛁' :
             babyEnvironment === 'escola' ? '🏫' : '🌳'}
        </div>

        <h3 className="font-black text-gray-800 text-lg">
            {babyEnvironment === 'quarto' ? 'Quarto do bebê' :
             babyEnvironment === 'sala' ? 'Sala de estar' :
             babyEnvironment === 'cozinha' ? 'Cozinha' :
             babyEnvironment === 'banheiro' ? 'Banheiro' :
             babyEnvironment === 'escola' ? 'Escola' : 'Passeio no parque'}
        </h3>

        <p className="text-sm text-gray-600 mt-1">
            {babyProfile.name} está aqui!
        </p>
    </div>

    <div className="bg-white p-3">
        <p className="font-bold text-gray-700 text-sm mb-2">
            📍 Onde vamos?
        </p>

        <div className="grid grid-cols-3 gap-2">
            {[
                { id: 'quarto', label: 'Quarto', emoji: '🛏️' },
                { id: 'sala', label: 'Sala', emoji: '🛋️' },
                { id: 'cozinha', label: 'Cozinha', emoji: '🍽️' },
                { id: 'banheiro', label: 'Banheiro', emoji: '🛁' },
                { id: 'escola', label: 'Escola', emoji: '🏫' },
                { id: 'parque', label: 'Parque', emoji: '🌳' },
            ].map(ambiente => (
                <button
                    key={ambiente.id}
                    type="button"
                    onClick={() => setBabyEnvironment(ambiente.id)}
                    className={`rounded-xl border-2 p-2 text-sm font-bold ${
                        babyEnvironment === ambiente.id
                            ? 'border-pink-500 bg-pink-50 text-pink-700'
                            : 'border-gray-200 text-gray-600'
                    }`}
                >
                    <span className="block text-2xl mb-1">
                        {ambiente.emoji}
                    </span>
                    {ambiente.label}
                </button>
            ))}
        </div>
    </div>
</div>

        <div className="grid grid-cols-2 gap-2">
    <div className="bg-yellow-50 rounded-xl p-3 text-center flex flex-col items-center justify-center">
        <img
            src="/moeda-10-tea.png"
            alt="Moeda 10 TEA"
            className="w-20 h-20 object-contain"
        />
        <p className="text-sm font-black text-yellow-700">
    Saldo: {user.teaBalance ?? 0} TEA
</p>
    </div>

    <div className="bg-blue-50 rounded-xl p-3 text-center">
        <div className="text-xl">🏆</div>
        <p className="text-xs text-gray-500">Nível</p>
        <p className="font-black text-blue-600">{babyLevel}</p>
    </div>

         

         
        </div>

        <div className="bg-white border border-pink-100 rounded-2xl p-4">
            <h3 className="font-black text-gray-800 mb-3">
                Cuidados de hoje
            </h3>

            <div className="space-y-2">
                {[
                    { id: 'refeicao1', label: '🍽️ Primeira refeição' },
                    { id: 'refeicao2', label: '🍽️ Segunda refeição' },
                    { id: 'refeicao3', label: '🍽️ Terceira refeição' },
                    { id: 'remedio', label: '💊 Remédio prescrito' },
                    { id: 'banho', label: '🛁 Banho' },
                    { id: 'sono', label: '😴 Sono' },
                    { id: 'brincar', label: '🧸 Brincar' },
                    { id: 'estudar', label: '📚 Aprender e estudar' },
                    { id: 'trocarRoupa', label: '👕 Trocar roupa' },
                    { id: 'lazer', label: '🌳 Lazer' },
                ].map(cuidado => (
                    <button
                        key={cuidado.id}
                        type="button"
                        disabled={
                            babyCareSaving ||
                            babyCareTasks.includes(cuidado.id)
                        }
                        onClick={() => registrarCuidadoBebe(cuidado.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-left ${
                            babyCareTasks.includes(cuidado.id)
                                ? 'bg-green-50 border-green-200 text-green-700'
                                : 'bg-gray-50 border-gray-100 text-gray-700'
                        }`}
                    >
                        <span className="font-bold text-sm">
                            {cuidado.label}
                        </span>
                        <span>
                            {babyCareTasks.includes(cuidado.id)
                                ? '✅'
                                : '+10 TEA'}
                        </span>
                    </button>
                ))}
            </div>

            {babyCareSaving && (
                <p className="text-xs text-gray-500 mt-3 text-center">
                    Salvando cuidado...
                </p>
            )}

            {babyError && (
                <p className="text-sm text-red-600 mt-3 text-center">
                    {babyError}
                </p>
            )}
        </div>
    </div>
)}

        </div>

        {babyLoading ? (
            <p className="text-center text-gray-500 py-6">
                Carregando os dados do bebê...
            </p>
        ) : babyProfile ? (
            <div className="bg-pink-50 rounded-2xl p-5 text-center">
                <h3 className="text-2xl font-black text-pink-700">
                    {babyProfile.name}
                </h3>

                <p className="text-gray-600 mt-2">
                    {babyProfile.sex === 'menino' ? 'Menino' : 'Menina'}
                </p>

<div className="mt-5 bg-white rounded-2xl p-4">
    <h3 className="font-black text-gray-800 mb-3">
        👕 Escolha a roupa do bebê
    </h3>

    <div className="grid grid-cols-2 gap-3">
        {[
            { id: 'body-azul', label: 'Body azul', emoji: '👶🏻' },
            { id: 'body-rosa', label: 'Body rosa', emoji: '👶🏻' },
            { id: 'macacao', label: 'Macacão', emoji: '🧸' },
            { id: 'roupa-passeio', label: 'Roupa de passeio', emoji: '🌈' },
        ].map(roupa => (
            <button
                key={roupa.id}
                type="button"
                onClick={async () => {
                    const firebaseUser = auth.currentUser;

                    if (!firebaseUser || firebaseUser.isAnonymous) {
                        setBabyError('Entre em uma conta para salvar a roupa.');
                        return;
                    }

                    try {
                        const babyRef = doc(
                            db,
                            'users',
                            firebaseUser.uid,
                            'babyGame',
                            'profile'
                        );

                        await updateDoc(babyRef, {
                            outfit: roupa.id
                        });

                        setBabyOutfit(roupa.id);
                        setBabyError('');
                    } catch (error) {
                        console.error('Erro ao salvar roupa:', error);
                        setBabyError('Não foi possível salvar a roupa.');
                    }
                }}
                className={`rounded-xl border-2 p-3 font-bold text-sm ${
                    babyOutfit === roupa.id
                        ? 'border-pink-500 bg-pink-50 text-pink-700'
                        : 'border-gray-200 text-gray-700'
                }`}
            >
                <span className="block text-3xl mb-2">
                    {roupa.emoji}
                </span>
                {roupa.label}
                {babyOutfit === roupa.id && (
                    <span className="block mt-1">✅ Escolhida</span>
                )}
            </button>
        ))}
    </div>
</div>

                <div className="mt-5 bg-white rounded-2xl p-4">
                    <p className="text-sm text-gray-500 font-bold">
                        IDADE DO BEBÊ
                    </p>
                    <p className="text-3xl font-black text-pink-600 mt-1">
                        {babyAgeDays} {babyAgeDays === 1 ? 'dia' : 'dias'}
                    </p>
                </div>

                <p className="text-sm text-gray-600 mt-4">
                    Seu bebê está crescendo conforme passam as horas!
                </p>
            </div>
        ) : (
            <div className="space-y-4">
                <h3 className="text-lg font-black text-gray-800">
                    Cadastre seu bebê
                </h3>

                <div>
                    <label className="block text-sm font-bold text-gray-600 mb-2">
                        Nome do bebê
                    </label>
                    <input
                        type="text"
                        value={babyNameInput}
                        onChange={e => setBabyNameInput(e.target.value)}
                        placeholder="Digite o nome do bebê"
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-pink-400"
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold text-gray-600 mb-2">
                        Escolha o sexo
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => setBabySexInput('menino')}
                            className={`p-4 rounded-xl border-2 font-bold ${
                                babySexInput === 'menino'
                                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                                    : 'border-gray-200'
                            }`}
                        >
                            👦 Menino
                        </button>

                        <button
                            type="button"
                            onClick={() => setBabySexInput('menina')}
                            className={`p-4 rounded-xl border-2 font-bold ${
                                babySexInput === 'menina'
                                    ? 'border-pink-500 bg-pink-50 text-pink-700'
                                    : 'border-gray-200'
                            }`}
                        >
                            👧 Menina
                        </button>
                    </div>
                </div>

                <p className="text-sm text-gray-500">
                    Seu bebê começará com 1 dia de vida.
                </p>

                {babyError && (
                    <p className="text-sm text-red-600 font-bold">
                        {babyError}
                    </p>
                )}

                <button
                    onClick={salvarCadastroBebe}
                    disabled={babyLoading}
                    className="w-full bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-black py-4 rounded-xl"
                >
                    {babyLoading ? 'Salvando...' : '👶 Criar meu bebê'}
                </button>
            </div>
        )}

        {babyError && babyProfile && (
            <p className="text-sm text-red-600 font-bold mt-4 text-center">
                {babyError}
            </p>
        )}
    </div>

) : adventureGameOpen ? (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-5">
            <button
                onClick={() => setAdventureGameOpen(false)}
                className="flex items-center gap-2 text-gray-600 font-bold"
            >
                <ChevronLeft size={20} />
                Voltar
            </button>
            <span className="text-sm font-bold text-blue-600">
                🏕️ Aventura
            </span>
        </div>

        <div className="text-center mb-5">
            <div className="text-4xl mb-2">🌳</div>
            <h2 className="text-xl font-black text-gray-800">
                Aventura na Floresta
            </h2>
            <p className="text-sm text-gray-500 mt-2">
                Encontre os 4 tesouros e chegue à bandeira!
            </p>
        </div>

        <div className="flex justify-around mb-5">
            <div className="text-center">
                <div className="text-xl">💎</div>
                <p className="text-sm font-bold text-blue-700">
                    {adventureCollected.length}/4 tesouros
                </p>
            </div>
            <div className="text-center">
                <div className="text-xl">👣</div>
                <p className="text-sm font-bold text-green-700">
                    {adventureMoves} movimentos
                </p>
            </div>
        </div>

        <div className="grid grid-cols-5 gap-2 max-w-sm mx-auto mb-6">
            {adventureMap.map((item, index) => (
                <div
                    key={index}
                    className="aspect-square flex items-center justify-center rounded-xl border-2 border-green-200 bg-green-50 text-2xl"
                >
                    {index === adventurePosition
                        ? '🧑‍🚀'
                        : item === '💎' && adventureCollected.includes(index)
                            ? '🌿'
                            : item}
                </div>
            ))}
        </div>

        {adventureCompleted ? (
            <div className="text-center bg-green-50 rounded-2xl p-5">
                <div className="text-5xl mb-3">🏆</div>
                <h3 className="text-xl font-black text-green-700">
                    Parabéns, aventureiro!
                </h3>
                <p className="text-sm text-gray-600 mt-2">
                    Você encontrou todos os tesouros e terminou a aventura!
                </p>
                <button
                    onClick={() => {
                        setAdventurePosition(0);
                        setAdventureCollected([]);
                        setAdventureMoves(0);
                        setAdventureCompleted(false);
                    }}
                    className="w-full bg-green-600 text-white font-black py-3 rounded-xl mt-5"
                >
                    Jogar novamente
                </button>
            </div>
        ) : (
            <>
                <p className="text-center text-sm text-gray-500 mb-3">
                    Use as setas para explorar a floresta.
                </p>
{adventureMessage && (
    <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-3 mb-4 text-center">
        <p className="text-sm font-bold text-yellow-700">
            {adventureMessage}
        </p>
    </div>
)}
                <div className="grid grid-cols-3 gap-2 max-w-48 mx-auto">
                    <div />
                    <button
                        onClick={() => moverAventureiro('cima')}
                        className="bg-blue-500 text-white rounded-xl py-3 text-2xl font-black"
                    >
                        ⬆️
                    </button>
                    <div />

                    <button
                        onClick={() => moverAventureiro('esquerda')}
                        className="bg-blue-500 text-white rounded-xl py-3 text-2xl font-black"
                    >
                        ⬅️
                    </button>
                    <button
                        onClick={() => moverAventureiro('baixo')}
                        className="bg-blue-500 text-white rounded-xl py-3 text-2xl font-black"
                    >
                        ⬇️
                    </button>
                    <button
                        onClick={() => moverAventureiro('direita')}
                        className="bg-blue-500 text-white rounded-xl py-3 text-2xl font-black"
                    >
                        ➡️
                    </button>
                </div>
            </>
        )}
    </div>

      
) : actionGameOpen ? (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-5">
            <button
                onClick={() => setActionGameOpen(false)}
                className="flex items-center gap-2 text-gray-600 font-bold"
            >
                <ChevronLeft size={20} />
                Voltar aos jogos
            </button>
            <span className="font-black text-yellow-600">
                ⭐ {actionScore} pontos
            </span>
        </div>

        <div className="text-center mb-5">
            <div className="text-4xl mb-2">⚡</div>
            <h2 className="text-xl font-black text-gray-800">
                Jogos de Ação
            </h2>
            <p className="text-sm text-gray-500 mt-2">
                Avance pelo caminho, colete estrelas e evite os obstáculos!
            </p>
        </div>

        <div className="grid grid-cols-5 gap-2 mb-5">
            {actionObjects.map((objeto, index) => (
                <div
                    key={index}
                    className={`rounded-xl h-14 flex items-center justify-center text-2xl ${
                        index === actionPosition
                            ? 'bg-blue-100 border-2 border-blue-500'
                            : actionCollected.includes(index)
                                ? 'bg-yellow-100'
                                : 'bg-gray-100'
                    }`}
                >
                    {index === actionPosition
                        ? '🧑'
                        : actionCollected.includes(index)
                            ? '✨'
                            : objeto}
                </div>
            ))}
        </div>

        {actionGameOver ? (
            <div className="bg-yellow-50 rounded-2xl p-4 text-center mb-4">
                <div className="text-4xl mb-2">
                    {actionPosition === actionObjects.length - 1 ? '🏆' : '💥'}
                </div>
                <h3 className="font-black text-gray-800">
                    {actionPosition === actionObjects.length - 1
                        ? 'Parabéns! Você venceu!'
                        : 'Fim de jogo!'}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                    Sua pontuação: {actionScore} pontos
                </p>
                <button
                    onClick={() => {
                        setActionPosition(0);
                        setActionScore(0);
                        setActionGameOver(false);
                        setActionCollected([]);
                    }}
                    className="mt-3 bg-blue-500 text-white rounded-xl px-5 py-3 font-bold"
                >
                    Jogar novamente
                </button>
            </div>
        ) : (
            <div className="grid grid-cols-2 gap-3">
                <button
                    onClick={() => moverPersonagemAcao('cima')}
                    className="bg-blue-500 text-white rounded-xl py-3 font-bold"
                >
                                        ⬆️ Pular
                </button>
                <button
                    onClick={() => moverPersonagemAcao('baixo')}
                    className="bg-blue-500 text-white rounded-xl py-3 font-bold"
                >
                    Avançar ⬇️
                </button>
            </div>
        )}
    </div>
) : logicGameOpen ? (
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">

        <div className="flex items-center justify-between mb-5">
            <button
                onClick={() => setLogicGameOpen(false)}
                className="flex items-center gap-2 text-gray-600 font-bold"
            >
                <ChevronLeft size={20} />
                Voltar
            </button>
        </div>

        <div className="text-center mb-5">
            <div className="text-4xl mb-2">🎨</div>
            <h2 className="text-xl font-black text-gray-800">
                Desafios de Lógica
            </h2>
            <p className="text-sm text-gray-500 mt-2">
                Prepare-se para resolver desafios!
            </p>
        </div>

       
        {logicQuestion < logicQuestions.length ? (
            <>
                <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-bold text-blue-700">
                        Pergunta {logicQuestion + 1} de {logicQuestions.length}
                    </span>
                    <span className="text-sm font-bold text-green-600">
                        ⭐ {logicScore} pontos
                    </span>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-3 mb-5">
                    <div
                        className="bg-blue-500 h-3 rounded-full transition-all"
                        style={{
                            width: `${((logicQuestion + 1) / logicQuestions.length) * 100}%`
                        }}
                    />
                </div>

                <div className="bg-blue-50 rounded-2xl p-5 text-center mb-5">
                    <span className="text-xs font-black text-blue-600 uppercase">
                        {logicQuestions[logicQuestion].category}
                    </span>
                    <h3 className="text-lg font-black text-gray-800 mt-2">
                        {logicQuestions[logicQuestion].question}
                    </h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {logicQuestions[logicQuestion].options.map((opcao, index) => (
                        <button
                            key={index}
                            disabled={logicAnswered}
                            onClick={() => responderLogica(opcao)}
                            className={`rounded-2xl p-5 text-3xl font-bold border-2 transition-all ${
                                logicAnswered && opcao === logicQuestions[logicQuestion].answer
                                    ? 'bg-green-100 border-green-500'
                                    : logicAnswered && opcao === logicSelected
                                        ? 'bg-orange-100 border-orange-500'
                                        : 'bg-white border-gray-200 hover:border-blue-400'
                            }`}
                        >
                            {opcao}
                        </button>
                    ))}
                </div>

                {logicAnswered && (
                    <div className="mt-5 text-center">
                        <p className={`font-black text-lg ${
                            logicSelected === logicQuestions[logicQuestion].answer
                                ? 'text-green-600'
                                : 'text-orange-600'
                        }`}>
                            {logicSelected === logicQuestions[logicQuestion].answer
                                ? '🎉 Muito bem! Você acertou!'
                                : '💪 Não desista! Vamos continuar!'}
                        </p>

                        <button
                            onClick={proximaLogica}
                            className="w-full bg-blue-600 text-white font-black py-3 rounded-xl mt-4"
                        >
                            {logicQuestion === logicQuestions.length - 1
                                ? 'Ver resultado'
                                : 'Próxima pergunta'}
                        </button>
                    </div>
                )}
            </>
        ) : (
            <div className="text-center py-6">
                <div className="text-5xl mb-3">🏆</div>
                <h3 className="text-2xl font-black text-green-600">
                    Parabéns!
                </h3>
                <p className="text-gray-600 mt-3">
                    Você terminou os desafios de lógica!
                </p>
                <p className="text-2xl font-black text-blue-700 mt-4">
                    ⭐ {logicScore} de {logicQuestions.length} pontos
                </p>

                <button
                    onClick={() => {
                        setLogicQuestion(0);
                        setLogicScore(0);
                        setLogicAnswered(false);
                        setLogicSelected('');
                    }}
                    className="w-full bg-green-600 text-white font-black py-3 rounded-xl mt-5"
                >
                    Jogar novamente
                </button>
            </div>
        )}

    </div>
) : (

                      <div className="grid grid-cols-2 gap-3">

                    <button
    onClick={() => {
        iniciarJogoMemoria();
        setMemoryGameOpen(true);
    }}
    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-left hover:shadow-md transition-all"
>
    <div className="text-4xl mb-3">🧠</div>
    <h3 className="font-black text-gray-800">Jogo da Memória</h3>
    <p className="text-xs text-gray-500 mt-1">Encontre os pares de figuras.</p>
    <span className="inline-block mt-3 text-xs font-bold text-green-600">Jogar agora</span>
</button>

                                 
<button
    onClick={() => {
        setPuzzleImage(null);
        setPuzzleDifficulty(9);
        setPuzzleTiles([]);
        setPuzzleMoves(0);
        setPuzzleCompleted(false);
        setPuzzleSelected(null);
        setPuzzleGameOpen(true);
    }}
    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-left w-full"
>
    <div className="text-4xl mb-3">🧩</div>
    <h3 className="font-black text-gray-800">Quebra-cabeça</h3>
    <p className="text-xs text-gray-500 mt-1">
        Monte imagens e descubra figuras.
    </p>
    <span className="inline-block mt-3 text-xs font-bold text-blue-600">
        Jogar agora
    </span>
</button>


                                       <button
                        onClick={() => {
                            iniciarJogoEmocoes();
                            setEmotionsGameOpen(true);
                        }}
                        className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-left hover:shadow-md transition-all"
                    >
                        <div className="text-4xl mb-3">😊</div>
                        <h3 className="font-black text-gray-800">Jogo das Emoções</h3>
                        <p className="text-xs text-gray-500 mt-1">Aprenda a reconhecer emoções.</p>
                        <span className="inline-block mt-3 text-xs font-bold text-green-600">Jogar agora</span>
                    </button>

                   
<button
    onClick={() => {
        setLogicQuestion(0);
        setLogicScore(0);
        setLogicAnswered(false);
        setLogicSelected('');
        setLogicGameOpen(true);
    }}
    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-left hover:shadow-md transition-all"
>
    <div className="text-4xl mb-3">🎨</div>
    <h3 className="font-black text-gray-800">Desafios de Lógica</h3>
    <p className="text-xs text-gray-500 mt-1">
        Explore cores, formas e sequências.
    </p>
    <span className="inline-block mt-3 text-xs font-bold text-green-600">
        Jogar agora
    </span>
</button>


                    <button
    onClick={() => {
        setAdventurePosition(0);
        setAdventureCollected([]);
        setAdventureMoves(0);
        setAdventureCompleted(false);
        setAdventureGameOpen(true);
    }}
    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-left w-full"
>
    <div className="text-4xl mb-3">🏕️</div>
    <h3 className="font-black text-gray-800">Jogos de Aventura</h3>
    <p className="text-xs text-gray-500 mt-1">
        Explore mundos, descubra caminhos e encontre tesouros.
    </p>
    <span className="inline-block mt-3 text-xs font-bold text-green-600">
        Jogar agora
    </span>
</button>
<button
    onClick={() => {
        setActionPosition(0);
        setActionScore(0);
        setActionGameOver(false);
        setActionCollected([]);
        setActionGameOpen(true);
    }}
    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-left w-full"
>
    <div className="text-4xl mb-3">⚡</div>
    <h3 className="font-black text-gray-800">Jogos de Ação</h3>
    <p className="text-xs text-gray-500 mt-1">
        Desvie de obstáculos, colete objetos e supere desafios.
    </p>
    <span className="inline-block mt-3 text-xs font-bold text-blue-600">
        Jogar agora
    </span>
</button>

<button
    onClick={async () => {
        setBabyGameOpen(true);
        await carregarCadastroBebe();
    }}
    className="bg-white rounded-2xl p-4 shadow-sm border border-pink-100 text-left w-full"
>
    <div className="text-4xl mb-3">👶</div>
    <h3 className="font-black text-gray-800">Meu Bebê</h3>
    <p className="text-xs text-gray-500 mt-1">
        Cuide do bebê, acompanhe seu crescimento e conquiste recompensas.
    </p>
    <span className="inline-block mt-3 text-xs font-bold text-pink-600">
        Cuidar agora
    </span>
</button>

                </div>
                )}

            </div>
        )}
         {view === ViewState.RIGHTS && (
             <DireitosLeis onBack={() => setView(ViewState.FEED)} />
         )}

         {view === ViewState.PROFILE && (
             <div className="bg-white p-8 rounded-3xl text-center shadow-sm border border-gray-100 relative">
                 <button 
                     onClick={() => { setViewingUser(null); setView(ViewState.FEED); }}
                     className="absolute left-4 top-4 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                 >
                     <ChevronLeft size={24} className="text-gray-600" />
                 </button>
                <AvatarWithFrame user={viewingUser || user} size="xl" className="mx-auto mb-4" />
                 <div className="flex items-center justify-center gap-2 mb-1">
                    <h2 className="text-2xl font-black text-gray-800">{(viewingUser || user).name}</h2>
                    {((viewingUser || user).isVerified || (viewingUser || user).seloUsuario) && (
                      <div className="flex items-center">
                        <Puzzle size={16} className="text-red-500 fill-current" />
                        <Puzzle size={16} className="text-blue-500 fill-current -ml-2" />
                        <Puzzle size={16} className="text-yellow-500 fill-current -ml-2" />
                      </div>
                    )}
                    <SeloEmpresaBadge show={!!((viewingUser || user).seloEmpresa || (viewingUser || user).seloUsuario)} />
                 </div>
                <p className="text-gray-500 font-medium mb-6">{(viewingUser || user).role}</p>
                <div className="flex flex-wrap justify-center gap-3 mb-6">
                   <div onClick={() => setProfileTab('followers')} className={`cursor-pointer p-3 rounded-2xl flex-1 min-w-[80px] transition-colors ${profileTab === 'followers' ? 'bg-tea-primary text-white shadow-md' : 'bg-gray-50 hover:bg-gray-100'}`}>
                     <div className="font-black text-lg">{(viewingUser || user).followers}</div>
                     <div className={`text-[10px] uppercase font-bold ${profileTab === 'followers' ? 'text-white' : 'text-gray-400'}`}>Seguidores</div>
                   </div>
                   <div onClick={() => setProfileTab('following')} className={`cursor-pointer p-3 rounded-2xl flex-1 min-w-[80px] transition-colors ${profileTab === 'following' ? 'bg-tea-primary text-white shadow-md' : 'bg-gray-50 hover:bg-gray-100'}`}>
                     <div className="font-black text-lg">{(viewingUser || user).following}</div>
                     <div className={`text-[10px] uppercase font-bold ${profileTab === 'following' ? 'text-white' : 'text-gray-400'}`}>Seguindo</div>
                   </div>
                   <div onClick={() => setProfileTab('posts')} className={`cursor-pointer p-3 rounded-2xl flex-1 min-w-[80px] transition-colors ${profileTab === 'posts' ? 'bg-tea-primary text-white shadow-md' : 'bg-gray-50 hover:bg-gray-100'}`}>
                     <div className="font-black text-lg">{(viewingUser || user).postsCount}</div>
                     <div className={`text-[10px] uppercase font-bold ${profileTab === 'posts' ? 'text-white' : 'text-gray-400'}`}>Posts</div>
                   </div>
                   <div onClick={() => setProfileTab('diary')} className={`cursor-pointer p-3 rounded-2xl flex-1 min-w-[80px] transition-colors ${profileTab === 'diary' ? 'bg-yellow-400 text-yellow-900 shadow-md' : 'bg-yellow-50 hover:bg-yellow-100'}`}>
                     <div className="font-black text-lg text-yellow-600">{posts.filter(p => p.type === 'diary' && p.author.id === (viewingUser || user).id).length}</div>
                     <div className={`text-[10px] uppercase font-bold flex items-center justify-center gap-1 ${profileTab === 'diary' ? 'text-yellow-900' : 'text-yellow-600'}`}><BookOpen size={12}/> Diários</div>
                   </div>
                   <div onClick={() => setProfileTab('report')} className={`cursor-pointer p-3 rounded-2xl flex-1 min-w-[80px] transition-colors ${profileTab === 'report' ? 'bg-red-500 text-white shadow-md' : 'bg-red-50 hover:bg-red-100'}`}>
                     <div className="font-black text-lg text-red-600">{posts.filter(p => p.type === 'report' && p.author.id === (viewingUser || user).id).length}</div>
                     <div className={`text-[10px] uppercase font-bold flex items-center justify-center gap-1 ${profileTab === 'report' ? 'text-white' : 'text-red-500'}`}><Megaphone size={12}/> Denúncias</div>
                   </div>
                </div>

                {profileTab === 'stats' && (
                  <>
                    <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm text-left mb-6">
                    <h3 className="font-black text-gray-800 mb-4 flex items-center gap-2"><Search size={18} className="text-blue-500" /> Status de verificação</h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm font-medium text-gray-600">
                            <span>Email</span>
                            <span className="text-green-500 font-black">✔</span>
                        </div>
                        <div className="flex items-center justify-between text-sm font-medium text-gray-600">
                            <span>Telefone</span>
                            <span className="text-green-500 font-black">✔</span>
                        </div>
                        <div className="flex items-center justify-between text-sm font-medium text-gray-600">
                            <span>Documento</span>
                            { (viewingUser || user).seloUsuario ? <span className="text-green-500 font-black">✔</span> : <span className="text-gray-300 font-black">-</span> }
                        </div>
                        <div className="flex items-center justify-between text-sm font-medium text-gray-600">
                            <span>Empresa</span>
                            { (viewingUser || user).seloEmpresa ? <span className="text-green-500 font-black">✔</span> : <span className="text-gray-300 font-black">-</span> }
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
                    <p className="text-2xl font-black text-tea-primary">{followersCount}</p>
                    <p className="text-sm font-bold text-gray-500">Seguidores</p>
                  </div>

                  <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
                    <p className="text-2xl font-black text-tea-primary">{followingCount}</p>
                    <p className="text-sm font-bold text-gray-500">Seguindo</p>
                  </div>
                </div>
                {viewingUser && viewingUser.id !== user.id ? (
                    <div className="flex flex-col gap-3 w-full">
                        <div className="flex gap-2 w-full">
                            <Button 
                              onClick={() => handleFollowUser(viewingUser.id)} 
                              className={`flex-1 ${user && user.friends?.includes(viewingUser.id) ? 'bg-gray-100 text-gray-500 border-gray-200' : ''}`}
                            >
                              {user && user.friends?.includes(viewingUser.id) ? 'Seguindo' : 'Seguir'}
                            </Button>
                            <Button onClick={() => window.alert(`Usuário bloqueado.`)} variant="danger" className="flex-1">Bloquear</Button>
                        </div>
                        <Button onClick={() => {
                            const reason = window.prompt("Por que você está denunciando este perfil?");
                            if (reason) {
                                handleReportItem('profile', viewingUser.id, viewingUser, reason);
                            }
                        }} variant="danger" className="w-full bg-red-100 text-red-700 border-red-200 hover:bg-red-200">
                            Denunciar Perfil
                        </Button>
                        {user && user.friends?.includes(viewingUser.id) && (
                          <Button 
                            onClick={() => setView(ViewState.MESSAGES)} 
                            className="w-full bg-tea-primary text-white flex items-center justify-center gap-2 py-3 rounded-2xl shadow-lg"
                          >
                            <MessageCircle size={18} /> Enviar Mensagem
                          </Button>
                        )}
                    </div>
                ) : (
                    <Button onClick={() => setSettingsModalType('profile')} className="w-full">Editar Perfil</Button>
                )}
                  </>
                )}

                {profileTab === 'posts' && (
                  <div className="space-y-4 text-left">
                    <h3 className="font-black text-gray-800 mb-4 flex items-center gap-2"><LayoutGrid size={18} className="text-tea-primary" /> Publicações de {(viewingUser || user).name.split(' ')[0]}</h3>
                    {posts.filter(p => p.author.id === (viewingUser || user).id && p.type !== 'diary' && p.type !== 'report').length > 0 ? (
                      posts.filter(p => p.author.id === (viewingUser || user).id && p.type !== 'diary' && p.type !== 'report').map(post => (
                       <PostCard 
    key={post.id} 
    post={post} 
    currentUser={user} 
    onLike={handleLike}
    onComment={handleComment} 
    onShare={handleShare} 
    onEdit={handleEditPost}
onDelete={handleDeletePost}
    onReport={(type, reason) => handleReportItem(type, post.id, post, reason)}
    onViewProfile={handleViewProfile}
    onGooglePlayPurchase={handleGooglePlayPurchase}
    onGovResponse={(postId) => { setGovResponsePostId(postId); setShowGovResponseModal(true); }}
                        />
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-400 font-bold">Nenhuma publicação ainda.</div>
                    )}
                    <Button onClick={() => setProfileTab('stats')} className="w-full mt-4 bg-gray-100 text-gray-500">Voltar para Status</Button>
                  </div>
                )}

                {profileTab === 'followers' && (
                  <div className="space-y-4 text-left">
                    <h3 className="font-black text-gray-800 mb-4 flex items-center gap-2"><Users size={18} className="text-tea-primary" /> Seguidores de {(viewingUser || user).name.split(' ')[0]}</h3>
                    {(() => {
                        const targetId = (viewingUser || user).id;
                        const followersList = allUsers.filter(u => u.friends?.includes(targetId));
                        return followersList.length > 0 ? (
                            <div className="space-y-3">
                                {followersList.map(u => (
                                    <div key={u.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                        <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleViewProfile(u)}>
                                            <AvatarWithFrame user={u} size="md" />
                                            <div>
                                                <p className="font-bold text-gray-900">{u.name}</p>
                                                <p className="text-xs text-gray-500">{u.role}</p>
                                            </div>
                                        </div>
                                        <Button onClick={() => handleViewProfile(u)} className="text-xs py-1 px-3">Ver Perfil</Button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-400 font-bold">Nenhum seguidor ainda.</div>
                        );
                    })()}
                    <Button onClick={() => setProfileTab('stats')} className="w-full mt-4 bg-gray-100 text-gray-500">Voltar para Status</Button>
                  </div>
                )}

                {profileTab === 'following' && (
                  <div className="space-y-4 text-left">
                    <h3 className="font-black text-gray-800 mb-4 flex items-center gap-2"><UserPlus size={18} className="text-tea-primary" /> Quem {(viewingUser || user).name.split(' ')[0]} está seguindo</h3>
                    {(() => {
                        const targetUser = viewingUser || user;
                        const followingIds = targetUser.friends || [];
                        const followingList = allUsers.filter(u => followingIds.includes(u.id));
                        return followingList.length > 0 ? (
                            <div className="space-y-3">
                                {followingList.map(u => (
                                    <div key={u.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                        <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleViewProfile(u)}>
                                            <AvatarWithFrame user={u} size="md" />
                                            <div>
                                                <p className="font-bold text-gray-900">{u.name}</p>
                                                <p className="text-xs text-gray-500">{u.role}</p>
                                            </div>
                                        </div>
                                        <Button onClick={() => handleViewProfile(u)} className="text-xs py-1 px-3">Ver Perfil</Button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-400 font-bold">Não está seguindo ninguém ainda.</div>
                        );
                    })()}
                    <Button onClick={() => setProfileTab('stats')} className="w-full mt-4 bg-gray-100 text-gray-500">Voltar para Status</Button>
                  </div>
                )}

                {profileTab === 'diary' && (
                  <div className="space-y-4 text-left">
                    <h3 className="font-black text-gray-800 mb-4 flex items-center gap-2"><BookOpen size={18} className="text-yellow-600" /> Diários de {(viewingUser || user).name.split(' ')[0]}</h3>
                    {posts.filter(p => p.type === 'diary' && p.author.id === (viewingUser || user).id).length > 0 ? (
                      posts.filter(p => p.type === 'diary' && p.author.id === (viewingUser || user).id).map(post => (
                        <PostCard 
                            key={post.id} 
                            post={post} 
                            currentUser={user} 
                            onLike={handleLike}
                            onComment={handleComment} 
                            onShare={handleShare} 
                            onEdit={handleEditPost}
onDelete={handleDeletePost}
                            onReport={(type, reason) => handleReportItem(type, post.id, post, reason)}
                            onViewProfile={handleViewProfile}
                            onIncrementView={incrementPostView}
                            onGooglePlayPurchase={handleGooglePlayPurchase}
                            onGovResponse={(postId) => { setGovResponsePostId(postId); setShowGovResponseModal(true); }}
                        />
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-400 font-bold">Nenhum diário publicado ainda.</div>
                    )}
                    <Button onClick={() => setProfileTab('stats')} className="w-full mt-4 bg-gray-100 text-gray-500">Voltar para Status</Button>
                  </div>
                )}

                {profileTab === 'report' && (
                  <div className="space-y-4 text-left">
                    <h3 className="font-black text-gray-800 mb-4 flex items-center gap-2"><Megaphone size={18} className="text-red-500" /> Denúncias de {(viewingUser || user).name.split(' ')[0]}</h3>
                    {posts.filter(p => p.type === 'report' && p.author.id === (viewingUser || user).id).length > 0 ? (
                      posts.filter(p => p.type === 'report' && p.author.id === (viewingUser || user).id).map(post => (
                        <PostCard 
                            key={post.id} 
                            post={post} 
                            currentUser={user} 
                            onLike={handleLike}
                            onComment={handleComment} 
                            onShare={handleShare} 
                                 onEdit={handleEditPost}
onDelete={handleDeletePost}
                            onReport={(type, reason) => handleReportItem(type, post.id, post, reason)}
                            onViewProfile={handleViewProfile}
                            onIncrementView={incrementPostView}
                            onGooglePlayPurchase={handleGooglePlayPurchase}
                            onGovResponse={(postId) => { setGovResponsePostId(postId); setShowGovResponseModal(true); }}
                        />
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-400 font-bold">Nenhuma denúncia pública feita ainda.</div>
                    )}
                    <Button onClick={() => setProfileTab('stats')} className="w-full mt-4 bg-gray-100 text-gray-500">Voltar para Status</Button>
                  </div>
                )}
             </div>
         )}
         {view === ViewState.POST_DETAIL && selectedPost && (
             <div className="space-y-4">
                 <header className="flex items-center gap-3 mb-4">
                    <button onClick={() => { setSelectedPost(null); setView(ViewState.FEED); }} className="p-2 bg-white rounded-xl shadow-sm"><ChevronLeft size={24}/></button>
                    <h2 className="font-black text-xl text-gray-800">Publicação</h2>
                 </header>
                 {(() => {
                    const currentPost = posts.find(p => p.id === selectedPost.id) || selectedPost;
                    return (
                        <>
                            <PostCard 
                                post={currentPost} 
                                currentUser={user} 
                                onLike={handleLike}
                                onComment={handleComment} 
                                onShare={handleShare} 
                                onReport={(type, reason) => handleReportItem(type, currentPost.id, currentPost, reason)}
                                onViewProfile={handleViewProfile}
                                onIncrementView={incrementPostView}
                                onGooglePlayPurchase={handleGooglePlayPurchase}
                               onGovResponse={(postId) => { setGovResponsePostId(postId); setShowGovResponseModal(true); }}
                            />
                            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                                <h3 className="font-black text-lg text-gray-800 mb-4">Comentários ({currentPost.comments.length})</h3>
                                {currentPost.comments.length > 0 ? (
                                    <div className="space-y-4">
                                        {currentPost.comments.map(comment => (
                                            <div key={comment.id} className="flex gap-3">
                                                <AvatarWithFrame user={comment.author} size="md" />
                                                <div className="bg-gray-50 p-4 rounded-2xl flex-1">
                                                    <div className="flex justify-between items-center mb-1">
                                                        <span className="font-bold text-gray-900">{comment.author.name}</span>
                                                        <span className="text-[10px] text-gray-400 font-bold">{comment.timestamp}</span>
                                                    </div>
                                                    <p className="text-gray-600 text-sm">{comment.content}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-center text-gray-400 py-8 font-bold">Nenhum comentário ainda. Seja o primeiro!</p>
                                )}
                            </div>
                        </>
                    );
                 })()}
             </div>
         )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-safe pt-2 px-6 z-40 flex justify-between shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.1)]">
        <button onClick={() => { setViewingUser(null); setView(ViewState.FEED); }} className={`flex flex-col items-center p-2 transition-colors ${view === ViewState.FEED ? 'text-tea-primary' : 'text-gray-300'}`}>
          <Home size={24} className={view === ViewState.FEED ? 'fill-current' : ''} />
          <span className="text-[10px] font-bold mt-1">Início</span>
        </button>
        <button onClick={() => setView(ViewState.MESSAGES)} className={`flex flex-col items-center p-2 transition-colors ${view === ViewState.MESSAGES ? 'text-tea-primary' : 'text-gray-300'}`}>
          <MessageCircle size={24} className={view === ViewState.MESSAGES ? 'fill-current' : ''} />
          <span className="text-[10px] font-bold mt-1">Chat</span>
        </button>
       
        <button onClick={() => setView(ViewState.TEA_PLUS)} className={`flex flex-col items-center p-2 transition-colors ${view === ViewState.TEA_PLUS || view === ViewState.TEA_PLUS_FORM ? 'text-tea-primary' : 'text-gray-300'}`}>
          <LayoutGrid size={24} className={view === ViewState.TEA_PLUS || view === ViewState.TEA_PLUS_FORM ? 'fill-current' : ''} />
          <span className="text-[10px] font-bold mt-1">TEA+</span>
        </button>

        <button onClick={() => setView(ViewState.GAMES)} className={`flex flex-col items-center p-2 transition-colors ${view === ViewState.GAMES ? 'text-tea-primary' : 'text-gray-300'}`}>
          <Gamepad2 size={24} className={view === ViewState.GAMES ? 'fill-current' : ''} />
          <span className="text-[10px] font-bold mt-1">Jogos</span>
        </button>

        <button onClick={() => setView(ViewState.RIGHTS)} className={`flex flex-col items-center p-2 transition-colors ${view === ViewState.RIGHTS ? 'text-tea-primary' : 'text-gray-300'}`}>
          <Scale size={24} className={view === ViewState.RIGHTS ? 'fill-current' : ''} />
          <span className="text-[10px] font-bold mt-1">Direitos</span>
        </button>
        <button onClick={() => { setViewingUser(null); setView(ViewState.PROFILE); }} className={`flex flex-col items-center p-2 transition-colors ${view === ViewState.PROFILE && !viewingUser ? 'text-tea-primary' : 'text-gray-300'}`}>
          <UserIcon size={24} className={view === ViewState.PROFILE && !viewingUser ? 'fill-current' : ''} />
          <span className="text-[10px] font-bold mt-1">Perfil</span>
        </button>
      </nav>



      <CallOverlay 
          incomingCall={incomingCall} 
          onAccept={handleAcceptCall} 
          onReject={handleRejectCall} 
          callActive={callActive} 
          callType={callType} 
          onEnd={handleEndCall}
          isCalling={isCalling}
      />
      
      {/* SOS/Report Modals */}
       {/* Government Response Modal */}
       {showGovResponseModal && (
         <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowGovResponseModal(false)}>
           <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border-4 border-blue-500" onClick={e => e.stopPropagation()}>
             <div className="flex justify-between items-center mb-4">
               <h3 className="font-black text-xl text-blue-600 flex items-center gap-2">
                 <Shield /> Resposta do Governo
               </h3>
               <button onClick={() => setShowGovResponseModal(false)} className="p-1 rounded-full hover:bg-gray-100"><X size={20} className="text-gray-400"/></button>
             </div>
             
             <p className="text-sm text-gray-500 mb-6 font-bold">Sua resposta passará por aprovação do administrador antes de ser publicada.</p>
             
             <div className="space-y-4 mb-6">
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-gray-400 uppercase ml-1">CNPJ da Instituição</label>
                 <input 
                   type="text" 
                   value={govResponseCnpj}
                   onChange={e => setGovResponseCnpj(e.target.value)}
                   placeholder="00.000.000/0000-00"
                   className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold text-gray-700 outline-none focus:border-blue-500"
                 />
               </div>

               <div className="flex gap-2">
                 <div className="flex-1 space-y-1">
                   <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Cidade</label>
                   <input 
                     type="text" 
                     value={govResponseCity}
                     onChange={e => setGovResponseCity(e.target.value)}
                     placeholder="Cidade"
                     className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold text-gray-700 outline-none focus:border-blue-500"
                   />
                 </div>
                 <div className="w-24 space-y-1">
                   <label className="text-[10px] font-black text-gray-400 uppercase ml-1">UF</label>
                   <input 
                     type="text" 
                     value={govResponseState}
                     onChange={e => setGovResponseState(e.target.value)}
                     placeholder="UF"
                     className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold text-gray-700 outline-none focus:border-blue-500"
                   />
                 </div>
               </div>

               <div className="space-y-1">
                 <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Conteúdo da Resposta</label>
                 <textarea 
                   value={govResponseContent}
                   onChange={e => setGovResponseContent(e.target.value)}
                   placeholder="Escreva a resposta oficial aqui..."
                   className="w-full h-32 bg-gray-50 border-2 border-gray-100 rounded-xl p-4 font-bold text-gray-700 outline-none focus:border-blue-500 resize-none"
                 />
               </div>
             </div>

             <div className="flex gap-3">
               <button onClick={() => setShowGovResponseModal(false)} className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancelar</button>
               <button 
                 onClick={handleGovResponseSubmit}
                 className="flex-1 py-3 font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all active:scale-95"
               >
                 Enviar para ADM
               </button>
             </div>
           </div>
         </div>
       )}

      {showAdModal && currentAd && (
          <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4" onClick={() => setShowAdModal(false)}>
              <div className="w-full max-w-lg bg-black rounded-3xl overflow-hidden shadow-2xl relative" onClick={e => e.stopPropagation()}>
                  <button onClick={() => setShowAdModal(false)} className="absolute top-4 right-4 z-10 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors">
                      <X size={24} />
                  </button>
                  <div className="aspect-video relative">
                      {currentAd.type === 'video' ? (
                          <video src={currentAd.url} controls autoPlay className={`w-full h-full object-contain ${currentAd.link ? 'cursor-pointer' : ''}`} onClick={() => currentAd.link && window.open(currentAd.link, '_blank')} />
                      ) : (
                          <img src={currentAd.url} alt="Publicidade" className={`w-full h-full object-contain ${currentAd.link ? 'cursor-pointer' : ''}`} onClick={() => currentAd.link && window.open(currentAd.link, '_blank')} />
                      )}
                  </div>
                  <div className="p-6 bg-white text-center">
                      <h3 className={`text-gray-900 font-black text-2xl mb-2 ${currentAd.link ? 'cursor-pointer hover:underline' : ''}`} onClick={() => currentAd.link && window.open(currentAd.link, '_blank')}>{currentAd.title || currentAd.clientName}</h3>
                      <p className="text-gray-600 mb-6">{currentAd.description}</p>
                      <Button onClick={() => { setShowAdModal(false); setView(ViewState.AD_PLANS); }} className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-black shadow-lg text-lg uppercase tracking-wider">
                          Divulgue seu serviço aqui
                      </Button>
                  </div>
              </div>
          </div>
      )}
      {showDiaryModal && (
          <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={closeDiaryModal}>
              <div className="bg-[#FFFDE7] w-full max-w-md rounded-3xl p-6 shadow-2xl border-4 border-yellow-200" onClick={e => e.stopPropagation()}>
                  <h3 className="font-serif font-bold text-2xl text-yellow-900 mb-4 flex items-center gap-2"><BookOpen/> Diário do TEA</h3>
                  
                  <select
                    value={diaryCategory}
                    onChange={e => setDiaryCategory(e.target.value)}
                    className="w-full bg-white/50 border-2 border-yellow-100 rounded-xl p-3 font-serif text-lg text-gray-700 focus:outline-none focus:border-yellow-400 mb-4"
                  >
                    <option value="">Selecione uma categoria (opcional)</option>
                    <option value="😴 Sono">😴 Sono</option>
                    <option value="💊 Medicação">💊 Medicação</option>
                    <option value="🍽️ Alimentação">🍽️ Alimentação</option>
                    <option value="🌩️ Crise">🌩️ Crise</option>
                    <option value="🧗 Dificuldade">🧗 Dificuldade</option>
                    <option value="🏆 Conquista">🏆 Conquista</option>
                    <option value="🎭 Comportamento do dia">🎭 Comportamento do dia</option>
                    <option value="📈 Evolução da semana">📈 Evolução da semana</option>
                    <option value="🩺 Consulta">🩺 Consulta</option>
                    <option value="⏳ Espera">⏳ Espera</option>
                    <option value="🎨 Atividade">🎨 Atividade</option>
                    <option value="🎈 Diversão">🎈 Diversão</option>
                    <option value="🏖️ Lazer">🏖️ Lazer</option>
                    <option value="🎒 Escola">🎒 Escola</option>
                    <option value="🤝 Pedido de ajuda">🤝 Pedido de ajuda</option>
                    <option value="🆘 Pedido de socorro">🆘 Pedido de socorro</option>
                    <option value="🤯 Estresse">🤯 Estresse</option>
                  </select>

                  <textarea 
                    value={diaryContent}
                    onChange={e => setDiaryContent(e.target.value)}
                    placeholder="Como você está se sentindo hoje?"
                    className="w-full h-40 bg-white/50 border-2 border-yellow-100 rounded-xl p-4 font-serif text-lg text-gray-700 focus:outline-none focus:border-yellow-400 resize-none mb-4"
                  />
                  
                  {/* Diary Media Upload */}
                  <div className="mb-4">
                      <div 
                        onClick={() => diaryFileRef.current?.click()}
                        className="w-full h-32 bg-white/40 border-2 border-dashed border-yellow-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/60 transition-colors relative overflow-hidden"
                      >
                          {draftMedia ? (
                              <div className="relative w-full h-full">
                                  {draftMedia.type === 'image' ? (
                                      <img src={draftMedia.url} className="w-full h-full object-cover" />
                                  ) : (
                                      <video src={draftMedia.url} className="w-full h-full object-cover" controls />
                                  )}
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); setDraftMedia(null); }}
                                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full shadow-md z-10"
                                  >
                                      <X size={14} />
                                  </button>
                              </div>
                          ) : (
                              <div className="text-center text-yellow-700">
                                  <div className="flex justify-center gap-2 mb-1">
                                      <ImageIcon size={24} />
                                      <Video size={24} />
                                  </div>
                                  <span className="text-xs font-bold">Adicionar Foto ou Vídeo ao Diário</span>
                              </div>
                          )}
                      </div>
                      <input 
                        type="file" 
                        ref={diaryFileRef} 
                        className="hidden" 
                        accept="image/*,video/*" 
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                           const type = file.type.startsWith('video/') ? 'video' : 'image';

if (type === 'video') {
  setDraftMedia({
    type: 'video',
    url: URL.createObjectURL(file),
    file: file
  });
  return;
}

const reader = new FileReader();

reader.onloadend = () => {
  setDraftMedia({
    type: 'image',
    url: reader.result as string,
    file: file
  });
};

reader.readAsDataURL(file);
                            }
                        }} 
                      />
                  </div>

                  <div className="flex justify-end gap-2">
                      <button onClick={closeDiaryModal} className="px-4 py-2 font-bold text-yellow-700 hover:bg-yellow-100 rounded-xl">Cancelar</button>
                      <Button onClick={handleDiarySubmit} className="bg-yellow-500 text-white hover:bg-yellow-600 border-none">Salvar Página</Button>
                  </div>
              </div>
          </div>
      )}

      {showReportModal && (
          <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={closeReportModal}>
               <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border-l-8 border-red-500" onClick={e => e.stopPropagation()}>
                   <h3 className="font-black text-2xl text-red-600 mb-2 flex items-center gap-2"><Megaphone/> Fazer Denúncia</h3>
                   <p className="text-gray-500 text-sm font-bold mb-4">Seu relato ajuda a proteger a comunidade.</p>
                   
                   <select value={reportType} onChange={e => setReportType(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold mb-3 outline-none">
                       <option value="">Tipo de Ocorrência</option>
                       <option value="Falta de Especialidade">Falta de Especialidade</option>
                       <option value="Falta de Médico">Falta de Médico</option>
                       <option value="Direito Negado">Direito Negado</option>
                       <option value="Mau Atendimento">Mau Atendimento</option>
                       <option value="Abuso de Autoridade">Abuso de Autoridade</option>
                       <option value="Tempo de Espera Muito Longo">Tempo de Espera Muito Longo</option>
                       <option value="Falta de Medicamento">Falta de Medicamento</option>
                       <option value="Falta de Apoio na Escola">Falta de Apoio na Escola</option>
                       <option value="Racismo">Racismo</option>
                       <option value="Negligência">Negligência</option>
                       <option value="Falta de Transporte">Falta de Transporte</option>
                       <option value="Maus Tratos">Maus Tratos</option>
                       <option value="BPC Cortado">BPC Cortado</option>
                       <option value="BPC Cancelado">BPC Cancelado</option>
                       <option value="Discriminação">Discriminação / Preconceito</option>
                       <option value="Acessibilidade">Falta de Acessibilidade</option>
                       <option value="Outro">Outro</option>
                   </select>
                   
                   <textarea 
                     value={reportDescription}
                     onChange={e => setReportDescription(e.target.value)}
                     placeholder="Descreva o ocorrido com detalhes..."
                     className="w-full h-32 bg-gray-50 border-2 border-gray-100 rounded-xl p-4 font-bold text-gray-700 focus:outline-none focus:border-red-400 resize-none mb-4"
                   />
                   
                   <div className="flex gap-2 mb-4">
                       <input type="text" placeholder="Cidade" value={reportCity} onChange={e => setReportCity(e.target.value)} className="flex-1 bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none" />
                       <input type="text" placeholder="UF" value={reportState} onChange={e => setReportState(e.target.value)} className="w-20 bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none" />
                   </div>

                   {/* Media Upload for Report */}
                   <div className="mb-4">
                       <div className="flex gap-2">
                           <button 
                             onClick={() => reportFileRef.current?.click()}
                             className={`flex-1 py-3 rounded-xl border-2 border-dashed flex items-center justify-center gap-2 font-bold transition-all ${draftMedia ? 'border-red-500 bg-red-50 text-red-600' : 'border-gray-200 text-gray-400 hover:border-red-300 hover:text-red-400'}`}
                           >
                               {draftMedia ? (
                                   <>
                                       {draftMedia.type === 'image' ? <ImageIcon size={20}/> : <Video size={20}/>}
                                       Mídia Adicionada
                                   </>
                               ) : (
                                   <>
                                       <Camera size={20}/>
                                       Fotos / Vídeos
                                   </>
                               )}
                           </button>
                           {draftMedia && (
                               <button 
                                 onClick={() => setDraftMedia(null)}
                                 className="px-4 bg-red-100 text-red-600 rounded-xl hover:bg-red-200 transition-colors"
                                >
                                   <X size={20} />
                               </button>
                           )}
                       </div>
                       <input 
                         type="file" 
                         ref={reportFileRef} 
                         className="hidden" 
                         accept="image/*,video/*" 
                         onChange={(e) => {
  const file = e.target.files?.[0];

  if (file) {
    const type = file.type.startsWith('video/')
      ? 'video'
      : 'image';

    handleMediaSelect(e, type);
  }
}}
                       />
                       {draftMedia && (
                           <div className="mt-2 rounded-xl overflow-hidden border-2 border-gray-100 h-32 relative">
                               {draftMedia.type === 'image' ? (
                                   <img src={draftMedia.url} className="w-full h-full object-cover" />
                               ) : (
                                   <video src={draftMedia.url} className="w-full h-full object-cover" />
                               )}
                               <div className="absolute top-2 left-2 bg-black/50 text-white text-[10px] px-2 py-1 rounded-full font-black uppercase">
                                   Preview
                               </div>
                           </div>
                       )}
                   </div>

                   <div className="flex gap-2">
                       <button onClick={closeReportModal} className="flex-1 px-4 py-2 font-bold text-gray-500 hover:bg-gray-100 rounded-xl">Cancelar</button>
                       <Button onClick={handleReportSubmit} variant="danger" className="flex-1">PUBLICAR</Button>
                   </div>
               </div>
          </div>
      )}
    </div>
  );
}
