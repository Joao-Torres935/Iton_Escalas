import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, CalendarCheck2, Check, ChevronLeft, ChevronRight, Clock3, Eye, EyeOff, LogOut, MapPin, Menu, Pencil, Search, ShieldCheck, UserRound, UsersRound, X, CheckCircle2 } from 'lucide-react';
import { addDays, canManage, DAY_NAMES, LONG_DAY_NAMES, DEMO_ACCOUNTS, DEMO_PASSWORD, demoLogin, EMPLOYEES, getShift, initials, localDateKey, roleName, searchEmployees, shiftKey, STATUSES, statusClass, validateShift, weekDays, weekLabel, weekStart } from './schedule';
import type { Employee, Overrides, Shift, Status } from './schedule';

const STORAGE = 'iton-alpha-0.1-overrides';
const CONFIRMATIONS = 'iton-alpha-0.1-confirmations';
function readStorage<T,>(key:string,fallback:T):T { try { const v=localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback; } catch {return fallback;} }
function writeStorage(key:string,value:unknown) { try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch {return false;} }
type Page = 'mine' | 'employees';

function Brand({light=false}:{light?:boolean}) {
  return <div className={'brand'+(light?' brand-light':'')}><div className="brand-icon"><CalendarCheck2 size={23} strokeWidth={2.3}/></div><div><strong>ITON<span>.</span></strong><small>ESCALAS</small></div></div>;
}

