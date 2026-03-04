
import React, { useState } from 'react';
import { Task, Status, Priority, ApprovalStatus } from '../types';
import { STATUS_COLORS, DEPT_COLORS } from '../constants';
import { User, Clock, CheckCircle, AlertCircle, Trash2, Box, Paperclip } from 'lucide-react';

interface KanbanBoardProps {
  tasks: Task[];
  onUpdateStatus: (taskId: string, newStatus: Status) => void;
  onDeleteTask: (taskId: string) => void;
  onTaskClick: (task: Task) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ tasks, onUpdateStatus, onDeleteTask, onTaskClick }) => {
  const columns = [Status.TODO, Status.IN_PROGRESS, Status.REVIEW];
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const filteredTasks = tasks.filter(t => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'high') return t.priority === Priority.HIGH;
      return t.department === activeFilter;
  });

  const departments = Array.from(new Set(tasks.map(t => t.department)));

  return (
    <div className="flex flex-col h-full pt-16 animate-in fade-in duration-500">
        {/* Filtros de Navegação */}
        <div className="px-10 mb-10 flex items-center justify-center overflow-x-auto no-scrollbar pb-4">
            <div className="bg-white p-2 rounded-[2rem] border border-stone-200 flex gap-2 shadow-soft shrink-0">
                <button 
                    onClick={() => setActiveFilter('all')}
                    className={`px-6 py-2.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all ${activeFilter === 'all' ? 'bg-cacau-900 text-amber-500 shadow-lg' : 'text-stone-600 hover:text-cacau-900 hover:bg-stone-50'}`}
                >
                    Todos
                </button>
                <button 
                    onClick={() => setActiveFilter('high')}
                    className={`px-6 py-2.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all ${activeFilter === 'high' ? 'bg-rose-600 text-white shadow-lg' : 'text-stone-600 hover:text-rose-600 hover:bg-rose-50'}`}
                >
                    Urgentes
                </button>
                <div className="w-px h-6 bg-stone-200 self-center mx-1"></div>
                {departments.map(dept => (
                    <button 
                        key={dept}
                        onClick={() => setActiveFilter(dept)}
                        className={`px-6 py-2.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeFilter === dept ? 'bg-amber-500 text-cacau-900 shadow-lg' : 'text-stone-600 hover:text-amber-500 hover:bg-stone-50'}`}
                    >
                        {dept}
                    </button>
                ))}
            </div>
        </div>

        {/* Board de Colunas */}
        <div className="flex gap-10 overflow-x-auto pb-48 h-full px-10 custom-scrollbar">
            {columns.map(status => {
                const columnTasks = filteredTasks.filter(t => t.status === status);
                return (
                    <div key={status} className="flex flex-col min-w-[340px] max-w-[360px] h-full group/col">
                        <div className="flex items-center justify-between px-6 mb-6 shrink-0 border-b border-stone-100 pb-4">
                            <div className="flex items-center gap-4">
                                <div className="w-2 h-6 rounded-full" style={{ backgroundColor: STATUS_COLORS[status] }}></div>
                                <h3 className="text-[13px] font-black text-cacau-900 uppercase tracking-[0.2em]">{status}</h3>
                            </div>
                            <span className="text-[10px] font-black text-cacau-900 bg-stone-100 px-3 py-1.5 rounded-full border border-stone-200 shadow-inner-soft">
                                {columnTasks.length}
                            </span>
                        </div>

                        <div 
                            className={`flex-1 space-y-6 transition-all duration-300 rounded-[3rem] p-3 ${draggedId ? 'bg-stone-100/50 border-2 border-dashed border-stone-200' : ''}`}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => draggedId && onUpdateStatus(draggedId, status)}
                        >
                            {columnTasks.map(task => (
                                <div 
                                    key={task.id}
                                    draggable
                                    onDragStart={() => setDraggedId(task.id)}
                                    onDragEnd={() => setDraggedId(null)}
                                    onClick={() => onTaskClick(task)}
                                    className="group relative premium-card p-8 shadow-soft premium-hover cursor-pointer"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <span 
                                            className="text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border"
                                            style={{ 
                                                color: DEPT_COLORS[task.department], 
                                                borderColor: `${DEPT_COLORS[task.department]}30`, 
                                                backgroundColor: `${DEPT_COLORS[task.department]}08` 
                                            }}
                                        >
                                            {task.department}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            {task.priority === Priority.HIGH && (
                                                <div className="text-rose-600 bg-rose-50 p-1.5 rounded-lg border border-rose-100">
                                                    <AlertCircle size={14} strokeWidth={3} />
                                                </div>
                                            )}
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }}
                                                className="text-stone-300 hover:text-rose-500 p-1.5 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>

                                    <h4 className="text-base font-black text-cacau-900 leading-tight mb-4 tracking-tight group-hover:text-amber-600 transition-colors line-clamp-2">
                                        {task.title}
                                    </h4>

                                    <div className="flex items-center gap-3 mb-6">
                                        {task.productLine && (
                                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-stone-500 italic">
                                                <Box size={12} className="text-amber-500" /> {task.productLine}
                                            </div>
                                        )}
                                        {task.attachments && task.attachments.length > 0 && (
                                            <div className="flex items-center gap-1 text-[10px] font-bold text-stone-500">
                                                <Paperclip size={12} className="text-cacau-400" /> {task.attachments.length}
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div className="flex items-center justify-between pt-6 border-t border-stone-100">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-[1.2rem] bg-stone-100 border border-stone-200 flex items-center justify-center text-[11px] font-black text-cacau-900 shadow-inner-soft overflow-hidden">
                                                {task.assignee ? task.assignee.charAt(0) : <User size={14} className="text-stone-400" />}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-cacau-900">{task.assignee || 'A Definir'}</span>
                                                <span className="text-[9px] font-bold text-stone-400 uppercase tracking-tighter">Responsável</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="flex items-center gap-1.5 text-[10px] font-black text-stone-600">
                                                <Clock size={12} className="text-amber-500" />
                                                {new Date(task.dueDate).toLocaleDateString('pt-BR', {day:'2-digit', month:'short'})}
                                            </div>
                                        </div>
                                    </div>

                                    {task.status === Status.REVIEW && (
                                        <div className={`mt-4 py-2 px-4 rounded-2xl border text-[9px] font-black uppercase tracking-widest text-center ${
                                            task.approval === ApprovalStatus.APPROVED ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                                            task.approval === ApprovalStatus.REJECTED ? 'bg-rose-50 text-rose-600 border-rose-200' :
                                            'bg-amber-50 text-amber-600 border-amber-200'
                                        }`}>
                                            {task.approval}
                                        </div>
                                    )}

                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onUpdateStatus(task.id, Status.DONE); }}
                                        className="absolute -right-3 top-1/2 -translate-y-1/2 bg-amber-500 text-cacau-900 p-3 rounded-2xl shadow-xl opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all hover:scale-110 active:scale-95 border border-amber-400"
                                    >
                                        <CheckCircle size={20} strokeWidth={3} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    </div>
  );
};
