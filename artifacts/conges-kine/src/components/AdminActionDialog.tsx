import { useState } from 'react';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { useLeaveMutations } from '@/hooks/use-leave-api';
import { LeaveBadge } from './LeaveBadge';
import { X, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import type { LeaveRequest } from '@workspace/api-client-react';

interface AdminActionDialogProps {
  leave: LeaveRequest;
  onClose: () => void;
}

export function AdminActionDialog({ leave, onClose }: AdminActionDialogProps) {
  const { updateLeaveStatus } = useLeaveMutations();
  const [status, setStatus] = useState<'approved' | 'rejected' | 'proposed'>('approved');
  const [comment, setComment] = useState('');
  const [proposedStart, setProposedStart] = useState(leave.startDate);
  const [proposedEnd, setProposedEnd] = useState(leave.endDate);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await updateLeaveStatus.mutateAsync({
        id: leave.id,
        data: {
          status: status as any,
          adminComment: comment || undefined,
          proposedStartDate: status === 'proposed' ? proposedStart : undefined,
          proposedEndDate: status === 'proposed' ? proposedEnd : undefined
        }
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-3xl shadow-2xl shadow-slate-900/20 w-full max-w-lg border border-slate-100 my-8"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-3xl">
          <h3 className="font-display font-semibold text-xl text-slate-800">Traiter la demande</h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="bg-slate-50 rounded-2xl p-4 mb-6 border border-slate-100">
            <p className="font-semibold text-slate-800 text-lg">{leave.employeeName}</p>
            <div className="text-slate-600 mt-1 flex flex-col gap-1 text-sm">
              <span className="capitalize">{leave.leaveType.replace('_', ' ')}</span>
              <span>Du {format(parseISO(leave.startDate), 'dd/MM/yyyy')} au {format(parseISO(leave.endDate), 'dd/MM/yyyy')} ({leave.totalDays} jours)</span>
              {leave.reason && (
                <span className="italic text-slate-500 mt-2">"{leave.reason}"</span>
              )}
            </div>
            <div className="mt-3">
              <LeaveBadge status={leave.status} />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">Décision</label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setStatus('approved')}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${status === 'approved' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-100 bg-white hover:border-slate-200 text-slate-500'}`}
                >
                  <CheckCircle className="w-6 h-6" />
                  <span className="text-sm font-medium">Accepter</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('rejected')}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${status === 'rejected' ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-100 bg-white hover:border-slate-200 text-slate-500'}`}
                >
                  <XCircle className="w-6 h-6" />
                  <span className="text-sm font-medium">Refuser</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('proposed')}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${status === 'proposed' ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-white hover:border-slate-200 text-slate-500'}`}
                >
                  <RefreshCw className="w-6 h-6" />
                  <span className="text-sm font-medium">Proposer</span>
                </button>
              </div>
            </div>

            {status === 'proposed' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Début proposé</label>
                  <input
                    type="date"
                    required
                    value={proposedStart}
                    onChange={(e) => setProposedStart(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Fin proposée</label>
                  <input
                    type="date"
                    required
                    value={proposedEnd}
                    onChange={(e) => setProposedEnd(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
                  />
                </div>
              </motion.div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Commentaire (optionnel)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                placeholder={status === 'proposed' ? "Expliquez votre proposition..." : "Ajoutez une note..."}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-slate-200 focus:border-slate-400 transition-all resize-none"
              />
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl font-medium text-slate-600 hover:bg-slate-100 transition-colors">
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-6 py-2.5 rounded-xl font-semibold text-white shadow-lg transition-all disabled:opacity-50
                ${status === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25' : 
                  status === 'rejected' ? 'bg-red-600 hover:bg-red-700 shadow-red-600/25' : 
                  'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/25'}`}
            >
              {isSubmitting ? "Enregistrement..." : "Confirmer"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
