import { useState } from 'react';
import { useListEmployees } from '@workspace/api-client-react';
import { useApp } from '@/context/AppContext';
import { User, UserPlus, ArrowRight } from 'lucide-react';
import { useLeaveMutations } from '@/hooks/use-leave-api';
import { motion } from 'framer-motion';

export default function SelectEmployee() {
  const { data: employees = [], isLoading } = useListEmployees();
  const { setSelectedEmployee } = useApp();
  const [showCreate, setShowCreate] = useState(false);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-500 font-medium animate-pulse">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-4">Bienvenue sur KinéCongés</h1>
        <p className="text-lg text-slate-600 max-w-xl mx-auto">
          Sélectionnez votre profil pour accéder à votre espace personnel, gérer vos congés et consulter votre solde.
        </p>
      </div>

      {!showCreate ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {employees.filter(e => e.role === 'employee').map((emp, i) => (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={emp.id}
                onClick={() => setSelectedEmployee(emp)}
                className="group bg-white/80 backdrop-blur-sm border border-slate-200 rounded-3xl p-6 text-left hover:border-primary hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-primary/5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors relative z-10">
                  <User className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-1 relative z-10">{emp.name}</h3>
                <p className="text-slate-500 text-sm flex items-center gap-1 group-hover:text-primary transition-colors relative z-10">
                  Accéder à mon espace <ArrowRight className="w-4 h-4" />
                </p>
              </motion.button>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <button 
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-2 text-slate-500 hover:text-primary font-medium transition-colors bg-white/50 px-6 py-3 rounded-full hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200"
            >
              <UserPlus className="w-5 h-5" />
              Nouveau Kinésithérapeute
            </button>
          </div>
        </>
      ) : (
        <CreateEmployeeForm onCancel={() => setShowCreate(false)} />
      )}
    </div>
  );
}

function CreateEmployeeForm({ onCancel }: { onCancel: () => void }) {
  const { createEmployee } = useLeaveMutations();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await createEmployee.mutateAsync({
        data: { name, email, role: 'employee', totalLeaveDays: 25 }
      });
      onCancel();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md mx-auto bg-white rounded-3xl p-8 shadow-2xl shadow-slate-200/50 border border-slate-100">
      <h3 className="font-display text-2xl font-bold text-slate-800 mb-6">Nouveau profil</h3>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Nom complet</label>
          <input required value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all" placeholder="Dr. Dupont" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
          <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all" placeholder="dupont@cabinet.fr" />
        </div>
        <div className="pt-4 flex gap-3">
          <button type="button" onClick={onCancel} className="flex-1 px-4 py-3 rounded-xl text-slate-600 font-medium bg-slate-100 hover:bg-slate-200 transition-colors">Annuler</button>
          <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-3 rounded-xl text-white font-semibold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all">
            {isSubmitting ? "Création..." : "Créer"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
