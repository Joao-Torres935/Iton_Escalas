
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  EMPLOYEES,
  ADMIN,
  DIRECTOR,
  shiftKey
} from './schedule.ts';

import {
  canViewEmployeeReport,
  reportDates,
  getReportUnits,
  getReportEmployees,
  validateReportFilters
} from './report.ts';

const period = {
  start: new Date(2027, 0, 4),
  end: new Date(2027, 0, 10)
};

test('Verifica a hierarquia de acesso aos relatórios', () => {

  assert.equal(
    canViewEmployeeReport(ADMIN, EMPLOYEES[0]),
    true
  );

  assert.equal(
    canViewEmployeeReport(ADMIN, ADMIN),
    false
  );

  assert.equal(
    canViewEmployeeReport(DIRECTOR, ADMIN),
    true
  );

  assert.equal(
    canViewEmployeeReport(DIRECTOR, DIRECTOR),
    false
  );

  assert.equal(
    canViewEmployeeReport(EMPLOYEES[0], EMPLOYEES[1]),
    false
  );
});

test('Lista as datas do período selecionado', () => {

  assert.equal(reportDates(period).length, 7);

  assert.equal(
    reportDates({
      start: new Date(2027, 0, 10),
      end: new Date(2027, 0, 4)
    }).length,
    0
  );
});

test('Lista as unidades disponíveis', () => {

  const units = getReportUnits(ADMIN, period, {});

  assert.ok(units.includes('Unidade A'));
  assert.ok(units.includes('Unidade B'));

  assert.equal(
    getReportUnits(EMPLOYEES[0], period, {}).length,
    0
  );
});

test('Filtra funcionários por múltiplas unidades sem duplicação', () => {

  const employee = EMPLOYEES[0];

  const overrides = {
    [shiftKey(employee.id, new Date(2027, 0, 4))]: {
      status: 'Trabalho' as const,
      start: '08:00',
      end: '17:00',
      location: 'Unidade B'
    }
  };

  const employees = getReportEmployees(
    ADMIN,
    period,
    ['Unidade A', 'Unidade B'],
    overrides
  );

  assert.equal(
    employees.filter(item => item.id === employee.id).length,
    1
  );

  assert.ok(
    getReportEmployees(
      ADMIN,
      period,
      ['Unidade B'],
      overrides
    ).some(item => item.id === employee.id)
  );
});

test('Bloqueia relatórios de funcionários não autorizados', () => {

  assert.ok(
    validateReportFilters(
      ADMIN,
      {
        period,
        units: ['Escritório'],
        employeeIds: [ADMIN.id]
      },
      {}
    )
  );

  assert.equal(
    validateReportFilters(
      DIRECTOR,
      {
        period,
        units: ['Escritório'],
        employeeIds: [ADMIN.id]
      },
      {}
    ),
    undefined
  );
});
