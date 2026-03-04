
import React, { useState, useEffect } from 'react';
import { Shield, Search, Calendar, User, Mail, Clock, RefreshCw } from 'lucide-react';
import { supabase } from '../services/supabase';
import { AccessLog } from '../types';

export const AccessPanel: React.FC = () => {
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchLogs = React.useCallback(async () => {
    setLoading(true);
    
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('access_logs')
                .select('*')
                .order('timestamp', { ascending: false });
            
            if (error) throw error;
            if (data) {
                setLogs(data);
                setLoading(false);
                return;
            }
        } catch (e) {
            console.error("Erro ao carregar logs do Supabase:", e);
        }
    }

    // Simulação de logs locais
    const localLogs = JSON.parse(localStorage.getItem('cacauflow_access_logs') || '[]');
    setLogs(localLogs);
    setTimeout(() => setLoading(false), 500);
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const filteredLogs = logs.filter(log => 
    log.full_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    log.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 pt-20 pb-32 space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="space-y-2">
            <div className="inline-flex items-center gap-2.5 bg-cacau-900 text-amber-500 px-5 py-2 rounded-full border border-white/5 mb-2 shadow-lg">
                <Shield size={14} strokeWidth={3} />
                <p className="text-[10px] font-black uppercase tracking-[0.3em]">Segurança & Auditoria</p>
            </div>
            <h1 className="text-5xl font-black text-cacau-900 tracking-tighter leading-none">
                Monitor de <span className="text-amber-600 italic">Acessos</span>
            </h1>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Filtrar por nome ou e-mail..." 
                    className="w-full pl-14 pr-6 py-4 rounded-[1.5rem] bg-white border border-stone-200 shadow-soft font-bold text-sm outline-none focus:ring-4 focus:ring-amber-500/10 transition-all text-cacau-900"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <button 
                onClick={fetchLogs}
                className="p-4 bg-white border border-stone-200 rounded-2xl shadow-soft hover:bg-stone-50 transition-all text-stone-400 hover:text-amber-500"
            >
                <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
            </button>
        </div>
      </header>

      <div className="bg-white rounded-[3rem] shadow-card border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-stone-50/50 border-b border-stone-100">
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest">Colaborador</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest">E-mail Corporativo</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest text-center">Data</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest text-right">Horário</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {loading ? (
                <tr>
                    <td colSpan={4} className="py-32 text-center">
                        <div className="flex flex-col items-center gap-4">
                            <RefreshCw className="animate-spin text-amber-500" size={32} />
                            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-stone-300">Carregando Auditoria...</p>
                        </div>
                    </td>
                </tr>
              ) : filteredLogs.length > 0 ? filteredLogs.map(log => (
                <tr key={log.id} className="group hover:bg-amber-50/30 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center text-[12px] font-black text-cacau-900 shadow-inner-soft">
                            <User size={16} className="text-stone-400" />
                        </div>
                        <span className="text-sm font-black text-cacau-900 group-hover:text-amber-600 transition-colors">{log.full_name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 text-stone-500 font-bold text-sm">
                        <Mail size={14} className="text-stone-300" />
                        {log.email}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex justify-center">
                        <span className="bg-stone-50 border border-stone-100 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-stone-600 flex items-center gap-2">
                            <Calendar size={12} className="text-amber-500" />
                            {formatDate(log.timestamp)}
                        </span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="inline-flex items-center gap-2 text-[10px] font-black text-cacau-900 bg-amber-500/10 px-4 py-2 rounded-xl border border-amber-500/10">
                        <Clock size={12} className="text-amber-500" />
                        {formatTime(log.timestamp)}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                    <td colSpan={4} className="py-32 text-center">
                        <div className="flex flex-col items-center gap-4 opacity-30">
                            <Shield size={48} />
                            <p className="text-[11px] font-black uppercase tracking-[0.4em]">Nenhum registro encontrado</p>
                        </div>
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="p-8 bg-amber-50 rounded-[2.5rem] border border-amber-100 flex items-start gap-6">
          <div className="p-4 bg-white rounded-2xl shadow-sm text-amber-500 shrink-0">
              <Shield size={24} />
          </div>
          <div className="space-y-2">
              <h4 className="text-sm font-black text-amber-900 uppercase tracking-widest">Informação de Auditoria</h4>
              <p className="text-xs text-amber-900/60 font-medium leading-relaxed">
                  Este painel é restrito ao administrador do sistema. Todos os logins são registrados para garantir a segurança operacional da Cacau foods. Dados de acesso são mantidos em conformidade com as diretrizes de TI.
              </p>
          </div>
      </div>
    </div>
  );
};
