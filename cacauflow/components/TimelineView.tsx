
import React from 'react';
import { Task, Status } from '../types';
import { DEPT_COLORS } from '../constants';
import { Calendar } from 'lucide-react';

interface TimelineViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ tasks, onTaskClick }) => {
    const activeTasks = tasks.filter(t => t.status !== Status.DONE).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

    return (
        <div className="pt-24 pb-48 max-w-7xl mx-auto px-6 space-y-8 animate-in fade-in duration-500">
            <header className="flex justify-between items-end">
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.4em]">Campanhas Ativas</p>
                    <h1 className="text-4xl font-black text-cacau-900 dark:text-cacau-50 tracking-tighter">Linha do <span className="text-amber-600 italic">Tempo</span></h1>
                </div>
                <div className="flex items-center gap-3 bg-white dark:bg-black/20 px-5 py-2.5 rounded-2xl border border-stone-100 dark:border-white/5 text-[10px] font-black uppercase tracking-widest text-stone-400">
                    <Calendar size={16} /> Próximos 30 dias
                </div>
            </header>

            <div className="bg-white dark:bg-cacau-900 rounded-[3rem] shadow-card border border-stone-100 dark:border-white/5 overflow-hidden">
                <div className="flex">
                    {/* Lista Lateral */}
                    <div className="w-64 border-r border-stone-50 dark:border-white/5 shrink-0 bg-stone-50/30 dark:bg-black/20">
                        <div className="h-14 flex items-center px-8 border-b border-stone-50 dark:border-white/5">
                            <span className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Projeto</span>
                        </div>
                        {activeTasks.map(task => (
                            <div key={task.id} onClick={() => onTaskClick(task)} className="h-16 flex items-center px-8 border-b border-stone-50 dark:border-white/5 hover:bg-white dark:hover:bg-white/5 cursor-pointer group">
                                <span className="text-xs font-bold text-stone-600 dark:text-stone-300 truncate group-hover:text-amber-600 transition-colors">{task.title}</span>
                            </div>
                        ))}
                    </div>

                    {/* Área da Grade do Gantt */}
                    <div className="flex-1 overflow-x-auto relative custom-scrollbar">
                        <div className="h-14 flex items-center px-8 border-b border-stone-50 dark:border-white/5 sticky top-0 bg-white dark:bg-cacau-900 z-10">
                            <span className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Estimativa de Entrega (Visual Macro)</span>
                        </div>
                        <div className="relative">
                            {activeTasks.map((task, i) => {
                                // Lógica de visualização simplificada para Timeline
                                const daysOffset = Math.min(i * 15, 60); 
                                return (
                                    <div key={task.id} className="h-16 flex items-center px-8 border-b border-stone-50 dark:border-white/5 relative group">
                                        <div 
                                            className="h-8 rounded-full shadow-lg relative flex items-center px-4 overflow-hidden group-hover:scale-[1.02] transition-transform"
                                            style={{ 
                                                width: '240px', 
                                                marginLeft: `${daysOffset}px`,
                                                backgroundColor: DEPT_COLORS[task.department],
                                                opacity: 0.9
                                            }}
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent pointer-events-none"></div>
                                            <span className="text-[9px] font-black text-white uppercase tracking-widest truncate">{task.department}</span>
                                        </div>
                                        <span className="ml-4 text-[9px] font-black text-stone-300 dark:text-stone-700 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                            Deadline: {new Date(task.dueDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="flex items-center gap-6 justify-center opacity-40">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <span className="text-[9px] font-black uppercase tracking-widest">Marketing</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-pink-500"></div>
                    <span className="text-[9px] font-black uppercase tracking-widest">Design</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                    <span className="text-[9px] font-black uppercase tracking-widest">Trade</span>
                </div>
            </div>
        </div>
    );
};
