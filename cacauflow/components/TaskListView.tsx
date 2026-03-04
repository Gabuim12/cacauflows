
import React, { useState, useMemo } from 'react';
import { Task, Status, Priority } from '../types';
import { DEPT_COLORS, STATUS_COLORS } from '../constants';
import { 
  Search, AlertCircle, User, Box, 
  Calendar, ListFilter
} from 'lucide-react';

interface TaskListViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  initialFilter?: string;
}

export const TaskListView: React.FC<TaskListViewProps> = ({ tasks, onTaskClick, initialFilter = 'all' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState(initialFilter);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           task.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchesKPI = true;
      if (activeFilter === 'high') matchesKPI = task.priority === Priority.HIGH && task.status !== Status.DONE;
      else if (activeFilter === 'overdue') matchesKPI = new Date(task.dueDate) < new Date() && task.status !== Status.DONE;
      else if (activeFilter === 'completed') matchesKPI = task.status === Status.DONE;
      else if (activeFilter !== 'all') matchesKPI = task.department === activeFilter;

      return matchesSearch && matchesKPI;
    });
  }, [tasks, searchTerm, activeFilter]);

  const getPriorityBadge = (priority: Priority) => {
    switch(priority) {
      case Priority.HIGH: return <span className="bg-rose-50 text-rose-600 border border-rose-100 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5"><AlertCircle size={10} strokeWidth={3} /> Alta</span>;
      case Priority.MEDIUM: return <span className="bg-amber-50 text-amber-600 border border-amber-100 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">Média</span>;
      default: return <span className="bg-stone-50 text-stone-500 border border-stone-100 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">Baixa</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 pt-20 pb-32 space-y-8 animate-in fade-in duration-500">
      {/* Header da Lista */}
      <header className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="space-y-2">
            <div className="inline-flex items-center gap-2.5 bg-cacau-900 text-amber-500 px-5 py-2 rounded-full border border-white/5 mb-2 shadow-lg">
                <ListFilter size={14} strokeWidth={3} />
                <p className="text-[10px] font-black uppercase tracking-[0.3em]">Especificações de Demanda</p>
            </div>
            <h1 className="text-5xl font-black text-cacau-900 tracking-tighter leading-none">
                Lista de <span className="text-amber-600 italic">Produção</span>
            </h1>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Filtrar por nome ou descrição..." 
                    className="w-full pl-14 pr-6 py-4 rounded-[1.5rem] bg-white border border-stone-200 shadow-soft font-bold text-sm outline-none focus:ring-4 focus:ring-amber-500/10 transition-all text-cacau-900"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="bg-white p-1.5 rounded-2xl border border-stone-200 flex gap-1 shadow-soft">
                {['all', 'high', 'overdue', 'completed'].map(f => (
                    <button 
                        key={f}
                        onClick={() => setActiveFilter(f)}
                        className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${activeFilter === f ? 'bg-cacau-900 text-amber-500 shadow-md' : 'text-stone-400 hover:text-cacau-900'}`}
                    >
                        {f === 'all' ? 'Ver Tudo' : f === 'high' ? 'Urgentes' : f === 'overdue' ? 'Atrasados' : 'Concluídos'}
                    </button>
                ))}
            </div>
        </div>
      </header>

      {/* Tabela de Especificações */}
      <div className="bg-white rounded-[3rem] shadow-card border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-stone-50/50 border-b border-stone-100">
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest">Demanda / Especificação</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest">Departamento</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest text-center">Prioridade</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest">Status Atual</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest">Assignee</th>
                <th className="px-8 py-6 text-[10px] font-black text-stone-400 uppercase tracking-widest text-right">Prazo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {filteredTasks.length > 0 ? filteredTasks.map(task => (
                <tr 
                    key={task.id} 
                    onClick={() => onTaskClick(task)}
                    className="group hover:bg-amber-50/30 cursor-pointer transition-colors"
                >
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                        <span className="text-sm font-black text-cacau-900 group-hover:text-amber-600 transition-colors mb-1">{task.title}</span>
                        <div className="flex items-center gap-3">
                            {task.productLine && (
                                <span className="flex items-center gap-1.5 text-[10px] font-bold text-stone-400 italic">
                                    <Box size={10} className="text-amber-500" /> {task.productLine}
                                </span>
                            )}
                            <span className="text-[9px] font-black text-stone-300 uppercase tracking-widest">ID #{task.id.slice(-5)}</span>
                        </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span 
                        className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border inline-block"
                        style={{ 
                            color: DEPT_COLORS[task.department], 
                            borderColor: `${DEPT_COLORS[task.department]}30`, 
                            backgroundColor: `${DEPT_COLORS[task.department]}08` 
                        }}
                    >
                        {task.department}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex justify-center">
                        {getPriorityBadge(task.priority)}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[task.status] }}></div>
                        <span className="text-[10px] font-black text-cacau-900 uppercase tracking-widest">{task.status}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-[10px] font-black text-cacau-900 shadow-inner-soft">
                            {task.assignee ? task.assignee.charAt(0) : <User size={12} className="text-stone-400" />}
                        </div>
                        <span className="text-xs font-black text-stone-600">{task.assignee || 'Pendente'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="inline-flex items-center gap-2 text-[10px] font-black text-cacau-900 bg-stone-50 px-3 py-1.5 rounded-xl border border-stone-100">
                        <Calendar size={12} className="text-amber-500" />
                        {new Date(task.dueDate).toLocaleDateString('pt-BR')}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                    <td colSpan={6} className="py-32 text-center">
                        <div className="flex flex-col items-center gap-4 opacity-30">
                            <Search size={48} />
                            <p className="text-[11px] font-black uppercase tracking-[0.4em]">Nenhuma demanda encontrada neste filtro</p>
                        </div>
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
