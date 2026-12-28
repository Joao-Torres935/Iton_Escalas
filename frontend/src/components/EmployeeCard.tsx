
import { Pencil } from 'lucide-react';

import {
  initials,
  weekDays,
  localDateKey,
  getShift
} from '../domain/schedule';

import type {
  Employee,
  Overrides
} from '../domain/schedule';

import { attendanceKey } from '../domain/attendance';

import type {
  AttendanceRecords
} from '../domain/attendance';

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
          onClick={onEdit}
          aria-label={'Editar escala de ' + employee.name}
        >
          <Pencil size={15} />
          <span>Editar escala</span>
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
