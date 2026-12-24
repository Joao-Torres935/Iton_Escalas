import {
  LONG_DAY_NAMES,
  DAY_NAMES,
  localDateKey,
  statusClass
} from '../domain/schedule';

import type { Shift } from '../domain/schedule';

export default function DayCell({date,idx,shift,large=false}:{date:Date;idx:number;shift:Shift;large?:boolean}) {
  const today = localDateKey(new Date())===localDateKey(date);
  return <div className={'day-cell '+statusClass(shift.status)+(today?' current-day':'')+(large?' large-day':'')} aria-label={`${LONG_DAY_NAMES[idx]}, ${date.toLocaleDateString('pt-BR')}: ${shift.status}${shift.status==='Trabalho'?`, ${shift.start} a ${shift.end}, ${shift.location}`:''}`}>
     <span className="day-name">{DAY_NAMES[idx]}</span><strong className="day-number">{date.getDate()}</strong>
     {shift.status==='Trabalho'?<><span className="shift-time">{shift.start}</span><span className="shift-time">{shift.end}</span>{large&&<span className="day-location">{shift.location}</span>}</>:<span className="day-status">{shift.status}</span>}
  </div>;
}