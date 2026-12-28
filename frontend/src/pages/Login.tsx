
import { useState } from 'react';
import type { FormEvent } from 'react';

import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  ShieldCheck,
  UserRound,
  UsersRound
} from 'lucide-react';

import {
  DAY_NAMES,
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
  roleName
} from '../domain/schedule';

import type { Employee } from '../domain/schedule';

import Brand from '../components/Brand';

import { useAuth } from '../contexts/AuthContext';

export default function Login({onLogin}:{onLogin:(u:Employee)=>void}) {
  const { signIn } = useAuth();
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [reveal,setReveal] = useState(false);
  const [error,setError] = useState('');
  function submit(e:FormEvent) {
    e.preventDefault();
    const u = signIn(email, password);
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