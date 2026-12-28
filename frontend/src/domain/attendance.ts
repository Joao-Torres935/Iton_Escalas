
import {
  addDays,
  weekStart,
  localDateKey,
  canManage
} from './schedule.ts';

import type {
  Employee,
  Shift
} from './schedule.ts';

export const ATTENDANCE_STATUSES = [
  'Presença',
  'Falta injustificada',
  'Falta justificada',
  'Atestado médico'
] as const;

export type AttendanceStatus =
  | typeof ATTENDANCE_STATUSES[number]
  | 'Pendente de análise';

export type AttendanceDisplayStatus =
  | AttendanceStatus
  | 'Presença presumida'
  | 'Jornada prevista'
  | 'Não aplicável';

export type AttendanceRecord = {
  employeeId: string;
  date: string;
  status: AttendanceStatus;
  markedBy: string;
  updatedAt: string;
  reason?: string;
};

export type AttendanceRecords = Record<
  string,
  AttendanceRecord
>;

export function attendanceKey(
  employeeId: string,
  date: Date
): string {
  return employeeId + '|' + localDateKey(date);
}

export function attendanceDeadline(date: Date): Date {

  const deadline = addDays(weekStart(date), 8);

  deadline.setHours(23, 59, 59, 999);

  return deadline;
}

export function canEditAttendance(
  actor: Employee,
  target: Employee,
  date: Date,
  shift: Shift,
  now: Date = new Date()
): boolean {

  return (
    canManage(actor.role) &&
    target.role === 'I' &&
    shift.status === 'Trabalho' &&
    localDateKey(date) < localDateKey(now) &&
    now <= attendanceDeadline(date)
  );
}

export function resolveAttendanceStatus(
  shift: Shift,
  date: Date,
  record?: AttendanceRecord,
  now: Date = new Date()
): AttendanceDisplayStatus {

  if (shift.status !== 'Trabalho') {
    return 'Não aplicável';
  }

  if (record) {
    return record.status;
  }

  if (localDateKey(date) < localDateKey(now)) {
    return 'Presença presumida';
  }

  return 'Jornada prevista';
}
