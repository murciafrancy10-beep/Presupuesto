import { motion } from 'motion/react';
import { BudgetSummary } from '../types';
import { formatCurrency } from '../utils';
import { Edit2, Check, X } from 'lucide-react';
import { useState } from 'react';

interface Props {
  summary: BudgetSummary;
  onUpdateBudget: (amount: number) => void;
}

export const FinancialSummary = ({ summary, onUpdateBudget }: Props) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newBudget, setNewBudget] = useState(summary.monthlyBudget.toString());
  
  const totalBudget = summary.monthlyBudget + (summary.totalIncome || 0);
  const spentPercentage = totalBudget > 0 ? (summary.totalSpent / totalBudget) * 100 : 0;
  const isBalanceNegative = summary.availableBalance < 0;

  const handleUpdate = () => {
    const val = parseFloat(newBudget);
    if (!isNaN(val) && val >= 0) {
      onUpdateBudget(val);
      setIsEditing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Presupuesto Editable */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-dark-card p-8 rounded-[32px] shadow-2xl border border-dark-border group relative"
        >
          <div className="flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <p className="text-[10px] font-black text-dark-text-secondary uppercase tracking-[0.3em] opacity-70">Presupuesto mensual</p>
              {!isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 bg-dark-bg rounded-lg text-dark-text-secondary hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Edit2 size={12} />
                </button>
              )}
            </div>

            {isEditing ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  className="bg-dark-bg border border-indigo-accent/50 rounded-xl px-4 py-2 text-2xl font-black text-white w-full outline-none focus:border-indigo-accent"
                  autoFocus
                />
                <button onClick={handleUpdate} className="p-2 bg-emerald-accent/20 text-emerald-accent rounded-xl hover:bg-emerald-accent hover:text-dark-bg transition-all">
                  <Check size={20} />
                </button>
                <button onClick={() => setIsEditing(false)} className="p-2 bg-red-accent/20 text-red-accent rounded-xl hover:bg-red-accent hover:text-white transition-all">
                  <X size={20} />
                </button>
              </div>
            ) : (
              <div className="flex items-baseline gap-2">
                <h3 className="text-4xl font-black text-white tracking-tighter">{formatCurrency(summary.monthlyBudget).split(' ')[0]}</h3>
                <span className="text-xs font-bold text-dark-text-secondary opacity-30 uppercase tracking-widest">COP</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Total Gastado */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-dark-card p-8 rounded-[32px] shadow-2xl border border-dark-border"
        >
          <div className="flex flex-col">
            <p className="text-[10px] font-black text-dark-text-secondary uppercase tracking-[0.3em] mb-4 opacity-70">Total gastado</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-4xl font-black text-red-accent tracking-tighter">{formatCurrency(summary.totalSpent).split(' ')[0]}</h3>
              <span className="text-xs font-bold text-dark-text-secondary opacity-30 uppercase tracking-widest">COP</span>
            </div>
          </div>
        </motion.div>

        {/* Saldo Disponible */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-dark-card p-8 rounded-[32px] shadow-2xl border border-dark-border relative overflow-hidden"
        >
          <div className="flex flex-col relative z-10">
            <p className="text-[10px] font-black text-dark-text-secondary uppercase tracking-[0.3em] mb-4 opacity-70">Saldo disponible</p>
            <div className="flex items-baseline gap-2">
              <h3 className={`text-4xl font-black tracking-tighter ${isBalanceNegative ? 'text-red-accent' : 'text-emerald-accent'}`}>
                {formatCurrency(summary.availableBalance).split(' ')[0]}
              </h3>
              <span className="text-xs font-bold text-dark-text-secondary opacity-30 uppercase tracking-widest">COP</span>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1.5 bg-dark-bg">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(0, Math.min(100 - spentPercentage, 100))}%` }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              className={`h-full shadow-lg ${isBalanceNegative ? 'bg-red-accent shadow-red-accent/50' : 'bg-emerald-accent shadow-emerald-accent/50'}`}
            />
          </div>
        </motion.div>
      </div>

      {/* Account Status Indicator */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`p-6 rounded-[24px] border flex items-center justify-between transition-colors ${
          isBalanceNegative 
            ? 'bg-red-accent/10 border-red-accent/30 text-red-400' 
            : 'bg-emerald-accent/10 border-emerald-accent/30 text-emerald-400'
        }`}
      >
        <div className="flex items-center gap-4">
          <div className={`w-3 h-3 rounded-full animate-pulse ${isBalanceNegative ? 'bg-red-accent shadow-[0_0_10px_rgba(244,63,94,0.8)]' : 'bg-emerald-accent shadow-[0_0_10px_rgba(16,185,129,0.8)]'}`} />
          <span className="text-xs font-black uppercase tracking-[0.3em]">
            {isBalanceNegative ? 'Balance negativo' : 'Balance positivo'}
          </span>
        </div>
        <span className="text-[10px] font-bold opacity-60 uppercase tracking-widest">
          {spentPercentage.toFixed(1)}% utilizado
        </span>
      </motion.div>
    </div>
  );
};
