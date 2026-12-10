import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import { AvatarWithFrame } from './AvatarWithFrame';
import { Button } from './Button';
import { Send, User as UserIcon, ChevronLeft, Image as ImageIcon, Video, Phone, Video as VideoIcon, X, Mic, MicOff, VideoOff, PhoneOff, Paperclip, Loader2 } from 'lucide-react';
import { io, Socket } from 'socket.io-client';

interface GlobalChatProps {
  currentUser: User;
  onBack?: () => void;
  socket: Socket;
  onStartCall: (type: 'audio' | 'video') => void;
}

interface Message {
  id: string;
  sender: User;
  text?: string;
  image?: string;
  video?: string;
  timestamp: string;
}

export const GlobalChat: React.FC<GlobalChatProps> = ({ currentUser, onBack, socket, onStartCall }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    socket.on("init_state", (state) => {
      if (state.globalMessages) {
        setMessages(state.globalMessages);
      }
    });

    socket.on("new_global_message", (message: Message) => {
      setMessages(prev => [...prev, message]);
    });

    return () => {
      socket.off("new_global_message");
    };
  }, [socket]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    socket.emit("action", {
      type: "SEND_GLOBAL_MESSAGE",
      payload: {
        sender: currentUser,
        text: inputValue
      }
    });
    setInputValue('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const type = file.type.startsWith('video') ? 'video' : 'image';
      
      socket.emit("action", {
        type: "SEND_GLOBAL_MESSAGE",
        payload: {
          sender: currentUser,
          [type]: result
        }
      });
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[700px] bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden relative">
      {/* Header */}
      <div className="bg-gradient-to-r from-tea-primary to-blue-600 p-4 flex items-center justify-between text-white shadow-lg">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="p-2 hover:bg-white/20 rounded-full transition-colors">
              <ChevronLeft size={24} />
            </button>
          )}
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center border border-white/30">
            <UserIcon size={24} />
          </div>
          <div>
            <h2 className="font-black text-lg leading-none">Chat Global</h2>
            <p className="text-[10px] text-blue-100 font-bold uppercase tracking-wider mt-1">Comunidade Conexão TEA</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => onStartCall('audio')} className="p-2.5 hover:bg-white/20 rounded-xl transition-colors">
            <Phone size={20} />
          </button>
          <button onClick={() => onStartCall('video')} className="p-2.5 hover:bg-white/20 rounded-xl transition-colors">
            <VideoIcon size={20} />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
        {messages.map((msg) => {
          const isMe = msg.sender.id === currentUser.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[85%] gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                {!isMe && (
                  <AvatarWithFrame 
                    user={msg.sender} 
                    size="sm" 
                    className="flex-shrink-0 self-end mb-1"
                  />
                )}
                <div className="flex flex-col">
                  {!isMe && <span className="text-[10px] font-black text-gray-400 mb-1 ml-1 uppercase">{msg.sender.name}</span>}
                  <div className={`p-3 rounded-2xl shadow-sm border ${
                    isMe 
                      ? 'bg-tea-primary text-white border-tea-primary rounded-tr-none' 
                      : 'bg-white text-gray-700 border-gray-100 rounded-tl-none'
                  }`}>
                    {msg.text && <p className="text-sm font-medium leading-relaxed">{msg.text}</p>}
                    {msg.image && <img src={msg.image} alt="Upload" className="max-w-full rounded-lg mt-1" />}
                    {msg.video && <video src={msg.video} controls className="max-w-full rounded-lg mt-1" />}
                    <span className={`text-[9px] mt-1 block text-right opacity-60 font-bold`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        <div className="flex items-end gap-2">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 text-gray-400 hover:text-tea-primary hover:bg-gray-50 rounded-xl transition-colors flex-shrink-0"
          >
            <Paperclip size={22} />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept="image/*,video/*"
          />
          
          <div className="flex-1 relative">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Escreva sua mensagem..."
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 text-sm font-bold text-gray-700 outline-none focus:border-tea-primary transition-all resize-none max-h-32"
              rows={1}
            />
            {isUploading && (
              <div className="absolute right-3 bottom-3">
                <Loader2 className="animate-spin text-tea-primary" size={18} />
              </div>
            )}
          </div>

          <button 
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className="p-3 bg-tea-primary text-white rounded-2xl shadow-lg shadow-blue-100 hover:bg-blue-600 disabled:opacity-50 disabled:shadow-none transition-all flex-shrink-0"
          >
            <Send size={22} />
          </button>
        </div>
      </div>
    </div>
  );
};
