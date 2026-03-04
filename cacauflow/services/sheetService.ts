import { Task } from '../types';

/**
 * Envia uma tarefa para o Google Sheets via Web App Script.
 * @param task A tarefa a ser enviada.
 * @param action A ação a ser realizada ('create', 'update', 'delete').
 */
export const syncTaskToSheet = async (task: Task, action: 'create' | 'update' | 'delete') => {
  const scriptUrl = localStorage.getItem('cacauflow_sheet_script_url');
  
  if (!scriptUrl) {
    console.warn("URL do Script do Google Sheets não configurada.");
    return;
  }

  try {
    // Google Apps Script requer 'no-cors' para chamadas client-side simples, 
    // ou o servidor deve tratar CORS corretamente. 
    // Usamos text/plain para evitar preflight CORS complexo no Apps Script.
    await fetch(scriptUrl, {
      method: 'POST',
      mode: 'no-cors', 
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action: action,
        data: {
            id: task.id,
            title: task.title,
            department: task.department,
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate,
            assignee: task.assignee,
            description: task.description,
            createdAt: task.createdAt
        }
      })
    });
    
    console.log(`Tarefa ${action} sincronizada com o Sheets.`);
  } catch (error) {
    console.error(`Erro ao sincronizar tarefa (${action}):`, error);
  }
};