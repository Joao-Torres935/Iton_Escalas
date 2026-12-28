export type Role = 'I' | 'II' | 'III';
export type Status = 'Trabalho' | 'Folga' | 'Feriado' | 'Férias' | 'Ausência' | 'Atestado';
export type Employee = { id: string; name: string; position: string; location: string; role: Role; email: string };
export type Shift = { status: Status; start: string; end: string; location: string };
export type Overrides = Record<string, Shift>;
export const STATUSES: Status[] = ['Trabalho', 'Folga', 'Feriado', 'Férias', 'Ausência', 'Atestado'];
export const DAY_NAMES = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
export const LONG_DAY_NAMES = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];
const staff = [
  ['Carlos Almeida','Eletricista','Unidade A'],['Lucas Santos','Mecânico','Unidade A'],
  ['Rafael Oliveira','Ajudante','Unidade B'],['Pedro Silva','Eletricista','Unidade B'],
  ['Bruno Costa','Mecânico','Unidade A'],['André Ferreira','Eletricista','Unidade C'],
  ['João Pereira','Ajudante','Unidade A'],['Marcos Lima','Soldador','Unidade C'],
  ['Felipe Rodrigues','Mecânico','Unidade B'],['Gabriel Souza','Eletricista','Unidade A'],
  ['Paulo Ribeiro','Montador','Unidade C'],['Daniel Martins','Ajudante','Unidade B'],
  ['Leandro Gomes','Eletricista','Unidade B'],['Tiago Carvalho','Mecânico','Unidade A'],
  ['Renato Barbosa','Técnico de manutenção','Unidade C'],['Amanda Rocha','Técnica de segurança','Unidade A'],
  ['Juliana Mendes','Auxiliar administrativa','Escritório'],['Eduardo Alves','Eletricista','Unidade B'],
  ['Gustavo Melo','Ajudante','Unidade C'],['Vinícius Nunes','Montador','Unidade A'],
  ['Diego Ramos','Soldador','Unidade B'],['Fernando Lopes','Mecânico','Unidade C'],
  ['Patrícia Dias','Técnica de manutenção','Unidade B'],['Marcelo Pinto','Eletricista','Unidade A'],
  ['Rodrigo Castro','Ajudante','Unidade C'],
];
export const EMPLOYEES: Employee[] = staff.map(([name,position,location],i)=>({id:'emp-'+(i+1), name, position, location, role:'I', email: i===0?'funcionario@iton.test':`colaborador${i+1}@iton.test`}));
export const ADMIN: Employee = {id:'rh',name:'Administrador RH',position:'Gestão de escalas',location:'Escritório',role:'II',email:'rh@iton.test'};
export const DIRECTOR: Employee = {id:'diretoria',name:'Diretoria ITON',position:'Diretoria',location:'Escritório',role:'III',email:'diretoria@iton.test'};
export const DEMO_ACCOUNTS = [EMPLOYEES[0], ADMIN, DIRECTOR];
export const DEMO_PASSWORD = 'iton123';
export const canManage = (role: Role) => role === 'II' || role === 'III';
export const roleName = (role: Role) => role === 'I' ? 'Funcionário' : role === 'II' ? 'Administrador' : 'Diretoria';
export function demoLogin(email:string,password:string):Employee|undefined {
  return password === DEMO_PASSWORD ? DEMO_ACCOUNTS.find(u=>u.email.toLowerCase()===email.trim().toLowerCase()) : undefined;
}
export const addDays = (date: Date, n: number) => { const d=new Date(date); d.setDate(d.getDate()+n); return d; };
export function weekStart(date:Date) { const d=new Date(date); d.setHours(12,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d; }
export function localDateKey(d:Date) { return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); }
export function weekDays(start:Date) { return Array.from({length:7},(_,i)=>addDays(start,i)); }
const months = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
export function weekLabel(start:Date) {
  const end=addDays(start,6);
  if(start.getFullYear()!==end.getFullYear()) return `${start.getDate()} de ${months[start.getMonth()]} de ${start.getFullYear()} a ${end.getDate()} de ${months[end.getMonth()]} de ${end.getFullYear()}`;
  if(start.getMonth()!==end.getMonth()) return `${start.getDate()} de ${months[start.getMonth()]} a ${end.getDate()} de ${months[end.getMonth()]} de ${end.getFullYear()}`;
  return `${start.getDate()} a ${end.getDate()} de ${months[end.getMonth()]} de ${end.getFullYear()}`;
}
export const shiftKey = (employeeId:string,date:Date)=>employeeId+'|'+localDateKey(date);
export function defaultShift(employee:Employee,date:Date):Shift {
  const mmdd=localDateKey(date).slice(5);
  const status:Status = ['12-25','01-01'].includes(mmdd) ? 'Feriado' : [0,6].includes(date.getDay()) ? 'Folga' : 'Trabalho';
  const early=employee.id==='emp-6'||employee.id==='emp-12'||employee.id==='emp-21';
  return {status,start:status==='Trabalho'?(early?'07:00':'08:00'):'',end:status==='Trabalho'?(early?'16:00':'17:00'):'',location:status==='Trabalho'?employee.location:''};
}
export const getShift = (employee:Employee,date:Date,overrides:Overrides) => overrides[shiftKey(employee.id,date)] ?? defaultShift(employee,date);
export function statusClass(status:Status) {
  return ({Trabalho:'work',Folga:'off',Feriado:'holiday','Férias':'vacation','Ausência':'absence',Atestado:'medical'})[status];
}
export function normalizeSearch(v:string) { return v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' '); }
export function searchEmployees(query:string) {
  const q=normalizeSearch(query);
  return EMPLOYEES.filter(e=>normalizeSearch(e.name).includes(q));
}
export function validateShift(shift:Shift):string|undefined {
  if(shift.status==='Trabalho' && (!/^([01]\d|2[0-3]):[0-5]\d$/.test(shift.start)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(shift.end))) return 'Informe os horários de entrada e saída no formato HH:MM (24 horas).';
  if(shift.status==='Trabalho' && shift.start===shift.end) return 'Entrada e saída não podem ser iguais.';
  if(shift.status==='Trabalho' && !shift.location.trim()) return 'Informe o local de trabalho.';
  return undefined;
}
export const initials = (name:string)=>name.split(' ').filter(Boolean).slice(0,2).map(v=>v[0]).join('');

export function canEditScheduleWeek(
  start: Date,
  now: Date = new Date()
): boolean {
  return (
    localDateKey(weekStart(start)) >=
    localDateKey(weekStart(now))
  );
}