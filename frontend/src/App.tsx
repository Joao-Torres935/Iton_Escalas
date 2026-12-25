
import { useEffect, useState } from 'react';

import { CheckCircle2, X } from 'lucide-react';

import Login from './pages/Login';
import Funcionarios from './pages/Funcionarios';
import MinhaEscala from './pages/MinhaEscala';

import EditarEscala from './components/EditarEscala';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';

import {
  canManage,
  localDateKey,
  shiftKey,
  weekDays,
  weekStart
} from './domain/schedule';

import type {
  Employee,
  Overrides,
  Shift
} from './domain/schedule';

import type { Page } from './domain/navigation';


const STORAGE = 'iton-alpha-0.1-overrides';
const CONFIRMATIONS = 'iton-alpha-0.1-confirmations';
function readStorage<T,>(key:string,fallback:T):T { try { const v=localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback; } catch {return fallback;} }
function writeStorage(key:string,value:unknown) { try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch {return false;} }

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
    <Sidebar
  user={user}
  page={page}
  mobileNav={mobileNav}
  onNavigate={navigate}
  onCloseMenu={() => setMobileNav(false)}
  onLogout={logout}
/>
    <main className="main-shell"><Topbar
  user={user}
  page={page}
  onOpenMenu={() => setMobileNav(true)}
/>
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
