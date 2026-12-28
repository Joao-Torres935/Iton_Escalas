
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


export function attendancePresentation(
  status: AttendanceDisplayStatus
) {

  const presentations = {
    'Presença': {
      label: 'Presença',
      shortLabel: 'Presença',
      className: 'work',
      occurrence: false
    },

    'Presença presumida': {
      label: 'Presença presumida',
      shortLabel: 'Presença',
      className: 'work',
      occurrence: false
    },

    'Jornada prevista': {
      label: 'Jornada prevista',
      shortLabel: 'Trabalho',
      className: 'work',
      occurrence: false
    },

    'Falta injustificada': {
      label: 'Falta não justificada',
      shortLabel: 'Falta não justif.',
      className: 'absence',
      occurrence: true
    },

    'Falta justificada': {
      label: 'Falta justificada',
      shortLabel: 'Falta justif.',
      className: 'attendance-justified',
      occurrence: true
    },

    'Atestado médico': {
      label: 'Atestado médico',
      shortLabel: 'Atestado',
      className: 'attendance-medical',
      occurrence: true
    },

    'Pendente de análise': {
      label: 'Pendente de análise',
      shortLabel: 'Pendente',
      className: 'attendance-pending',
      occurrence: true
    },

    'Não aplicável': {
      label: 'Não aplicável',
      shortLabel: 'Não aplicável',
      className: 'off',
      occurrence: false
    }
  };

  return presentations[status];
}
