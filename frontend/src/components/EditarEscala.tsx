
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import { X, Check } from 'lucide-react';

import {
  weekDays,
  getShift,
  validateShift,
  LONG_DAY_NAMES,
  weekLabel,
  localDateKey,
  statusClass,
  STATUSES,
  DAY_NAMES
} from '../domain/schedule';

import type {
  Employee,
  Overrides,
  Shift,
  Status
} from '../domain/schedule';

export default function Editor({employee,start,overrides,onClose,onSave}:{employee:Employee;start:Date;overrides:Overrides;onClose:()=>void;onSave:(shifts:Shift[])=>void}) {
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