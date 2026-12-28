import {
  addDays,
  localDateKey
} from './schedule.ts';

import type {
  Employee,
  Shift
} from './schedule.ts';

import type { AttendanceRecords } from './attendance.ts';

export const MAX_ATTACHMENT_SIZE = 5 * 1024 * 1024;

export const ALLOWED_ATTACHMENT_TYPES = [
  'image/jpeg',
  'image/png'
];

export type JustificationStatus =
  | 'Pendente de análise'
  | 'Falta justificada'
  | 'Falta injustificada'
  | 'Atestado médico';

export type JustificationAttachment = {
  id: string;
  name: string;
  mimeType: string;
  size: number;
};

export type JustificationRecord = {
  id: string;
  employeeId: string;
  date: string;

  startTime: string;
  endTime: string;

  text: string;
  attachment?: JustificationAttachment;

  status: JustificationStatus;

  submittedAt: string;

  reviewedBy?: string;
  reviewedAt?: string;
};

export type JustificationRecords = Record<
  string,
  JustificationRecord
>;

export function justificationDeadline(date: Date): Date {

  const deadline = addDays(date, 2);

  deadline.setHours(23, 59, 59, 999);

  return deadline;
}

export function canSubmitJustification(
  employee: Employee,
  date: Date,
  shift: Shift,
  now: Date = new Date()
): boolean {

  return (
    (employee.role === 'I' || employee.role === 'II') &&
    shift.status === 'Trabalho' &&
    localDateKey(date) <= localDateKey(now) &&
    now <= justificationDeadline(date)
  );
}

export function canReviewJustification(
  reviewer: Employee,
  employee: Employee
): boolean {

  return (
    reviewer.role === 'III' &&
    (employee.role === 'I' || employee.role === 'II')
  );
}

export function validateAttachment(
  mimeType: string,
  size: number
): string | undefined {

  if (!ALLOWED_ATTACHMENT_TYPES.includes(mimeType)) {
    return 'Somente imagens JPG e PNG são permitidas.';
  }

  if (size <= 0) {
    return 'O arquivo está vazio.';
  }

  if (size > MAX_ATTACHMENT_SIZE) {
    return 'O arquivo deve possuir no máximo 5 MB.';
  }

  return undefined;
}

export function validateAbsencePeriod(
  shift: Shift,
  date: Date,
  startTime: string,
  endTime: string,
  now: Date = new Date()
): string | undefined {

  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

  if (shift.status !== 'Trabalho') {
    return 'Não há jornada prevista nesta data.';
  }

  if (
    !timePattern.test(startTime) ||
    !timePattern.test(endTime)
  ) {
    return 'Informe horários válidos.';
  }

  if (startTime >= endTime) {
    return 'O horário inicial deve ser anterior ao final.';
  }

  if (
    startTime < shift.start ||
    endTime > shift.end
  ) {
    return 'O período deve estar dentro da jornada prevista.';
  }

  const absenceEnd = new Date(date);

  const [hours, minutes] =
    endTime.split(':').map(Number);

  absenceEnd.setHours(hours, minutes, 0, 0);

  if (absenceEnd > now) {
    return 'O período informado ainda não foi encerrado.';
  }

  return undefined;
}


export function mergeJustificationAttendance(
  attendanceRecords: AttendanceRecords,
  justifications: JustificationRecords
): AttendanceRecords {

  const merged = { ...attendanceRecords };

  for (const justification of Object.values(justifications)) {

    const key =
      justification.employeeId + '|' + justification.date;

    merged[key] = {
      employeeId: justification.employeeId,
      date: justification.date,
      status: justification.status,
      markedBy:
        justification.reviewedBy || justification.employeeId,
      updatedAt:
        justification.reviewedAt || justification.submittedAt,
      reason: justification.text || undefined
    };
  }

  return merged;
}

export type JustificationDecision = Exclude<
  JustificationStatus,
  'Pendente de análise'
>;