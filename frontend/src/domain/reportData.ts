import {
  getShift,
  localDateKey
} from './schedule.ts';

import type {
  Employee,
  Overrides
} from './schedule.ts';

import {
  attendanceKey,
  resolveAttendanceStatus
} from './attendance.ts';

import type {
  AttendanceRecords,
  AttendanceDisplayStatus
} from './attendance.ts';

import {
  mergeJustificationAttendance
} from './justification.ts';

import type {
  JustificationRecords
} from './justification.ts';

import {
  reportDates,
  getReportUnits,
  getReportEmployees
} from './report.ts';

import type {
  ReportFilters
} from './report.ts';


export type ReportDetail = {
  employeeId: string;
  employeeName: string;
  position: string;
  unit: string;
  date: string;
  plannedStart: string;
  plannedEnd: string;
  status: AttendanceDisplayStatus;
  absenceStart: string;
  absenceEnd: string;
  justification: string;
  hasAttachment: boolean;
  attachmentId?: string;
};


export type ReportEmployeeSummary = {
  employeeId: string;
  employeeName: string;
  position: string;
  units: string[];

  plannedDays: number;
  presentDays: number;
  presumedPresenceDays: number;
  justifiedAbsenceDays: number;
  unjustifiedAbsenceDays: number;
  medicalCertificateDays: number;
  pendingDays: number;
  upcomingDays: number;
};


export type ReportData = {
  generatedAt: string;
  requestedBy: string;
  requestedByEmail: string;

  periodStart: string;
  periodEnd: string;

  units: string[];

  summary: ReportEmployeeSummary[];
  details: ReportDetail[];
};


export function buildReportData(
  actor: Employee,
  filters: ReportFilters,
  overrides: Overrides,
  attendanceRecords: AttendanceRecords,
  justifications: JustificationRecords,
  now = new Date()
): ReportData {

  if (actor.role !== 'II' && actor.role !== 'III') {
    throw new Error(
      'Usuário sem permissão para gerar relatórios.'
    );
  }

  const dates = reportDates(filters.period);

  if (!dates.length) {
    throw new Error('Período inválido.');
  }

  if (!filters.units.length) {
    throw new Error('Selecione pelo menos uma unidade.');
  }

  if (!filters.employeeIds.length) {
    throw new Error('Selecione pelo menos um funcionário.');
  }

  const availableUnits = getReportUnits(
    actor,
    filters.period,
    overrides
  );

  const selectedUnits = [...new Set(filters.units)];

  if (
    selectedUnits.some(
      unit => !availableUnits.includes(unit)
    )
  ) {
    throw new Error('Uma das unidades selecionadas é inválida.');
  }

  const availableEmployees = getReportEmployees(
    actor,
    filters.period,
    selectedUnits,
    overrides
  );

  const selectedIds = [...new Set(filters.employeeIds)];

  if (
    selectedIds.some(
      id => !availableEmployees.some(
        employee => employee.id === id
      )
    )
  ) {
    throw new Error(
      'Você não possui permissão para gerar o relatório de um ou mais funcionários.'
    );
  }

  const employees = availableEmployees.filter(
    employee => selectedIds.includes(employee.id)
  );

  const effectiveRecords = mergeJustificationAttendance(
    attendanceRecords,
    justifications
  );

  const summary: ReportEmployeeSummary[] = [];
  const details: ReportDetail[] = [];

  for (const employee of employees) {

    const employeeSummary: ReportEmployeeSummary = {
      employeeId: employee.id,
      employeeName: employee.name,
      position: employee.position,
      units: [],

      plannedDays: 0,
      presentDays: 0,
      presumedPresenceDays: 0,
      justifiedAbsenceDays: 0,
      unjustifiedAbsenceDays: 0,
      medicalCertificateDays: 0,
      pendingDays: 0,
      upcomingDays: 0
    };

    const employeeUnits = new Set<string>();

    for (const date of dates) {

      const shift = getShift(
        employee,
        date,
        overrides
      );

      if (shift.status !== 'Trabalho') {
        continue;
      }

      const unit = shift.location.trim();

      if (!selectedUnits.includes(unit)) {
        continue;
      }

      employeeUnits.add(unit);

      const key = attendanceKey(employee.id, date);

      const record = effectiveRecords[key];

      const justification = justifications[key];

      const status = resolveAttendanceStatus(
        shift,
        date,
        record,
        now
      );

      employeeSummary.plannedDays++;

      switch (status) {

        case 'Presença':
          employeeSummary.presentDays++;
          break;

        case 'Presença presumida':
          employeeSummary.presumedPresenceDays++;
          break;

        case 'Falta justificada':
          employeeSummary.justifiedAbsenceDays++;
          break;

        case 'Falta injustificada':
          employeeSummary.unjustifiedAbsenceDays++;
          break;

        case 'Atestado médico':
          employeeSummary.medicalCertificateDays++;
          break;

        case 'Pendente de análise':
          employeeSummary.pendingDays++;
          break;

        case 'Jornada prevista':
          employeeSummary.upcomingDays++;
          break;
      }

      details.push({
        employeeId: employee.id,
        employeeName: employee.name,
        position: employee.position,
        unit,
        date: localDateKey(date),

        plannedStart: shift.start,
        plannedEnd: shift.end,

        status,

        absenceStart: justification?.startTime ?? '',
        absenceEnd: justification?.endTime ?? '',

        justification:
          status === 'Falta justificada'
            ? justification?.text ?? ''
            : '',

        hasAttachment:
          status === 'Atestado médico' &&
          Boolean(justification?.attachment),

        attachmentId:
          status === 'Atestado médico'
            ? justification?.attachment?.id
            : undefined
      });

    }

    employeeSummary.units = [...employeeUnits].sort(
      (a, b) => a.localeCompare(b, 'pt-BR')
    );

    summary.push(employeeSummary);

  }

  return {
    generatedAt: now.toISOString(),

    requestedBy: actor.name,
    requestedByEmail: actor.email,

    periodStart: localDateKey(dates[0]),
    periodEnd: localDateKey(dates[dates.length - 1]),

    units: selectedUnits,

    summary,
    details
  };
}