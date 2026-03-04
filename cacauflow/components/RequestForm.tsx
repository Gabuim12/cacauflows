
import React, { useState, useRef } from 'react';
import { Department, Priority, Task, Status, Attachment } from '../types';
import { supabase } from '../services/supabase';
import { 
  Send, Loader2, 
  CheckCircle2, Lightbulb, ClipboardList, X,
  Paperclip, FileText, FileImage, File, Trash2, CloudUpload, Link as LinkIcon
} from 'lucide-react';

interface RequestFormProps {
  onSubmit: (task: Partial<Task>) => void;
  onCancel?: () => void;
  isStandalone?: boolean;
  availableDepartments?: string[];
}

export const RequestForm: React.FC<RequestFormProps> = ({ 
  onSubmit, 
  onCancel,
  isStandalone = false, 
  availableDepartments = Object.values(Department) 
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeFormTab, setActiveFormTab] = useState<'briefing' | 'files'>('briefing');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ADMIN_RECEIVER = 'roberto.buim@cacaufoods.com';

  const [formData, setFormData] = useState({
    title: '',
    department: Department.MARKETING as string,
    productLine: '',
    description: '',
    priority: Priority.MEDIUM,
    dueDate: new Date().toISOString().split('T')[0],
    requestorName: '',
    requestorEmail: ''
  });

  const getBriefingHint = () => {
      switch(formData.department) {
          case Department.DESIGN: return "Lembre-se de incluir: Formato (px/cm), Cores e se há referências visuais.";
          case Department.TRADE: return "Informe: Local de exibição, Tipo de material (PS/Papel) e Quantidade de PDVs.";
          case Department.SOCIAL: return "Especifique: Rede social, Data de publicação e Texto sugerido (Copy).";
          case Department.MARKETING: return "Descreva: Objetivo da campanha, Público-alvo e KPI de sucesso.";
          default: return "Seja o mais descritivo possível para evitar retrabalhos.";
      }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files) return;

      const newAttachments: Attachment[] = (Array.from(files) as File[]).map(file => ({
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          size: file.size,
          type: file.type,
          url: URL.createObjectURL(file) 
      }));

      setAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (id: string) => {
      setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const formatFileSize = (bytes: number) => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
      if (type.includes('image')) return <FileImage size={20} className="text-amber-500" />;
      if (type.includes('pdf')) return <FileText size={20} className="text-rose-500" />;
      return <File size={20} className="text-blue-500" />;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const newTask: Partial<Task> = {
      ...formData,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      status: Status.TODO,
      source: isStandalone ? 'Portal Público' : 'Manual',
      attachments: attachments
    };

    // Save to Supabase if available
    if (supabase) {
        try {
            const { error } = await supabase.from('tasks').insert(newTask);
            if (error) throw error;
        } catch (e) {
            console.error("Erro ao salvar demanda no Supabase:", e);
        }
    }

    await onSubmit(newTask);

    if (isStandalone) {
        setShowSuccess(true);
    } else {
        if (onCancel) onCancel();
    }

    try {
      fetch(`https://formsubmit.co/ajax/${ADMIN_RECEIVER}`, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...formData, 
          _subject: `📦 NOVA DEMANDA: ${formData.title} (${formData.department})`,
          _cc: formData.requestorEmail,
          _attachments: attachments.map(a => a.name).join(', ')
        })
      }).catch(() => {});
    } catch {
      // Ignore error
    }

    setIsSubmitting(false);
  };

  if (showSuccess) {
      return (
          <div className="max-w-4xl mx-auto py-20 px-6 animate-in zoom-in duration-300">
              <div className="bg-white rounded-[4rem] shadow-card p-16 text-center border border-stone-100 flex flex-col items-center">
                  <div className="bg-emerald-500 text-white p-8 rounded-full mb-10 shadow-2xl animate-bounce">
                      <CheckCircle2 size={56} />
                  </div>
                  <h2 className="text-4xl font-black text-cacau-900 mb-4 tracking-tighter">Protocolado com Sucesso!</h2>
                  <p className="text-stone-500 font-medium mb-12 max-w-sm text-balance text-center">Sua demanda foi enviada para a gestão e já está no quadro de produção.</p>
                  <button 
                    onClick={() => setShowSuccess(false)}
                    className="bg-stone-100 text-stone-600 px-8 py-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-stone-200 transition-all"
                  >
                    Nova Solicitação
                  </button>
              </div>
          </div>
      );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-32 pt-20 animate-in fade-in duration-500 px-4 relative">
      
      {onCancel && (
        <button 
            onClick={onCancel}
            className="absolute top-24 right-8 p-4 bg-white rounded-2xl text-stone-400 hover:text-rose-500 shadow-soft border border-stone-100 z-20 transition-all hover:scale-110 active:scale-95"
        >
            <X size={24} />
        </button>
      )}

      <div className="bg-cacau-900 text-white p-12 rounded-[3.5rem] shadow-2xl flex flex-col items-center justify-center border-b-8 border-amber-500 relative overflow-hidden chocolate-gloss">
          <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent"></div>
          <div className="relative z-10 text-center">
              <div className="bg-amber-500 p-4 rounded-3xl inline-flex mb-6 shadow-xl text-cacau-900">
                  <ClipboardList size={32} />
              </div>
              <h2 className="text-3xl font-black tracking-tight mb-2">Solicitar Demanda</h2>
              <p className="text-stone-400 text-[10px] font-black uppercase tracking-[0.4em]">CacauFlow Enterprise Solutions</p>
          </div>
      </div>

      <form onSubmit={handleFormSubmit} className="bg-white rounded-[3.5rem] shadow-card border border-stone-100 overflow-hidden">
        
        {/* Sub-Header com Abas */}
        <div className="bg-stone-50 px-10 pt-8 border-b border-stone-100 flex gap-8">
            <button 
                type="button"
                onClick={() => setActiveFormTab('briefing')}
                className={`pb-4 text-[11px] font-black uppercase tracking-widest border-b-4 transition-all flex items-center gap-2 ${activeFormTab === 'briefing' ? 'border-amber-500 text-cacau-900' : 'border-transparent text-stone-300 hover:text-stone-400'}`}
            >
                <FileText size={14} /> Detalhamento
            </button>
            <button 
                type="button"
                onClick={() => setActiveFormTab('files')}
                className={`pb-4 text-[11px] font-black uppercase tracking-widest border-b-4 transition-all flex items-center gap-2 ${activeFormTab === 'files' ? 'border-amber-500 text-cacau-900' : 'border-transparent text-stone-300 hover:text-stone-400'}`}
            >
                <Paperclip size={14} /> Arquivos & Referências 
                {attachments.length > 0 && <span className="bg-amber-500 text-cacau-900 px-2 py-0.5 rounded-full text-[9px]">{attachments.length}</span>}
            </button>
        </div>

        <div className="p-10 md:p-14 space-y-12 min-h-[500px]">
          
          {activeFormTab === 'briefing' ? (
              <div className="space-y-12 animate-in fade-in slide-in-from-left-4 duration-300">
                  <div className="space-y-8">
                      <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-[0.4em] border-b border-stone-100 pb-3 flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                          Identificação do Requisitante
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <label className="block text-[10px] font-black text-stone-400 uppercase tracking-widest mb-3 ml-1">Seu Nome</label>
                          <input name="requestorName" value={formData.requestorName} onChange={handleChange} required className="w-full px-6 py-4 rounded-2xl border border-stone-200 bg-white font-bold text-sm text-cacau-900 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all" placeholder="Nome completo" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-stone-400 uppercase tracking-widest mb-3 ml-1">Seu E-mail Corporativo</label>
                          <input type="email" name="requestorEmail" value={formData.requestorEmail} onChange={handleChange} required className="w-full px-6 py-4 rounded-2xl border border-stone-200 bg-white font-bold text-sm text-cacau-900 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all" placeholder="ex@cacaufoods.com" />
                        </div>
                      </div>
                  </div>

                  <div className="space-y-8">
                      <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-[0.4em] border-b border-stone-100 pb-3 flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                          Escopo da Demanda
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="md:col-span-2">
                            <label className="block text-[10px] font-black text-stone-400 uppercase tracking-widest mb-3 ml-1">Título da Campanha / Job</label>
                            <input name="title" value={formData.title} onChange={handleChange} required className="w-full px-6 py-4 rounded-2xl border border-stone-200 bg-white font-bold text-sm text-cacau-900 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all" placeholder="Ex: Campanha de Páscoa 2025" />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black text-stone-400 uppercase tracking-widest mb-3 ml-1">Departamento Destino</label>
                            <select name="department" value={formData.department} onChange={handleChange} className="w-full px-6 py-4 rounded-2xl border border-stone-200 bg-white font-bold text-sm text-cacau-900 outline-none cursor-pointer focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all">
                                {availableDepartments.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-black text-stone-400 uppercase tracking-widest mb-3 ml-1">Data Desejada</label>
                            <input type="date" name="dueDate" value={formData.dueDate} onChange={handleChange} className="w-full px-6 py-4 rounded-2xl border border-stone-200 bg-white font-bold text-sm text-cacau-900 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all" />
                          </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-stone-400 uppercase tracking-widest mb-3 ml-1">Briefing Detalhado</label>
                        <textarea 
                            name="description" 
                            value={formData.description} 
                            onChange={handleChange} 
                            rows={8} 
                            required
                            className="w-full px-8 py-6 rounded-[2rem] border border-stone-200 bg-white font-bold text-sm text-cacau-900 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all resize-none shadow-inner-soft"
                            placeholder="Descreva sua demanda..."
                        />
                        <div className="mt-6 bg-stone-50 p-6 rounded-[2.5rem] border border-stone-100 flex items-start gap-5 shadow-sm">
                            <div className="p-2.5 bg-amber-500 text-white rounded-2xl shadow-lg shrink-0"><Lightbulb size={20} /></div>
                            <div>
                                <h4 className="text-[10px] font-black text-stone-500 uppercase tracking-widest mb-1">Dica de Produção:</h4>
                                <p className="text-stone-400 text-[11px] font-medium leading-relaxed">{getBriefingHint()}</p>
                            </div>
                        </div>
                      </div>
                  </div>
              </div>
          ) : (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="space-y-6">
                      <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-[0.4em] border-b border-stone-100 pb-3 flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                          Anexos e Referências Visuais
                      </h3>

                      <div 
                          onClick={() => fileInputRef.current?.click()}
                          className="group border-4 border-dashed border-stone-100 hover:border-amber-500/30 rounded-[3rem] p-16 flex flex-col items-center justify-center text-center cursor-pointer transition-all bg-stone-50/50 hover:bg-amber-50/20"
                      >
                          <div className="bg-white p-6 rounded-[2rem] text-stone-300 group-hover:text-amber-500 group-hover:scale-110 shadow-soft transition-all mb-6">
                              <CloudUpload size={48} strokeWidth={1.5} />
                          </div>
                          <h4 className="text-xl font-black text-cacau-900 tracking-tight mb-2">Clique ou Arraste arquivos</h4>
                          <p className="text-stone-400 text-xs font-medium max-w-xs">Envie PDFs, Imagens ou Referências de Layout (Max 50MB por arquivo)</p>
                          <input 
                              type="file" 
                              multiple 
                              ref={fileInputRef} 
                              className="hidden" 
                              onChange={handleFileChange}
                          />
                      </div>

                      {attachments.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {attachments.map(file => (
                                  <div key={file.id} className="bg-white p-4 rounded-2xl border border-stone-100 flex items-center justify-between group">
                                      <div className="flex items-center gap-4 overflow-hidden">
                                          <div className="p-3 bg-stone-50 rounded-xl">
                                              {getFileIcon(file.type)}
                                          </div>
                                          <div className="overflow-hidden">
                                              <p className="text-xs font-black text-cacau-900 truncate">{file.name}</p>
                                              <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">{formatFileSize(file.size)}</p>
                                          </div>
                                      </div>
                                      <button 
                                          type="button"
                                          onClick={() => removeAttachment(file.id)}
                                          className="p-2 text-stone-300 hover:text-rose-500 transition-colors"
                                      >
                                          <Trash2 size={16} />
                                      </button>
                                  </div>
                              ))}
                          </div>
                      )}

                      <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 flex items-start gap-5">
                          <div className="p-2.5 bg-white text-amber-600 rounded-xl shadow-sm shrink-0"><LinkIcon size={18} /></div>
                          <div>
                              <h4 className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-1">Dica de Fluxo:</h4>
                              <p className="text-amber-900/60 text-[11px] font-medium leading-relaxed">Arquivos anexados aqui serão enviados diretamente para a gestão e anexados ao card de produção.</p>
                          </div>
                      </div>
                  </div>
              </div>
          )}

          <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-12 border-t border-stone-50">
            {onCancel && (
                <button 
                    type="button"
                    onClick={onCancel}
                    className="w-full md:w-auto px-12 py-6 rounded-[2.5rem] font-black uppercase text-xs tracking-widest text-stone-400 hover:bg-stone-100 transition-all"
                >
                    Cancelar
                </button>
            )}
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full md:w-auto flex items-center justify-center gap-4 bg-cacau-900 text-amber-500 px-20 py-6 rounded-[2.5rem] font-black uppercase text-sm shadow-xl hover:bg-black transition-all transform hover:-translate-y-2 active:scale-95 group disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
              {isSubmitting ? 'Enviando...' : 'Criar Demanda'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
