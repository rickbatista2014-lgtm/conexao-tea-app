import React from 'react';
import { User } from '../types';
import { Phone, Video, PhoneOff, User as UserIcon } from 'lucide-react';

interface CallOverlayProps {
  incomingCall: { from: User, type: 'audio' | 'video' } | null;
  onAccept: () => void;
  onReject: () => void;
  callActive: boolean;
  callType: 'audio' | 'video';
  onEnd: () => void;
  isCalling: boolean;
}

export const CallOverlay: React.FC<CallOverlayProps> = ({ 
  incomingCall, 
  onAccept, 
  onReject, 
  callActive, 
  callType, 
  onEnd,
  isCalling
}) => {
  if (isCalling) {
    return (
      <div className="fixed inset-0 z-[100] bg-tea-primary flex flex-col items-center justify-center text-white animate-in fade-in">
        <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
          <UserIcon size={48} />
        </div>
        <h3 className="text-2xl font-black mb-2">Chamando...</h3>
        <p className="text-blue-100 font-bold mb-12">Aguardando resposta</p>
        <button onClick={onEnd} className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center shadow-xl hover:bg-red-600 transition-colors">
          <PhoneOff size={32} />
        </button>
      </div>
    );
  }

  if (incomingCall) {
    return (
      <div className="fixed inset-x-4 top-20 z-[100] bg-white rounded-3xl shadow-2xl border-4 border-tea-primary p-6 flex flex-col items-center animate-in slide-in-from-top-4">
        <div className="w-16 h-16 bg-tea-primary/10 rounded-full flex items-center justify-center mb-4">
          <UserIcon size={32} className="text-tea-primary" />
        </div>
        <h3 className="text-lg font-black text-gray-800 mb-1">{incomingCall.from.name}</h3>
        <p className="text-sm text-gray-500 font-bold mb-6">Chamada de {incomingCall.type === 'video' ? 'Vídeo' : 'Áudio'} recebida</p>
        <div className="flex gap-4 w-full">
          <button onClick={onReject} className="flex-1 py-3 bg-red-100 text-red-600 font-black rounded-xl hover:bg-red-200 transition-colors">RECUSAR</button>
          <button onClick={onAccept} className="flex-1 py-3 bg-green-600 text-white font-black rounded-xl hover:bg-green-700 transition-colors">ATENDER</button>
        </div>
      </div>
    );
  }

  if (callActive) {
    return (
      <div className="fixed inset-0 z-[100] bg-gray-900 flex flex-col text-white">
        <div className="flex-1 flex items-center justify-center relative">
          {callType === 'video' ? (
            <div className="w-full h-full bg-black flex items-center justify-center">
              <Video size={64} className="text-gray-700" />
              <div className="absolute bottom-4 right-4 w-32 h-48 bg-gray-800 rounded-xl border-2 border-white/20 flex items-center justify-center">
                 <UserIcon size={24} className="text-gray-600" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-32 h-32 bg-white/10 rounded-full flex items-center justify-center mb-6">
                <UserIcon size={64} />
              </div>
              <h3 className="text-2xl font-black">Em Chamada</h3>
              <p className="text-gray-400 font-bold mt-2">Conectado</p>
            </div>
          )}
        </div>
        <div className="p-8 bg-black/50 backdrop-blur-md flex justify-center gap-6">
          <button onClick={onEnd} className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors">
            <PhoneOff size={32} />
          </button>
        </div>
      </div>
    );
  }

  return null;
};
