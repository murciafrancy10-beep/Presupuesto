import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppView, Movement } from '../types';
import { 
  ArrowLeft, 
  Save, 
  X, 
  Check, 
  ChevronRight, 
  DollarSign, 
  Tag, 
  Calendar, 
  CreditCard, 
  MessageSquare,
  Briefcase,
  TrendingUp,
  Gift,
  Plus,
  Zap,
  Banknote,
  Smartphone,
  Wallet
} from 'lucide-react';
import { cn, formatCurrency } from '../utils';

interface Props {
  onBack: () => void;
  onSave: (income: Omit<Movement, 'id'>) => void;
}

const INCOME_CATEGORIES = [
  { id: 'inc-salario', name: 'Salario', icon: Briefcase },
  { id: 'inc-freelance', name: 'Trabajo independiente', icon: Zap },
  { id: 'inc-negocio', name: 'Negocio', icon: TrendingUp },
  { id: 'inc-inversiones', name: 'Inversiones', icon: DollarSign },
  { id: 'inc-regalo', name: 'Regalo', icon: Gift },
  { id: 'inc-bono', name: 'Bonificación', icon: Plus },
  { id: 'inc-reembolso', name: 'Reembolso', icon: ArrowLeft },
  { id: 'inc-otro', name: 'Otro', icon: Tag },
];

const PAYMENT_METHODS = [
  { id: 'efectivo', name: 'Efectivo', icon: Banknote },
  { id: 'banco', name: 'Cuenta bancaria', icon: Wallet },
  { id: 'nequi', name: 'Nequi', icon: Smartphone },
  { id: 'daviplata', name: 'Daviplata', icon: Smartphone },
  { id: 'tarjeta', name: 'Tarjeta', icon: CreditCard },
  { id: 'otro', name: 'Otro', icon: Tag },
];

