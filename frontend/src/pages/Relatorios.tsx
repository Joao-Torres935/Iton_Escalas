
import { useState, useEffect, useRef } from 'react';
import type { FormEvent } from 'react';

import { FileText } from 'lucide-react';

import DatePicker from 'react-datepicker';
import { ptBR } from 'date-fns/locale';

import {
  weekStart,
  addDays
} from '../domain/schedule';

import type {
  Employee,
  Overrides
} from '../domain/schedule';

import {
  getReportUnits,
  getReportEmployees,
  validateReportFilters
} from '../domain/report';

import type {
  ReportPeriod,
  ReportFilters,
  ReportFormat
} from '../domain/report';

type PeriodOption = 'week' | 'month' | 'custom';

type RelatoriosProps = {
  user: Employee;
  overrides: Overrides;
  onGenerate: (
    filters: ReportFilters,
    format: ReportFormat
  ) => Promise<boolean>;
};

export default function Relatorios({
  user,
  overrides,
  onGenerate
}: RelatoriosProps) {

  const [periodOption, setPeriodOption] =
    useState<PeriodOption>('week');

  const [customStart, setCustomStart] =
    useState<Date | null>(null);

  const [customEnd, setCustomEnd] =
    useState<Date | null>(null);

  const [selectedUnits, setSelectedUnits] =
    useState<string[]>([]);

  const [selectedEmployees, setSelectedEmployees] =
    useState<string[]>([]);

  const [format, setFormat] =
    useState<ReportFormat>('Excel');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const selectAllRef = useRef<HTMLInputElement>(null);

  const now = new Date();

  const period: ReportPeriod | null =
    periodOption === 'week'

      ? {
          start: weekStart(now),
          end: addDays(weekStart(now), 6)
        }

      : periodOption === 'month'

        ? {
            start: new Date(
              now.getFullYear(),
              now.getMonth(),
              1
            ),
            end: new Date(
              now.getFullYear(),
              now.getMonth() + 1,
              0
            )
          }

        : customStart && customEnd

          ? {
              start: customStart,
              end: customEnd
            }

          : null;

  const availableUnits = period
    ? getReportUnits(user, period, overrides)
    : [];

  const availableEmployees = period
    ? getReportEmployees(
        user,
        period,
        selectedUnits,
        overrides
      )
    : [];

  const allSelected =
    availableEmployees.length > 0 &&
    availableEmployees.every(employee =>
      selectedEmployees.includes(employee.id)
    );

  const someSelected =
    availableEmployees.some(employee =>
      selectedEmployees.includes(employee.id)
    );

  useEffect(() => {

    if (selectAllRef.current) {

      selectAllRef.current.indeterminate =
        someSelected && !allSelected;

    }

  }, [someSelected, allSelected]);

  function resetSelection() {
    setSelectedUnits([]);
    setSelectedEmployees([]);
    setError('');
  }

  function changePeriod(value: PeriodOption) {
    setPeriodOption(value);
    resetSelection();
  }

  function changeUnits(next: string[]) {

    setSelectedUnits(next);
    setError('');

    if (!period) {
      setSelectedEmployees([]);
      return;
    }

    const employees = getReportEmployees(
      user,
      period,
      next,
      overrides
    );

    const allowedIds = new Set(
      employees.map(employee => employee.id)
    );

    setSelectedEmployees(previous =>
      previous.filter(id => allowedIds.has(id))
    );
  }

  function toggleUnit(unit: string) {

    const next = selectedUnits.includes(unit)

      ? selectedUnits.filter(item => item !== unit)

      : [...selectedUnits, unit];

    changeUnits(next);
  }

  function toggleEmployee(id: string) {

    setSelectedEmployees(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );

    setError('');
  }

  function toggleAllEmployees() {

    setSelectedEmployees(
      allSelected
        ? []
        : availableEmployees.map(employee => employee.id)
    );

    setError('');
  }

  async function generate(e: FormEvent) {

    e.preventDefault();

    if (!period) {
      setError('Selecione um período.');
      return;
    }

    const filters: ReportFilters = {
      period,
      units: selectedUnits,
      employeeIds: selectedEmployees
    };

    const problem = validateReportFilters(
      user,
      filters,
      overrides
    );

    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    setError('');

    try {

      const success = await onGenerate(filters, format);

      if (!success) {
        setError('Não foi possível gerar o relatório.');
      }

    } catch {

      setError('Não foi possível gerar o relatório.');

    } finally {

      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Relatórios de presença</h1>
          <p>
            Selecione o período, as unidades e os funcionários.
          </p>
        </div>
      </div>

      <section className="report-card">

        <form
          className="report-form"
          onSubmit={generate}
        >

          <div className="report-section">

            <h3>Período do relatório</h3>

            <div className="report-options">

              <label>
                <input
                  type="radio"
                  name="report-period"
                  checked={periodOption === 'week'}
                  onChange={() => changePeriod('week')}
                />
                Semana atual
              </label>

              <label>
                <input
                  type="radio"
                  name="report-period"
                  checked={periodOption === 'month'}
                  onChange={() => changePeriod('month')}
                />
                Mês atual
              </label>

              <label>
                <input
                  type="radio"
                  name="report-period"
                  checked={periodOption === 'custom'}
                  onChange={() => changePeriod('custom')}
                />
                Período personalizado
              </label>

            </div>

            {periodOption === 'custom' && (
              <div className="report-date-grid">

                <div>
                  <label>Data inicial</label>

                  <DatePicker
                    selected={customStart}
                    onChange={(value: Date | null) => {
                      setCustomStart(value);
                      resetSelection();
                    }}
                    dateFormat="dd/MM/yyyy"
                    locale={ptBR}
                    placeholderText="dd/mm/aaaa"
                  />
                </div>

                <div>
                  <label>Data final</label>

                  <DatePicker
                    selected={customEnd}
                    onChange={(value: Date | null) => {
                      setCustomEnd(value);
                      resetSelection();
                    }}
                    minDate={customStart || undefined}
                    dateFormat="dd/MM/yyyy"
                    locale={ptBR}
                    placeholderText="dd/mm/aaaa"
                  />
                </div>

              </div>
            )}

            {period && (
              <p className="report-period-summary">
                {period.start.toLocaleDateString('pt-BR')}
                {' a '}
                {period.end.toLocaleDateString('pt-BR')}
              </p>
            )}

          </div>

          <div className="report-section">

            <h3>Unidades de trabalho</h3>

            {availableUnits.length === 0 && (
              <p className="report-empty">
                Nenhuma unidade disponível para este período.
              </p>
            )}

            <div className="report-options">

              {availableUnits.map(unit => (

                <label key={unit}>
                  <input
                    type="checkbox"
                    checked={selectedUnits.includes(unit)}
                    onChange={() => toggleUnit(unit)}
                  />

                  {unit}
                </label>

              ))}

            </div>

          </div>

          <div className="report-section">

            <div className="report-employee-heading">

              <h3>Funcionários</h3>

              <span>
                {selectedEmployees.length} de {
                  availableEmployees.length
                } selecionados
              </span>

            </div>

            <div className="report-options">

              <label className="report-select-all">

                <input
                  ref={selectAllRef}
                  type="checkbox"
                  checked={allSelected}
                  disabled={availableEmployees.length === 0}
                  onChange={toggleAllEmployees}
                />

                <strong>Marcar todos</strong>

              </label>

              {availableEmployees.length === 0 && (
                <p className="report-empty">
                  Selecione uma ou mais unidades de trabalho.
                </p>
              )}

              {availableEmployees.map(employee => (

                <label
                  className="report-employee-option"
                  key={employee.id}
                >

                  <input
                    type="checkbox"
                    checked={
                      selectedEmployees.includes(employee.id)
                    }
                    onChange={() =>
                      toggleEmployee(employee.id)
                    }
                  />

                  <div>
                    <strong>{employee.name}</strong>

                    <small>{employee.position}</small>
                  </div>

                </label>

              ))}

            </div>

          </div>

          <div className="report-section">

            <h3>Formato do relatório</h3>

            <div className="report-options">

              <label>
                <input
                  type="radio"
                  name="report-format"
                  checked={format === 'Excel'}
                  onChange={() => setFormat('Excel')}
                />
                Excel
              </label>

              <label>
                <input
                  type="radio"
                  name="report-format"
                  checked={format === 'PDF'}
                  onChange={() => setFormat('PDF')}
                />
                PDF
              </label>

            </div>

          </div>

          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          <button
            className="button primary"
            type="submit"
            disabled={
              busy ||
              !period ||
              selectedUnits.length === 0 ||
              selectedEmployees.length === 0
            }
          >
            <FileText size={18} />
            {busy ? 'Gerando relatório...' : 'Gerar relatório'}
          </button>

        </form>

      </section>
    </>
  );
}
