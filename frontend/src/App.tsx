import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, CalendarCheck2, Check, ChevronLeft, ChevronRight, Clock3, Eye, EyeOff, LogOut, MapPin, Menu, Pencil, Search, ShieldCheck, UserRound, UsersRound, X, CheckCircle2 } from 'lucide-react';
import { addDays, canManage, DAY_NAMES, LONG_DAY_NAMES, DEMO_ACCOUNTS, DEMO_PASSWORD, demoLogin, EMPLOYEES, getShift, initials, localDateKey, roleName, searchEmployees, shiftKey, STATUSES, statusClass, validateShift, weekDays, weekLabel, weekStart } from './domain/schedule';
import type { Employee, Overrides, Shift, Status } from './domain/schedule';
import Brand from './components/Brand';
import Login from './pages/Login';
import WeekPicker from './components/WeekPicker';
import Legend from './components/Legend';
import DayCell from './components/DayCell';
import EmployeeCard from './components/EmployeeCard';
import Funcionarios from './pages/Funcionarios';
import MinhaEscala from './pages/MinhaEscala';
import EditarEscala from './components/EditarEscala';

const STORAGE = 'iton-alpha-0.1-overrides';
const CONFIRMATIONS = 'iton-alpha-0.1-confirmations';
function readStorage<T,>(key:string,fallback:T):T { try { const v=localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback; } catch {return fallback;} }
function writeStorage(key:string,value:unknown) { try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch {return false;} }
type Page = 'mine' | 'employees';

export default function App() {
  const [user,setUser]=useState<Employee|null>(null);
  const [page,setPage]=useState<Page>('mine');
  const [start,setStart]=useState(()=>weekStart(new Date()));
  const [query,setQuery]=useState('');
  const [applied,setApplied]=useState('');
  const [overrides,setOverrides]=useState<Overrides>(()=>readStorage(STORAGE,{}));
  const [confirmations,setConfirmations]=useState<Record<string,string>>(()=>readStorage(CONFIRMATIONS,{}));
  const [editing,setEditing]=useState<Employee|null>(null);
  const [toast,setToast]=useState('');
  const [mobileNav,setMobileNav]=useState(false);
  useEffect(()=>{if(!toast)return;const timeout=setTimeout(()=>setToast(''),4000);return()=>clearTimeout(timeout);},[toast]);
  function onLogin(u:Employee) {setUser(u);setPage(canManage(u.role)?'employees':'mine');setStart(weekStart(new Date()));setQuery('');setApplied('');setToast('');}
  function navigate(p:Page){if(p==='employees'&&(!user||!canManage(user.role)))return;setPage(p);setStart(weekStart(new Date()));setMobileNav(false);setQuery('');setApplied('');}
  function logout(){setUser(null);setEditing(null);setMobileNav(false);setToast('');}
  function save(shifts:Shift[]) {
    if(!editing||!user||!canManage(user.role))return;
    const next={...overrides};
    weekDays(start).forEach((d,i)=>next[shiftKey(editing.id,d)]=shifts[i]);
    setOverrides(next);
    const persisted=writeStorage(STORAGE,next);
    const confirmationKey=editing.id+'|'+localDateKey(start);
    if(confirmations[confirmationKey]) {const updated={...confirmations};delete updated[confirmationKey];setConfirmations(updated);writeStorage(CONFIRMATIONS,updated);}
    setEditing(null);setToast(persisted?'Escala salva com sucesso.':'Escala atualizada nesta sessão. O navegador não permitiu salvar localmente.');
  }
  if(!user)return <Login onLogin={onLogin}/>;
  const admin=canManage(user.role);
  const confirmKey=user.id+'|'+localDateKey(start);
  function acknowledge() {if(!user)return;const next={...confirmations,[confirmKey]:new Date().toISOString()};setConfirmations(next);const persisted=writeStorage(CONFIRMATIONS,next);setToast(persisted?'Ciência da escala registrada.':'Ciência registrada apenas nesta sessão.');}
  return <div className="app-shell">
    {mobileNav&&<button className="nav-overlay" onClick={()=>setMobileNav(false)} aria-label="Fechar menu"/>}
    <aside className={'sidebar'+(mobileNav?' mobile-open':'')}>
      <Brand light/>
      <nav aria-label="Menu principal"><button className={'nav-link'+(page==='mine'?' active':'')} onClick={()=>navigate('mine')}><CalendarDays size={19}/> Minha escala</button>{admin&&<button className={'nav-link'+(page==='employees'?' active':'')} onClick={()=>navigate('employees')}><UsersRound size={19}/> Funcionários</button>}</nav>
      <div className="sidebar-bottom"><div className="account-summary"><div className="avatar dark-avatar">{initials(user.name)}</div><div><strong>{user.name}</strong><span>Nível {user.role} · {roleName(user.role)}</span></div></div><button className="nav-link signout" onClick={logout}><LogOut size={18}/> Sair</button><div className="sidebar-version">Alpha 0.1 · Demonstração</div></div>
    </aside>
    <main className="main-shell"><header className="topbar"><div className="topbar-left"><button className="icon-btn mobile-menu" aria-label="Abrir menu" onClick={()=>setMobileNav(true)}><Menu size={24}/></button><span className="topbar-breadcrumb">Escalas <ChevronRight size={15}/> <strong>{page==='employees'?'Funcionários':'Minha escala'}</strong></span></div><div className="topbar-profile"><span className="level-chip">Nível {user.role}</span><span className="topbar-name">{user.name}</span><div className="avatar compact-avatar">{initials(user.name)}</div></div></header>
    <div className="content">
      
{page === 'employees' && admin ? (
  <Funcionarios
    start={start}
    setStart={setStart}
    query={query}
    setQuery={setQuery}
    applied={applied}
    setApplied={setApplied}
    overrides={overrides}
    onEdit={setEditing}
  />
) : (
  <MinhaEscala
    user={user}
    start={start}
    setStart={setStart}
    overrides={overrides}
    confirmed={!!confirmations[confirmKey]}
    onAcknowledge={acknowledge}
  />
)}

      <footer>ITON Escalas · Alpha 0.1 · Dados fictícios</footer>
    </div></main>
    
    {editing && admin && (
      <EditarEscala
        employee={editing}
        start={start}
        overrides={overrides}
        onClose={() => setEditing(null)}
        onSave={save}
      />
    )}

    {toast&&<div className="toast" role="status"><CheckCircle2 size={20}/><span>{toast}</span><button className="icon-btn" onClick={()=>setToast('')} aria-label="Fechar mensagem"><X size={16}/></button></div>}
  </div>;
}
