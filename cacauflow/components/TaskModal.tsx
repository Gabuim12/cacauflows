
import React, { useState, useRef } from 'react';
import { Task, Department, Priority, Status, ApprovalStatus, Comment, UserProfile } from '../types';
import { X, ShieldCheck, Mail, Upload, Paperclip, Send } from 'lucide-react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Partial<Task>) => void;
  onDelete?: (taskId: string) => void; 
  task?: Task | null;
  userProfile?: UserProfile | null;
}

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, onSave, onDelete, task, userProfile }) => {
  const getTodayString = () => new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState<Partial<Task>>(task ? {
    ...task,
    subtasks: task.subtasks || [],
    attachments: task.attachments || [],
    status: task.status || Status.TODO,
    approval: task.approval || ApprovalStatus.PENDING,
    comments: task.comments || [],
    approvalEmail: task.approvalEmail || '',
    finalArtUrl: task.finalArtUrl || '',
    finalArtName: task.finalArtName || ''
  } : {
    department: Department.MARKETING,
    priority: Priority.MEDIUM,
    status: Status.TODO,
    source: 'Manual',
    dueDate: getTodayString(),
    approval: ApprovalStatus.PENDING,
    approvalEmail: '',
    comments: []
  });

  const [newComment, setNewComment] = useState('');
  const [activeTab, setActiveTab] = useState<'details' | 'comments'>('details');
  const artInputRef = useRef<HTMLInputElement>(null);
  
  if (!isOpen) return null;

  const handleArtUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Simulação de upload (em um app real enviaria para S3/Supabase Storage)
    const reader = new FileReader();
    reader.onloadend = () => {
        setFormData(prev => ({ 
            ...prev, 
            finalArtUrl: reader.result as string, 
            finalArtName: file.name 
        }));
    };
    reader.readAsDataURL(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddComment = () => {
      if (!newComment.trim()) return;
      const comment: Comment = {
          id: Math.random().toString(36).substr(2, 9),
          text: newComment,
          createdAt: new Date().toISOString(),
          userName: userProfile?.full_name || 'Usuário',
          userAvatar: userProfile?.avatar_url
      };
      const updatedComments = [...(formData.comments || []), comment];
      setFormData(prev => ({ ...prev, comments: updatedComments }));
      onSave({ ...formData, comments: updatedComments });
      setNewComment('');
  };

  const handleApprovalAction = (status: ApprovalStatus) => {
      const nextTaskStatus = status === ApprovalStatus.APPROVED ? Status.DONE : Status.IN_PROGRESS;
      setFormData(prev => ({ ...prev, approval: status, status: nextTaskStatus }));
      onSave({ ...formData, approval: status, status: nextTaskStatus });
  };

  const inputClass = "w-full rounded-2xl border-stone-200 bg-stone-50/50 px-4 py-3 text-sm font-semibold text-stone-700 focus:bg-white focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 border transition-all outline-none";
  const labelClass = "block text-[10px] font-black text-stone-400 uppercase tracking-widest mb-2 ml-1";

  return (
    <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-[3rem] shadow-2xl flex flex-col overflow-hidden border border-white/20 relative">
        
        {/* Header */}
        <div className="px-10 pt-10 pb-2 border-b border-stone-100 shrink-0">
          <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${formData.status === Status.DONE ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <h3 className="text-2xl font-black text-cacau-900 tracking-tight leading-none mb-1">
                        Detalhamento do Job
                    </h3>
                    <p className="text-stone-400 text-[10px] font-black uppercase tracking-widest">#{formData.id?.slice(-5) || 'NEW'}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-3 bg-stone-50 hover:bg-stone-100 text-stone-400 rounded-2xl transition-all">
                  <X size={20} />
              </button>
          </div>
          
          <div className="flex gap-8">
              <button onClick={() => setActiveTab('details')} className={`pb-4 text-[11px] font-black uppercase tracking-widest border-b-4 transition-all ${activeTab === 'details' ? 'border-amber-500 text-cacau-900' : 'border-transparent text-stone-300'}`}>Informações</button>
              <button onClick={() => setActiveTab('comments')} className={`pb-4 text-[11px] font-black uppercase tracking-widest border-b-4 transition-all flex items-center gap-2 ${activeTab === 'comments' ? 'border-amber-500 text-cacau-900' : 'border-transparent text-stone-300'}`}>Discussão</button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
            {activeTab === 'details' ? (
                <div className="space-y-10">
                    
                    {/* MÓDULO DE APROVAÇÃO REFORMULADO */}
                    <div className="bg-cacau-900 rounded-[2.5rem] p-8 text-white space-y-6 chocolate-gloss border border-white/5">
                        <div className="flex justify-between items-center">
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500">Módulo de Aprovação Cacau foods</h4>
                            <span className="text-[9px] font-bold text-white/40 uppercase">Versão Arte Final</span>
                        </div>

                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Notificar Aprovador (E-mail)</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                                <input 
                                    name="approvalEmail" 
                                    value={formData.approvalEmail || ''} 
                                    onChange={handleChange} 
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-sm outline-none focus:border-amber-500" 
                                    placeholder="ex: nome@cacaufoods.com" 
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Upload da Arte Pronta (Sem Limites)</label>
                            <div 
                                onClick={() => artInputRef.current?.click()}
                                className="w-full border-2 border-dashed border-white/10 rounded-2xl p-6 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-all"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-amber-500 text-cacau-900 rounded-xl"><Upload size={18} /></div>
                                    <span className="text-xs font-black truncate max-w-[200px]">{formData.finalArtName || 'Selecionar Arquivo'}</span>
                                </div>
                                <Paperclip size={16} className="text-white/20" />
                            </div>
                            <input type="file" ref={artInputRef} className="hidden" onChange={handleArtUpload} />
                        </div>

                        {formData.status === Status.REVIEW && (
                            <div className="grid grid-cols-2 gap-4 pt-2">
                                <button onClick={() => handleApprovalAction(ApprovalStatus.REJECTED)} className="py-4 rounded-2xl border border-white/10 text-xs font-black uppercase text-rose-400 hover:bg-rose-500/10">Reprovar</button>
                                <button onClick={() => handleApprovalAction(ApprovalStatus.APPROVED)} className="py-4 rounded-2xl bg-amber-500 text-cacau-900 text-xs font-black uppercase shadow-xl hover:bg-amber-400">Aprovar & Finalizar</button>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="md:col-span-2">
                            <label className={labelClass}>Título</label>
                            <input name="title" value={formData.title || ''} onChange={handleChange} className={inputClass} />
                        </div>
                        <div>
                            <label className={labelClass}>Linha</label>
                            <input name="productLine" value={formData.productLine || ''} onChange={handleChange} className={inputClass} placeholder="Ex: Dona Jura" />
                        </div>
                        <div>
                            <label className={labelClass}>Status</label>
                            <select name="status" value={formData.status} onChange={handleChange} className={inputClass}>
                                {Object.values(Status).map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Briefing</label>
                        <textarea name="description" rows={6} value={formData.description || ''} onChange={handleChange} className={`${inputClass} resize-none`} />
                    </div>
                </div>
            ) : (
                <div className="space-y-6 h-full flex flex-col">
                    <div className="flex-1 space-y-4">
                        {formData.comments?.map(c => (
                            <div key={c.id} className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
                                <p className="text-[10px] font-black text-amber-600 uppercase mb-1">{c.userName}</p>
                                <p className="text-sm text-stone-600 font-medium">{c.text}</p>
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-4 sticky bottom-0 bg-white pt-4">
                        <input value={newComment} onChange={(e) => setNewComment(e.target.value)} className="flex-1 bg-stone-50 border border-stone-200 rounded-2xl px-6 py-4 text-sm" placeholder="Escrever..." />
                        <button onClick={handleAddComment} className="bg-cacau-900 text-amber-500 p-4 rounded-2xl"><Send size={20} /></button>
                    </div>
                </div>
            )}
        </div>

        <div className="p-10 bg-stone-50 border-t border-stone-100 flex justify-between items-center shrink-0">
            <button onClick={() => onDelete?.(formData.id!)} className="text-rose-500 font-black text-[10px] uppercase">Excluir</button>
            <div className="flex gap-4">
                <button onClick={onClose} className="px-8 py-4 text-[10px] font-black uppercase text-stone-400">Fechar</button>
                <button onClick={() => onSave(formData)} className="px-12 py-4 bg-cacau-900 text-amber-500 rounded-2xl text-[10px] font-black uppercase shadow-xl">Salvar</button>
            </div>
        </div>
      </div>
    </div>
  );
};
