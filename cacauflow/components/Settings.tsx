
import React, { useState, useRef } from 'react';
import { 
  User, Save, Loader2, Briefcase, Building2, Camera, Cloud, Database, ShieldCheck, Trash2
} from 'lucide-react';
import { Department, UserProfile, Task } from '../types';
import { saveSupabaseConfig, clearSupabaseConfig, supabase } from '../services/supabase';

interface SettingsProps {
  tasks: Task[];
  userProfile: UserProfile | null;
  onProfileUpdate: (updatedProfile: UserProfile) => void;
  onLogout: () => void;
  customDepartments: string[];
  onUpdateDepartments: (depts: string[]) => void;
  onImportTasks: (tasks: Task[]) => void;
  onResetSystem: () => void;
}

type TabType = 'profile' | 'org' | 'cloud';

export const Settings: React.FC<SettingsProps> = (props) => {
  const { userProfile, onProfileUpdate, onLogout, customDepartments } = props;
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [userName, setUserName] = useState(userProfile?.full_name || '');
  const [userDept, setUserDept] = useState(userProfile?.department || 'Marketing');
  const [userRole, setUserRole] = useState(userProfile?.role || 'Colaborador');
  const [isSaving, setIsSaving] = useState(false);
  
  const [supabaseUrl, setSupabaseUrl] = useState(localStorage.getItem('cacauflow_supabase_url') || '');
  const [supabaseKey, setSupabaseKey] = useState(localStorage.getItem('cacauflow_supabase_key') || '');
  
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(userProfile?.avatar_url);
  const [bannerUrl, setBannerUrl] = useState<string | undefined>(userProfile?.banner_url);
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    const updated: UserProfile = { ...userProfile!, full_name: userName, department: userDept, role: userRole, avatar_url: avatarUrl, banner_url: bannerUrl };
    localStorage.setItem('cacauflow_user_profile', JSON.stringify(updated));
    onProfileUpdate(updated);
    setTimeout(() => setIsSaving(false), 800);
  };

  const labelClass = "block text-[10px] font-black text-stone-400 uppercase tracking-[0.2em] mb-2 ml-1";
  const inputClass = "w-full pl-12 pr-4 py-4 rounded-2xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all text-sm font-bold text-stone-700 outline-none";

  const renderTabContent = () => {
    switch(activeTab) {
      case 'profile':
        return (
          <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="bg-white rounded-[3rem] shadow-soft border border-stone-100 overflow-hidden">
                <div className="h-48 bg-cacau-900 relative group/banner overflow-hidden">
                    {bannerUrl ? <img src={bannerUrl} className="w-full h-full object-cover" alt="Banner" /> : <div className="absolute inset-0 bg-gradient-to-t from-cacau-900 to-transparent opacity-60" />}
                    <button onClick={() => bannerInputRef.current?.click()} className="absolute bottom-6 right-8 bg-white/10 hover:bg-amber-500 p-3 rounded-2xl text-white/50 hover:text-cacau-900 transition-all backdrop-blur-md border border-white/10"><Camera size={20} /></button>
                </div>
                <div className="px-10 pb-10">
                    <div className="flex flex-col md:flex-row justify-between items-center md:items-end -mt-16 mb-12 gap-6">
                        <div onClick={() => avatarInputRef.current?.click()} className="relative group/avatar cursor-pointer">
                            <div className="w-32 h-32 rounded-[2.5rem] bg-amber-500 border-8 border-white shadow-2xl flex items-center justify-center text-4xl font-black text-cacau-900 overflow-hidden">
                                {avatarUrl ? <img src={avatarUrl} className="w-full h-full object-cover" /> : userName.slice(0,2).toUpperCase()}
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <button onClick={onLogout} className="bg-rose-50 text-rose-600 px-8 py-5 rounded-[2rem] font-black text-[11px] uppercase border border-rose-100">Sair</button>
                            <button onClick={handleSaveProfile} disabled={isSaving} className="bg-cacau-900 text-amber-500 px-10 py-5 rounded-[2rem] font-black text-[11px] uppercase flex items-center gap-3">
                                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} Salvar Perfil
                            </button>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div><label className={labelClass}>Nome</label><div className="relative"><User className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300" size={18} /><input value={userName} onChange={(e) => setUserName(e.target.value)} className={inputClass} /></div></div>
                        <div><label className={labelClass}>Cargo</label><div className="relative"><Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300" size={18} /><input value={userRole} onChange={(e) => setUserRole(e.target.value)} className={inputClass} /></div></div>
                        <div><label className={labelClass}>Setor</label><div className="relative"><Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300" size={18} /><select value={userDept} onChange={(e) => setUserDept(e.target.value)} className={`${inputClass} appearance-none`}>
                            {[...Object.values(Department), ...customDepartments].map(d => <option key={d} value={d}>{d}</option>)}
                        </select></div></div>
                    </div>
                </div>
            </div>
          </div>
        );
      case 'org':
        return (
          <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="bg-white rounded-[3rem] shadow-soft border border-stone-100 p-10">
                <h3 className="text-xl font-black text-cacau-900 mb-8">Organização</h3>
                <p className="text-stone-500 text-sm">Configurações de organização em modo local.</p>
            </div>
          </div>
        );
      case 'cloud':
        return (
          <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="bg-white rounded-[3rem] shadow-soft border border-stone-100 p-10">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-4 bg-amber-500/10 text-amber-600 rounded-2xl">
                        <Cloud size={24} />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-cacau-900">Conexão Cloud</h3>
                        <p className="text-stone-500 text-xs font-bold uppercase tracking-widest">Sincronização com Supabase</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="p-6 bg-stone-50 rounded-3xl border border-stone-100">
                        <div className="flex items-center gap-3 mb-4 text-amber-600">
                            <ShieldCheck size={18} />
                            <span className="text-[10px] font-black uppercase tracking-widest">Status da Conexão</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${supabase ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'bg-stone-300'}`}></div>
                                <span className="text-sm font-black text-cacau-900">{supabase ? 'Conectado à Nuvem' : 'Modo Local Ativo'}</span>
                            </div>
                            {supabase && (
                                <button onClick={clearSupabaseConfig} className="flex items-center gap-2 text-rose-600 text-[10px] font-black uppercase hover:underline">
                                    <Trash2 size={14} /> Desconectar
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        <div>
                            <label className={labelClass}>Supabase URL</label>
                            <div className="relative">
                                <Database className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300" size={18} />
                                <input 
                                    type="text"
                                    value={supabaseUrl}
                                    onChange={(e) => setSupabaseUrl(e.target.value)}
                                    placeholder="https://xyz.supabase.co"
                                    className={inputClass}
                                />
                            </div>
                        </div>
                        <div>
                            <label className={labelClass}>Anon Key</label>
                            <div className="relative">
                                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300" size={18} />
                                <input 
                                    type="password"
                                    value={supabaseKey}
                                    onChange={(e) => setSupabaseKey(e.target.value)}
                                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    <button 
                        onClick={() => saveSupabaseConfig(supabaseUrl, supabaseKey)}
                        disabled={!supabaseUrl || !supabaseKey}
                        className="w-full bg-cacau-900 text-amber-500 py-5 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.2em] shadow-xl hover:shadow-glow transition-all disabled:opacity-50"
                    >
                        Salvar e Conectar
                    </button>
                </div>
            </div>
          </div>
        );
      default: return <div className="p-20 text-center text-stone-300 font-black uppercase tracking-widest">Painel em Construção</div>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-32 pt-16 animate-in fade-in duration-700">
      <div className="flex flex-col items-center text-center mb-12">
          <h2 className="text-5xl font-black text-cacau-900 tracking-tighter mb-8">Gestão de Conta</h2>
          <nav className="bg-white/50 backdrop-blur-xl p-2 rounded-[2.5rem] border border-stone-200 shadow-soft flex gap-2">
              <button onClick={() => setActiveTab('profile')} className={`px-8 py-4 rounded-[2rem] font-black text-[11px] uppercase transition-all ${activeTab === 'profile' ? 'bg-cacau-900 text-amber-500' : 'text-stone-400'}`}>Perfil</button>
              <button onClick={() => setActiveTab('org')} className={`px-8 py-4 rounded-[2rem] font-black text-[11px] uppercase transition-all ${activeTab === 'org' ? 'bg-cacau-900 text-amber-500' : 'text-stone-400'}`}>Organização</button>
              <button onClick={() => setActiveTab('cloud')} className={`px-8 py-4 rounded-[2rem] font-black text-[11px] uppercase transition-all ${activeTab === 'cloud' ? 'bg-cacau-900 text-amber-500' : 'text-stone-400'}`}>Cloud</button>
          </nav>
      </div>
      <div className="px-4">{renderTabContent()}</div>

      <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if(f) { const r = new FileReader(); r.onloadend = () => setAvatarUrl(r.result as string); r.readAsDataURL(f); }}} />
      <input type="file" ref={bannerInputRef} className="hidden" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if(f) { const r = new FileReader(); r.onloadend = () => setBannerUrl(r.result as string); r.readAsDataURL(f); }}} />
    </div>
  );
};
