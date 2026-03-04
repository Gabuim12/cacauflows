import React, { useState } from 'react';
import { Task, Status } from '../types';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon } from 'lucide-react';
import { DEPT_COLORS } from '../constants';

interface CalendarViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onNewTask: (date: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, onTaskClick, onNewTask }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(year, month);
  const startDay = getFirstDayOfMonth(year, month);
  
  // Previous month padding
  const daysInPrevMonth = getDaysInMonth(year, month - 1);
  const prevMonthPadding = Array.from({ length: startDay }).map((_, i) => {
      return daysInPrevMonth - startDay + i + 1;
  });

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  const getTasksForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    // Filter out DONE tasks to keep calendar clean, or keep them with opacity
    return tasks.filter(t => t.dueDate === dateStr).sort((a, b) => {
        // Sort by status (todo first) then priority
        if (a.status === Status.DONE && b.status !== Status.DONE) return 1;
        if (a.status !== Status.DONE && b.status === Status.DONE) return -1;
        return 0;
    });
  };

  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white">
        <div className="flex items-center gap-3">
           <div className="bg-amber-100 p-2.5 rounded-xl text-amber-700">
             <CalendarIcon size={24} />
           </div>
           <div>
             <h2 className="text-2xl font-bold text-gray-800 capitalize">{monthNames[month]} <span className="text-gray-400 font-normal">{year}</span></h2>
             <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Cronograma de Entregas</p>
           </div>
        </div>
        
        <div className="flex items-center bg-gray-50 rounded-xl p-1 border border-gray-100 shadow-sm">
            <button onClick={prevMonth} className="p-2 hover:bg-white hover:text-cacau-600 hover:shadow-sm rounded-lg transition-all text-gray-400">
                <ChevronLeft size={20} />
            </button>
            <button onClick={goToToday} className="px-4 py-2 text-sm font-bold text-gray-600 hover:text-cacau-600 transition-colors border-x border-gray-200 mx-1">
                Hoje
            </button>
            <button onClick={nextMonth} className="p-2 hover:bg-white hover:text-cacau-600 hover:shadow-sm rounded-lg transition-all text-gray-400">
                <ChevronRight size={20} />
            </button>
        </div>
      </div>

      {/* Days Header */}
      <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50/80 backdrop-blur-sm sticky top-0 z-10">
          {weekDays.map(day => (
              <div key={day} className="py-3 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">
                  {day}
              </div>
          ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 flex-1 auto-rows-fr bg-gray-200 gap-px overflow-y-auto custom-scrollbar">
          
          {/* Previous Month Padding */}
          {prevMonthPadding.map((day) => (
              <div key={`prev-${day}`} className="bg-gray-50/50 min-h-[120px] p-2 flex flex-col gap-1 opacity-40 select-none">
                  <span className="text-sm font-medium text-gray-400 p-1">{day}</span>
              </div>
          ))}
          
          {/* Current Month Days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayTasks = getTasksForDay(day);
              const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isWeekend = new Date(year, month, day).getDay() === 0 || new Date(year, month, day).getDay() === 6;

              return (
                  <div 
                    key={day} 
                    className={`min-h-[120px] p-2 transition-all group relative flex flex-col gap-1.5
                        ${isToday ? 'bg-amber-50/60' : 'bg-white'}
                        ${isWeekend ? 'bg-gray-50/30' : ''}
                        hover:bg-blue-50/30
                    `}
                    onClick={() => onNewTask(dateStr)}
                  >
                      {/* Day Number Header */}
                      <div className="flex justify-between items-center px-1">
                        <span className={`text-sm w-7 h-7 flex items-center justify-center rounded-full transition-all
                            ${isToday 
                                ? 'bg-amber-500 text-white font-bold shadow-md scale-110' 
                                : 'text-gray-600 font-medium group-hover:bg-gray-100'
                            }`}>
                            {day}
                        </span>
                        
                        {/* Quick Add Button (Visible on Hover) */}
                        <button 
                            className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-cacau-600 hover:bg-cacau-50 p-1 rounded transition-all"
                            title="Adicionar tarefa neste dia"
                        >
                            <Plus size={16} />
                        </button>
                      </div>
                      
                      {/* Tasks List */}
                      <div className="flex-1 flex flex-col gap-1 overflow-hidden">
                          {dayTasks.map(task => {
                              const isDone = task.status === Status.DONE;
                              return (
                                <div 
                                    key={task.id}
                                    onClick={(e) => { e.stopPropagation(); onTaskClick(task); }}
                                    className={`text-[10px] px-2 py-1.5 rounded-md border-l-[3px] shadow-sm cursor-pointer hover:scale-[1.02] active:scale-95 transition-all truncate leading-tight flex items-center justify-between group/task
                                        ${isDone ? 'bg-gray-100 border-gray-300 text-gray-400 line-through' : 'bg-white border-transparent text-gray-700 hover:shadow-md'}
                                    `}
                                    style={{ 
                                        borderLeftColor: isDone ? '#d1d5db' : DEPT_COLORS[task.department],
                                        backgroundColor: isDone ? '#f3f4f6' : 'white'
                                    }}
                                >
                                    <span className="truncate">{task.title}</span>
                                </div>
                              );
                          })}
                          
                          {/* More indicator if overflowing (simulated for simplicity, CSS handles truncate usually) */}
                          {dayTasks.length > 4 && (
                              <div className="text-[9px] text-gray-400 text-center font-bold bg-gray-50 rounded py-0.5">
                                  + {dayTasks.length - 4} demandas
                              </div>
                          )}
                      </div>
                  </div>
              );
          })}
          
          {/* Next Month Padding (to fill grid) */}
           {Array.from({ length: 42 - (startDay + daysInMonth) }).map((_, i) => (
              <div key={`next-${i}`} className="bg-gray-50/30 min-h-[120px] p-2 opacity-30 select-none">
                   <span className="text-sm font-medium text-gray-400 p-1">{i + 1}</span>
              </div>
          ))}

      </div>
    </div>
  );
};
