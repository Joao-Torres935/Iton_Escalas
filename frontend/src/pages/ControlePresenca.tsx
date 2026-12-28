
import { useState } from 'react';

import { ClipboardCheck } from 'lucide-react';

import {
  EMPLOYEES,
  addDays,
  localDateKey,
  getShift
} from '../domain/schedule';

import type {
  Employee,
  Overrides
} from '../domain/schedule';

import {
  ATTENDANCE_STATUSES,
  attendanceKey,
  attendanceDeadline,
  canEditAttendance,
  resolveAttendanceStatus
} from '../domain/attendance';

import type {
  AttendanceRecords,
  AttendanceStatus
} from '../domain/attendance';

import DatePicker from 'react-datepicker';
import { ptBR } from 'date-fns/locale';

type ControlePresencaProps = {
  user: Employee;
  overrides: Overrides;
  records: AttendanceRecords;
  onRegister: (
    employee: Employee,
    date: Date,
    status: AttendanceStatus,
    reason: string
  ) => void;
};

export default function ControlePresenca({
  user,
  overrides,
  records,
  onRegister
}: ControlePresencaProps) {

  const [employeeId, setEmployeeId] = useState('');

  const [selectedDate, setSelectedDate] = useState('');

  const [status, setStatus] =
    useState<AttendanceStatus>('Falta injustificada');

  const [reason, setReason] = useState('');

  const employee = EMPLOYEES.find(
    item => item.id === employeeId
  );

  const date = selectedDate
    ? new Date(selectedDate + 'T12:00:00')
    : null;

  const shift = employee && date
    ? getShift(employee, date, overrides)
    : null;

  const record = employee && date
    ? records[attendanceKey(employee.id, date)]
    : undefined;

  const allowed = !!(
    employee &&
    date &&
    shift &&
    canEditAttendance(user, employee, date, shift)
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Controle de presença</h1>
          <p>
            Registre presenças, faltas e atestados dos funcionários.
          </p>
        </div>
      </div>

      <section className="attendance-card">

        <form
          className="attendance-form"
          onSubmit={e => {
            e.preventDefault();

            if (!employee || !date || !allowed) return;

            onRegister(employee, date, status, reason);
            setReason('');
          }}
        >

          <label>
            Funcionário
            <select
              value={employeeId}
              onChange={e => setEmployeeId(e.target.value)}
              required
            >
              <option value="">
                Selecione um funcionário
              </option>

              {[...EMPLOYEES]
                .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
                .map(item => (
                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.name} — {item.position}
                  </option>
                ))}
            </select>
          </label>

          
          <label>
            Data da ocorrência

            <DatePicker
                selected={date}
                onChange={(value: Date | null) => setSelectedDate(value ? localDateKey(value) : '')}
                dateFormat="dd/MM/yyyy"
                locale={ptBR}
                placeholderText="dd/mm/aaaa"
                maxDate={addDays(new Date(), -1)}
                disabled={!employee}
                filterDate={value =>
                !!employee &&
                canEditAttendance(
                    user,
                    employee,
                    value,
                    getShift(employee, value, overrides)
                )
                }
                required
            />
          </label>


          {employee && date && shift && (
            <div className="attendance-summary">

              <strong>{employee.name}</strong>

              <p>Unidade: {shift.location || 'Não aplicável'}</p>

              <p>Escala planejada: {shift.status}</p>

              {shift.status === 'Trabalho' && (
                <p>
                  Horário: {shift.start} às {shift.end}
                </p>
              )}

              <p>
                Registro atual: {
                  resolveAttendanceStatus(
                    shift,
                    date,
                    record
                  )
                }
              </p>

              <p>
                Prazo para alteração: {
                  attendanceDeadline(date)
                    .toLocaleDateString('pt-BR')
                } às 23h59
              </p>

            </div>
          )}

          {employee && date && !allowed && (
            <div className="error-message">
              Não é possível alterar o registro desta data.
              Verifique a escala planejada e o prazo de alteração.
            </div>
          )}

          <label>
            Tipo de ocorrência

            <select
              value={status}
              onChange={e =>
                setStatus(e.target.value as AttendanceStatus)
              }
            >
              {ATTENDANCE_STATUSES
                .filter(item => item !== 'Presença')
                .map(item => (
                    <option key={item} value={item}>
                    {item === 'Falta injustificada'
                        ? 'Falta não justificada'
                        : item}
                    </option>
                ))}
            </select>
          </label>

          <label>
            Observações (opcional)

            <textarea
              rows={4}
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Informações complementares..."
            />
          </label>

          <button
            className="button primary"
            type="submit"
            disabled={!allowed}
          >
          <ClipboardCheck size={18} />
            {status === 'Atestado médico'
            ? 'Registrar atestado'
            : 'Registrar falta'}
          </button>

        </form>

      </section>
    </>
  );
}
