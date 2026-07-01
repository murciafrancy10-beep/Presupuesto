export interface Category {
  id: string;
  name: string;
  iconName: string;
  budget?: number; // Optional budget for category-specific alerts
}

export interface Movement {
  id: string;
  amount: number;
  categoryId: string;
  date: string;
  type: 'income' | 'expense';
  description?: string;
  paymentMethod?: string;
  observations?: string;
}

export type Expense = Movement; // Alias for backward compatibility if needed, though I'll update usage

export interface DailyExpense {
  day: number;
  amount: number;
}

export interface BudgetSummary {
  monthlyBudget: number;
  totalSpent: number;
  totalIncome: number;
  availableBalance: number;
}

export interface Alert {
  id: string;
  type: 'total' | 'category';
  message: string;
  threshold: number;
  severity: 'warning' | 'critical';
}

export type AppView = 'dashboard' | 'movements' | 'detail' | 'add' | 'add_income';
