
import { CalendarCheck2 } from 'lucide-react';

export default function Brand({ light = false }: { light?: boolean }) {
  return (
    <div className={'brand' + (light ? ' brand-light' : '')}>
      <div className="brand-icon">
        <CalendarCheck2 size={23} strokeWidth={2.3} />
      </div>
      <div>
        <strong>ITON<span>.</span></strong>
        <small>ESCALAS</small>
      </div>
    </div>
  );
}
