import { useState } from 'react';
import { useListLeaves } from '@workspace/api-client-react';
import { LeaveBadge } from '@/components/LeaveBadge';
import { AdminActionDialog } from '@/components/AdminActionDialog';
import { NewEmployeeDialog } from '@/components/NewEmployeeDialog';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { AnimatePresence } from 'framer-motion';
import { UserPlus } from 'lucide-react';
import type { LeaveRequest } from '@workspace/api-client-react';

export default function AdminView() {
  const { data, isLoading } = useListLeaves();
  const leaves = Array.isArray(data) ? data : [];
  const [actionLeave, setActionLeave] = useState<LeaveRequest | null>(null);
  const [showNewEmployeeDialog, setShowNewEmployeeDialog] = useState(false);

  const sortedLeaves = [...leaves].sort((a, b) => {
    // Pending first
    if (a.status === 'pending' && b.status !== 'pending') return -1;
    if (a.status !== 'pending' && b.status === 'pending') return 1;
    // Then by creation date newest first
    return parseISO(b.createdAt).getTime() - parseISO(a.createdAt).getTime();
  });

  return (
    <div className="py-6">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-800">Espace Administration</h1>
          <p className="text-slate-500 mt-2 text-lg">Gérez les demandes de congés de vos collaborateurs</p>
        </div>
        <button
          onClick={() => setShowNewEmployeeDialog(true)}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-semibold px-5 py-3 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
        >
          <UserPlus className="w-5 h-5" />
          Ajouter un employé
        </button>
      </div>

      <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-semibold text-sm uppercase tracking-wider">
                <th className="py-5 px-6">Employé</th>
                <th className="py-5 px-6">Type de congé</th>
                <th className="py-5 px-6">Période</th>
                <th className="py-5 px-6">Date de demande</th>
                <th className="py-5 px-6">Statut</th>
                <th className="py-5 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">Chargement des données...</td>
                </tr>
              ) : sortedLeaves.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">Aucune demande enregistrée.</td>
                </tr>
              ) : (
                sortedLeaves.map(leave => (
                  <tr key={leave.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-4 px-6 font-semibold text-slate-800">{leave.employeeName}</td>
                    <td className="py-4 px-6 text-slate-600 capitalize">{leave.leaveType.replace('_', ' ')}</td>
                    <td className="py-4 px-6 text-slate-700 font-medium">
                      {format(parseISO(leave.startDate), 'dd MMM yyyy', {locale: fr})} au {format(parseISO(leave.endDate), 'dd MMM yyyy', {locale: fr})}
                      <span className="inline-block ml-2 text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">{leave.totalDays}j</span>
                    </td>
                    <td className="py-4 px-6 text-slate-500 text-sm">
                      {format(parseISO(leave.createdAt), 'dd/MM/yyyy HH:mm')}
                    </td>
                    <td className="py-4 px-6"><LeaveBadge status={leave.status} /></td>
                    <td className="py-4 px-6 text-right">
                      {leave.status === 'pending' ? (
                        <button 
                          onClick={() => setActionLeave(leave)} 
                          className="bg-primary hover:bg-primary/90 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm shadow-primary/20 transition-all"
                        >
                          Traiter
                        </button>
                      ) : (
                        <button 
                          onClick={() => setActionLeave(leave)} 
                          className="text-slate-400 hover:text-primary text-sm font-medium px-4 py-2 rounded-xl border border-transparent hover:border-slate-200 hover:bg-slate-50 transition-all"
                        >
                          Modifier
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {actionLeave && (
          <AdminActionDialog leave={actionLeave} onClose={() => setActionLeave(null)} />
        )}
        {showNewEmployeeDialog && (
          <NewEmployeeDialog onClose={() => setShowNewEmployeeDialog(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
