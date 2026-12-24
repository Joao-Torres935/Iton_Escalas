import test from 'node:test';
import assert from 'node:assert/strict';
import { canManage, demoLogin, EMPLOYEES, searchEmployees, getShift, shiftKey, validateShift, weekStart, weekDays, weekLabel, localDateKey } from './schedule.ts';
test('login demonstrativo e permissões',()=>{
 assert.equal(demoLogin('funcionario@iton.test','iton123')?.role,'I');
 assert.equal(demoLogin('RH@iton.test','iton123')?.role,'II');
 assert.equal(demoLogin('diretoria@iton.test','iton123')?.role,'III');
 assert.equal(demoLogin('rh@iton.test','errada'),undefined);
 assert.equal(canManage('I'),false);assert.equal(canManage('II'),true);assert.equal(canManage('III'),true);
});
test('pesquisa só retorna funcionários nível I, com normalização',()=>{
 assert.equal(searchEmployees('').length,25);
 assert.equal(searchEmployees('CARLOS').length,1);
 assert.equal(searchEmployees('vinicius')[0].name,'Vinícius Nunes');
 assert.equal(searchEmployees('diretoria').length,0);
 assert.equal(searchEmployees('inexistente').length,0);
});
test('semana começa na segunda inclusive em mudança de ano',()=>{
 const start=weekStart(new Date(2027,0,3));
 assert.equal(localDateKey(start),'2026-12-28');
 assert.equal(localDateKey(weekDays(start)[6]),'2027-01-03');
 assert.match(weekLabel(start),/2026.*2027/);
});
test('folga, feriado e edição individual por data',()=>{
 const emp=EMPLOYEES[0]; const date=new Date(2027,0,4);
 assert.equal(getShift(emp,date,{}).start,'08:00');
 assert.equal(getShift(emp,new Date(2027,0,1),{}).status,'Feriado');
 assert.equal(getShift(emp,new Date(2027,0,9),{}).status,'Folga');
 const shift={status:'Trabalho' as const,start:'09:00',end:'18:00',location:'Unidade B'};
 const changed={ [shiftKey(emp.id,date)]: shift };
 assert.deepEqual(getShift(emp,date,changed),shift);
 assert.notDeepEqual(getShift(EMPLOYEES[1],date,changed),shift);
 assert.equal(validateShift(shift),undefined);
 assert.ok(validateShift({...shift,end:''}));
});
