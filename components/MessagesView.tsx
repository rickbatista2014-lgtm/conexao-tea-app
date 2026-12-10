import React, { useState, useEffect } from 'react';
import { User, ViewState } from '../types';
import { GlobalChat } from './GlobalChat';
import { PrivateChat } from './PrivateChat';
import { Socket } from 'socket.io-client';
import { MessageCircle, Users, ChevronRight, Search, Star } from 'lucide-react';
import { AvatarWithFrame } from './AvatarWithFrame';

interface MessagesViewProps {
  currentUser: User;
  onBack: () => void;
  socket: Socket;
  onStartCall: (type: 'audio' | 'video') => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({ currentUser, onBack, socket, onStartCall }) => {
  const [activeTab, setActiveTab] = useState<'global' | 'private'>('global');
  const [selectedFriend, setSelectedFriend] = useState<User | null>(null);
  const [friends, setFriends] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Load friends from localStorage DB
    const dbUsersStr = localStorage.getItem('tea_users_db');
    if (dbUsersStr) {
      const dbUsers: User[] = JSON.parse(dbUsersStr);
      // For this demo, "friends" are users you follow who also follow you, 
      // or just people you follow for simplicity if mutual isn't strictly enforced.
      // Let's just show all users except self as potential "contacts" for now, 
      // but filter by those in the 'friends' list if it exists.
      const friendList = dbUsers.filter(u => 
        u.id !== currentUser.id && 
        (currentUser.friends?.includes(u.id))
      );
      setFriends(friendList);
    }
  }, [currentUser]);

  if (selectedFriend) {
    return (
      <PrivateChat 
        currentUser={currentUser} 
        recipient={selectedFriend} 
        onBack={() => setSelectedFriend(null)} 
        socket={socket}
        onStartCall={onStartCall}
      />
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[700px] bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-tea-primary to-blue-600 p-6 text-white">
        <h2 className="text-2xl font-black mb-1">Mensagens</h2>
        <p className="text-blue-100 text-xs font-bold uppercase tracking-wider">Conecte-se com a comunidade</p>
      </div>

      {/* Tabs */}
      <div className="flex p-2 bg-gray-50 border-b border-gray-100">
        <button 
          onClick={() => setActiveTab('global')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-black text-sm transition-all ${
            activeTab === 'global' ? 'bg-white text-tea-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <Users size={18} /> Global
        </button>
        <button 
          onClick={() => setActiveTab('private')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-black text-sm transition-all ${
            activeTab === 'private' ? 'bg-white text-tea-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <MessageCircle size={18} /> Privado
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'global' ? (
          <GlobalChat currentUser={currentUser} socket={socket} onStartCall={onStartCall} />
        ) : (
          <div className="p-4 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Buscar amigos..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl pl-12 pr-4 py-3 text-sm font-bold text-gray-700 outline-none focus:border-tea-primary transition-all"
              />
            </div>

            {/* Friends List */}
            <div className="space-y-2">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Seus Amigos</h3>
              {friends.length === 0 ? (
                <div className="text-center py-12 px-6">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                    <Users size={32} />
                  </div>
                  <p className="text-gray-500 font-bold text-sm">Você ainda não tem amigos adicionados.</p>
                  <p className="text-gray-400 text-xs mt-1">Siga outros usuários para começar a conversar!</p>
                </div>
              ) : (
                friends
                  .filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map(friend => (
                    <button 
                      key={friend.id}
                      onClick={() => setSelectedFriend(friend)}
                      className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 transition-all group border border-transparent hover:border-gray-100"
                    >
                      <div className="flex items-center gap-3">
                        <AvatarWithFrame user={friend} size="md" />
                        <div className="text-left">
                          <div className="flex items-center gap-1">
                            <span className="font-black text-gray-800">{friend.name}</span>
                            {friend.isVerified && <Star size={12} className="text-tea-primary fill-current" />}
                          </div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase">{friend.role}</p>
                        </div>
                      </div>
                      <ChevronRight size={20} className="text-gray-300 group-hover:text-tea-primary transition-colors" />
                    </button>
                  ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
