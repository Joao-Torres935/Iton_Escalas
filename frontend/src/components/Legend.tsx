
import {
  STATUSES,
  statusClass
} from '../domain/schedule';

import {
  attendancePresentation
} from '../domain/attendance';

import type {
  AttendanceDisplayStatus
} from '../domain/attendance';

const attendanceStatuses: AttendanceDisplayStatus[] = [
  'Presença',
  'Falta injustificada',
  'Falta justificada',
  'Atestado médico',
  'Pendente de análise'
];

export default function Legend() {

  return (
    <div className="calendar-legend">

      <div className="legend-group">

        <strong>Escala planejada:</strong>

        <div className="legend">
          {STATUSES.map(status => (
            <span key={status}>
              <i className={'legend-dot ' + statusClass(status)} />
              {status}
            </span>
          ))}
        </div>

      </div>

      <div className="legend-group">

        <strong>Registro de presença:</strong>

        <div className="legend">
          {attendanceStatuses.map(status => {

            const presentation =
              attendancePresentation(status);

            return (
              <span key={status}>
                <i
                  className={
                    'legend-dot ' + presentation.className
                  }
                />
                {presentation.label}
              </span>
            );

          })}
        </div>

      </div>

    </div>
  );
}
