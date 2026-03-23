import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLeaveMutations } from '@/hooks/use-leave-api';
import { useApp } from '@/context/AppContext';
import { X, CalendarPlus } from 'lucide-react';
import { parseISO, format } from 'date-fns';

function countBusinessDays(startDateStr: string, endDateStr: string): number {
  const start = parseISO(startDateStr);
  const end = parseISO(endDateStr);
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

interface NewLeaveDialogProps {
  selectedDates: Set<string>;
  onClose: () => void;
  onClear: () => void;
}

export function NewLeaveDialog({ selectedDates, onClose, onClear }: NewLeaveDialogProps) {
  const { selectedEmployee } = useApp();
  const { createLeave } = useLeaveMutations();
  const [type, setType] = useState('paid');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const datesArray = Array.from(selectedDates).sort();
  // One single request from first to last selected day
  const startDate = datesArray[0];
  const endDate = datesArray[datesArray.length - 1];
  const businessDays = startDate && endDate ? countBusinessDays(startDate, endDate) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee || !startDate || !endDate) return;
    setIsSubmitting(true);
    
    try {
      await createLeave.mutateAsync({
        data: {
          employeeId: selectedEmployee.id,
          leaveType: type as any,
          startDate,
          endDate,
          reason: reason || undefined
        }
      });
      onClear();
      onClose();
    } catch (err) {
      console.error("Failed to create leave", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-3xl shadow-2xl shadow-slate-900/20 w-full max-w-md overflow-hidden border border-slate-100"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-xl text-primary">
              <CalendarPlus className="w-5 h-5" />
            </div>
            <h3 className="font-display font-semibold text-xl text-slate-800">Nouvelle demande</h3>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6 bg-primary/5 border border-primary/10 rounded-2xl p-4 text-primary font-medium text-center space-y-1">
            <div>
              Du <span className="font-bold">{startDate ? format(parseISO(startDate), 'dd/MM/yyyy') : '—'}</span> au <span className="font-bold">{endDate ? format(parseISO(endDate), 'dd/MM/yyyy') : '—'}</span>
            </div>
            <div className="text-sm text-primary/70">
              <span className="font-bold text-lg text-primary">{businessDays}</span> jour(s) ouvré(s)
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Type de congé</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 focus:outline-none focus:ring-4 focus:ring-primary/15 focus:border-primary transition-all"
              >
                <option value="paid">Congé payé</option>
                <option value="sick">Congé maladie</option>
                <option value="unpaid">Congé sans solde</option>
                <option value="maternity">Maternité</option>
                <option value="paternity">Paternité</option>
                <option value="other">Autre</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Motif (optionnel)</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                placeholder="Raison de votre demande..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-primary/15 focus:border-primary transition-all resize-none"
              />
            </div>
          </div>

          <div className="mt-8">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              {isSubmitting ? "Envoi en cours..." : "Confirmer la demande"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
