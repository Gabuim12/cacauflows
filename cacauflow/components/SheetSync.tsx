import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, Download, Upload, CheckCircle2, Link as LinkIcon, RefreshCw, AlertTriangle, Save, Clock, CloudLightning, Code, Terminal, Copy } from 'lucide-react';
import { Task, Department, Priority, Status } from '../types';
import { DEFAULT_SHEET_URL } from '../constants';

interface SheetSyncProps {
  onAddTasks: (tasks: Partial<Task>[]) => Promise<number | void>;
  existingTasks: Task[];
}

const GOOGLE_SCRIPT_TEMPLATE = `
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000); 

  try {
    var doc = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = doc.getActiveSheet();
    
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["ID", "Title", "Department", "Status", "Priority", "Assignee", "DueDate", "Description", "CreatedAt"]);
      sheet.getRange(1, 1, 1, 9).setFontWeight("bold");
    }

    var rawData = e.postData.contents;
    if (!rawData) {
       return ContentService.createTextOutput(JSON.stringify({result: 'error', error: 'No data received'}))
      .setMimeType(ContentService.MimeType.JSON);
    }
    
    var payload = JSON.parse(rawData);
    var action = payload.action; 
    var task = payload.data;
    
    if (action === 'create') {
       sheet.appendRow([
         task.id, 
         task.title, 
         task.department, 
         task.status, 
         task.priority, 
         task.assignee, 
         task.dueDate, 
         task.description,
         task.createdAt || new Date().toISOString().split('T')[0]
       ]);
       
    } else if (action === 'update' || action === 'delete') {
       var data = sheet.getDataRange().getValues();
       var rowToUpdate = -1;
       
       for (var i = 1; i < data.length; i++) {
         if (String(data[i][0]) === String(task.id)) {
           rowToUpdate = i + 1; 
           break;
         }
       }

       if (rowToUpdate > 0) {
         if (action === 'delete') {
           sheet.deleteRow(rowToUpdate);
         } else {
           var newValues = [[
             task.id, 
             task.title, 
             task.department, 
             task.status, 
             task.priority, 
             task.assignee, 
             task.dueDate, 
             task.description,
             task.createdAt
           ]];
           sheet.getRange(rowToUpdate, 1, 1, 9).setValues(newValues);
         }
       }
    }

    return ContentService.createTextOutput(JSON.stringify({result: 'success', action: action}))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (e) {
    console.error("Erro no doPost: " + e.toString());
    return ContentService.createTextOutput(JSON.stringify({result: 'error', error: e.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  return ContentService.createTextOutput("O Web App está ativo. Use POST para enviar dados.");
}
`;

const parseCSV = (text: string): Partial<Task>[] => {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l);
    if (lines.length < 2) return [];

    const splitCSVLine = (line: string) => {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current.replace(/^"|"$/g, '').trim());
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current.replace(/^"|"$/g, '').trim());
        return result;
    };

    const headers = splitCSVLine(lines[0].toLowerCase());
    const getIdx = (keywords: string[]) => headers.findIndex(h => keywords.some(k => h.includes(k)));

    const titleIdx = getIdx(['title', 'título', 'tarefa', 'nome']);
    const deptIdx = getIdx(['department', 'departamento', 'área', 'setor']);
    const statusIdx = getIdx(['status', 'estado', 'situação']);
    const assigneeIdx = getIdx(['assignee', 'responsável', 'atribuído']);
    const dueDateIdx = getIdx(['duedate', 'prazo', 'data', 'vencimento']);
    const descIdx = getIdx(['description', 'descrição', 'detalhes']);

    return lines.slice(1).map(line => {
        const cols = splitCSVLine(line);
        if (cols.length < 2) return null;

        const title = titleIdx > -1 ? cols[titleIdx] : cols[1]; 
        if (!title) return null;

        let department = Department.MARKETING;
        const deptRaw = (deptIdx > -1 ? cols[deptIdx] : '').toLowerCase();
        if (deptRaw.includes('design')) department = Department.DESIGN;
        else if (deptRaw.includes('trade')) department = Department.TRADE;
        else if (deptRaw.includes('pdi')) department = Department.PDI;
        else if (deptRaw.includes('social')) department = Department.SOCIAL;
        
        // Map Status (Melhorado)
        let status = Status.TODO;
        const statusRaw = (statusIdx > -1 ? cols[statusIdx] : '').toLowerCase();
        if (statusRaw.includes('progresso') || statusRaw.includes('fazendo') || statusRaw.includes('doing')) {
            status = Status.IN_PROGRESS;
        } else if (statusRaw.includes('aprova') || statusRaw.includes('revis') || statusRaw.includes('review')) {
            status = Status.REVIEW;
        } else if (statusRaw.includes('conclu') || statusRaw.includes('final') || statusRaw.includes('done') || statusRaw.includes('entregue')) {
            status = Status.DONE;
        }

        return {
            title: title,
            department: department,
            status: status,
            priority: Priority.MEDIUM,
            assignee: assigneeIdx > -1 ? cols[assigneeIdx] : '',
            dueDate: dueDateIdx > -1 ? cols[dueDateIdx] : new Date().toISOString().split('T')[0],
            description: descIdx > -1 ? cols[descIdx] : '',
            source: 'Google Sheets'
        };
    }).filter(t => t) as Partial<Task>[];
};