function Login({onLogin}:{onLogin:(u:Employee)=>void}) {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [reveal,setReveal] = useState(false);
  const [error,setError] = useState('');
  function submit(e:FormEvent) {
    e.preventDefault();
    const u=demoLogin(email,password);
    if(!u){setError('Conta ou senha inválida. Selecione uma das contas demonstrativas abaixo.');return;}
    onLogin(u);
  }
  return <main className="login-layout">
    <section className="login-brand-panel">
      <Brand light/>
      <div className="login-intro">
        <div className="login-intro-icon"><CalendarDays size={32}/></div>
        <h1>Organize suas<br/>escalas de trabalho.</h1>
        <p>Um só lugar para consultar e gerenciar os horários da equipe ITON.</p>
        <div className="login-preview" aria-hidden="true">
          <div className="preview-top"><div className="preview-avatar">CA</div><div><strong>Carlos Almeida</strong><span>Eletricista</span></div><CheckCircle2 size={19}/></div>
          <div className="preview-grid">{DAY_NAMES.map((d,i)=><div key={d} className={i<5?'sample-work':'sample-off'}><b>{d}</b><span>{i<5?'08:00':'Folga'}</span>{i<5&&<span>17:00</span>}</div>)}</div>
        </div>
      </div>
      <div className="login-panel-footer"><ShieldCheck size={16}/> Sistema interno de escalas</div>
    </section>
    <section className="login-form-panel">
      <div className="mobile-brand"><Brand/></div>
      <div className="login-box">
        <div className="eyebrow">VERSÃO ALPHA 0.1</div>
        <h2>Bem-vindo!</h2><p className="muted">Entre para acessar sua área de escalas.</p>
        <form onSubmit={submit} className="login-form">
          <label htmlFor="email">E-mail corporativo</label>
          <input id="email" type="email" value={email} onChange={e=>{setEmail(e.target.value);setError('')}} placeholder="nome@empresa.com.br" required autoComplete="off"/>
          <label htmlFor="password">Senha</label>
          <div className="password-field"><input id="password" type={reveal?'text':'password'} value={password} onChange={e=>{setPassword(e.target.value);setError('')}} placeholder="Digite sua senha" required autoComplete="off"/><button type="button" className="icon-btn" aria-label={reveal?'Ocultar senha':'Mostrar senha'} onClick={()=>setReveal(!reveal)}>{reveal?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
          {error&&<div className="error-message" role="alert">{error}</div>}
          <button className="button primary login-submit" type="submit">Entrar <ArrowRight size={17}/></button>
        </form>
        <div className="demo-divider"><span>Contas demonstrativas</span></div>
        <p className="demo-hint">Escolha um perfil para preencher o login e testar o nível de acesso.</p>
        <div className="demo-accounts">{DEMO_ACCOUNTS.map(a=><button type="button" key={a.id} className={'demo-account'+(email===a.email?' selected':'')} onClick={()=>{setEmail(a.email);setPassword(DEMO_PASSWORD);setError('')}}><span className="demo-icon">{a.role==='I'?<UserRound size={19}/>:a.role==='II'?<UsersRound size={19}/>:<ShieldCheck size={19}/>}</span><span className="demo-account-text"><strong>Nível {a.role} — {roleName(a.role)}</strong><small>{a.email}</small></span>{email===a.email?<CheckCircle2 size={17} className="green-text"/>:<ChevronRight size={17} className="muted"/>}</button>)}</div>
        <p className="footnote">Ambiente de demonstração. Não utiliza credenciais reais.</p>
      </div>
    </section>
  </main>;
}
function WeekPicker({start,setStart}:{start:Date;setStart:(v:Date)=>void}) {
  const isCurrent = localDateKey(start)===localDateKey(weekStart(new Date()));
  return <div className="week-picker"><div className="week-label"><CalendarDays size={18}/><span>{weekLabel(start)}</span></div><div className="week-actions"><button className="icon-btn outlined" onClick={()=>setStart(addDays(start,-7))} aria-label="Semana anterior"><ChevronLeft size={20}/></button><button className="button neutral today-button" disabled={isCurrent} onClick={()=>setStart(weekStart(new Date()))}>Hoje</button><button className="icon-btn outlined" onClick={()=>setStart(addDays(start,7))} aria-label="Próxima semana"><ChevronRight size={20}/></button></div></div>;
}
function Legend() {
  return <div className="legend" aria-label="Legenda de situações">{STATUSES.map(s=><span key={s}><i className={'legend-dot '+statusClass(s)}/>{s}</span>)}</div>;
}
function DayCell({date,idx,shift,large=false}:{date:Date;idx:number;shift:Shift;large?:boolean}) {
  const today = localDateKey(new Date())===localDateKey(date);
  return <div className={'day-cell '+statusClass(shift.status)+(today?' current-day':'')+(large?' large-day':'')} aria-label={`${LONG_DAY_NAMES[idx]}, ${date.toLocaleDateString('pt-BR')}: ${shift.status}${shift.status==='Trabalho'?`, ${shift.start} a ${shift.end}, ${shift.location}`:''}`}>
     <span className="day-name">{DAY_NAMES[idx]}</span><strong className="day-number">{date.getDate()}</strong>
     {shift.status==='Trabalho'?<><span className="shift-time">{shift.start}</span><span className="shift-time">{shift.end}</span>{large&&<span className="day-location">{shift.location}</span>}</>:<span className="day-status">{shift.status}</span>}
  </div>;
}
function EmployeeCard({employee,start,overrides,onEdit}:{employee:Employee;start:Date;overrides:Overrides;onEdit:()=>void}) {
  return <article className="employee-card">
      <div className="employee-card-head"><div className="avatar">{initials(employee.name)}</div><div className="employee-identity"><h3>{employee.name}</h3><div>{employee.position} <span className="separator">·</span> {employee.location}</div></div><button className="button edit-button" onClick={onEdit} aria-label={'Editar escala de '+employee.name}><Pencil size={15}/><span>Editar escala</span></button></div>
      <div className="week-grid">{weekDays(start).map((date,i)=><DayCell key={localDateKey(date)} date={date} idx={i} shift={getShift(employee,date,overrides)}/>)}</div>
  </article>;
}
function Editor({employee,start,overrides,onClose,onSave}:{employee:Employee;start:Date;overrides:Overrides;onClose:()=>void;onSave:(shifts:Shift[])=>void}) {
  const dates=weekDays(start);
  const [draft,setDraft]=useState<Shift[]>(()=>dates.map(d=>({...getShift(employee,d,overrides)})));
  const [error,setError]=useState('');
  const dialogRef=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialogRef.current?.showModal();},[]);
  function timeInput(value:string){const digits=value.replace(/\D/g,'').slice(0,4); return digits.length>2?digits.slice(0,2)+':'+digits.slice(2):digits;}
  function update(i:number,changes:Partial<Shift>){setError('');setDraft(prev=>prev.map((s,j)=>i===j?{...s,...changes}:s));}
  function setStatus(i:number,status:Status){
    if(status==='Trabalho')update(i,{status,start:draft[i].start||'08:00',end:draft[i].end||'17:00',location:draft[i].location||employee.location});
    else update(i,{status,start:'',end:'',location:''});
  }
  function save(e:FormEvent){
    e.preventDefault();
    for(let i=0;i<7;i++){const problem=validateShift(draft[i]);if(problem){setError(LONG_DAY_NAMES[i]+': '+problem);return;}}
    onSave(draft);
  }
  return <dialog className="editor-dialog" ref={dialogRef} aria-labelledby="editor-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div className="editor-inner"><div className="editor-header"><div><h2 id="editor-title">Editar escala</h2><p>{employee.name} · {weekLabel(start)}</p></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={22}/></button></div>
    <form onSubmit={save}><div className="editor-scroll">
    {dates.map((date,i)=><div className="editor-day" key={localDateKey(date)}>
      <div className="editor-day-title"><span className={'editor-day-dot '+statusClass(draft[i].status)}/><strong>{LONG_DAY_NAMES[i]}</strong><span>{date.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</span></div>
      <div className="editor-fields"><label>Situação<select value={draft[i].status} onChange={e=>setStatus(i,e.target.value as Status)}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label><label>Entrada<input aria-label={'Entrada '+DAY_NAMES[i]} type="text" inputMode="numeric" placeholder="HH:MM" maxLength={5} value={draft[i].start} disabled={draft[i].status!=='Trabalho'} onChange={e=>update(i,{start:timeInput(e.target.value)})}/></label><label>Saída<input aria-label={'Saída '+DAY_NAMES[i]} type="text" inputMode="numeric" placeholder="HH:MM" maxLength={5} value={draft[i].end} disabled={draft[i].status!=='Trabalho'} onChange={e=>update(i,{end:timeInput(e.target.value)})}/></label><label className="location-field">Local de trabalho<input value={draft[i].location} disabled={draft[i].status!=='Trabalho'} onChange={e=>update(i,{location:e.target.value})}/></label></div>
    </div>)}
    {error&&<div className="error-message" role="alert">{error}</div>}
    </div><div className="editor-actions"><button type="button" className="button neutral" onClick={onClose}>Cancelar</button><button type="submit" className="button primary"><Check size={17}/> Salvar escala</button></div></form></div>
  </dialog>;
}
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
  const results=searchEmployees(applied);
  const confirmKey=user.id+'|'+localDateKey(start);
  function acknowledge() {if(!user)return;const next={...confirmations,[confirmKey]:new Date().toISOString()};setConfirmations(next);const persisted=writeStorage(CONFIRMATIONS,next);setToast(persisted?'Ciência da escala registrada.':'Ciência registrada apenas nesta sessão.');}
  const ownShifts=weekDays(start).map(d=>getShift(user,d,overrides));
  const workDays=ownShifts.filter(s=>s.status==='Trabalho').length;
  return <div className="app-shell">
    {mobileNav&&<button className="nav-overlay" onClick={()=>setMobileNav(false)} aria-label="Fechar menu"/>}
    <aside className={'sidebar'+(mobileNav?' mobile-open':'')}>
      <Brand light/>
      <nav aria-label="Menu principal"><button className={'nav-link'+(page==='mine'?' active':'')} onClick={()=>navigate('mine')}><CalendarDays size={19}/> Minha escala</button>{admin&&<button className={'nav-link'+(page==='employees'?' active':'')} onClick={()=>navigate('employees')}><UsersRound size={19}/> Funcionários</button>}</nav>
      <div className="sidebar-bottom"><div className="account-summary"><div className="avatar dark-avatar">{initials(user.name)}</div><div><strong>{user.name}</strong><span>Nível {user.role} · {roleName(user.role)}</span></div></div><button className="nav-link signout" onClick={logout}><LogOut size={18}/> Sair</button><div className="sidebar-version">Alpha 0.1 · Demonstração</div></div>
    </aside>
    <main className="main-shell"><header className="topbar"><div className="topbar-left"><button className="icon-btn mobile-menu" aria-label="Abrir menu" onClick={()=>setMobileNav(true)}><Menu size={24}/></button><span className="topbar-breadcrumb">Escalas <ChevronRight size={15}/> <strong>{page==='employees'?'Funcionários':'Minha escala'}</strong></span></div><div className="topbar-profile"><span className="level-chip">Nível {user.role}</span><span className="topbar-name">{user.name}</span><div className="avatar compact-avatar">{initials(user.name)}</div></div></header>
    <div className="content">
      {page==='employees'&&admin ? <>
        <div className="page-heading"><div><h1>Funcionários</h1><p>Consulte e edite as escalas semanais da equipe.</p></div></div>
        <WeekPicker start={start} setStart={setStart}/>
        <form className="search-form" onSubmit={e=>{e.preventDefault();setApplied(query);}}>
          <div className="search-field"><Search size={19}/><input aria-label="Pesquisar funcionário pelo nome" placeholder="Nome do funcionário" value={query} onChange={e=>setQuery(e.target.value)}/></div>
          <button className="button primary" type="submit"><Search size={17}/> Pesquisar</button>
          <button className="button neutral clear-button" type="button" aria-label="Limpar pesquisa" title="Limpar pesquisa" onClick={()=>{setQuery('');setApplied('');}}><X size={19}/></button>
        </form>
        <div className="results-bar"><span><strong>{results.length}</strong> {results.length===1?'funcionário':'funcionários'}{applied.trim()?' encontrados':' de Nível I'}</span><Legend/></div>
        <div className="employee-list">
          {results.map(employee=><EmployeeCard key={employee.id} employee={employee} start={start} overrides={overrides} onEdit={()=>setEditing(employee)}/>)}
          {results.length===0&&<div className="empty-state"><Search size={34}/><h3>Nenhum funcionário encontrado</h3><p>Confira o nome digitado e tente novamente.</p><button className="button neutral" onClick={()=>{setQuery('');setApplied('')}}>Limpar pesquisa</button></div>}
        </div>
      </> : <>
        <div className="page-heading"><div><h1>Minha escala</h1><p>Olá, {user.name.split(' ')[0]}! Consulte os seus horários de trabalho.</p></div></div>
        <WeekPicker start={start} setStart={setStart}/>
        <section className="own-card"><div className="own-card-header"><div className="avatar own-avatar">{initials(user.name)}</div><div><h2>{user.name}</h2><p>{user.position} · {user.location}</p></div></div><div className="own-summary"><div><CalendarCheck2 size={19}/><span><strong>{workDays}</strong> dias de trabalho</span></div><div><CalendarDays size={19}/><span><strong>{7-workDays}</strong> dias sem jornada prevista</span></div></div><div className="week-grid own-week-grid">{weekDays(start).map((date,i)=><DayCell key={localDateKey(date)} date={date} idx={i} shift={ownShifts[i]} large/>)}</div><Legend/></section>
        <section className="day-details"><h2>Detalhamento da semana</h2>{weekDays(start).map((d,i)=>{const s=ownShifts[i];return <article className="detail-row" key={localDateKey(d)}><div className="date-square"><small>{DAY_NAMES[i]}</small><strong>{d.getDate()}</strong></div><div className="detail-info"><strong>{LONG_DAY_NAMES[i]}</strong>{s.status==='Trabalho'?<span><Clock3 size={15}/>{s.start} – {s.end}<span className="detail-location"><MapPin size={14}/>{s.location}</span></span>:<span>Sem horário programado</span>}</div><span className={'status-pill '+statusClass(s.status)}>{s.status}</span></article>})}</section>
        {user.role==='I'&&<section className="confirm-card"><div><h3>{confirmations[confirmKey]?'Ciência registrada':'Confirmação da escala'}</h3><p>{confirmations[confirmKey]?'Você já confirmou a ciência desta versão da escala.':'Confirme que você visualizou os horários desta semana.'}</p></div><button className="button primary" disabled={!!confirmations[confirmKey]} onClick={acknowledge}><CheckCircle2 size={18}/>{confirmations[confirmKey]?'Confirmado':'Confirmar ciência'}</button></section>}
      </>}
      <footer>ITON Escalas · Alpha 0.1 · Dados fictícios</footer>
    </div></main>
    {editing&&admin&&<Editor employee={editing} start={start} overrides={overrides} onClose={()=>setEditing(null)} onSave={save}/>}
    {toast&&<div className="toast" role="status"><CheckCircle2 size={20}/><span>{toast}</span><button className="icon-btn" onClick={()=>setToast('')} aria-label="Fechar mensagem"><X size={16}/></button></div>}
  </div>;
}
