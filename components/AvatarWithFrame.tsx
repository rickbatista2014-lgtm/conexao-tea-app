
import React from 'react';
import { User } from '../types';
import { Award, Puzzle, Infinity, Heart, Sun, Cloud, Sparkles, Stars, Flower2, Zap, Droplets, Leaf, Moon } from 'lucide-react';

interface AvatarWithFrameProps {
  user: User;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  onClick?: () => void;
}

export const AvatarWithFrame: React.FC<AvatarWithFrameProps> = ({ user, size = 'md', className = '', onClick }) => {
  const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-20 h-20',
  xl: 'w-32 h-32'
};

  const frameStyles: Record<string, string> = {
    'ouro': 'border-4 border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.6)] ring-2 ring-yellow-200 ring-offset-2',
    'prata': 'border-4 border-gray-300 shadow-[0_0_15px_rgba(209,213,219,0.5)] ring-2 ring-gray-100 ring-offset-2',
    'bronze': 'border-4 border-amber-600 shadow-[0_0_10px_rgba(180,83,9,0.4)] ring-2 ring-amber-100 ring-offset-2',
    'diamante': 'border-4 border-cyan-300 shadow-[0_0_25px_rgba(103,232,249,0.7)] ring-2 ring-cyan-100 ring-offset-2',
    'esmeralda': 'border-4 border-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.6)] ring-2 ring-emerald-100 ring-offset-2',
    'tea_apoio': 'border-4 border-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.5)] ring-2 ring-blue-100 ring-offset-2',
    'tea_colorido': 'border-4 border-dashed border-tea-primary shadow-[0_0_15px_rgba(100,200,255,0.4)]',
    'tea_infinito': 'border-4 border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.5)]',
    'tea_natureza': 'border-4 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]',
    'tea_art_puzzle': 'border-4 border-orange-400 shadow-[0_0_20px_rgba(251,146,60,0.5)]',
    'tea_rainbow_infinity': 'border-4 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.5)]',
    'tea_butterfly_garden': 'border-4 border-pink-400 shadow-[0_0_15px_rgba(244,114,182,0.4)]',
    'tea_stars_galaxy': 'border-4 border-blue-600 shadow-[0_0_25px_rgba(37,99,235,0.6)]',
    'tea_neon_vibes': 'border-4 border-fuchsia-500 shadow-[0_0_25px_rgba(217,70,239,0.8)]',
    'tea_ocean_breeze': 'border-4 border-teal-400 shadow-[0_0_20px_rgba(45,212,191,0.6)]',
    'tea_sunflower': 'border-4 border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.6)]',
    'tea_magic_forest': 'border-4 border-green-600 shadow-[0_0_20px_rgba(22,163,74,0.6)]',
    'tea_cosmic_dust': 'border-4 border-violet-600 shadow-[0_0_25px_rgba(124,58,237,0.7)]',
  };

  const currentFrameClass = user.avatarFrame ? frameStyles[user.avatarFrame] || '' : 'border-2 border-tea-primary';

  return (
  
<div
  className={`relative shrink-0 cursor-pointer transition-transform active:scale-95 ${className}`}
  onClick={onClick}
  style={{
    width: size === 'sm' ? 32 : size === 'md' ? 40 : size === 'lg' ? 80 : 128,
    height: size === 'sm' ? 32 : size === 'md' ? 40 : size === 'lg' ? 80 : 128
  }}
>
  {/* Foto perfeitamente circular */}
  <div
    className="absolute inset-0 overflow-hidden rounded-full"
    style={{
      width: '100%',
      height: '100%',
      borderRadius: '50%',
      aspectRatio: '1 / 1'
    }}
  >
    <img
      src={user.avatar}
      alt={user.name}
      className="block w-full h-full object-cover"
      style={{
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        objectFit: 'cover'
      }}
    />
  </div>

  {/* Moldura circular */}
  <div
    className={`absolute inset-0 rounded-full pointer-events-none ${currentFrameClass}`}
    style={{ borderRadius: '50%' }}
  />

  {/* Decorative Elements based on frame */}
  {user.avatarFrame === 'ouro' && (
    <>
      <div className="absolute -top-2 -right-2 bg-yellow-400 text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-lg text-yellow-900 border border-yellow-600 z-10">GOLD</div>
      <div className="absolute -bottom-1 -left-1 text-yellow-500 animate-bounce"><Award size={16} fill="currentColor" /></div>
    </>
  )}

      
      {user.avatarFrame === 'diamante' && (
        <>
          <div className="absolute -top-2 -right-2 bg-cyan-300 text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-lg text-cyan-900 border border-cyan-600 z-10">DIAMOND</div>
          <div className="absolute top-0 left-0 w-full h-full rounded-full border-2 border-white/40 animate-pulse pointer-events-none"></div>
        </>
      )}

      {user.avatarFrame === 'tea_apoio' && (
        <>
          <div className="absolute -top-2 -right-2 bg-blue-500 text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-lg text-white border border-blue-700 z-10">TEA</div>
          <div className="absolute -bottom-2 -right-2 text-blue-400"><Puzzle size={20} fill="currentColor" className="rotate-12" /></div>
          <div className="absolute -top-2 -left-2 text-red-400"><Puzzle size={16} fill="currentColor" className="-rotate-12" /></div>
          <div className="absolute bottom-0 -left-2 text-yellow-400"><Puzzle size={14} fill="currentColor" className="rotate-45" /></div>
        </>
      )}

      {user.avatarFrame === 'esmeralda' && (
        <>
          <div className="absolute -top-1 -left-1 w-3 h-3 bg-emerald-500 rounded-full border border-white shadow-sm"></div>
          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border border-white shadow-sm"></div>
        </>
      )}
      
      {user.avatarFrame === 'tea_colorido' && (
        <>
          <div className="absolute -top-2 -right-2 text-red-500 drop-shadow-md"><Puzzle size={18} fill="currentColor" /></div>
          <div className="absolute -bottom-2 -left-2 text-yellow-500 drop-shadow-md"><Puzzle size={18} fill="currentColor" /></div>
          <div className="absolute top-1/2 -right-2 -translate-y-1/2 text-blue-500 drop-shadow-md"><Puzzle size={14} fill="currentColor" className="rotate-90" /></div>
          <div className="absolute top-1/2 -left-2 -translate-y-1/2 text-green-500 drop-shadow-md"><Puzzle size={14} fill="currentColor" className="-rotate-90" /></div>
        </>
      )}

      {user.avatarFrame === 'tea_infinito' && (
        <>
          <div className="absolute -bottom-2 right-1/2 translate-x-1/2 bg-indigo-600 text-white rounded-full p-1 shadow-lg border border-indigo-400">
            <Infinity size={14} />
          </div>
          <div className="absolute -top-1 -right-1 text-pink-400 animate-pulse"><Heart size={12} fill="currentColor" /></div>
          <div className="absolute -top-1 -left-1 text-pink-400 animate-pulse delay-75"><Heart size={10} fill="currentColor" /></div>
        </>
      )}

      {user.avatarFrame === 'tea_natureza' && (
        <>
          <div className="absolute -top-2 -right-2 text-yellow-400"><Sun size={16} fill="currentColor" /></div>
          <div className="absolute -top-1 -left-2 text-blue-300"><Cloud size={14} fill="currentColor" /></div>
          <div className="absolute -bottom-1 -right-1 text-emerald-600"><Puzzle size={12} fill="currentColor" /></div>
        </>
      )}

      {user.avatarFrame === 'tea_art_puzzle' && (
        <>
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex gap-1">
             <Puzzle size={16} className="text-red-500 fill-red-500 -rotate-12 drop-shadow-sm" />
             <Puzzle size={14} className="text-blue-500 fill-blue-500 rotate-12 drop-shadow-sm" />
             <Puzzle size={15} className="text-yellow-500 fill-yellow-500 -rotate-6 drop-shadow-sm" />
          </div>
          <div className="absolute -bottom-2 left-0 text-green-500 -rotate-12"><Puzzle size={18} fill="currentColor" /></div>
          <div className="absolute -bottom-2 right-0 text-orange-500 rotate-12"><Puzzle size={18} fill="currentColor" /></div>
          <div className="absolute top-1/2 -right-3 -translate-y-1/2 text-purple-500 rotate-90"><Puzzle size={14} fill="currentColor" /></div>
          <div className="absolute top-1/2 -left-3 -translate-y-1/2 text-cyan-500 -rotate-90"><Puzzle size={14} fill="currentColor" /></div>
          <div className="absolute -top-1 -left-1 text-pink-400 animate-pulse"><Heart size={10} fill="currentColor" /></div>
        </>
      )}

      {user.avatarFrame === 'tea_rainbow_infinity' && (
        <>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-full flex justify-center">
            <div className="bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500 p-1 rounded-full shadow-lg border-2 border-white">
              <Infinity size={18} className="text-white" />
            </div>
          </div>
          <div className="absolute top-0 right-0 text-yellow-400 animate-pulse"><Sparkles size={14} /></div>
          <div className="absolute top-0 left-0 text-blue-400 animate-pulse delay-100"><Sparkles size={14} /></div>
        </>
      )}

      {user.avatarFrame === 'tea_butterfly_garden' && (
        <>
          <div className="absolute -top-2 -right-2 text-pink-500 animate-bounce"><Flower2 size={18} fill="currentColor" /></div>
          <div className="absolute -bottom-2 -left-2 text-purple-500 animate-bounce delay-150"><Flower2 size={16} fill="currentColor" /></div>
          <div className="absolute top-1/4 -left-3 text-orange-400 rotate-12"><Puzzle size={12} fill="currentColor" /></div>
          <div className="absolute bottom-1/4 -right-3 text-cyan-400 -rotate-12"><Puzzle size={12} fill="currentColor" /></div>
          <div className="absolute -top-1 left-1/4 text-yellow-400"><Sparkles size={10} /></div>
        </>
      )}

      {user.avatarFrame === 'tea_stars_galaxy' && (
        <>
          <div className="absolute inset-0 rounded-full border-2 border-blue-400/30 animate-spin-slow pointer-events-none"></div>
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-yellow-300"><Stars size={20} fill="currentColor" /></div>
          <div className="absolute -bottom-2 left-1/4 text-white"><Sparkles size={12} /></div>
          <div className="absolute top-1/4 -right-2 text-blue-200"><Sparkles size={14} /></div>
          <div className="absolute bottom-1/4 -left-2 text-purple-300"><Puzzle size={14} fill="currentColor" className="rotate-45" /></div>
        </>
      )}

      {user.avatarFrame === 'tea_neon_vibes' && (
        <>
          <div className="absolute inset-0 rounded-full ring-4 ring-fuchsia-500/50 animate-pulse pointer-events-none"></div>
          <div className="absolute -top-2 -right-1 text-fuchsia-400"><Zap size={18} fill="currentColor" /></div>
          <div className="absolute -bottom-1 -left-1 text-cyan-400"><Zap size={14} fill="currentColor" /></div>
        </>
      )}

      {user.avatarFrame === 'tea_ocean_breeze' && (
        <>
          <div className="absolute -bottom-2 right-1/2 translate-x-1/2 text-teal-500"><Droplets size={18} fill="currentColor" /></div>
          <div className="absolute top-0 -left-2 text-cyan-300"><Droplets size={14} fill="currentColor" /></div>
          <div className="absolute top-1/2 -right-3 text-blue-400"><Puzzle size={14} fill="currentColor" /></div>
        </>
      )}

      {user.avatarFrame === 'tea_sunflower' && (
        <>
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-yellow-500"><Sun size={24} fill="currentColor" className="animate-spin-slow" /></div>
          <div className="absolute -bottom-1 -right-1 text-orange-400"><Flower2 size={16} fill="currentColor" /></div>
          <div className="absolute top-1/2 -left-3 text-yellow-600"><Puzzle size={14} fill="currentColor" /></div>
        </>
      )}

      {user.avatarFrame === 'tea_magic_forest' && (
        <>
          <div className="absolute -top-2 -left-1 text-green-500"><Leaf size={18} fill="currentColor" /></div>
          <div className="absolute -bottom-2 -right-1 text-emerald-400"><Leaf size={16} fill="currentColor" /></div>
          <div className="absolute top-1/2 -right-2 text-lime-400"><Sparkles size={14} /></div>
        </>
      )}

      {user.avatarFrame === 'tea_cosmic_dust' && (
        <>
          <div className="absolute -top-2 -right-2 text-violet-400"><Moon size={18} fill="currentColor" /></div>
          <div className="absolute -bottom-2 left-1/4 text-fuchsia-300"><Stars size={16} fill="currentColor" /></div>
          <div className="absolute top-1/2 -left-3 text-purple-500"><Puzzle size={14} fill="currentColor" className="rotate-90" /></div>
        </>
      )}
    </div>
  );
};
