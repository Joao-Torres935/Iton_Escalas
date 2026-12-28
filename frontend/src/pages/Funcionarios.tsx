
import { Search, X } from 'lucide-react';

import WeekPicker from '../components/WeekPicker';
import Legend from '../components/Legend';
import EmployeeCard from '../components/EmployeeCard';

import { searchEmployees } from '../domain/schedule';

import type {
  Employee,
  Overrides
} from '../domain/schedule';

import type { AttendanceRecords } from '../domain/attendance';

type FuncionariosProps = {
  start: Date;
  setStart: (value: Date) => void;
  query: string;
  setQuery: (value: string) => void;
  applied: string;
  setApplied: (value: string) => void;
  overrides: Overrides;
  onEdit: (employee: Employee) => void;
  records: AttendanceRecords;
};

export default function Funcionarios({
  start,
  setStart,
  query,
  setQuery,
  applied,
  setApplied,
  overrides,
  onEdit,
  records
}: FuncionariosProps) {

  const results = searchEmployees(applied);

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Funcionários</h1>
          <p>Consulte e edite as escalas semanais da equipe.</p>
        </div>
      </div>

      <WeekPicker start={start} setStart={setStart} />

      <form
        className="search-form"
        onSubmit={e => {
          e.preventDefault();
          setApplied(query);
        }}
      >
        <div className="search-field">
          <Search size={19} />
          <input
            aria-label="Pesquisar funcionário pelo nome"
            placeholder="Nome do funcionário"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        <button className="button primary" type="submit">
          <Search size={17} /> Pesquisar
        </button>

        <button
          className="button neutral clear-button"
          type="button"
          aria-label="Limpar pesquisa"
          title="Limpar pesquisa"
          onClick={() => {
            setQuery('');
            setApplied('');
          }}
        >
          <X size={19} />
        </button>
      </form>

      <div className="results-bar">
        <span>
          <strong>{results.length}</strong>
          {' '}
          {results.length === 1 ? 'funcionário' : 'funcionários'}
          {applied.trim() ? ' encontrados' : ' de Nível I'}
        </span>

        <Legend />
      </div>

      <div className="employee-list">
        {results.map(employee => (
          <EmployeeCard
            key={employee.id}
            employee={employee}
            start={start}
            overrides={overrides}
            records={records}
            onEdit={() => onEdit(employee)}
          />
        ))}

        {results.length === 0 && (
          <div className="empty-state">
            <Search size={34} />

            <h3>Nenhum funcionário encontrado</h3>

            <p>Confira o nome digitado e tente novamente.</p>

            <button
              className="button neutral"
              onClick={() => {
                setQuery('');
                setApplied('');
              }}
            >
              Limpar pesquisa
            </button>
          </div>
        )}
      </div>
    </>
  );
}

