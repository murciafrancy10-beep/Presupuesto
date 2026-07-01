import { motion } from 'motion/react';
import { Expense, Category } from '../types';
import { formatCurrency, cn } from '../utils';
import * as Icons from 'lucide-react';
import { ArrowLeft, Edit3, Calendar, Tag, CreditCard, Clock } from 'lucide-react';

interface Props {
  expense: Expense | null;
  categories: Category[];
  onBack: () => void;
}

export const DetailView = ({ expense, categories, onBack }: Props) => {
  if (!expense) {
    return (
      <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onBack}
          className="absolute inset-0 bg-dark-bg/90 backdrop-blur-xl"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="relative w-full max-w-xl bg-dark-card border-t sm:border border-dark-border rounded-t-[40px] sm:rounded-[40px] shadow-2xl p-20 text-center"
        >
          <button
            onClick={onBack}
            className="absolute top-8 right-8 p-3 bg-dark-bg border border-dark-border rounded-2xl text-dark-text-secondary hover:text-white transition-colors"
          >
            <Icons.X size={24} />
          </button>
          <div className="w-20 h-20 bg-dark-bg rounded-3xl flex items-center justify-center mx-auto mb-8 text-dark-text-secondary/20">
            <Icons.Info size={40} />
          </div>
          <p className="text-dark-text-secondary font-medium italic text-lg">
            Selecciona un gasto en Movimientos para ver el detalle
          </p>
        </motion.div>
      </div>
    );
  }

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
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onBack}
        className="absolute inset-0 bg-dark-bg/90 backdrop-blur-xl"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="relative w-full max-w-xl bg-dark-card border-t sm:border border-dark-border rounded-t-[40px] sm:rounded-[40px] shadow-2xl overflow-hidden"
      >
        <div className="p-8 border-b border-dark-border flex items-center justify-between">
          <button
            onClick={onBack}
            className="p-3 bg-dark-bg border border-dark-border rounded-2xl text-dark-text-secondary hover:text-white transition-colors"
          >
            <Icons.X size={24} />
          </button>
          <div className="text-center">
             <h2 className="text-white font-black uppercase tracking-[0.3em] text-[10px] opacity-70">
               {isIncome ? 'Detalle del Ingreso' : 'Detalle del Gasto'}
             </h2>
          </div>
          <button className="p-3 bg-indigo-accent/10 border border-indigo-accent/30 rounded-2xl text-indigo-accent hover:bg-indigo-accent hover:text-white transition-all">
            <Edit3 size={20} />
          </button>
        </div>

        <div className="p-10 text-center space-y-8">
          <div className={cn(
            "inline-flex items-center justify-center w-24 h-24 rounded-[32px] bg-dark-bg border border-dark-border mb-4 shadow-inner",
            isIncome ? "text-emerald-accent" : "text-indigo-accent"
          )}>
             <LucideIcon size={48} />
          </div>

          <div>
            <p className="text-[11px] font-black text-dark-text-secondary uppercase tracking-[0.4em] mb-4">Monto</p>
            <h3 className={cn(
              "text-6xl font-black tracking-tighter",
              isIncome ? "text-emerald-accent" : "text-white"
            )}>
              {isIncome ? '+' : ''}{formatCurrency(expense.amount)}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="bg-dark-bg/50 p-6 rounded-[32px] border border-dark-border/50 text-left">
                <div className="flex items-center gap-3 mb-2 text-dark-text-secondary">
                   <Icons.Calendar size={14} />
                   <span className="text-[10px] font-black uppercase tracking-widest">Fecha</span>
                </div>
                <p className="text-white font-bold">{expense.date}</p>
             </div>
             <div className="bg-dark-bg/50 p-6 rounded-[32px] border border-dark-border/50 text-left">
                <div className="flex items-center gap-3 mb-2 text-dark-text-secondary">
                   <Icons.Tag size={14} />
                   <span className="text-[10px] font-black uppercase tracking-widest">Categoría</span>
                </div>
                <p className="text-white font-bold">{isIncome ? (expense.description || 'Ingreso') : (category?.name || 'General')}</p>
             </div>
          </div>

          <div className="bg-indigo-accent/5 border border-indigo-accent/10 rounded-[32px] p-6 text-indigo-accent/80 text-sm font-medium italic">
             {isIncome ? 'Este ingreso ha sido sumado a tu balance mensual satisfactoriamente.' : 'Este registro es inamovible por ahora. Para cambios mayores contacta a soporte o usa el botón editar (simulado).'}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
