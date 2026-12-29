
import { Menu, ChevronRight } from 'lucide-react';

import { initials } from '../domain/schedule';

import type { Employee } from '../domain/schedule';
import type { Page } from '../domain/navigation';

type TopbarProps = {
  user: Employee;
  page: Page;
  onOpenMenu: () => void;
};

export default function Topbar({
  user,
  page,
  onOpenMenu
}: TopbarProps) {

  return (
    <header className="topbar">

      <div className="topbar-left">

        <button
          className="icon-btn mobile-menu"
          aria-label="Abrir menu"
          onClick={onOpenMenu}
        >
          <Menu size={24} />
        </button>

        <span className="topbar-breadcrumb">
          Escalas
          <ChevronRight size={15} />
          <strong>
            {page === 'employees'
                ? 'Funcionários'
                : page === 'attendance'
                  ? 'Controle de presença'
                  : page === 'justification'
                    ? 'Justificativas de faltas'
                    : page === 'review'
                      ? 'Analisar justificativas'
                      : page === 'reports'
                        ? 'Relatórios'
                        : 'Minha escala'}
          </strong>
        </span>

      </div>

      <div className="topbar-profile">

        <span className="level-chip">
          Nível {user.role}
        </span>

        <span className="topbar-name">
          {user.name}
        </span>

        <div className="avatar compact-avatar">
          {initials(user.name)}
        </div>

      </div>

    </header>
  );
}
