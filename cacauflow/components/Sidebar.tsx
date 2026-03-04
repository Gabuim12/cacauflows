
import React, { useState } from 'react';
import { LayoutDashboard, Kanban, Plus, Image as ImageIcon, GanttChartSquare, Cloud, CloudOff, RefreshCw, Palette, Shield, Bell, CheckCircle2 } from 'lucide-react';
import { UserProfile, Notification as NotificationType } from '../types';
import { BrandLogo } from './BrandLogo';
import { supabase } from '../services/supabase';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean; 
  onClose: () => void;
  userProfile: UserProfile | null;
  isSyncing?: boolean;
  onRefresh?: () => void;
  notifications: NotificationType[];
  onMarkAllRead: () => void;
  onNotificationClick: (taskId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, setActiveTab, userProfile, isSyncing, onRefresh, 
  notifications, onMarkAllRead, onNotificationClick 
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const isAdmin = userProfile?.email === 'roberto.buim@cacaufoods.com';
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const navItems = [
    { id: 'dashboard', label: 'Início', icon: LayoutDashboard },
    { id: 'kanban', label: 'Projetos', icon: Kanban },
    { id: 'timeline', label: 'Cronograma', icon: GanttChartSquare },
    { id: 'assets', label: 'Entregas', icon: ImageIcon },
    { id: 'identity', label: 'Identidade', icon: Palette },
  ];

  if (isAdmin) {
    navItems.push({ id: 'access', label: 'Acessos', icon: Shield });
  }

  const isCloudEnabled = !!supabase;

  return (
    <header className="fixed top-0 left-0 w-full z-[100] px-6 py-4 pointer-events-none">
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between pointer-events-auto glass-morphism rounded-[2rem] px-5 py-2.5 shadow-header border border-white/40 transition-all">
        
        {/* Logo Section */}
        <div className="flex items-center gap-6">
          <div className="hover:scale-105 transition-transform active:scale-95">
            <BrandLogo className="h-8 w-auto cursor-pointer" variant="dark" onClick={() => setActiveTab('dashboard')} />
          </div>
          
          <div className="hidden lg:flex items-center gap-3 bg-stone-100 px-3 py-1.5 rounded-full border border-stone-200">
             <button 
                onClick={(e) => { e.preventDefault(); onRefresh?.(); }}
                className={`flex items-center gap-1.5 transition-colors ${isCloudEnabled ? 'text-emerald-500 hover:text-emerald-400' : 'text-stone-400'}`}
                title={isCloudEnabled ? "Clique para atualizar" : "Offline"}
             >
                {isCloudEnabled ? (
                    isSyncing ? <RefreshCw size={10} className="animate-spin" /> : <Cloud size={10} />
                ) : <CloudOff size={10} />}
                <span className="text-[8px] font-black uppercase tracking-[0.2em]">
                    {isCloudEnabled ? (isSyncing ? 'Sincronizando' : 'Cloud On') : 'Modo Offline'}
                </span>
             </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center gap-2.5 px-5 py-2 rounded-xl transition-all duration-300 group ${
                  isActive 
                  ? 'bg-cacau-900 text-amber-500 shadow-lg' 
                  : 'text-stone-500 hover:text-cacau-900 hover:bg-stone-100'
                }`}
              >
                <Icon size={14} strokeWidth={isActive ? 3 : 2} />
                <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3 relative">
          
          {/* Notificações */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-2.5 rounded-xl transition-all relative ${showNotifications ? 'bg-amber-500 text-cacau-900 shadow-lg' : 'text-stone-400 hover:bg-stone-100'}`}
            >
              <Bell size={20} className={unreadCount > 0 ? 'animate-bounce' : ''} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown de Notificações */}
            {showNotifications && (
              <div className="absolute top-14 right-0 w-80 bg-white rounded-[2rem] shadow-card border border-stone-100 overflow-hidden animate-in slide-in-from-top-2 duration-200">
                <div className="p-5 border-b border-stone-50 flex justify-between items-center bg-stone-50/50">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-cacau-900">Notificações</h4>
                  <button onClick={onMarkAllRead} className="text-[9px] font-black uppercase text-amber-600 hover:underline">Marcar como lidas</button>
                </div>
                <div className="max-h-96 overflow-y-auto custom-scrollbar">
                  {notifications.length > 0 ? notifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => { if(n.taskId) onNotificationClick(n.taskId); setShowNotifications(false); }}
                      className={`p-5 border-b border-stone-50 hover:bg-amber-50/30 cursor-pointer transition-colors relative ${!n.isRead ? 'bg-amber-50/10' : ''}`}
                    >
                      {!n.isRead && <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1 h-8 bg-amber-500 rounded-full"></div>}
                      <p className="text-xs font-black text-cacau-900 mb-1">{n.title}</p>
                      <p className="text-[10px] font-medium text-stone-500 line-clamp-2 leading-relaxed">{n.message}</p>
                      <p className="text-[8px] font-black text-stone-300 uppercase mt-2">{new Date(n.timestamp).toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'})}</p>
                    </div>
                  )) : (
                    <div className="p-10 text-center space-y-3">
                      <CheckCircle2 size={32} className="text-stone-100 mx-auto" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-stone-300">Nenhum alerta novo</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="w-px h-6 bg-stone-200 mx-1"></div>

          <button
              onClick={() => setActiveTab('form')}
              className={`hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg transition-all ${activeTab === 'form' ? 'bg-amber-600 text-white' : 'bg-amber-500 text-cacau-900 hover:shadow-glow hover:-translate-y-0.5'}`}
          >
              <Plus size={16} strokeWidth={3} /> Solicitar
          </button>

          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-10 h-10 rounded-xl overflow-hidden border-2 transition-all ${activeTab === 'settings' ? 'border-amber-500 scale-105' : 'border-white hover:border-amber-500/50'}`}
          >
            {userProfile?.avatar_url ? (
              <img src={userProfile.avatar_url} className="w-full h-full object-cover" alt="Avatar" />
            ) : (
              <div className="w-full h-full bg-cacau-900 text-amber-500 flex items-center justify-center font-black text-xs">
                {userProfile?.full_name?.charAt(0) || 'U'}
              </div>
            )}
          </button>
        </div>

      </div>
    </header>
  );
};
