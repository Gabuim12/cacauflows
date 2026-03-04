
import { Department, Status, Task } from './types';

export const DEFAULT_SHEET_URL = '';

// Sistema inicia sem nenhuma demanda pré-carregada
export const INITIAL_TASKS: Task[] = [];

export const DEPT_COLORS = {
  [Department.MARKETING]: '#3b82f6', // Blue-500
  [Department.DESIGN]: '#ec4899',    // Pink-500
  [Department.TRADE]: '#f97316',     // Orange-500
  [Department.QUALITY]: '#10b981',   // Emerald-500
  [Department.PDI]: '#8b5cf6',       // Violet-500
  [Department.RH]: '#f43f5e',        // Rose-500
  [Department.ECOMMERCE]: '#06b6d4', // Cyan-500
  [Department.SOCIAL]: '#6366f1',    // Indigo-500
};

export const STATUS_COLORS = {
  [Status.TODO]: '#94a3b8',
  [Status.IN_PROGRESS]: '#3b82f6',
  [Status.REVIEW]: '#eab308',
  [Status.DONE]: '#22c55e',
};
