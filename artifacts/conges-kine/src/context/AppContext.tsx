import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import type { Employee } from "@workspace/api-client-react";

export type AppMode = "employee" | "admin";

interface AppContextType {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  selectedEmployee: Employee | null;
  setSelectedEmployee: (emp: Employee | null) => void;
  admin: Employee | null;
  setAdmin: (admin: Employee | null) => void;
  isAdminAuthenticated: boolean;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AppMode>("employee");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [admin, setAdmin] = useState<Employee | null>(() => {
    // Try to restore admin from localStorage
    const saved = localStorage.getItem("admin");
    return saved ? JSON.parse(saved) : null;
  });

  const isAdminAuthenticated = admin !== null && admin.role === "admin";

  // Auto-switch to employee mode if we select an employee
  useEffect(() => {
    if (selectedEmployee && mode === "admin") {
      setMode("employee");
    }
  }, [selectedEmployee]);

  // Persist admin to localStorage
  useEffect(() => {
    if (admin) {
      localStorage.setItem("admin", JSON.stringify(admin));
    } else {
      localStorage.removeItem("admin");
    }
  }, [admin]);

  const logout = () => {
    setAdmin(null);
    setMode("employee");
  };

  return (
    <AppContext.Provider value={{ 
      mode, 
      setMode, 
      selectedEmployee, 
      setSelectedEmployee, 
      admin, 
      setAdmin, 
      isAdminAuthenticated,
      logout 
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within an AppProvider");
  return ctx;
}