export const SheetSync: React.FC<SheetSyncProps> = ({ onAddTasks, existingTasks }) => {
  const [sheetUrl, setSheetUrl] = useState(DEFAULT_SHEET_URL);
  const [scriptUrl, setScriptUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState('');
  const [autoSync, setAutoSync] = useState(false);
  const [showScript, setShowScript] = useState(false);

  useEffect(() => {
    const savedUrl = localStorage.getItem('cacauflow_sheet_url');
    if (savedUrl) setSheetUrl(savedUrl);
    
    const savedScriptUrl = localStorage.getItem('cacauflow_sheet_script_url');
    if (savedScriptUrl) setScriptUrl(savedScriptUrl);
    
    const savedLastSync = localStorage.getItem('cacauflow_last_sync');
    if (savedLastSync) setLastSync(savedLastSync);

    const savedAutoSync = localStorage.getItem('cacauflow_auto_sync');
    if (savedAutoSync) setAutoSync(JSON.parse(savedAutoSync));
  }, []);

  useEffect(() => {
      let interval: NodeJS.Timeout;
      if (autoSync && sheetUrl) {
          handleSync(true); 
          interval = setInterval(() => {
              handleSync(true); 
          }, 120000); 
      }
      return () => clearInterval(interval);
  }, [autoSync, sheetUrl, handleSync]);

  const saveConfiguration = () => {
      localStorage.setItem('cacauflow_sheet_url', sheetUrl);
      localStorage.setItem('cacauflow_sheet_script_url', scriptUrl);
      localStorage.setItem('cacauflow_auto_sync', JSON.stringify(autoSync));
      alert('Configurações salvas com sucesso!');
  };

  const handleCopyScript = () => {
      navigator.clipboard.writeText(GOOGLE_SCRIPT_TEMPLATE);
      alert('Código copiado! Cole no editor do Google Apps Script.');
  };

  const handleSync = React.useCallback(async (silent = false) => {
    setIsProcessing(true);
    setSyncStatus('idle');
    setSyncMessage('');

    try {
        const idMatch = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
        if (!idMatch) throw new Error("ID da planilha não encontrado na URL.");
        const sheetId = idMatch[1];
        
        let gid = '0';
        const queryGid = sheetUrl.match(/[?&]gid=([0-9]+)/);
        const hashGid = sheetUrl.match(/#gid=([0-9]+)/);
        if (queryGid) gid = queryGid[1];
        else if (hashGid) gid = hashGid[1];

        const exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&gid=${gid}`;
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(exportUrl)}`;
        
        const response = await fetch(proxyUrl);
        if (!response.ok) throw new Error(`Falha na conexão (Status ${response.status}).`);
        
        const text = await response.text();
        if (text.toLowerCase().includes("<!doctype html")) {
            throw new Error("Acesso negado. A planilha deve estar 'Pública' ou 'Publicada na Web'.");
        }

        const parsed = parseCSV(text);
        
        const uniqueTasks = parsed.filter(newTask => {
            const isDuplicate = existingTasks.some(existingTask => 
                existingTask.title.trim().toLowerCase() === (newTask.title || '').trim().toLowerCase()
            );
            return !isDuplicate;
        });

        if (uniqueTasks && uniqueTasks.length > 0) {
            const addedCount = await onAddTasks(uniqueTasks);

            if (addedCount && addedCount > 0) {
                setSyncStatus('success');
                setSyncMessage(`${addedCount} novas demandas importadas.`);
            } else {
                setSyncStatus('success');
                if (!silent) setSyncMessage('Sincronizado! Nenhuma nova demanda encontrada.');
            }
            
            const now = new Date().toLocaleString();
            setLastSync(now);
            localStorage.setItem('cacauflow_last_sync', now);
        } else {
            setSyncStatus('success');
            if (!silent) {
                setSyncMessage('Sincronizado! Todas as demandas da planilha já existem no sistema.');
            }
            const now = new Date().toLocaleString();
            setLastSync(now);
        }
    } catch (err: unknown) {
        console.error(err);
        if (!silent) {
            setSyncStatus('error');
            setSyncMessage(err instanceof Error ? err.message : "Erro desconhecido.");
        }
    } finally {
        setIsProcessing(false);
    }
  }, [sheetUrl, existingTasks, onAddTasks]);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-24 md:pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
             <FileSpreadsheet className="text-green-600" />
             Integração Google Sheets
           </h2>
           <p className="text-gray-500 text-sm md:text-base">Conecte sua planilha para sincronização bidirecional.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 md:p-8">
                  <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <Download size={18} className="text-blue-500" />
                      1. Leitura (Importação)
                  </h3>
                  <div className="mb-4">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">URL da Planilha (Pública)</label>
                      <div className="relative">
                        <LinkIcon className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input 
                            type="text" 
                            value={sheetUrl}
                            onChange={(e) => setSheetUrl(e.target.value)}
                            placeholder="https://docs.google.com/spreadsheets/d/..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border-gray-300 focus:ring-green-500 focus:border-green-500 text-sm md:text-base"
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-2">
                          Mapeamos Status automaticamente se houver as palavras: "Progresso", "Aprovação" ou "Concluído".
                      </p>
                  </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 md:p-8">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <Upload size={18} className="text-purple-500" />
                        2. Escrita (Exportação)
                    </h3>
                    <button 
                        onClick={() => setShowScript(!showScript)}
                        className="text-xs text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1 border border-purple-100 bg-purple-50 px-2 py-1 rounded"
                    >
                        <Code size={12} /> {showScript ? 'Ocultar Código' : 'Ver Código do Script'}
                    </button>
                  </div>

                  {showScript && (
                      <div className="mb-6 bg-gray-900 rounded-xl p-4 relative overflow-hidden group">
                          <button 
                             onClick={handleCopyScript}
                             className="absolute top-2 right-2 bg-white/10 hover:bg-white/20 text-white p-1.5 rounded transition-colors"
                             title="Copiar Código"
                          >
                              <Copy size={16} />
                          </button>
                          <pre className="text-xs text-green-400 overflow-x-auto whitespace-pre-wrap font-mono h-40 custom-scrollbar">
                              {GOOGLE_SCRIPT_TEMPLATE}
                          </pre>
                      </div>
                  )}

                  <div className="mb-4">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">URL do Web App (Google Apps Script)</label>
                      <div className="relative">
                        <Terminal className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input 
                            type="text" 
                            value={scriptUrl}
                            onChange={(e) => setScriptUrl(e.target.value)}
                            placeholder="https://script.google.com/macros/s/.../exec"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border-gray-300 focus:ring-purple-500 focus:border-purple-500 text-sm md:text-base"
                        />
                      </div>
                  </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                  <button 
                    onClick={saveConfiguration}
                    className="flex-1 bg-gray-800 text-white px-6 py-3 rounded-xl hover:bg-gray-900 font-bold shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <Save size={20} />
                    Salvar Config
                  </button>
                  <button 
                    onClick={() => handleSync(false)}
                    disabled={isProcessing || !sheetUrl}
                    className="flex-1 bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 disabled:opacity-50 font-bold shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    {isProcessing ? <RefreshCw className="animate-spin" /> : <CloudLightning />}
                    Sincronizar Agora
                  </button>
              </div>

               <div className="flex items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${autoSync ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-400'}`}>
                          <RefreshCw size={20} className={autoSync && isProcessing ? 'animate-spin' : ''} />
                      </div>
                      <div>
                          <h4 className="font-medium text-gray-800">Sincronização Automática</h4>
                          <p className="text-xs text-gray-500">A cada 2 minutos</p>
                      </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={autoSync}
                        onChange={(e) => {
                            setAutoSync(e.target.checked);
                            localStorage.setItem('cacauflow_auto_sync', JSON.stringify(e.target.checked));
                        }}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                  </label>
              </div>

              {syncMessage && (
                  <div className={`p-4 rounded-xl flex items-start gap-3 border ${
                      syncStatus === 'success' ? 'bg-green-50 text-green-800 border-green-100' : 
                      syncStatus === 'error' ? 'bg-red-50 text-red-800 border-red-100' : 'bg-gray-50'
                  }`}>
                      {syncStatus === 'success' ? <CheckCircle2 className="shrink-0 mt-0.5" size={18} /> : <AlertTriangle className="shrink-0 mt-0.5" size={18} />}
                      <div className="text-sm font-medium break-words">{syncMessage}</div>
                  </div>
              )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col h-fit">
              <h3 className="font-bold text-gray-800 mb-4">Status da Conexão</h3>
              <div className="space-y-4">
                  <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${sheetUrl ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <span className="text-sm text-gray-600">Planilha Localizada</span>
                  </div>
                  <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${scriptUrl ? 'bg-purple-500' : 'bg-gray-300'}`}></div>
                      <span className="text-sm text-gray-600">Web App Configurado</span>
                  </div>
                  <div className="border-t pt-4 mt-4">
                      <p className="text-xs text-gray-400 uppercase font-bold mb-1">Última Sync</p>
                      <div className="flex items-center gap-2 text-gray-700">
                          <Clock size={16} />
                          <span className="font-mono text-sm">{lastSync || 'Nunca'}</span>
                      </div>
                  </div>
              </div>
          </div>
      </div>
    </div>
  );
};