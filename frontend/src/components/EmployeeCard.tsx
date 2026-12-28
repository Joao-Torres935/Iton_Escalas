
import { Pencil, LockKeyhole } from 'lucide-react';

import {
  initials,
  weekDays,
  localDateKey,
  getShift,
  canEditScheduleWeek
} from '../domain/schedule';

import type {
  Employee,
  Overrides
} from '../domain/schedule';

import { attendanceKey } from '../domain/attendance';
import type { AttendanceRecords } from '../domain/attendance';

import DayCell from './DayCell';

type EmployeeCardProps = {
  employee: Employee;
  start: Date;
  overrides: Overrides;
  records: AttendanceRecords;
  onEdit: () => void;
};

export default function EmployeeCard({
  employee,
  start,
  overrides,
  records,
  onEdit
}: EmployeeCardProps) {

  const editable = canEditScheduleWeek(start);

  return (
    <article className="employee-card">

      <div className="employee-card-head">

        <div className="avatar">
          {initials(employee.name)}
        </div>

        <div className="employee-identity">
          <h3>{employee.name}</h3>

          <div>
            {employee.position}
            <span className="separator"> · </span>
            {employee.location}
          </div>
        </div>

        <button
          className="button edit-button"
          onClick={editable ? onEdit : undefined}
          disabled={!editable}
          title={
            editable
              ? 'Editar escala'
              : 'Não é permitido editar escalas de semanas anteriores'
          }
          aria-label={
            editable
              ? 'Editar escala de ' + employee.name
              : 'Escala encerrada de ' + employee.name
          }
        >

          {editable ? (
            <Pencil size={15} />
          ) : (
            <LockKeyhole size={15} />
          )}

          <span>
            {editable ? 'Editar escala' : 'Escala encerrada'}
          </span>

        </button>

      </div>

      <div className="week-grid">

        {weekDays(start).map((date, i) => (

          <DayCell
            key={localDateKey(date)}
            date={date}
            idx={i}
            shift={getShift(employee, date, overrides)}
            attendance={
              records[attendanceKey(employee.id, date)]
            }
          />

        ))}

      </div>

    </article>
  );
}
