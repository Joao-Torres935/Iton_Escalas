
import {
  EMPLOYEES,
  ADMIN,
  addDays,
  localDateKey,
  getShift
} from './schedule.ts';

import type {
  Employee,
  Overrides
} from './schedule.ts';

export type ReportPeriod = {
  start: Date;
  end: Date;
};

export type ReportFilters = {
  period: ReportPeriod;
  units: string[];
  employeeIds: string[];
};

export const MAX_REPORT_DAYS = 366;

export function canViewEmployeeReport(
  actor: Employee,
  employee: Employee
): boolean {

  return (
    (actor.role === 'II' && employee.role === 'I') ||
    (
      actor.role === 'III' &&
      (employee.role === 'I' || employee.role === 'II')
    )
  );
}

export function reportDates(
  period: ReportPeriod
): Date[] {

  const first = new Date(period.start);
  const last = new Date(period.end);

  first.setHours(12, 0, 0, 0);
  last.setHours(12, 0, 0, 0);

  if (
    Number.isNaN(first.getTime()) ||
    Number.isNaN(last.getTime()) ||
    first > last
  ) {
    return [];
  }

  const dates: Date[] = [];

  for (
    let date = first;
    date <= last;
    date = addDays(date, 1)
  ) {

    if (dates.length >= MAX_REPORT_DAYS) {
      return [];
    }

    dates.push(date);
  }

  return dates;
}

export function getReportUnits(
  actor: Employee,
  period: ReportPeriod,
  overrides: Overrides
): string[] {

  const units = new Set<string>();

  const employees = [...EMPLOYEES, ADMIN]
    .filter(employee =>
      canViewEmployeeReport(actor, employee)
    );

  const dates = reportDates(period);

  for (const employee of employees) {

    for (const date of dates) {

      const shift = getShift(employee, date, overrides);

      if (
        shift.status === 'Trabalho' &&
        shift.location.trim()
      ) {
        units.add(shift.location.trim());
      }
    }
  }

  return [...units].sort(
    (a, b) => a.localeCompare(b, 'pt-BR')
  );
}

export function getReportEmployees(
  actor: Employee,
  period: ReportPeriod,
  units: string[],
  overrides: Overrides
): Employee[] {

  if (units.length === 0) {
    return [];
  }

  const selectedUnits = new Set(units);
  const dates = reportDates(period);

  return [...EMPLOYEES, ADMIN]

    .filter(employee =>
      canViewEmployeeReport(actor, employee)
    )

    .filter(employee =>
      dates.some(date => {

        const shift = getShift(
          employee,
          date,
          overrides
        );

        return (
          shift.status === 'Trabalho' &&
          selectedUnits.has(shift.location.trim())
        );
      })
    )

    .sort(
      (a, b) => a.name.localeCompare(b.name, 'pt-BR')
    );
}

export function validateReportFilters(
  actor: Employee,
  filters: ReportFilters,
  overrides: Overrides
): string | undefined {

  if (actor.role === 'I') {
    return 'Você não possui permissão para gerar relatórios.';
  }

  if (reportDates(filters.period).length === 0) {
    return 'Selecione um período válido de até 366 dias.';
  }

  if (filters.units.length === 0) {
    return 'Selecione pelo menos uma unidade de trabalho.';
  }

  if (filters.employeeIds.length === 0) {
    return 'Selecione pelo menos um funcionário.';
  }

  const availableEmployees = getReportEmployees(
    actor,
    filters.period,
    filters.units,
    overrides
  );

  const allowedIds = new Set(
    availableEmployees.map(employee => employee.id)
  );

  if (
    filters.employeeIds.some(id => !allowedIds.has(id))
  ) {
    return 'A seleção contém funcionários não autorizados ou fora dos filtros.';
  }

  return undefined;
}

export type ReportFormat = 'Excel' | 'PDF';