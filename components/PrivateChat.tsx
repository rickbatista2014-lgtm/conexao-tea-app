import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import { AvatarWithFrame } from './AvatarWithFrame';
import { Button } from './Button';
import { Send, ChevronLeft, Image as ImageIcon, Video as VideoIcon, Phone, X, Mic, MicOff, Paperclip, Loader2, Play, Pause } from 'lucide-react';
import { Socket } from 'socket.io-client';

interface PrivateChatProps {
  currentUser: User;
  recipient: User;
  onBack: () => void;
  socket: Socket;
  onStartCall: (type: 'audio' | 'video') => void;
}

interface Message {
  id: string;
  senderId: string;
  recipientId: string;
  text?: string;
  image?: string;
  video?: string;
  audio?: string;
  timestamp: string;
}

export const PrivateChat: React.FC<PrivateChatProps> = ({ currentUser, recipient, onBack, socket, onStartCall }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const storageKey = `chat_${[currentUser.id, recipient.id].sort().join('_')}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setMessages(JSON.parse(saved));
    }

    const handleNewMessage = (message: Message) => {
      const isFromRecipient = message.senderId === recipient.id && message.recipientId === currentUser.id;
      const isFromMe = message.senderId === currentUser.id && message.recipientId === recipient.id;
      
      if (isFromRecipient || isFromMe) {
        setMessages(prev => {
          const updated = [...prev, message];
          localStorage.setItem(storageKey, JSON.stringify(updated));
          return updated;
        });
      }
    };

    socket.on("new_private_message", handleNewMessage);

    return () => {
      socket.off("new_private_message", handleNewMessage);
    };
  }, [socket, currentUser.id, recipient.id]);

  const handleSend = () => {
    if (!inputValue.trim() && !audioBlob) return;

    if (audioBlob) {
      const reader = new FileReader();
      reader.onloadend = () => {
        socket.emit("action", {
          type: "SEND_PRIVATE_MESSAGE",
          payload: {
            senderId: currentUser.id,
            recipientId: recipient.id,
            audio: reader.result as string
          }
        });
        setAudioBlob(null);
      };
      reader.readAsDataURL(audioBlob);
    } else {
      socket.emit("action", {
        type: "SEND_PRIVATE_MESSAGE",
        payload: {
          senderId: currentUser.id,
          recipientId: recipient.id,
          text: inputValue
        }
      });
      setInputValue('');
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      window.alert("Erro ao acessar o microfone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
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
        type: "SEND_PRIVATE_MESSAGE",
        payload: {
          senderId: currentUser.id,
          recipientId: recipient.id,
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
          <button onClick={onBack} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <ChevronLeft size={24} />
          </button>
          <AvatarWithFrame user={recipient} size="md" />
          <div>
            <h2 className="font-black text-lg leading-none">{recipient.name}</h2>
            <p className="text-[10px] text-blue-100 font-bold uppercase tracking-wider mt-1">Chat Privado</p>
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
          const isMe = msg.senderId === currentUser.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className={`p-3 rounded-2xl shadow-sm border ${
                  isMe 
                    ? 'bg-tea-primary text-white border-tea-primary rounded-tr-none' 
                    : 'bg-white text-gray-700 border-gray-100 rounded-tl-none'
                }`}>
                  {msg.text && <p className="text-sm font-medium leading-relaxed">{msg.text}</p>}
                  {msg.image && <img src={msg.image} alt="Upload" className="max-w-full rounded-lg mt-1" />}
                  {msg.video && <video src={msg.video} controls className="max-w-full rounded-lg mt-1" />}
                  {msg.audio && (
                    <div className="mt-1">
                      <audio src={msg.audio} controls className="h-8 w-48" />
                    </div>
                  )}
                  <span className={`text-[9px] mt-1 block text-right opacity-60 font-bold`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        {audioBlob && (
          <div className="mb-3 p-3 bg-blue-50 rounded-2xl flex items-center justify-between border border-blue-100">
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xs">
              <Mic size={16} /> Áudio gravado pronto para enviar
            </div>
            <button onClick={() => setAudioBlob(null)} className="text-gray-400 hover:text-red-500">
              <X size={18} />
            </button>
          </div>
        )}
        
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
              placeholder={isRecording ? "Gravando..." : "Escreva sua mensagem..."}
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 text-sm font-bold text-gray-700 outline-none focus:border-tea-primary transition-all resize-none max-h-32"
              rows={1}
              disabled={isRecording}
            />
            {isUploading && (
              <div className="absolute right-3 bottom-3">
                <Loader2 className="animate-spin text-tea-primary" size={18} />
              </div>
            )}
          </div>

          {!inputValue.trim() && !audioBlob ? (
            <button 
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onTouchStart={startRecording}
              onTouchEnd={stopRecording}
              className={`p-3 rounded-2xl transition-all flex-shrink-0 ${
                isRecording ? 'bg-red-500 text-white animate-pulse scale-110' : 'bg-gray-100 text-gray-400 hover:text-tea-primary'
              }`}
            >
              <Mic size={22} />
            </button>
          ) : (
            <button 
              onClick={handleSend}
              className="p-3 bg-tea-primary text-white rounded-2xl shadow-lg shadow-blue-100 hover:bg-blue-600 transition-all flex-shrink-0"
            >
              <Send size={22} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
