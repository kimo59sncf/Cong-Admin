import { useListEmployees } from '@workspace/api-client-react';
import { useApp } from '@/context/AppContext';
import { User, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SelectEmployee() {
  const { data, isLoading } = useListEmployees();
  const employees = Array.isArray(data) ? data : [];
  const { setSelectedEmployee } = useApp();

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
    </div>
  );
}
