import { Movement, DailyExpense, Category } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Alimentación', iconName: 'UtensilsCrossed', budget: 800000 },
  { id: 'cat-2', name: 'Transporte', iconName: 'Bus', budget: 300000 },
  { id: 'cat-3', name: 'Servicios públicos', iconName: 'Zap', budget: 500000 },
  { id: 'cat-4', name: 'Ropa y compras', iconName: 'ShoppingBag', budget: 400000 },
  { id: 'cat-5', name: 'Entretenimiento', iconName: 'Film', budget: 200000 },
];

export const MONTHLY_BUDGET = 3500000;

export const INITIAL_EXPENSES: Movement[] = [];

export const DAILY_EXPENSES_MOCK: DailyExpense[] = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  amount: Math.floor(Math.random() * 150000) + 10000,
}));
