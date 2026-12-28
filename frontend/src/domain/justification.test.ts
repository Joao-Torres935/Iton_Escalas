
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ADMIN,
  DIRECTOR,
  EMPLOYEES,
  defaultShift
} from './schedule.ts';

import {
  MAX_ATTACHMENT_SIZE,
  justificationDeadline,
  canSubmitJustification,
  canReviewJustification,
  validateAttachment,
  validateAbsencePeriod
} from './justification.ts';

test('Prazo de justificativa é de dois dias corridos', () => {

  const date = new Date(2027, 0, 4);
  const deadline = justificationDeadline(date);

  assert.equal(deadline.getDate(), 6);
  assert.equal(deadline.getHours(), 23);
  assert.equal(deadline.getMinutes(), 59);
});

test('Permite envio dentro do prazo e bloqueia após o vencimento', () => {

  const employee = EMPLOYEES[0];
  const date = new Date(2027, 0, 4);
  const shift = defaultShift(employee, date);

  assert.equal(
    canSubmitJustification(
      employee,
      date,
      shift,
      new Date(2027, 0, 6, 23, 59)
    ),
    true
  );

  assert.equal(
    canSubmitJustification(
      employee,
      date,
      shift,
      new Date(2027, 0, 7)
    ),
    false
  );
});

test('Somente Níveis I e II podem enviar justificativas', () => {

  const date = new Date(2027, 0, 4);
  const now = new Date(2027, 0, 5);
  const employee = EMPLOYEES[0];

  assert.equal(
    canSubmitJustification(
      employee, date, defaultShift(employee, date), now
    ),
    true
  );

  assert.equal(
    canSubmitJustification(
      ADMIN, date, defaultShift(ADMIN, date), now
    ),
    true
  );

  assert.equal(
    canSubmitJustification(
      DIRECTOR, date, defaultShift(DIRECTOR, date), now
    ),
    false
  );
});

test('Somente Nível III pode analisar justificativas', () => {

  assert.equal(
    canReviewJustification(DIRECTOR, EMPLOYEES[0]),
    true
  );

  assert.equal(
    canReviewJustification(DIRECTOR, ADMIN),
    true
  );

  assert.equal(
    canReviewJustification(ADMIN, EMPLOYEES[0]),
    false
  );
});

test('Valida formato e tamanho dos anexos', () => {

  assert.equal(
    validateAttachment('image/jpeg', 1024),
    undefined
  );

  assert.equal(
    validateAttachment('image/png', MAX_ATTACHMENT_SIZE),
    undefined
  );

  assert.ok(
    validateAttachment('image/png', MAX_ATTACHMENT_SIZE + 1)
  );

  assert.ok(
    validateAttachment('application/exe', 1024)
  );
});

test('Valida o período da ausência', () => {

  const employee = EMPLOYEES[0];
  const date = new Date(2027, 0, 4);
  const shift = defaultShift(employee, date);
  const now = new Date(2027, 0, 5);

  assert.equal(
    validateAbsencePeriod(
      shift, date, '08:00', '12:00', now
    ),
    undefined
  );

  assert.ok(
    validateAbsencePeriod(
      shift, date, '06:00', '12:00', now
    )
  );

  assert.ok(
    validateAbsencePeriod(
      shift, date, '12:00', '08:00', now
    )
  );
});
