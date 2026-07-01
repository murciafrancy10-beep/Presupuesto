/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, FormEvent } from 'react';
import { DashboardView } from './views/DashboardView';
import { MovementsView } from './views/MovementsView';
import { DetailView } from './views/DetailView';
import { AddExpenseView } from './views/AddExpenseView';
import { AlertSystem } from './components/AlertSystem';
import { AddIncomeView } from './views/AddIncomeView';
import { AssistantDrawer } from './components/AssistantDrawer';
import { INITIAL_CATEGORIES, INITIAL_EXPENSES, DAILY_EXPENSES_MOCK, MONTHLY_BUDGET } from './data';
import { CreditCard, Bot } from 'lucide-react';
import { Category, Movement, Alert, BudgetSummary, AppView } from './types';
import { AnimatePresence, motion } from 'motion/react';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [selectedExpense, setSelectedExpense] = useState<Movement | null>(null);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [movements, setMovements] = useState<Movement[]>(INITIAL_EXPENSES);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(MONTHLY_BUDGET);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  const totalSpent = useMemo(() => movements.filter(m => m.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0), [movements]);
  const totalIncome = useMemo(() => movements.filter(m => m.type === 'income').reduce((acc, curr) => acc + curr.amount, 0), [movements]);
  
  const budgetSummary: BudgetSummary = useMemo(() => ({
    monthlyBudget,
    totalSpent,
    totalIncome,
    availableBalance: monthlyBudget + totalIncome - totalSpent,
  }), [totalSpent, totalIncome, monthlyBudget]);

  const spentPercentage = (totalSpent / (monthlyBudget + totalIncome)) * 100;

  const alerts = useMemo(() => {
    const newAlerts: Alert[] = [];
    if (spentPercentage >= 100) {
      newAlerts.push({
        id: 'total-100',
        type: 'total',
        message: '¡Has alcanzado el 100% de tu presupuesto mensual!',
        threshold: 1,
        severity: 'critical'
      });
    } else if (spentPercentage >= 75) {
      newAlerts.push({
        id: 'total-75',
        type: 'total',
        message: 'Has utilizado el 75% de tu presupuesto mensual.',
        threshold: 0.75,
        severity: 'warning'
      });
    }
    return newAlerts.filter(a => !dismissedAlertIds.includes(a.id));
  }, [spentPercentage, dismissedAlertIds]);

  const handleSaveExpense = (amount: number, categoryId: string) => {
    const newExpense: Movement = {
      id: Math.random().toString(36).substr(2, 9),
      amount,
      categoryId,
      date: new Date().toISOString().split('T')[0],
      type: 'expense'
    };
    setMovements(prev => [newExpense, ...prev]);
    setCurrentView('dashboard');
  };

  const handleSaveIncome = (income: Omit<Movement, 'id'>) => {
    const newIncome: Movement = {
      ...income,
      id: Math.random().toString(36).substr(2, 9),
    };
    setMovements(prev => [newIncome, ...prev]);
    setCurrentView('dashboard');
  };

  const handleRegisterAiExpense = (data: { amount: number; date: string; description: string; category: string }) => {
    const category = categories.find(c => c.name.toLowerCase().includes(data.category.toLowerCase())) || categories[0];
    const newExpense: Movement = {
      id: Math.random().toString(36).substr(2, 9),
      amount: data.amount,
      categoryId: category.id,
      date: data.date,
      type: 'expense',
      description: data.description
    };
    setMovements(prev => [newExpense, ...prev]);
  };

  const navigateToDetail = (movement: Movement) => {
    setSelectedExpense(movement);
    setCurrentView('detail');
  };

  return (
    <div className="min-h-screen bg-dark-bg font-sans text-[#EDEDED] selection:bg-indigo-accent/30 selection:text-white pb-10">
      <header className="max-w-[1400px] mx-auto px-6 h-24 flex items-center justify-between">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
          <div className="w-12 h-12 bg-indigo-accent rounded-xl flex items-center justify-center text-white shadow-xl shadow-indigo-accent/20">
            <CreditCard size={24} />
          </div>
        </div>
        <div className="flex items-center gap-6">
          <button
            onClick={() => setIsAssistantOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-accent text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Bot size={18} />
            Asistente AI
          </button>
          <div className="flex items-center gap-2 px-4 py-2 bg-dark-card/50 border border-dark-border/50 rounded-full">
            <div className="w-2 h-2 bg-emerald-accent rounded-full animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-accent">
              Estado: {spentPercentage >= 100 ? 'Excedido' : 'En Control'}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6">
        <AlertSystem alerts={alerts} onDismiss={(id) => setDismissedAlertIds(prev => [...prev, id])} />

        <DashboardView 
          summary={budgetSummary}
          expenses={movements}
          categories={categories}
          dailyData={DAILY_EXPENSES_MOCK}
          spentPercentage={Math.round(spentPercentage)}
          onAddExpense={() => setCurrentView('add')}
          onAddIncome={() => setCurrentView('add_income')}
          onViewAllMovements={() => setCurrentView('movements')}
          onViewDetail={navigateToDetail}
          onUpdateBudget={setMonthlyBudget}
        />

        <AnimatePresence>
          {currentView === 'movements' && (
            <MovementsView 
              expenses={movements}
              categories={categories}
              onBack={() => setCurrentView('dashboard')}
              onViewDetail={navigateToDetail}
              onAddExpense={() => setCurrentView('add')}
            />
          )}

          {currentView === 'detail' && (
            <DetailView 
              expense={selectedExpense}
              categories={categories}
              onBack={() => setCurrentView('dashboard')}
            />
          )}

          {currentView === 'add' && (
            <AddExpenseView 
              categories={categories}
              onBack={() => setCurrentView('dashboard')}
              onSave={handleSaveExpense}
            />
          )}

          {currentView === 'add_income' && (
            <AddIncomeView 
              onBack={() => setCurrentView('dashboard')}
              onSave={handleSaveIncome}
            />
          )}
        </AnimatePresence>

        <AssistantDrawer 
          isOpen={isAssistantOpen}
          onClose={() => setIsAssistantOpen(false)}
          onRegisterExpense={handleRegisterAiExpense}
          userName="Francy"
          availableBalance={budgetSummary.availableBalance}
        />
      </main>
    </div>
  );
}

