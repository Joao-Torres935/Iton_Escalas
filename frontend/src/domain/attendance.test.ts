
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ADMIN,
  DIRECTOR,
  EMPLOYEES,
  defaultShift
} from './schedule.ts';

import {
  attendanceDeadline,
  canEditAttendance,
  resolveAttendanceStatus
} from './attendance.ts';

test('Somente administradores podem editar presença', () => {

  const employee = EMPLOYEES[0];
  const date = new Date(2027, 0, 4);
  const now = new Date(2027, 0, 6);
  const shift = defaultShift(employee, date);

  assert.equal(
    canEditAttendance(ADMIN, employee, date, shift, now),
    true
  );

  assert.equal(
    canEditAttendance(DIRECTOR, employee, date, shift, now),
    true
  );

  assert.equal(
    canEditAttendance(EMPLOYEES[1], employee, date, shift, now),
    false
  );
});

test('Prazo termina na terça-feira seguinte', () => {

  const date = new Date(2027, 0, 4);
  const deadline = attendanceDeadline(date);

  assert.equal(deadline.getDate(), 12);
  assert.equal(deadline.getHours(), 23);
  assert.equal(deadline.getMinutes(), 59);
});

test('Bloqueia alterações após o prazo', () => {

  const employee = EMPLOYEES[0];
  const date = new Date(2027, 0, 4);
  const now = new Date(2027, 0, 13);
  const shift = defaultShift(employee, date);

  assert.equal(
    canEditAttendance(ADMIN, employee, date, shift, now),
    false
  );
});

test('Jornada passada sem registro é presença presumida', () => {

  const employee = EMPLOYEES[0];
  const date = new Date(2027, 0, 4);
  const now = new Date(2027, 0, 6);
  const shift = defaultShift(employee, date);

  assert.equal(
    resolveAttendanceStatus(shift, date, undefined, now),
    'Presença presumida'
  );
});
