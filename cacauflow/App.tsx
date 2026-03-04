
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { KanbanBoard } from './components/KanbanBoard';
import { RequestForm } from './components/RequestForm';
import { TaskModal } from './components/TaskModal';
import { Settings } from './components/Settings';
import { BrandHub } from './components/BrandHub';
import { TaskListView } from './components/TaskListView';
import { AccessPanel } from './components/AccessPanel';
import { NotificationToast, NotificationType as ToastType } from './components/NotificationToast';
import { Auth } from './components/Auth';
import { Task, Status, UserProfile, Notification as AppNotification } from './types';
import { Loader2 } from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';

import { supabase } from './services/supabase';

const App: React.FC = () => {
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [customDepartments, setCustomDepartments] = useState<string[]>([]);
  const [dashboardFilter, setDashboardFilter] = useState<string>('all');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    isVisible: boolean;
  }>({ message: '', type: 'info', isVisible: false });

  // --- Funções de Apoio ---

  const handleLogout = React.useCallback(() => {
      setUserProfile(null);
      setIsAuthenticated(false);
      setIsAdminVerified(false);
      localStorage.removeItem('cacauflow_logged_in');
      setActiveTab('dashboard');
  }, []);

  const verifySession = React.useCallback(async (profileData: UserProfile) => {
      setUserProfile(profileData);
      setIsAuthenticated(true);
      setIsAdminVerified(profileData.email === 'roberto.buim@cacaufoods.com');
      localStorage.setItem('cacauflow_logged_in', 'true');
      localStorage.setItem('cacauflow_user_profile', JSON.stringify(profileData));
  }, []);

  const fetchTasks = React.useCallback(async () => {
    setIsSyncing(true);
    
    // Fetch from Supabase if available
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('tasks')
                .select('*')
                .order('createdAt', { ascending: false });
            
            if (error) throw error;
            if (data) {
                setTasks(data);
                localStorage.setItem('cacauflow_tasks', JSON.stringify(data));
                setIsSyncing(false);
                return;
            }
        } catch (e) {
            console.error("Erro ao sincronizar com Supabase:", e);
        }
    }

    // Fallback to local storage
    const localTasks = localStorage.getItem('cacauflow_tasks');
    if (localTasks) {
        setTasks(JSON.parse(localTasks));
    }
    setTimeout(() => setIsSyncing(false), 500);
  }, []);

  const handleUpdateTask = async (updatedTask: Partial<Task>) => {
    if (!updatedTask.id) return;
    
    // Update locally first
    const newTasks = tasks.map(t => t.id === updatedTask.id ? { ...t, ...updatedTask } : t);
    setTasks(newTasks);
    localStorage.setItem('cacauflow_tasks', JSON.stringify(newTasks));

    // Sync with Supabase if available
    if (supabase) {
        try {
            const { error } = await supabase
                .from('tasks')
                .upsert({ ...tasks.find(t => t.id === updatedTask.id), ...updatedTask });
            
            if (error) throw error;
            setToast({ message: 'Sincronizado com a nuvem.', type: 'success', isVisible: true });
        } catch (e) {
            console.error("Erro ao sincronizar atualização:", e);
            setToast({ message: 'Erro na sincronização. Salvo localmente.', type: 'warning', isVisible: true });
        }
    } else {
        setToast({ message: 'Demanda atualizada localmente.', type: 'success', isVisible: true });
    }
    
    setIsModalOpen(false);
  };

  // --- Effects ---

  useEffect(() => {
    const initApp = () => {
      const savedDepts = localStorage.getItem('cacauflow_custom_depts');
      if (savedDepts) setCustomDepartments(JSON.parse(savedDepts));

      const savedNotifications = localStorage.getItem('cacauflow_notifications');
      if (savedNotifications) setNotifications(JSON.parse(savedNotifications));

      const localTasks = localStorage.getItem('cacauflow_tasks');
      if (localTasks) setTasks(JSON.parse(localTasks));

      const isLoggedIn = localStorage.getItem('cacauflow_logged_in') === 'true';
      const savedProfile = localStorage.getItem('cacauflow_user_profile');
      
      if (isLoggedIn && savedProfile) {
          verifySession(JSON.parse(savedProfile));
      }
      
      setTimeout(() => setIsAppLoading(false), 800);
    };

    initApp();
  }, [verifySession]);

  // Sincronização automática com localStorage
  useEffect(() => {
      if (isAuthenticated) {
          localStorage.setItem('cacauflow_tasks', JSON.stringify(tasks));
      }
  }, [tasks, isAuthenticated]);

  // Tela de Carregamento Inicial
  if (isAppLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-10 animate-fade-in">
        <BrandLogo className="h-16 w-auto mb-12 animate-pulse" variant="dark" />
        <div className="flex flex-col items-center gap-6">
          <Loader2 className="animate-spin text-amber-500" size={32} />
          <div className="text-center space-y-2">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-stone-400">Preparando Chocolate...</p>
            <button 
              onClick={() => { localStorage.clear(); window.location.reload(); }}
              className="text-[9px] font-bold text-stone-300 uppercase tracking-widest hover:text-amber-600 transition-colors pt-4"
            >
              Problemas ao carregar? Clique aqui para resetar
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <Auth onLoginSuccess={(u) => verifySession(u)} />;

  return (
    <div className="min-h-screen bg-stone-50 text-cacau-900 font-sans animate-fade-in selection:bg-amber-200">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={false} 
        onClose={() => {}} 
        userProfile={userProfile} 
        isSyncing={isSyncing} 
        onRefresh={fetchTasks} 
        notifications={notifications}
        onMarkAllRead={() => setNotifications(p => p.map(n => ({...n, isRead: true})))}
        onNotificationClick={(id) => {
            const t = tasks.find(x => x.id === id);
            if(t) { setSelectedTask(t); setIsModalOpen(true); }
        }}
      />
      
      <main className="min-h-screen pt-24">
        {activeTab === 'dashboard' && <Dashboard tasks={tasks} onNavigate={setActiveTab} onNewTask={() => setActiveTab('form')} onFilterSelect={setDashboardFilter} />}
        {activeTab === 'kanban' && <KanbanBoard tasks={tasks} onUpdateStatus={(id, s) => handleUpdateTask({ id, status: s })} onDeleteTask={id => handleUpdateTask({id, status: Status.DONE})} onTaskClick={(t) => { setSelectedTask(t); setIsModalOpen(true); }} />}
        {activeTab === 'list' && <TaskListView tasks={tasks} initialFilter={dashboardFilter} onTaskClick={(t) => { setSelectedTask(t); setIsModalOpen(true); }} />}
        {activeTab === 'form' && <RequestForm availableDepartments={[...Object.values(Status), ...customDepartments]} onSubmit={async (t) => { 
            const newTask = { ...t, id: Math.random().toString(36).substr(2, 9), status: Status.TODO, createdAt: new Date().toISOString() };
            setTasks(prev => [newTask, ...prev]);
            setActiveTab('dashboard'); 
        }} onCancel={() => setActiveTab('dashboard')} />}
        {activeTab === 'identity' && <BrandHub />}
        {activeTab === 'access' && isAdminVerified && <AccessPanel />}
        {activeTab === 'settings' && <Settings tasks={tasks} userProfile={userProfile} customDepartments={customDepartments} onUpdateDepartments={d => setCustomDepartments(d)} onProfileUpdate={setUserProfile} onLogout={handleLogout} onImportTasks={setTasks} onResetSystem={() => setTasks([])} />}
      </main>

      <TaskModal 
        key={selectedTask?.id || 'new'}
        isOpen={isModalOpen} 
        task={selectedTask} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleUpdateTask} 
        userProfile={userProfile} 
      />
      <NotificationToast {...toast} onClose={() => setToast(p => ({ ...p, isVisible: false }))} />
    </div>
  );
};

export default App;
