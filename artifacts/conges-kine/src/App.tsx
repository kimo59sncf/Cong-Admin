import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider, useApp } from "./context/AppContext";
import { HeartPulse } from "lucide-react";
import { cn } from "./lib/utils";

import EmployeeView from "./pages/EmployeeView";
import AdminView from "./pages/AdminView";
import SelectEmployee from "./pages/SelectEmployee";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Header() {
  const { mode, setMode, selectedEmployee, setSelectedEmployee } = useApp();

  return (
    <header className="bg-white/70 backdrop-blur-lg sticky top-0 z-40 border-b border-slate-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-xl shadow-sm shadow-primary/20">
            <HeartPulse className="w-6 h-6 text-white" />
          </div>
          <span className="font-display font-bold text-2xl text-slate-800 tracking-tight">KinéCongés</span>
        </div>
        
        <div className="flex items-center gap-6">
          {/* Global Mode Switcher */}
          <div className="hidden sm:flex p-1 bg-slate-100 rounded-xl border border-slate-200/60">
            <button 
              className={cn("px-4 py-2 rounded-lg text-sm font-semibold transition-all", mode === 'employee' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700')} 
              onClick={() => setMode('employee')}
            >
              Vue Salarié
            </button>
            <button 
              className={cn("px-4 py-2 rounded-lg text-sm font-semibold transition-all", mode === 'admin' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700')} 
              onClick={() => setMode('admin')}
            >
              Vue Admin
            </button>
          </div>

          {/* Selected Employee Info */}
          {mode === 'employee' && selectedEmployee && (
            <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold uppercase text-lg">
                {selectedEmployee.name.charAt(0)}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-bold text-slate-800 leading-tight">{selectedEmployee.name}</p>
                <button 
                  onClick={() => setSelectedEmployee(null)} 
                  className="text-xs text-slate-500 hover:text-primary font-medium transition-colors"
                >
                  Changer de profil
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile Mode Switcher */}
      <div className="sm:hidden flex border-t border-slate-100">
        <button 
          className={cn("flex-1 py-3 text-sm font-semibold transition-all", mode === 'employee' ? 'text-primary bg-primary/5' : 'text-slate-500')} 
          onClick={() => setMode('employee')}
        >
          Vue Salarié
        </button>
        <div className="w-px bg-slate-100"></div>
        <button 
          className={cn("flex-1 py-3 text-sm font-semibold transition-all", mode === 'admin' ? 'text-primary bg-primary/5' : 'text-slate-500')} 
          onClick={() => setMode('admin')}
        >
          Vue Admin
        </button>
      </div>
    </header>
  );
}

function MainRouter() {
  const { mode, selectedEmployee } = useApp();

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {mode === "admin" ? (
          <AdminView />
        ) : (
          selectedEmployee ? <EmployeeView /> : <SelectEmployee />
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Switch>
              <Route path="/" component={MainRouter} />
              <Route component={NotFound} />
            </Switch>
          </WouterRouter>
        </AppProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
