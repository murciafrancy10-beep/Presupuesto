import { motion } from 'motion/react';
import { FinancialSummary } from '../components/FinancialSummary';
import { RecentMovements } from '../components/RecentMovements';
import { BudgetSummary, Expense, Category, DailyExpense } from '../types';
import { Plus } from 'lucide-react';
import { ExpenseChart } from '../components/ExpenseChart';

interface Props {
  summary: BudgetSummary;
  expenses: Expense[];
  categories: Category[];
  dailyData: DailyExpense[];
  spentPercentage: number;
  onAddExpense: () => void;
  onAddIncome: () => void;
  onViewAllMovements: () => void;
  onViewDetail: (expense: Expense) => void;
  onUpdateBudget: (amount: number) => void;
}

export const DashboardView = ({ 
  summary, 
  expenses, 
  categories, 
  dailyData,
  spentPercentage, 
  onAddExpense,
  onAddIncome,
  onViewAllMovements,
  onViewDetail,
  onUpdateBudget
}: Props) => {
  const hasExpenses = expenses.some(m => m.type === 'expense');

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-32 md:pb-10">
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight">Resumen Mensual</h2>
          <p className="text-dark-text-secondary font-medium text-sm mt-1">Estado actual de tus finanzas.</p>
        </div>

        {/* Desktop Actions - Minimalist & Integrated */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={onAddIncome}
            className="px-6 py-3 bg-emerald-accent/10 border border-emerald-accent/20 text-emerald-400 rounded-2xl font-bold text-sm hover:bg-emerald-accent hover:text-dark-bg transition-all flex items-center gap-2 active:scale-[0.98]"
          >
            <Plus size={18} strokeWidth={3} />
            Ingreso
          </button>
          <button
            onClick={onAddExpense}
            className="px-6 py-3 bg-indigo-accent text-white rounded-2xl font-bold text-sm shadow-lg shadow-indigo-accent/20 hover:bg-indigo-accent/90 transition-all flex items-center gap-2 active:scale-[0.98]"
          >
            <Plus size={18} strokeWidth={3} />
            Gasto
          </button>
        </div>
      </section>

      <section>
        <FinancialSummary summary={summary} onUpdateBudget={onUpdateBudget} />
      </section>

      {/* Mobile Floating Actions - Highly Refined (Revolut Style) */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-[340px] px-4 z-[45] md:hidden">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-dark-card/80 backdrop-blur-2xl p-2 rounded-[28px] border border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-row gap-2"
        >
          <button
            onClick={onAddIncome}
            className="flex-1 py-4 bg-emerald-accent text-dark-bg rounded-[22px] font-black text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.96]"
          >
            <Plus size={16} strokeWidth={4} />
            Ingreso
          </button>
          <button
            onClick={onAddExpense}
            className="flex-1 py-4 bg-indigo-accent text-white rounded-[22px] font-black text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.96]"
          >
            <Plus size={16} strokeWidth={4} />
            Gasto
          </button>
        </motion.div>
      </div>

      {!hasExpenses ? (
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-dark-card/50 border-2 border-dashed border-dark-border rounded-[40px] p-16 text-center"
        >
          <div className="w-20 h-20 bg-dark-bg rounded-3xl flex items-center justify-center mx-auto mb-8 text-dark-text-secondary/30">
            <Plus size={40} />
          </div>
          <h3 className="text-2xl font-black text-white mb-3 tracking-tight">Aún no hay gastos este mes</h3>
          <p className="text-dark-text-secondary font-medium mb-10 max-w-xs mx-auto">
            Registra el primero y empieza a ver en qué se va la plata
          </p>
          <button
            onClick={onAddExpense}
            className="px-10 py-5 bg-indigo-accent text-white rounded-[24px] font-black text-lg shadow-2xl shadow-indigo-accent/40 hover:bg-indigo-accent/80 transition-all active:scale-[0.98]"
          >
            Registrar tu primer gasto
          </button>
        </motion.section>
      ) : (
        <>
          <section>
            <ExpenseChart data={dailyData} />
          </section>

          <section>
            <div className="flex justify-between items-center mb-6 px-2">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-dark-text-secondary">Últimos Movimientos</h3>
              <button 
                onClick={onViewAllMovements}
                className="text-[11px] font-bold text-indigo-accent uppercase tracking-widest hover:text-white transition-colors"
              >
                Ver historial completo
              </button>
            </div>
            <RecentMovements 
              expenses={expenses.slice(0, 5)} 
              categories={categories}
              spentPercentage={spentPercentage}
              onViewDetail={onViewDetail}
            />
          </section>
        </>
      )}
    </div>
  );
};