export const AddIncomeView = ({ onBack, onSave }: Props) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(INCOME_CATEGORIES[0].id);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].id);
  const [observations, setObservations] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    
    if (isNaN(val) || val <= 0) {
      setError('El valor del ingreso debe ser mayor a cero');
      return;
    }
    
    if (!description.trim()) {
      setError('La descripción es obligatoria');
      return;
    }

    setError(null);
    setIsSuccess(true);

    // Simulate delay for animation
    setTimeout(() => {
      onSave({
        amount: val,
        categoryId,
        date,
        type: 'income',
        description,
        paymentMethod,
        observations
      });
    }, 1500);
  };

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-dark-bg p-6"
      >
        <div className="text-center">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 12, stiffness: 200 }}
            className="w-24 h-24 bg-emerald-accent rounded-[32px] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-accent/40"
          >
            <Check size={48} className="text-dark-bg" strokeWidth={4} />
          </motion.div>
          <h2 className="text-3xl font-black text-white mb-2 tracking-tight">¡Éxito!</h2>
          <p className="text-emerald-accent font-bold uppercase tracking-widest text-sm">
            ✅ Ingreso registrado correctamente.
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 overflow-hidden">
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
        className="relative w-full max-w-2xl bg-dark-card border-t sm:border border-dark-border rounded-t-[40px] sm:rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
      >
        {/* Header */}
        <div className="p-8 border-b border-dark-border flex items-center justify-between sticky top-0 bg-dark-card z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-dark-bg rounded-2xl flex items-center justify-center text-emerald-accent border border-dark-border">
              <Plus size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Registrar Ingreso</h2>
              <p className="text-dark-text-secondary text-sm font-medium">Aumenta tu presupuesto</p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="p-3 bg-dark-bg border border-dark-border rounded-2xl text-dark-text-secondary hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8 overflow-y-auto">
          {/* Amount Input */}
          <div className={cn(
            "bg-dark-bg/50 border rounded-[40px] p-10 shadow-inner transition-colors",
            error && amount === '' ? "border-red-500/50" : "border-dark-border"
          )}>
            <label className="block text-xs font-black text-dark-text-secondary uppercase tracking-[0.3em] mb-6 text-center opacity-70">💰 Valor del ingreso (COP)</label>
            <div className="relative">
              <span className="absolute left-0 top-1/2 -translate-y-1/2 text-4xl font-black text-emerald-accent/50">$</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="0"
                autoFocus
                className="w-full bg-transparent border-none text-center text-6xl font-black text-white outline-none placeholder:text-dark-border/30 p-4"
              />
            </div>
            {amount && !isNaN(parseFloat(amount)) && (
              <p className="text-center text-emerald-accent text-sm font-bold mt-2">
                {formatCurrency(parseFloat(amount))}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Description */}
            <div className="space-y-3">
              <label className="block text-xs font-black text-dark-text-secondary uppercase tracking-[0.3em] px-2 opacity-70">📝 Descripción</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-text-secondary group-focus-within:text-indigo-accent transition-colors">
                  <MessageSquare size={18} />
                </div>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ej: Salario mensual"
                  className="w-full bg-dark-bg/50 border border-dark-border rounded-2xl pl-12 pr-4 py-4 text-white outline-none focus:border-indigo-accent transition-colors font-medium"
                />
              </div>
            </div>

            {/* Date */}
            <div className="space-y-3">
              <label className="block text-xs font-black text-dark-text-secondary uppercase tracking-[0.3em] px-2 opacity-70">📅 Fecha</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-text-secondary group-focus-within:text-indigo-accent transition-colors">
                  <Calendar size={18} />
                </div>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-dark-bg/50 border border-dark-border rounded-2xl pl-12 pr-4 py-4 text-white outline-none focus:border-indigo-accent transition-colors font-medium"
                />
              </div>
            </div>
          </div>

          {/* Category Selector */}
          <div className="space-y-4">
            <label className="block text-xs font-black text-dark-text-secondary uppercase tracking-[0.3em] px-2 opacity-70">📂 Categoría</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {INCOME_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={cn(
                    "flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-200 gap-2 group",
                    categoryId === cat.id 
                      ? "bg-emerald-accent/10 border-emerald-accent text-emerald-accent" 
                      : "bg-dark-bg/30 border-dark-border text-dark-text-secondary hover:border-dark-border/80"
                  )}
                >
                  <cat.icon size={20} className={cn("transition-transform", categoryId === cat.id && "scale-110")} />
                  <span className="text-[10px] font-black uppercase tracking-tighter text-center">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-4">
            <label className="block text-xs font-black text-dark-text-secondary uppercase tracking-[0.3em] px-2 opacity-70">🏦 Medio de pago</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={cn(
                    "flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-200",
                    paymentMethod === method.id 
                      ? "bg-indigo-accent/10 border-indigo-accent text-indigo-accent" 
                      : "bg-dark-bg/30 border-dark-border text-dark-text-secondary hover:border-dark-border/80"
                  )}
                >
                  <method.icon size={18} />
                  <span className="text-[10px] font-black uppercase tracking-widest">{method.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Observations */}
          <div className="space-y-3">
            <label className="block text-xs font-black text-dark-text-secondary uppercase tracking-[0.3em] px-2 opacity-70">📝 Observaciones (Opcional)</label>
            <textarea
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder="Detalles adicionales..."
              rows={3}
              className="w-full bg-dark-bg/50 border border-dark-border rounded-2xl p-4 text-white outline-none focus:border-indigo-accent transition-colors font-medium resize-none"
            />
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 border border-red-500/30 p-4 rounded-2xl"
            >
              <p className="text-red-400 text-xs font-black text-center uppercase tracking-[0.2em]">
                {error}
              </p>
            </motion.div>
          )}

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pb-4">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 py-5 bg-dark-bg border border-dark-border text-dark-text-secondary rounded-[24px] font-black text-lg hover:text-white transition-all active:scale-[0.98]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-[2] py-5 bg-emerald-accent text-dark-bg rounded-[24px] font-black text-xl shadow-2xl shadow-emerald-accent/20 hover:bg-emerald-accent/80 transition-all flex items-center justify-center gap-3 active:scale-[0.98] group"
            >
              Guardar ingreso
              <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
