
import React from 'react';
import { Task, Status } from '../types';
import { ExternalLink, Image as ImageIcon, Search } from 'lucide-react';

interface AssetGalleryProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export const AssetGallery: React.FC<AssetGalleryProps> = ({ tasks, onTaskClick }) => {
  const assets = tasks.filter(t => t.status === Status.DONE && t.finalDeliverableLink);
  const [filter, setFilter] = React.useState('');

  const filteredAssets = assets.filter(a => 
    a.title.toLowerCase().includes(filter.toLowerCase()) || 
    a.department.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-32 pt-20">
      <div className="flex flex-col md:flex-row justify-between items-end px-6 gap-8">
          <div className="text-left space-y-2">
              <div className="inline-flex items-center gap-2.5 bg-amber-500/5 dark:bg-amber-500/10 text-amber-600 dark:text-amber-500 px-5 py-2 rounded-full border border-amber-500/10 mb-2">
                  <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em]">Repositório de Artes</p>
              </div>
              <h1 className="text-5xl font-black text-cacau-900 dark:text-cacau-50 tracking-tighter leading-none">
                  Mural de <span className="text-amber-600 italic">Criativos</span>
              </h1>
              <p className="text-stone-500 dark:text-stone-400 text-sm font-medium">Exibição de peças finalizadas e aprovadas.</p>
          </div>
          <div className="relative w-full md:w-96">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-stone-300 dark:text-stone-700" size={20} />
              <input 
                type="text" 
                placeholder="Buscar por campanha ou depto..." 
                className="w-full pl-14 pr-6 py-5 rounded-[1.8rem] bg-white dark:bg-cacau-900/50 border border-stone-200 dark:border-white/5 shadow-soft font-bold text-sm outline-none focus:ring-4 focus:ring-amber-500/10 dark:text-cacau-100 transition-all"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
          </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10 px-6">
          {filteredAssets.map(asset => (
              <div 
                key={asset.id} 
                onClick={() => onTaskClick(asset)}
                className="group premium-card rounded-[3rem] overflow-hidden shadow-card premium-hover cursor-pointer"
              >
                  <div className="aspect-square bg-stone-50 dark:bg-black/20 relative overflow-hidden">
                      {asset.previewImageUrl ? (
                          <img src={asset.previewImageUrl} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={asset.title} />
                      ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-stone-200 dark:text-stone-800 gap-4">
                              <ImageIcon size={56} strokeWidth={1} />
                              <span className="text-[10px] font-black uppercase tracking-widest">Sem Preview</span>
                          </div>
                      )}
                      <div className="absolute inset-0 bg-cacau-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                          <div className="bg-amber-500 text-cacau-900 p-5 rounded-full shadow-2xl scale-50 group-hover:scale-100 transition-transform">
                              <ExternalLink size={24} strokeWidth={3} />
                          </div>
                      </div>
                      <div className="absolute top-5 left-5">
                          <span className="px-5 py-2 bg-white/95 dark:bg-cacau-900/95 backdrop-blur-md rounded-2xl text-[10px] font-black uppercase tracking-widest text-cacau-900 dark:text-cacau-50 shadow-md border border-stone-100 dark:border-white/5">
                              {asset.department}
                          </span>
                      </div>
                  </div>
                  <div className="p-8">
                      <h3 className="font-black text-cacau-900 dark:text-cacau-100 text-lg truncate mb-1.5">{asset.title}</h3>
                      <div className="flex items-center justify-between">
                         <p className="text-[10px] text-stone-400 dark:text-stone-500 font-bold uppercase tracking-widest">{asset.productLine || 'Geral'}</p>
                         <p className="text-[9px] text-stone-300 dark:text-stone-700 font-bold uppercase tracking-widest">{new Date(asset.dueDate).toLocaleDateString()}</p>
                      </div>
                  </div>
              </div>
          ))}

          {filteredAssets.length === 0 && (
              <div className="col-span-full py-48 flex flex-col items-center justify-center text-stone-200 dark:text-stone-800 gap-6">
                  <div className="p-8 bg-white dark:bg-white/5 rounded-[3rem] border border-stone-100 dark:border-white/5">
                    <ImageIcon size={72} strokeWidth={1} />
                  </div>
                  <p className="font-black text-[12px] uppercase tracking-[0.4em] text-stone-400">Nenhum ativo disponível</p>
              </div>
          )}
      </div>
    </div>
  );
};
