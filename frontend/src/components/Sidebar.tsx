import {
  CalendarDays,
  UsersRound,
  LogOut,
  ClipboardCheck,
  FileText,
  ListChecks,
  FileSpreadsheet
} from 'lucide-react';

import Brand from './Brand';

import {
  canManage,
  initials,
  roleName,
  Employee
} from '../domain/schedule';

import type { Page } from '../domain/navigation';


type SidebarProps = {
  user: Employee;
  page: Page;
  mobileNav: boolean;
  onNavigate: (page: Page) => void;
  onCloseMenu: () => void;
  onLogout: () => void;
};

export default function Sidebar({
  user,
  page,
  mobileNav,
  onNavigate,
  onCloseMenu,
  onLogout
}: SidebarProps) {

  const admin = canManage(user.role);

  return (
    <>
      {mobileNav && (
        <button
          className="nav-overlay"
          onClick={onCloseMenu}
          aria-label="Fechar menu"
        />
      )}

      <aside className={'sidebar' + (mobileNav ? ' mobile-open' : '')}>

        <Brand light />

        <nav aria-label="Menu principal">

          <button
            className={'nav-link' + (page === 'mine' ? ' active' : '')}
            onClick={() => onNavigate('mine')}
          >
            <CalendarDays size={19} />
            Minha escala
          </button>

          
          {admin && (
            <>
              <button
                className={'nav-link' + (page === 'employees' ? ' active' : '')}
                onClick={() => onNavigate('employees')}
              >
                <UsersRound size={19} />
                Funcionários
              </button>

              <button
                className={'nav-link' + (page === 'attendance' ? ' active' : '')}
                onClick={() => onNavigate('attendance')}
              >
                <ClipboardCheck size={19} />
                Controle de presença
              </button>

              <button
                className={'nav-link' + (page === 'reports' ? ' active' : '')}
                onClick={() => onNavigate('reports')}
              >
                <FileSpreadsheet size={19} />
                Relatórios
              </button>
            </>
          )}
          
          {(user.role === 'I' || user.role === 'II') && (
            <button
              className={
                'nav-link' +
                (page === 'justification' ? ' active' : '')
              }
              onClick={() => onNavigate('justification')}
            >
              <FileText size={19} />
              Justificativas de faltas
            </button>
          )}

          {user.role === 'III' && (
            <button
              className={
                'nav-link' +
                (page === 'review' ? ' active' : '')
              }
              onClick={() => onNavigate('review')}
            >
              <ListChecks size={19} />
              Analisar justificativas
            </button>
          )}

        </nav>

        <div className="sidebar-bottom">

          <div className="account-summary">
            <div className="avatar dark-avatar">
              {initials(user.name)}
            </div>

            <div>
              <strong>{user.name}</strong>
              <span>
                Nível {user.role} · {roleName(user.role)}
              </span>
            </div>
          </div>

          <button
            className="nav-link signout"
            onClick={onLogout}
          >
            <LogOut size={18} />
            Sair
          </button>

          <div className="sidebar-version">
            Alpha 0.1 · Demonstração
          </div>

        </div>

      </aside>
    </>
  );
}
