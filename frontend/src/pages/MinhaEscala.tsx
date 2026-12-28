
import {
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin
} from 'lucide-react';

import WeekPicker from '../components/WeekPicker';
import DayCell from '../components/DayCell';
import Legend from '../components/Legend';

import {
  weekDays,
  getShift,
  initials,
  localDateKey,
  DAY_NAMES,
  LONG_DAY_NAMES,
  statusClass
} from '../domain/schedule';

import type {
  Employee,
  Overrides
} from '../domain/schedule';

import {
  attendanceKey,
  resolveAttendanceStatus,
  attendancePresentation
} from '../domain/attendance';

import type {
  AttendanceRecords
} from '../domain/attendance';

type MinhaEscalaProps = {
  user: Employee;
  start: Date;
  setStart: (value: Date) => void;
  overrides: Overrides;
  confirmed: boolean;
  onAcknowledge: () => void;
  records: AttendanceRecords;
};

export default function MinhaEscala({
  user,
  start,
  setStart,
  overrides,
  confirmed,
  onAcknowledge,
  records
}: MinhaEscalaProps) {

  const ownShifts = weekDays(start).map(
    date => getShift(user, date, overrides)
  );

  const workDays = ownShifts.filter(
    shift => shift.status === 'Trabalho'
  ).length;

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Minha escala</h1>
          <p>
            Olá, {user.name.split(' ')[0]}!
            Consulte os seus horários de trabalho.
          </p>
        </div>
      </div>

      <WeekPicker start={start} setStart={setStart} />

      <section className="own-card">

        <div className="own-card-header">
          <div className="avatar own-avatar">
            {initials(user.name)}
          </div>

          <div>
            <h2>{user.name}</h2>
            <p>{user.position} · {user.location}</p>
          </div>
        </div>

        <div className="own-summary">
          <div>
            <CalendarCheck2 size={19} />
            <span>
              <strong>{workDays}</strong> dias de trabalho
            </span>
          </div>

          <div>
            <CalendarDays size={19} />
            <span>
              <strong>{7 - workDays}</strong> dias sem jornada prevista
            </span>
          </div>
        </div>

        <div className="week-grid own-week-grid">
          {weekDays(start).map((date, i) => (
            <DayCell
              key={localDateKey(date)}
              date={date}
              idx={i}
              shift={ownShifts[i]}
              attendance={records[attendanceKey(user.id, date)]}
              large
            />
          ))}
        </div>

        <Legend />

      </section>

      <section className="day-details">
        <h2>Detalhamento da semana</h2>

        {weekDays(start).map((date, i) => {

          const shift = ownShifts[i];
          const presence = attendancePresentation(
            resolveAttendanceStatus(
              shift,
              date,
              records[attendanceKey(user.id, date)]
            )
          );

          return (
            <article
              className="detail-row"
              key={localDateKey(date)}
            >
              <div className="date-square">
                <small>{DAY_NAMES[i]}</small>
                <strong>{date.getDate()}</strong>
              </div>

              <div className="detail-info">
                <strong>{LONG_DAY_NAMES[i]}</strong>

                {shift.status === 'Trabalho' ? (
                  <span>
                    <Clock3 size={15} />

                    {shift.start} – {shift.end}

                    <span className="detail-location">
                      <MapPin size={14} />
                      {shift.location}
                    </span>
                  </span>
                ) : (
                  <span>Sem horário programado</span>
                )}
              </div>

              <span
                className={
                  'status-pill ' +
                  (shift.status === 'Trabalho'
                    ? presence.className
                    : statusClass(shift.status))
                }
              >
                {shift.status === 'Trabalho'
                  ? presence.label
                  : shift.status}
              </span>
            </article>
          );
        })}
      </section>

      {user.role === 'I' && (
        <section className="confirm-card">
          <div>
            <h3>
              {confirmed
                ? 'Ciência registrada'
                : 'Confirmação da escala'}
            </h3>

            <p>
              {confirmed
                ? 'Você já confirmou a ciência desta versão da escala.'
                : 'Confirme que você visualizou os horários desta semana.'}
            </p>
          </div>

          <button
            className="button primary"
            disabled={confirmed}
            onClick={onAcknowledge}
          >
            <CheckCircle2 size={18} />
            {confirmed ? 'Confirmado' : 'Confirmar ciência'}
          </button>
        </section>
      )}
    </>
  );
}
