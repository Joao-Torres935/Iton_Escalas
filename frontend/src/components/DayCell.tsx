
import {
  LONG_DAY_NAMES,
  DAY_NAMES,
  localDateKey,
  statusClass
} from '../domain/schedule';

import type { Shift } from '../domain/schedule';

import {
  resolveAttendanceStatus,
  attendancePresentation
} from '../domain/attendance';

import type {
  AttendanceRecord
} from '../domain/attendance';

type DayCellProps = {
  date: Date;
  idx: number;
  shift: Shift;
  large?: boolean;
  attendance?: AttendanceRecord;
};

export default function DayCell({
  date,
  idx,
  shift,
  large = false,
  attendance
}: DayCellProps) {

  const today =
    localDateKey(new Date()) === localDateKey(date);

  const attendanceStatus = resolveAttendanceStatus(
    shift,
    date,
    attendance
  );

  const presentation = attendancePresentation(
    attendanceStatus
  );

  const dayClass = presentation.occurrence
    ? presentation.className
    : statusClass(shift.status);

  return (
    <div
      className={
        'day-cell ' +
        dayClass +
        (today ? ' current-day' : '') +
        (large ? ' large-day' : '')
      }
      title={
        presentation.occurrence
          ? presentation.label
          : shift.status
      }
    >

      <span className="day-name">
        {DAY_NAMES[idx]}
      </span>

      <strong className="day-number">
        {date.getDate()}
      </strong>

      {presentation.occurrence ? (

        <span className="day-status">
          {presentation.shortLabel}
        </span>

      ) : shift.status === 'Trabalho' ? (

        <>
          <span className="shift-time">
            {shift.start}
          </span>

          <span className="shift-time">
            {shift.end}
          </span>

          {large && (
            <span className="day-location">
              {shift.location}
            </span>
          )}
        </>

      ) : (

        <span className="day-status">
          {shift.status}
        </span>

      )}

    </div>
  );
}
