import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import type { Employee } from "@workspace/api-client-react";

export type AppMode = "employee" | "admin";

interface AppContextType {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  selectedEmployee: Employee | null;
  setSelectedEmployee: (emp: Employee | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AppMode>("employee");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  // Auto-switch to employee mode if we select an employee
  useEffect(() => {
    if (selectedEmployee && mode === "admin") {
      setMode("employee");
    }
  }, [selectedEmployee]);

  return (
    <AppContext.Provider value={{ mode, setMode, selectedEmployee, setSelectedEmployee }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within an AppProvider");
  return ctx;
}
