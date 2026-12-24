import { STATUSES, statusClass } from '../domain/schedule';

export default function Legend() {
  return <div className="legend" aria-label="Legenda de situações">{STATUSES.map(s=><span key={s}><i className={'legend-dot '+statusClass(s)}/>{s}</span>)}</div>;
}