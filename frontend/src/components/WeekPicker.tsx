import {
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

import {
  localDateKey,
  weekStart,
  weekLabel,
  addDays
} from '../domain/schedule';

export default function WeekPicker({start,setStart}:{start:Date;setStart:(v:Date)=>void}) {
  const isCurrent = localDateKey(start)===localDateKey(weekStart(new Date()));
  return <div className="week-picker"><div className="week-label"><CalendarDays size={18}/><span>{weekLabel(start)}</span></div><div className="week-actions"><button className="icon-btn outlined" onClick={()=>setStart(addDays(start,-7))} aria-label="Semana anterior"><ChevronLeft size={20}/></button><button className="button neutral today-button" disabled={isCurrent} onClick={()=>setStart(weekStart(new Date()))}>Hoje</button><button className="icon-btn outlined" onClick={()=>setStart(addDays(start,7))} aria-label="Próxima semana"><ChevronRight size={20}/></button></div></div>;
}