import { useState } from "react";
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isToday, 
  parseISO,
  startOfDay
} from "date-fns";
import { fr } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LeaveRequest } from "@workspace/api-client-react";

interface LeaveCalendarProps {
  leaves: LeaveRequest[];
  selectedDates: Set<string>;
  onToggleDate: (dateStr: string) => void;
}

export function LeaveCalendar({ leaves, selectedDates, onToggleDate }: LeaveCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const getLeaveForDate = (date: Date) => {
    const normalizedDate = startOfDay(date);
    return leaves.find(l => {
      const s = startOfDay(parseISO(l.startDate));
      const e = startOfDay(parseISO(l.endDate));
      return normalizedDate >= s && normalizedDate <= e;
    });
  };

  const getLeaveColorClass = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-emerald-100 text-emerald-800 border-emerald-200 shadow-sm';
      case 'pending': return 'bg-orange-100 text-orange-800 border-orange-200 shadow-sm';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200 shadow-sm';
      case 'proposed': return 'bg-indigo-100 text-indigo-800 border-indigo-200 shadow-sm';
      default: return '';
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
        <h2 className="font-display font-semibold text-2xl text-slate-800">Calendrier</h2>
        <div className="flex items-center bg-slate-50 rounded-full p-1 border border-slate-100">
          <button 
            onClick={() => setCurrentDate(subMonths(currentDate, 1))} 
            className="p-2 rounded-full hover:bg-white hover:shadow-sm text-slate-600 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-medium text-slate-700 min-w-[140px] text-center capitalize">
            {format(currentDate, 'MMMM yyyy', { locale: fr })}
          </span>
          <button 
            onClick={() => setCurrentDate(addMonths(currentDate, 1))} 
            className="p-2 rounded-full hover:bg-white hover:shadow-sm text-slate-600 transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => (
          <div key={d} className="font-semibold text-slate-400 text-xs sm:text-sm text-center py-2 uppercase tracking-wider">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const isSelected = selectedDates.has(dateStr);
          const leave = getLeaveForDate(day);
          const isCurrentMonth = isSameMonth(day, currentDate);
          const dayOfWeek = day.getDay(); // 0=Sunday, 6=Saturday
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
          const isDisabled = isWeekend || (!!leave && leave.status !== 'rejected');
          
          return (
            <button
              key={dateStr}
              onClick={() => !isDisabled && onToggleDate(dateStr)}
              disabled={isDisabled}
              className={cn(
                "h-12 sm:h-14 w-full rounded-xl sm:rounded-2xl flex flex-col items-center justify-center relative transition-all duration-200 border border-transparent",
                !isCurrentMonth && "opacity-40",
                isWeekend && "bg-slate-50 text-slate-300 cursor-not-allowed",
                !isWeekend && isToday(day) && !isSelected && !leave && "bg-slate-100 font-bold text-primary border-slate-200",
                !isWeekend && isSelected && "bg-primary text-white font-bold shadow-md shadow-primary/25 ring-2 ring-primary ring-offset-2 scale-95",
                !isWeekend && !isSelected && !leave && "hover:bg-slate-50 hover:border-slate-200 text-slate-700",
                !isWeekend && leave && !isSelected && getLeaveColorClass(leave.status),
                !isWeekend && leave && leave.status !== 'rejected' && "cursor-not-allowed"
              )}
            >
              <span className="z-10">{format(day, 'd')}</span>
            </button>
          );
        })}
      </div>
      
      <div className="mt-8 flex flex-wrap gap-4 items-center justify-center text-sm text-slate-500 bg-slate-50 py-3 rounded-xl">
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-emerald-400"></div> Accepté</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-orange-400"></div> En attente</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-indigo-400"></div> Proposé</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-primary"></div> Sélectionné</div>
      </div>
    </div>
  );
}
