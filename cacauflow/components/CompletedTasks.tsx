
import React from 'react';
import { Task, Status } from '../types';
import { CheckCircle2, RotateCcw, Trash2, Calendar, User, Search } from 'lucide-react';
import { DEPT_COLORS } from '../constants';

interface CompletedTasksProps {
  tasks: Task[];
  onUpdateStatus: (taskId: string, newStatus: Status) => void;
  onDeleteTask: (taskId: string) => void;
}

export const CompletedTasks: React.FC<CompletedTasksProps> = ({ tasks, onUpdateStatus, onDeleteTask }) => {
  const completedTasks = tasks.filter(t => t.status === Status.DONE);
  const [searchTerm, setSearchTerm] = React.useState('');

  const filtered = completedTasks.filter(t => 
    t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.assignee?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 md:pb-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
         <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <CheckCircle2 className="text-green-500" size={28} />
                Demandas Concluídas
            </h2>
            <p className="text-gray-500 mt-1 text-sm md:text-base">Histórico de todas as tarefas finalizadas com sucesso.</p>
         </div>
         <div className="relative w-full md:w-auto">
             <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
             <input 
                type="text" 
                placeholder="Buscar no histórico..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full md:w-64 border-gray-200 rounded-xl focus:ring-cacau-500 focus:border-cacau-500 text-sm"
             />
         </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {filtered.length > 0 ? (
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap md:whitespace-normal">
                    <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 uppercase tracking-wider text-xs font-semibold">
                        <tr>
                            <th className="p-4 md:p-5">Tarefa</th>
                            <th className="p-4 md:p-5">Depto</th>
                            <th className="p-4 md:p-5 hidden sm:table-cell">Responsável</th>
                            <th className="p-4 md:p-5 hidden md:table-cell">Data</th>
                            <th className="p-4 md:p-5 text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {filtered.map(task => (
                            <tr key={task.id} className="hover:bg-green-50/30 transition-colors group">
                                <td className="p-4 md:p-5">
                                    <div className="font-medium text-gray-800 line-through text-opacity-75">{task.title}</div>
                                    <div className="text-xs text-gray-400 mt-1 hidden md:block">{task.description?.substring(0, 50)}...</div>
                                </td>
                                <td className="p-4 md:p-5">
                                    <span 
                                        className="px-2 py-1 rounded-md text-xs font-bold border opacity-80"
                                        style={{ 
                                            color: DEPT_COLORS[task.department],
                                            borderColor: DEPT_COLORS[task.department],
                                            backgroundColor: 'white'
                                        }}
                                    >
                                        {task.department}
                                    </span>
                                </td>
                                <td className="p-4 md:p-5 hidden sm:table-cell">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <User size={14} />
                                        <span>{task.assignee || 'N/A'}</span>
                                    </div>
                                </td>
                                <td className="p-4 md:p-5 text-gray-500 hidden md:table-cell">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} />
                                        {new Date().toLocaleDateString()}
                                    </div>
                                </td>
                                <td className="p-4 md:p-5">
                                    <div className="flex justify-end gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                                        <button 
                                            onClick={() => onUpdateStatus(task.id, Status.TODO)}
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg flex items-center gap-1 text-xs font-medium border border-transparent hover:border-blue-100"
                                            title="Reabrir Demanda"
                                        >
                                            <RotateCcw size={14} />
                                            <span className="hidden sm:inline">Reabrir</span>
                                        </button>
                                        <button 
                                            onClick={() => onDeleteTask(task.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-100"
                                            title="Excluir Histórico"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        ) : (
            <div className="p-12 text-center flex flex-col items-center justify-center text-gray-400">
                <div className="bg-gray-50 p-4 rounded-full mb-4">
                    <CheckCircle2 size={32} className="text-gray-300" />
                </div>
                <h3 className="text-lg font-medium text-gray-600">Nenhuma demanda concluída</h3>
                <p className="text-sm">Complete tarefas no quadro Kanban para vê-las aqui.</p>
            </div>
        )}
      </div>
    </div>
  );
};
