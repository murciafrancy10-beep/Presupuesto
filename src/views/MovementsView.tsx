import { motion } from 'motion/react';
import { Expense, Category } from '../types';
import { formatCurrency, cn } from '../utils';
import * as Icons from 'lucide-react';
import { ArrowLeft, Search } from 'lucide-react';

interface Props {
  expenses: Expense[];
  categories: Category[];
  onBack: () => void;
  onViewDetail: (expense: Expense) => void;
  onAddExpense: () => void;
}

export const MovementsView = ({ expenses, categories, onBack, onViewDetail, onAddExpense }: Props) => {
  const hasExpenses = expenses.some(m => m.type === 'expense');

  const getIconColor = (categoryName: string) => {
    switch (categoryName) {
      case 'Alimentación': return 'bg-indigo-accent/20 text-indigo-accent';
      case 'Transporte': return 'bg-blue-500/20 text-blue-400';
      case 'Servicios públicos': return 'bg-amber-500/20 text-amber-400';
      case 'Ropa y compras': return 'bg-emerald-500/20 text-emerald-400';
      case 'Entretenimiento': return 'bg-purple-500/20 text-purple-400';
      default: return 'bg-slate-500/20 text-slate-400';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onBack}
        className="absolute inset-0 bg-dark-bg/80 backdrop-blur-md"
      />
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        className="relative w-full max-w-2xl bg-dark-card border-t sm:border border-dark-border rounded-t-[40px] sm:rounded-[40px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >
        <div className="p-8 border-b border-dark-border flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-dark-bg rounded-2xl flex items-center justify-center text-indigo-accent border border-dark-border">
              <Icons.List size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Historial</h2>
              <p className="text-dark-text-secondary text-sm font-medium">Todos tus movimientos</p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="p-3 bg-dark-bg border border-dark-border rounded-2xl text-dark-text-secondary hover:text-white transition-colors"
          >
            <Icons.X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-dark-border/30 custom-scrollbar">
          <div className="p-4 bg-dark-bg/30">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-text-secondary" size={18} />
              <input 
                type="text" 
                placeholder="Buscar gasto o ingreso..." 
                className="w-full bg-dark-bg border border-dark-border rounded-2xl pl-12 pr-4 py-3 text-white focus:border-indigo-accent outline-none transition-colors font-medium text-sm"
              />
            </div>
          </div>

          {expenses.length > 0 ? (
            expenses.map((expense, index) => {
              const isIncome = expense.type === 'income';
              const category = categories.find(c => c.id === expense.categoryId);
              
              const INCOME_ICON_MAP: any = {
                'inc-salario': Icons.Briefcase,
                'inc-freelance': Icons.Zap,
                'inc-negocio': Icons.TrendingUp,
                'inc-inversiones': Icons.DollarSign,
                'inc-regalo': Icons.Gift,
                'inc-bono': Icons.Plus,
                'inc-reembolso': Icons.ArrowLeft,
                'inc-otro': Icons.Tag,
              };

              const LucideIcon = isIncome 
                ? (INCOME_ICON_MAP[expense.categoryId] || Icons.DollarSign)
                : ((Icons as any)[category?.iconName || 'Tag'] || Icons.CircleHelp);

              return (
                <button
                  key={expense.id}
                  onClick={() => onViewDetail(expense)}
                  className="w-full flex items-center justify-between p-6 hover:bg-dark-bg/40 transition-all group border-none outline-none"
                >
                  <div className="flex items-center gap-5">
                    <div className={cn(
                      "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-lg shadow-black/20",
                      isIncome ? "bg-emerald-500/20 text-emerald-400" : getIconColor(category?.name || '')
                    )}>
                      <LucideIcon size={24} />
                    </div>
                    <div className="text-left">
                      <p className="text-lg font-bold text-white group-hover:text-indigo-accent transition-colors">
                        {isIncome ? (expense.description || 'Ingreso') : (category?.name || 'Gasto')}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm text-dark-text-secondary font-semibold">{expense.date}</p>
                        {isIncome && <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-black uppercase tracking-tighter">Ingreso</span>}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={cn(
                      "text-xl font-black",
                      isIncome ? "text-emerald-accent" : "text-red-accent"
                    )}>
                      {isIncome ? '+' : '-'}{formatCurrency(expense.amount).split(' ')[0]}
                    </p>
                    <p className="text-[10px] text-dark-text-secondary font-black uppercase tracking-widest mt-1 opacity-50">COP</p>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-20 text-center space-y-6">
              <div className="w-20 h-20 bg-dark-bg rounded-3xl flex items-center justify-center mx-auto text-dark-text-secondary/20">
                <Icons.SearchX size={40} />
              </div>
              <div>
                <h3 className="text-xl font-black text-white mb-2 tracking-tight">Tus gastos van a vivir aquí</h3>
                <p className="text-dark-text-secondary text-sm font-medium">
                  cada vez que pagues algo, lo registras y aparece en esta lista
                </p>
              </div>
              <button
                onClick={onAddExpense}
                className="px-8 py-4 bg-indigo-accent text-white rounded-2xl font-black text-sm shadow-xl shadow-indigo-accent/20 hover:bg-indigo-accent/80 transition-all active:scale-[0.98]"
              >
                Registrar gasto
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
