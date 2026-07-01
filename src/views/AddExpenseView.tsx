import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Category } from '../types';
import { ArrowLeft, Save, ChevronRight } from 'lucide-react';
import * as Icons from 'lucide-react';
import { cn } from '../utils';

interface Props {
  categories: Category[];
  onBack: () => void;
  onSave: (amount: number, categoryId: string) => void;
}

export const AddExpenseView = ({ categories, onBack, onSave }: Props) => {
  const [amount, setAmount] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(categories[0]?.id || '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      setError('Por favor ingresa un monto válido mayor a 0');
      return;
    }
    setError(null);
    onSave(val, selectedCategoryId);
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
        className="relative w-full max-w-2xl bg-dark-card border-t sm:border border-dark-border rounded-t-[40px] sm:rounded-[40px] shadow-2xl overflow-hidden max-h-[95vh] overflow-y-auto"
      >
        <div className="p-8 border-b border-dark-border flex items-center justify-between sticky top-0 bg-dark-card z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-dark-bg rounded-2xl flex items-center justify-center text-emerald-accent border border-dark-border">
              <Icons.Plus size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Nuevo Gasto</h2>
              <p className="text-dark-text-secondary text-sm font-medium">Registra tu pago ahora</p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="p-3 bg-dark-bg border border-dark-border rounded-2xl text-dark-text-secondary hover:text-white transition-colors"
          >
            <Icons.X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-10">
          {/* Amount Input */}
          <div className={cn(
            "bg-dark-bg/50 border rounded-[40px] p-10 shadow-inner transition-colors",
            error ? "border-red-500/50" : "border-dark-border"
          )}>
            <label className="block text-xs font-black text-dark-text-secondary uppercase tracking-[0.3em] mb-6 text-center opacity-70">Monto Registrado</label>
            <div className="relative">
              <span className="absolute left-0 top-1/2 -translate-y-1/2 text-4xl font-black text-indigo-accent/50">$</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="0"
                autoFocus
                className="w-full bg-transparent border-none text-center text-7xl font-black text-white outline-none placeholder:text-dark-border/30 p-4"
              />
            </div>
            {error && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-xs font-bold text-center mt-4 uppercase tracking-widest"
              >
                {error}
              </motion.p>
            )}
          </div>

          {/* Category Grid */}
          <div className="space-y-6">
            <label className="block text-xs font-black text-dark-text-secondary uppercase tracking-[0.3em] px-2 opacity-70">Categoría</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {categories.map((cat) => {
                const LucideIcon = (Icons as any)[cat.iconName] || Icons.Tag;
                const isSelected = selectedCategoryId === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={cn(
                      "flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition-all duration-300 gap-3 group",
                      isSelected 
                        ? "bg-indigo-accent border-indigo-accent text-white shadow-xl shadow-indigo-accent/20 scale-[1.02]" 
                        : "bg-dark-bg/50 border-dark-border text-dark-text-secondary hover:border-dark-border/80"
                    )}
                  >
                    <LucideIcon size={28} className={cn("transition-transform", isSelected && "scale-110")} />
                    <span className="text-[10px] font-black uppercase tracking-widest">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Save Button */}
          <button
            type="submit"
            className="w-full py-6 bg-emerald-accent text-dark-bg rounded-[32px] font-black text-2xl shadow-2xl shadow-emerald-accent/20 hover:bg-emerald-accent/80 transition-all flex items-center justify-center gap-4 active:scale-[0.98] group"
          >
            Guardar Gasto
            <Icons.ChevronRight size={28} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </motion.div>
    </div>
  );
};
