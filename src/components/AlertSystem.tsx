import { motion, AnimatePresence } from 'motion/react';
import { Alert } from '../types';
import { AlertTriangle, AlertCircle, X } from 'lucide-react';
import { cn } from '../utils';

interface Props {
  alerts: Alert[];
  onDismiss: (id: string) => void;
}

export const AlertSystem = ({ alerts, onDismiss }: Props) => {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full">
      <AnimatePresence>
        {alerts.map((alert) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className={cn(
              "p-4 rounded-2xl border shadow-2xl flex gap-4 items-start relative group",
              alert.severity === 'critical' 
                ? "bg-red-500/10 border-red-500/50 text-red-accent" 
                : "bg-amber-500/10 border-amber-500/50 text-amber-400"
            )}
          >
            <div className="mt-1">
              {alert.severity === 'critical' ? <AlertCircle size={20} /> : <AlertTriangle size={20} />}
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold leading-tight">{alert.message}</p>
              <p className="text-[10px] uppercase tracking-widest font-extrabold mt-1 opacity-80">
                {alert.threshold * 100}% del presupuesto alcanzado
              </p>
            </div>
            <button
              onClick={() => onDismiss(alert.id)}
              className="absolute -top-2 -right-2 w-6 h-6 bg-dark-bg border border-dark-border rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={12} className="text-white" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
