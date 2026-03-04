
import React from 'react';
import { Task, Status, Priority } from '../types';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { STATUS_COLORS } from '../constants';
import { Briefcase, Plus, Clock, CheckCircle, AlertTriangle, Users, Sparkles, ChevronRight } from 'lucide-react';
import { TemperingThermometer } from './TemperingThermometer';

interface DashboardProps {
  tasks: Task[];
  onNavigate: (tab: string) => void;
  onNewTask: () => void;
  onFilterSelect: (filter: 'all' | 'overdue' | 'completed' | 'high') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ tasks, onNavigate, onNewTask, onFilterSelect }) => {
  const statusData = Object.values(Status).map(status => ({
    name: status,
    value: tasks.filter(t => t.status === status).length,
    fill: STATUS_COLORS[status]
  }));

  const workloadData = Array.from(new Set(tasks.map(t => t.assignee || 'A Definir'))).map(assignee => ({
    name: assignee,
    tasks: tasks.filter(t => t.assignee === assignee && t.status !== Status.DONE).length
  })).sort((a, b) => b.tasks - a.tasks).slice(0, 5);

  const dominantStatus = tasks.length > 0 
    ? [Status.TODO, Status.IN_PROGRESS, Status.REVIEW].reduce((a, b) => 
        tasks.filter(t => t.status === a).length > tasks.filter(t => t.status === b).length ? a : b)
    : Status.TODO;

  return (
    <div className="space-y-16 pb-32 max-w-7xl mx-auto px-6 pt-20 animate-in fade-in duration-1000">
      
      {/* Hero Section Premium */}
      <section className="relative overflow-hidden rounded-[4rem] bg-cacau-900 p-14 md:p-20 text-white chocolate-gloss shadow-card border border-white/5">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-amber-500/20 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-cacau-500/10 blur-[120px] rounded-full pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-16">
            <div className="space-y-8 text-center md:text-left flex-1">
                <div className="inline-flex items-center gap-3 bg-white/5 px-5 py-2 rounded-full border border-white/10 backdrop-blur-md">
                    <Sparkles size={14} className="text-amber-500 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-500">Inteligência Operacional</span>
                </div>
                <h1 className="text-6xl md:text-7xl font-black tracking-tighter text-balance leading-[0.9]">
                    A arte de criar <br/><span className="text-amber-500 italic">resultados.</span>
                </h1>
                <p className="text-stone-400 text-xl font-medium max-w-xl leading-relaxed">
                    Orquestre o fluxo criativo da Cacau Flow com precisão milimétrica e estética impecável.
                </p>
                <div className="flex flex-wrap gap-5 justify-center md:justify-start">
                    <button onClick={onNewTask} className="group bg-amber-500 text-cacau-900 px-10 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-xl hover:shadow-glow hover:scale-105 transition-all flex items-center gap-3">
                        Nova Demanda <Plus size={16} strokeWidth={3} className="group-hover:rotate-90 transition-transform" />
                    </button>
                    <button onClick={() => onNavigate('kanban')} className="bg-white/5 hover:bg-white/10 text-white px-10 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest border border-white/10 transition-all flex items-center gap-3">
                        Painel de Produção <ChevronRight size={16} />
                    </button>
                </div>
            </div>
            
            <div className="w-full md:w-96 bg-black/40 p-12 rounded-[3.5rem] border border-white/5 backdrop-blur-2xl shadow-2xl space-y-10">
                <div className="text-center space-y-3">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-stone-500">Fase de Temperagem</h3>
                    <div className="flex items-center justify-center gap-3">
                        <p className="text-5xl font-black text-white">{tasks.filter(t => t.status !== Status.DONE).length}</p>
                        <div className="text-left">
                            <p className="text-[10px] font-black text-amber-500 uppercase leading-none">Jobs</p>
                            <p className="text-[10px] font-black text-stone-600 uppercase">Em Aberto</p>
                        </div>
                    </div>
                </div>
                <TemperingThermometer status={dominantStatus} size="lg" />
            </div>
        </div>
      </section>

      {/* Grid de KPIs Ultra-Clean */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-8">
        {[
            { id: 'all', label: 'Projetos Totais', val: tasks.length, icon: Briefcase, color: 'text-stone-500', bg: 'bg-stone-100' },
            { id: 'high', label: 'Urgência Máxima', val: tasks.filter(t => t.priority === Priority.HIGH && t.status !== Status.DONE).length, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-50' },
            { id: 'overdue', label: 'Prazos Vencidos', val: tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== Status.DONE).length, icon: Clock, color: 'text-amber-700', bg: 'bg-amber-50' },
            { id: 'completed', label: 'Entregas Realizadas', val: tasks.filter(t => t.status === Status.DONE).length, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' }
        ].map((stat) => (
            <div 
                key={stat.id}
                onClick={() => onFilterSelect(stat.id as 'all' | 'overdue' | 'completed' | 'high')}
                className="group premium-card p-10 shadow-soft premium-hover cursor-pointer flex flex-col items-center text-center overflow-hidden relative"
            >
                <div className={`absolute -top-4 -right-4 w-20 h-20 ${stat.bg} blur-2xl opacity-40 group-hover:opacity-100 transition-opacity`}></div>
                <div className={`p-5 rounded-[1.75rem] ${stat.bg} ${stat.color} mb-8 transition-all group-hover:bg-cacau-900 group-hover:text-amber-500 shadow-inner-soft border border-stone-100`}>
                    <stat.icon size={28} />
                </div>
                <p className="text-6xl font-black text-cacau-900 tracking-tighter leading-none mb-4">{stat.val}</p>
                <p className="text-[11px] font-black text-stone-500 uppercase tracking-[0.25em]">{stat.label}</p>
            </div>
        ))}
      </section>

      {/* Analytics refined with better spacing */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 premium-card p-12 md:p-16 shadow-soft">
              <div className="flex justify-between items-center mb-12">
                <div className="space-y-2">
                    <h3 className="text-2xl font-black text-cacau-900 tracking-tight">Carga por Talentos</h3>
                    <p className="text-[11px] text-stone-500 font-black uppercase tracking-widest">Otimização de Equipe</p>
                </div>
                <div className="p-4 bg-stone-100 rounded-2xl text-stone-400 border border-stone-200 shadow-inner-soft">
                    <Users size={24} />
                </div>
              </div>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={workloadData} layout="vertical" margin={{ left: 0 }}>
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11, fontWeight: 900, fill: '#5C544F' }} axisLine={false} tickLine={false} />
                        <Tooltip cursor={{ fill: 'rgba(31,11,4,0.02)' }} contentStyle={{ borderRadius: '24px', border: 'none', background: '#1F0B04', color: '#F2ECE9', padding: '16px', boxShadow: '0 30px 60px rgba(0,0,0,0.4)' }} />
                        <Bar dataKey="tasks" fill="#D97706" radius={[0, 20, 20, 0]} barSize={28} />
                    </BarChart>
                </ResponsiveContainer>
              </div>
          </div>

          <div className="lg:col-span-4 premium-card p-12 md:p-16 shadow-soft flex flex-col items-center">
              <div className="w-full space-y-2 mb-12">
                  <h3 className="text-2xl font-black text-cacau-900 tracking-tight">Saúde da Fila</h3>
                  <p className="text-[11px] text-stone-500 font-black uppercase tracking-widest">Estágios Críticos</p>
              </div>
              <div className="flex-1 w-full min-h-[280px] relative">
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-5xl font-black text-cacau-900 leading-none">{tasks.length}</span>
                      <span className="text-[10px] font-black text-stone-500 uppercase tracking-[0.3em] mt-2">Jobs</span>
                  </div>
                  <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                          <Pie
                              data={statusData}
                              cx="50%"
                              cy="50%"
                              innerRadius={85}
                              outerRadius={115}
                              paddingAngle={10}
                              dataKey="value"
                              stroke="none"
                          >
                              {statusData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.fill} />
                              ))}
                          </Pie>
                      </PieChart>
                  </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full mt-10">
                  {statusData.map(s => (
                      <div key={s.name} className="flex items-center gap-3 p-4 bg-stone-50 rounded-[1.75rem] border border-stone-200 group hover:bg-white transition-all">
                          <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: s.fill }}></div>
                          <span className="text-[10px] font-black uppercase text-stone-600 group-hover:text-cacau-900">{s.value} {s.name}</span>
                      </div>
                  ))}
              </div>
          </div>
      </section>
    </div>
  );
};
