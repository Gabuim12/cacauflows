
export enum Department {
  MARKETING = 'Marketing',
  DESIGN = 'Design',
  TRADE = 'Trade Marketing',
  QUALITY = 'Qualidade',
  PDI = 'PDI',
  RH = 'RH',
  ECOMMERCE = 'E-commerce',
  SOCIAL = 'Social',
}

export enum Status {
  TODO = 'A Fazer',
  IN_PROGRESS = 'Em Progresso',
  REVIEW = 'Em Aprovação',
  DONE = 'Concluído',
}

export enum Priority {
  LOW = 'Baixa',
  MEDIUM = 'Média',
  HIGH = 'Alta',
}

export enum ApprovalStatus {
  PENDING = 'Pendente',
  APPROVED = 'Aprovado',
  REJECTED = 'Alterações Solicitadas',
}

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  department?: Department | string;
  role?: string;
  avatar_url?: string;
  banner_url?: string;
}

export interface AccessLog {
  id: string;
  email: string;
  full_name: string;
  timestamp: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
}

export interface Comment {
  id: string;
  text: string;
  createdAt: string;
  userName: string;
  userAvatar?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  isRead: boolean;
  taskId?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  department: Department;
  productLine?: string; 
  status: Status;
  priority: Priority;
  dueDate: string;
  assignee?: string;
  requestorName?: string;
  requestorEmail?: string;
  source: 'Manual' | 'Google Sheets' | 'Portal Público';
  subtasks?: Subtask[];
  attachments?: Attachment[];
  comments?: Comment[];
  createdAt?: string;
  tags?: string[];
  approval?: ApprovalStatus;
  approvalEmail?: string;
  finalArtUrl?: string;
  finalArtName?: string;
  finalDeliverableLink?: string; 
  previewImageUrl?: string; 
  approvalHistory?: string[];
}

export interface ChartData {
  name: string;
  value: number;
  fill?: string;
}
