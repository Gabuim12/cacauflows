
import React, { useState } from 'react';
import { Loader2, AlertTriangle, ShieldCheck, Eye, EyeOff, Info, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { supabase } from '../services/supabase';

interface AuthProps {
    onLoginSuccess: (userData: { id: string, email: string, full_name: string, role: string }) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<{message: string, type: 'error' | 'warning' | 'info'} | null>(null);
  
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const emailLower = email.toLowerCase().trim();
    
    // Validação de domínio corporativo
    const isCacauEmail = emailLower.endsWith('@cacaufoods.com');
    if (!isCacauEmail) {
        setError({
            message: "Acesso restrito. Utilize seu e-mail corporativo @cacaufoods.com.",
            type: 'error'
        });
        setLoading(false);
        return;
    }

    if (password.length < 6) {
        setError({
            message: "Sua senha deve ter no mínimo 6 caracteres.",
            type: 'error'
        });
        setLoading(false);
        return;
    }

    // Simulação de login local
    setTimeout(async () => {
        const userData = { 
            id: Math.random().toString(36).substr(2, 9),
            email: emailLower, 
            full_name: emailLower.split('@')[0].split('.')[0].charAt(0).toUpperCase() + emailLower.split('@')[0].split('.')[0].slice(1),
            role: emailLower === 'roberto.buim@cacaufoods.com' ? 'Admin' : 'Colaborador'
        };

        // Log access to Supabase if available
        if (supabase) {
            try {
                await supabase.from('access_logs').insert({
                    email: userData.email,
                    full_name: userData.full_name,
                    timestamp: new Date().toISOString()
                });
            } catch (e) {
                console.error("Erro ao registrar log no Supabase:", e);
            }
        }

        onLoginSuccess(userData);
        setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6 font-sans relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/10 blur-[120px] rounded-full pointer-events-none"></div>
      
      <div className="w-full max-w-[950px] flex flex-col md:flex-row bg-white rounded-[3.5rem] shadow-card border border-white overflow-hidden animate-in fade-in duration-700">
        
        {/* Lado Esquerdo (Branding) */}
        <div className="hidden md:flex md:w-5/12 bg-cacau-900 p-16 flex-col justify-between relative chocolate-gloss">
            <div className="relative z-10">
                <BrandLogo className="h-10 w-auto mb-10" variant="light" />
                <h1 className="text-4xl font-black text-white leading-tight tracking-tighter">
                    Gestão de Demandas <br/><span className="text-amber-500 italic">Cacau Foods.</span>
                </h1>
                <p className="text-stone-400 mt-6 text-sm font-medium leading-relaxed">
                    Acesse com seu e-mail corporativo. Sistema em modo local (sem banco de dados).
                </p>
            </div>
            
            <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3 text-white/40">
                    <ShieldCheck size={18} className="text-amber-500" />
                    <p className="text-[10px] font-black uppercase tracking-[0.2em]">Criptografia Local</p>
                </div>
                <div className="flex items-center gap-3 text-white/40">
                    <CheckCircle2 size={18} className="text-amber-500" />
                    <p className="text-[10px] font-black uppercase tracking-[0.2em]">Exclusivo @cacaufoods.com</p>
                </div>
            </div>
        </div>

        {/* Lado Direito (Formulário) */}
        <div className="flex-1 p-10 md:p-20 flex flex-col justify-center bg-white">
            <div className="space-y-10">
                <div className="animate-in fade-in duration-500">
                    <div className="space-y-3 mb-10">
                        <h2 className="text-4xl font-black text-cacau-900 tracking-tighter">
                            Acessar
                        </h2>
                        <p className="text-stone-500 text-base font-medium">
                            Faça login no CacauFlow (Modo Local)
                        </p>
                    </div>
                    
                    {error && (
                        <div className={`text-[12px] font-bold p-5 rounded-3xl border flex gap-4 items-center mb-8 animate-in slide-in-from-top-2 ${
                            error.type === 'error' ? 'bg-rose-50 text-rose-600 border-rose-100' : 
                            error.type === 'warning' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                            'bg-blue-50 text-blue-600 border-blue-100'
                        }`}>
                            {error.type === 'error' ? <AlertTriangle size={20} className="shrink-0" /> : <Info size={20} className="shrink-0" />}
                            <span>{error.message}</span>
                        </div>
                    )}

                    <form onSubmit={handleAuth} className="space-y-6">
                        <div className="space-y-2.5">
                            <label className="text-[11px] font-black text-stone-400 uppercase tracking-widest ml-1">E-mail Corporativo</label>
                            <input 
                                type="email" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)} 
                                className="w-full px-6 py-5 rounded-2xl border border-stone-200 bg-stone-50/50 text-sm font-bold text-cacau-900 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all" 
                                placeholder="voce@cacaufoods.com" 
                                required 
                            />
                        </div>
                        <div className="space-y-2.5">
                            <label className="text-[11px] font-black text-stone-400 uppercase tracking-widest ml-1">Sua Senha</label>
                            <div className="relative">
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    value={password} 
                                    onChange={(e) => setPassword(e.target.value)} 
                                    className="w-full px-6 py-5 rounded-2xl border border-stone-200 bg-stone-50/50 text-sm font-bold text-cacau-900 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all pr-14" 
                                    placeholder="No mínimo 6 caracteres" 
                                    required 
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-5 top-1/2 -translate-y-1/2 text-stone-400">
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>
                        <button 
                            type="submit" 
                            disabled={loading} 
                            className="w-full bg-cacau-900 text-amber-500 font-black uppercase text-[12px] tracking-widest py-6 rounded-3xl shadow-2xl flex items-center justify-center gap-4 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : "Entrar no Sistema"}
                        </button>
                    </form>

                    <div className="text-center pt-8 flex flex-col items-center gap-4">
                        <button 
                            onClick={() => { localStorage.clear(); window.location.reload(); }}
                            className="text-[9px] font-bold text-stone-300 uppercase tracking-widest hover:text-rose-500 transition-colors mt-4 opacity-50"
                        >
                            Resetar Tudo
                        </button>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
