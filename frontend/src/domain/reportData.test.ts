import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  EMPLOYEES,
  ADMIN,
  DIRECTOR,
  shiftKey,
  localDateKey
} from './schedule.ts';

import type { Overrides } from './schedule.ts';

import { attendanceKey } from './attendance.ts';

import type {
  AttendanceRecords
} from './attendance.ts';

import type {
  JustificationRecords
} from './justification.ts';

import type { ReportFilters } from './report.ts';

import { buildReportData } from './reportData.ts';


const employee = EMPLOYEES[0];

const monday = new Date(2026, 11, 21, 12);
const tuesday = new Date(2026, 11, 22, 12);
const wednesday = new Date(2026, 11, 23, 12);

const now = new Date(2026, 11, 23, 12);

const overrides: Overrides = {
  [shiftKey(employee.id, monday)]: {
    status: 'Trabalho',
    start: '08:00',
    end: '17:00',
    location: 'Unidade Teste A'
  },

  [shiftKey(employee.id, tuesday)]: {
    status: 'Trabalho',
    start: '08:00',
    end: '17:00',
    location: 'Unidade Teste B'
  },

  [shiftKey(employee.id, wednesday)]: {
    status: 'Trabalho',
    start: '08:00',
    end: '17:00',
    location: 'Unidade Teste A'
  }
};


const filters: ReportFilters = {
  period: {
    start: monday,
    end: wednesday
  },

  units: [
    'Unidade Teste A',
    'Unidade Teste B'
  ],

  employeeIds: [employee.id]
};


test('Relatório contabiliza corretamente os registros de presença', () => {

  const records: AttendanceRecords = {
    [attendanceKey(employee.id, tuesday)]: {
      employeeId: employee.id,
      date: localDateKey(tuesday),
      status: 'Falta injustificada',
      markedBy: ADMIN.id,
      updatedAt: now.toISOString()
    }
  };

  const report = buildReportData(
    ADMIN,
    filters,
    overrides,
    records,
    {},
    now
  );

  assert.equal(report.summary.length, 1);
  assert.equal(report.details.length, 3);

  const summary = report.summary[0];

  assert.equal(summary.plannedDays, 3);
  assert.equal(summary.presumedPresenceDays, 1);
  assert.equal(summary.unjustifiedAbsenceDays, 1);
  assert.equal(summary.upcomingDays, 1);
});


test('Relatório considera somente as unidades selecionadas', () => {

  const report = buildReportData(
    ADMIN,
    {
      ...filters,
      units: ['Unidade Teste A']
    },
    overrides,
    {},
    {},
    now
  );

  assert.equal(report.details.length, 2);
  assert.equal(report.summary[0].plannedDays, 2);

  assert.ok(
    report.details.every(
      detail => detail.unit === 'Unidade Teste A'
    )
  );
});


test('Funcionário de Nível I não pode gerar relatórios', () => {

  assert.throws(() => {
    buildReportData(
      employee,
      filters,
      overrides,
      {},
      {},
      now
    );
  });
});


test('Nível II não pode gerar relatórios de funcionários do mesmo nível', () => {

  assert.throws(() => {
    buildReportData(
      ADMIN,
      {
        ...filters,
        employeeIds: [ADMIN.id]
      },
      overrides,
      {},
      {},
      now
    );
  });
});


test('Funcionários e unidades duplicados não duplicam registros', () => {

  const report = buildReportData(
    ADMIN,
    {
      ...filters,

      units: [
        'Unidade Teste A',
        'Unidade Teste A',
        'Unidade Teste B'
      ],

      employeeIds: [
        employee.id,
        employee.id
      ]
    },
    overrides,
    {},
    {},
    now
  );

  assert.equal(report.summary.length, 1);
  assert.equal(report.details.length, 3);
  assert.equal(report.units.length, 2);
});


test('Justificativas analisadas são consideradas no relatório', () => {

  const key = attendanceKey(employee.id, tuesday);

  const justifications: JustificationRecords = {
    [key]: {
      id: key,
      employeeId: employee.id,
      date: localDateKey(tuesday),

      startTime: '08:00',
      endTime: '12:00',

      text: 'Problema familiar.',

      status: 'Falta justificada',

      submittedAt: now.toISOString(),
      reviewedBy: DIRECTOR.id,
      reviewedAt: now.toISOString()
    }
  };

  const report = buildReportData(
    DIRECTOR,
    filters,
    overrides,
    {},
    justifications,
    now
  );

  assert.equal(
    report.summary[0].justifiedAbsenceDays,
    1
  );

  const detail = report.details.find(
    item => item.date === localDateKey(tuesday)
  );

  assert.equal(detail?.status, 'Falta justificada');
  assert.equal(detail?.justification, 'Problema familiar.');
  assert.equal(detail?.absenceStart, '08:00');
  assert.equal(detail?.absenceEnd, '12:00');
    const reportForAdmin = buildReportData(
    ADMIN,
    filters,
    overrides,
    {},
    justifications,
    now
  );

  const adminDetail = reportForAdmin.details.find(
    item => item.date === localDateKey(tuesday)
  );

  assert.equal(
    adminDetail?.justification,
    'Problema familiar.'
  );
});