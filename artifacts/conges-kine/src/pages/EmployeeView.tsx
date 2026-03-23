import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useListLeaves, useGetLeaveBalance } from '@workspace/api-client-react';
import { useLeaveMutations } from '@/hooks/use-leave-api';
import { LeaveCalendar } from '@/components/LeaveCalendar';
import { LeaveBadge } from '@/components/LeaveBadge';
import { NewLeaveDialog } from '@/components/NewLeaveDialog';
import { CalendarDays, CalendarCheck, Clock, HeartPulse, Trash2, CheckCircle, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';

export default function EmployeeView() {
  const { selectedEmployee } = useApp();
  const { data: leaves = [] } = useListLeaves(selectedEmployee ? { employeeId: selectedEmployee.id } : undefined);
  const { data: balance } = useGetLeaveBalance(selectedEmployee?.id as number, undefined, { query: { enabled: !!selectedEmployee?.id } });
  const { deleteLeave, updateLeaveStatus } = useLeaveMutations();
  
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set());
  const [isNewLeaveModalOpen, setIsNewLeaveModalOpen] = useState(false);

  const handleToggleDate = (dateStr: string) => {
    const next = new Set(selectedDates);
    if (next.has(dateStr)) next.delete(dateStr);
    else next.add(dateStr);
    setSelectedDates(next);
  };

  if (!selectedEmployee) return null;

  return (
    <div className="pb-24">
      {/* Welcome & Balances */}
      <div className="mb-10">
        <h1 className="text-3xl font-display font-bold text-slate-800 mb-6">Bonjour, {selectedEmployee.name}</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <BalanceCard title="Total annuel" value={balance?.totalDays || 0} icon={<CalendarDays className="w-6 h-6 text-slate-500"/>} bg="bg-slate-50 border-slate-200" text="text-slate-800" />
          <BalanceCard title="Utilisés" value={balance?.usedDays || 0} icon={<CalendarCheck className="w-6 h-6 text-emerald-500"/>} bg="bg-emerald-50 border-emerald-100" text="text-emerald-800" />
          <BalanceCard title="En attente" value={balance?.pendingDays || 0} icon={<Clock className="w-6 h-6 text-orange-500"/>} bg="bg-orange-50 border-orange-100" text="text-orange-800" />
          <BalanceCard title="Restants" value={balance?.remainingDays || 0} icon={<HeartPulse className="w-6 h-6 text-primary"/>} bg="bg-primary/10 border-primary/20" text="text-primary font-bold" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <LeaveCalendar 
            leaves={leaves} 
            selectedDates={selectedDates} 
            onToggleDate={handleToggleDate} 
          />
        </div>

        <div>
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 border border-slate-100 h-fit">
            <h2 className="font-display font-semibold text-2xl mb-6 text-slate-800">Mes demandes</h2>
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {leaves.length === 0 ? (
                <div className="text-center py-8">
                  <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CalendarCheck className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-medium">Aucune demande</p>
                </div>
              ) : (
                leaves.sort((a,b) => parseISO(b.createdAt).getTime() - parseISO(a.createdAt).getTime()).map(leave => (
                  <div key={leave.id} className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-slate-800 capitalize">{leave.leaveType.replace('_', ' ')}</p>
                        <p className="text-sm text-slate-500 font-medium">
                          Du {format(parseISO(leave.startDate), 'dd/MM/yyyy')} au {format(parseISO(leave.endDate), 'dd/MM/yyyy')} 
                          <span className="ml-1 bg-slate-100 px-2 py-0.5 rounded text-xs">{leave.totalDays}j</span>
                        </p>
                      </div>
                      <LeaveBadge status={leave.status} />
                    </div>
                    
                    {leave.adminComment && (
                      <div className="mt-3 bg-slate-50 p-3 rounded-xl text-sm text-slate-700 border border-slate-100">
                        <span className="font-semibold text-slate-800">Note:</span> {leave.adminComment}
                      </div>
                    )}

                    {leave.status === 'proposed' && leave.proposedStartDate && leave.proposedEndDate && (
                      <div className="mt-4 bg-indigo-50/80 p-4 rounded-xl border border-indigo-100/50">
                        <p className="text-sm text-indigo-800 mb-3 font-medium">
                          Alternative proposée du <span className="font-bold">{format(parseISO(leave.proposedStartDate), 'dd/MM')}</span> au <span className="font-bold">{format(parseISO(leave.proposedEndDate), 'dd/MM')}</span>
                        </p>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => updateLeaveStatus.mutateAsync({ id: leave.id, data: { status: 'approved' }})}
                            className="flex-1 flex items-center justify-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg font-semibold transition-colors"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Accepter
                          </button>
                          <button 
                            onClick={() => deleteLeave.mutateAsync({ id: leave.id })}
                            className="flex-1 flex items-center justify-center gap-1.5 text-xs bg-white hover:bg-red-50 text-red-600 border border-red-100 px-3 py-2 rounded-lg font-semibold transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Annuler
                          </button>
                        </div>
                      </div>
                    )}
                    
                    {leave.status === 'pending' && (
                      <button 
                        onClick={() => deleteLeave.mutateAsync({ id: leave.id })}
                        className="mt-3 text-xs text-red-500 hover:text-red-700 flex items-center gap-1 font-medium px-2 py-1 rounded hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" /> Supprimer la demande
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Bar for Selected Dates */}
      <AnimatePresence>
        {selectedDates.size > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-6 z-40 border border-slate-700"
          >
            <div className="font-medium whitespace-nowrap">
              <span className="text-primary font-bold text-xl mr-2">{selectedDates.size}</span>
              jour{selectedDates.size > 1 ? 's' : ''} sélectionné{selectedDates.size > 1 ? 's' : ''}
            </div>
            <button
              onClick={() => setIsNewLeaveModalOpen(true)}
              className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-primary/25 transition-all whitespace-nowrap"
            >
              Faire la demande
            </button>
            <button onClick={() => setSelectedDates(new Set())} className="text-slate-400 hover:text-white p-1 ml-auto">
              <X className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isNewLeaveModalOpen && (
          <NewLeaveDialog 
            selectedDates={selectedDates} 
            onClose={() => setIsNewLeaveModalOpen(false)} 
            onClear={() => setSelectedDates(new Set())} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function BalanceCard({ title, value, icon, bg, text }: { title: string, value: number, icon: React.ReactNode, bg: string, text: string }) {
  return (
    <div className={`p-5 rounded-3xl border flex flex-col justify-center ${bg}`}>
      <div className="flex items-center gap-2 mb-2 opacity-80">
        {icon}
        <span className="font-semibold text-sm">{title}</span>
      </div>
      <div className={`text-4xl font-display font-bold ${text}`}>
        {value} <span className="text-lg font-medium opacity-60">j</span>
      </div>
    </div>
  );
}
