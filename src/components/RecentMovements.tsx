import { motion } from 'motion/react';
import { Expense, Category } from '../types';
import { formatCurrency, cn } from '../utils';
import * as Icons from 'lucide-react';

interface Props {
  expenses: Expense[];
  categories: Category[];
  spentPercentage: number;
  onViewDetail?: (expense: Expense) => void;
}

export const RecentMovements = ({ expenses, categories, spentPercentage, onViewDetail }: Props) => {
  const getIconColor = (movement: Expense) => {
    if (movement.type === 'income') return 'bg-emerald-500/20 text-emerald-400';
    
    const category = categories.find(c => c.id === movement.categoryId);
    switch (category?.name) {
      case 'Alimentación': return 'bg-indigo-accent/20 text-indigo-accent';
      case 'Transporte': return 'bg-blue-500/20 text-blue-400';
      case 'Servicios públicos': return 'bg-amber-500/20 text-amber-400';
      case 'Ropa y compras': return 'bg-emerald-500/20 text-emerald-400';
      case 'Entretenimiento': return 'bg-purple-500/20 text-purple-400';
      default: return 'bg-slate-500/20 text-slate-400';
    }
  };

  const INCOME_ICON_MAP: Record<string, keyof typeof Icons> = {
    'inc-salario': 'Briefcase',
    'inc-freelance': 'Zap',
    'inc-negocio': 'TrendingUp',
    'inc-inversiones': 'DollarSign',
    'inc-regalo': 'Gift',
    'inc-bono': 'Plus',
    'inc-reembolso': 'ArrowLeft',
    'inc-otro': 'Tag',
  };

  const INCOME_NAME_MAP: Record<string, string> = {
    'inc-salario': 'Salario',
    'inc-freelance': 'Freelance',
    'inc-negocio': 'Negocio',
    'inc-inversiones': 'Inversiones',
    'inc-regalo': 'Regalo',
    'inc-bono': 'Bonificación',
    'inc-reembolso': 'Reembolso',
    'inc-otro': 'Otro',
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="bg-dark-card p-8 rounded-3xl shadow-2xl border border-dark-border h-full flex flex-col"
    >
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-dark-text-secondary opacity-70">Movimientos Recientes</h3>
      </div>

      <div className="space-y-6 flex-1 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
        {expenses.map((expense, index) => {
          const isIncome = expense.type === 'income';
          const category = categories.find(c => c.id === expense.categoryId);
          
          let LucideIcon;
          if (isIncome) {
            LucideIcon = (Icons as any)[INCOME_ICON_MAP[expense.categoryId]] || Icons.DollarSign;
          } else {
            LucideIcon = (Icons as any)[category?.iconName || 'Tag'] || Icons.CircleHelp;
          }
          
          return (
            <motion.div
              key={expense.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              onClick={() => onViewDetail?.(expense)}
              className={cn(
                "flex items-center justify-between group cursor-default p-2 rounded-2xl hover:bg-dark-bg/30 transition-colors",
                onViewDetail && "cursor-pointer"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-lg",
                  getIconColor(expense)
                )}>
                  <LucideIcon size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white group-hover:text-indigo-accent transition-colors">
                    {isIncome ? (expense.description || INCOME_NAME_MAP[expense.categoryId]) : (category?.name || 'Gasto')}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-[10px] text-dark-text-secondary font-semibold">{expense.date}</p>
                    {isIncome && <span className="text-[8px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter">Ingreso</span>}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className={cn(
                  "text-sm font-black tracking-tight",
                  isIncome ? "text-emerald-accent" : "text-red-accent"
                )}>
                  {isIncome ? '+' : '-'}{formatCurrency(expense.amount).split(' ')[0]}
                </p>
                <p className="text-[9px] text-dark-text-secondary font-bold uppercase tracking-widest mt-0.5 opacity-40">COP</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-10 pt-8 border-t border-dark-border/50">
        <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-wider mb-3">
          <span className="text-dark-text-secondary">Progreso del mes</span>
          <span className="text-white">{spentPercentage}% Gastado</span>
        </div>
        <div className="w-full h-2 bg-dark-bg rounded-full overflow-hidden shadow-inner border border-dark-border/30">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${spentPercentage}%` }}
            transition={{ duration: 1.5, delay: 1, ease: "easeInOut" }}
            className="h-full bg-indigo-accent shadow-[0_0_15px_rgba(99,102,241,0.5)]"
          />
        </div>
      </div>
    </motion.div>
  );
};
