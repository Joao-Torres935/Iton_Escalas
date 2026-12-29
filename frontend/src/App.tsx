
import { useEffect, useState } from 'react';

import { CheckCircle2, CircleX, X } from 'lucide-react';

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

import {
  loadOverrides,
  saveOverrides,
  loadConfirmations,
  saveConfirmations
} from './services/scheduleStorage';

import type { Confirmations } from './services/scheduleStorage';

import { useAuth } from './contexts/AuthContext';

import ControlePresenca from './pages/ControlePresenca';

import { getShift } from './domain/schedule';

import {
  attendanceKey,
  canEditAttendance
} from './domain/attendance';

import type {
  AttendanceRecords,
  AttendanceStatus
} from './domain/attendance';

import {
  loadAttendanceRecords,
  saveAttendanceRecords
} from './services/attendanceStorage';

import { canEditScheduleWeek } from './domain/schedule';

import JustificarFalta from './pages/JustificarFalta';

import type {
  JustificationFormData
} from './pages/JustificarFalta';

import {
  canSubmitJustification,
  validateAbsencePeriod,
  validateAttachment
} from './domain/justification';

import type {
  JustificationRecord
} from './domain/justification';

import {
  addJustification
} from './services/justificationStorage';

import { mergeJustificationAttendance } from './domain/justification';

import type { JustificationRecords } from './domain/justification';

import { loadJustificationRecords } from './services/justificationStorage';


import AnalisarJustificativas
  from './pages/AnalisarJustificativas';

import { EMPLOYEES, ADMIN } from './domain/schedule';

import {
  canReviewJustification
} from './domain/justification';

import type {
  JustificationDecision
} from './domain/justification';

import {
  reviewStoredJustification
} from './services/justificationStorage';

import Relatorios from './pages/Relatorios';

import { buildReportData } from './domain/reportData';

import { exportReport } from './services/reportExport';

import type {
  ReportFilters,
  ReportFormat
} from './domain/report';


export default function App() {
  const { user, signOut } = useAuth();
  const [page,setPage]=useState<Page>('mine');
  const [start,setStart]=useState(()=>weekStart(new Date()));
  const [query,setQuery]=useState('');
  const [applied,setApplied]=useState('');
  const [overrides, setOverrides] = useState<Overrides>(loadOverrides);
  const [confirmations, setConfirmations] = useState<Confirmations>(loadConfirmations);
  const [editing,setEditing]=useState<Employee|null>(null);
  const [toast, setToastState] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);
  const [justifications, setJustifications] =
  useState<JustificationRecords>({});

  function setToast(
    message: string,
    type: 'success' | 'error' = 'success'
  ) {
    setToastState(
      message ? { message, type } : null
    );
  }
  const [mobileNav,setMobileNav]=useState(false);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecords>(loadAttendanceRecords);
  useEffect(()=>{if(!toast)return;const timeout=setTimeout(()=>setToast(''),4000);return()=>clearTimeout(timeout);},[toast]);

  useEffect(() => {

    let active = true;

    loadJustificationRecords()
      .then(records => {

        if (active) {
          setJustifications(previous => ({
            ...records,
            ...previous
          }));
        }
      })
      .catch(() => {

        if (active) {
          setToast(
            'Não foi possível carregar as justificativas.',
            'error'
          );
        }
      });

    return () => {
      active = false;
    };

  }, []);

  function onLogin(u: Employee) {
    setPage(canManage(u.role) ? 'employees' : 'mine');
    setStart(weekStart(new Date()));
    setQuery('');
    setApplied('');
    setToast('');
}  
  
  

function navigate(p: Page) {

  if (p === 'reports' &&(!user || !canManage(user.role))) {
  return;
  }

  if ((p === 'employees' || p === 'attendance') &&(!user || !canManage(user.role))) {
    return;
  }

  if (p === 'justification' &&(!user || user.role === 'III')) {
    return;
  }

  if (p === 'review' &&(!user || user.role !== 'III')) {
    return;
  }

  setPage(p);
  setStart(weekStart(new Date()));
  setMobileNav(false);
  setQuery('');
  setApplied('');
}



  function logout() {
    signOut();
    setEditing(null);
    setMobileNav(false);
    setToast('');
}
  
  function registerAttendance(
  employee: Employee,
  date: Date,
  status: AttendanceStatus,
  reason: string
){

  const shift = getShift(employee, date, overrides);

  if (
    !user ||
    !canEditAttendance(user, employee, date, shift)
  ) {
    setToast('Alteração não permitida.');
    return;
  }

  const key = attendanceKey(employee.id, date);

  if (justifications[key]) {

  setToast(
    'Esta data possui uma justificativa e deve ser tratada pelo Nível III.',
    'error'
  );

  return;
}

  const next: AttendanceRecords = {
    ...attendanceRecords,
    [key]: {
      employeeId: employee.id,
      date: localDateKey(date),
      status,
      markedBy: user.id,
      updatedAt: new Date().toISOString(),
      reason: reason.trim() || undefined
    }
  };

  setAttendanceRecords(next);

  const persisted = saveAttendanceRecords(next);

  setToast(
    persisted
      ? 'Ocorrência registrada com sucesso.'
      : 'Ocorrência registrada apenas nesta sessão.'
  );
}


  function save(shifts:Shift[]) {
    if(!editing||!user||!canManage(user.role))
      return;
    if (!canEditScheduleWeek(start)) {
      setEditing(null);
      setToast(
      'Não é permitido editar escalas de semanas anteriores.',
      'error'
      );
      return;
    }
    const next={...overrides};
    weekDays(start).forEach((d,i)=>next[shiftKey(editing.id,d)]=shifts[i]);
    setOverrides(next);
    const persisted=saveOverrides(next);
    const confirmationKey=editing.id+'|'+localDateKey(start);
    if(confirmations[confirmationKey]) {const updated={...confirmations};delete updated[confirmationKey];setConfirmations(updated);saveConfirmations(updated);}
    setEditing(null);setToast(persisted?'Escala salva com sucesso.':'Escala atualizada nesta sessão. O navegador não permitiu salvar localmente.');
  }


  async function submitJustification(
    data: JustificationFormData
  ): Promise<boolean> {

    if (!user) {
      return false;
    }

    const shift = getShift(
      user,
      data.date,
      overrides
    );

    if (!canSubmitJustification(user, data.date, shift)) {

      setToast(
        'Não é permitido justificar esta data.',
        'error'
      );

      return false;
    }

    const periodError = validateAbsencePeriod(
      shift,
      data.date,
      data.startTime,
      data.endTime
    );

    if (periodError) {
      setToast(periodError, 'error');
      return false;
    }

    if (data.attachment) {

      const attachmentError = validateAttachment(
        data.attachment.type,
        data.attachment.size
      );

      if (attachmentError) {
        setToast(attachmentError, 'error');
        return false;
      }
    }

    const dateKey = localDateKey(data.date);

    const id = user.id + '|' + dateKey;

    const record: JustificationRecord = {

      id,

      employeeId: user.id,

      date: dateKey,

      startTime: data.startTime,

      endTime: data.endTime,

      text: data.text,

      status: 'Pendente de análise',

      submittedAt: new Date().toISOString(),

      attachment: data.attachment
        ? {
            id: id + '|attachment',
            name: data.attachment.name,
            mimeType: data.attachment.type,
            size: data.attachment.size
          }
        : undefined
    };

    try {

      await addJustification(
        record,
        data.attachment
      );
      setJustifications(previous => ({
        ...previous,
        [record.id]: record
      }));
      

      setToast(
        'Justificativa enviada para análise.'
      );

      return true;

    } catch (error) {

      if (
        error instanceof DOMException &&
        error.name === 'ConstraintError'
      ) {

        setToast(
          'Já existe uma justificativa para esta data.',
          'error'
        );

      } else {

        setToast(
          'Não foi possível enviar a justificativa.',
          'error'
        );
      }

      return false;
    }}


  async function reviewJustification(
    id: string,
    decision: JustificationDecision
  ): Promise<boolean> {

    if (!user || user.role !== 'III') {
      return false;
    }

    const record = justifications[id];

    if (
      !record ||
      record.status !== 'Pendente de análise'
    ) {

      setToast(
        'A justificativa não está mais pendente.',
        'error'
      );

      return false;
    }

    const employee = [...EMPLOYEES, ADMIN].find(
      item => item.id === record.employeeId
    );

    if (
      !employee ||
      !canReviewJustification(user, employee)
    ) {

      setToast(
        'Você não possui permissão para analisar esta justificativa.',
        'error'
      );

      return false;
    }

    if (
      decision === 'Atestado médico' &&
      !record.attachment
    ) {

      setToast(
        'Não existe atestado anexado.',
        'error'
      );

      return false;
    }

    try {

      const updated = await reviewStoredJustification(
        id,
        decision,
        user.id
      );

      setJustifications(previous => ({
        ...previous,
        [updated.id]: updated
      }));

      setToast(
        'Justificativa analisada com sucesso.'
      );

      return true;

    } catch {

      setToast(
        'Não foi possível analisar a justificativa.',
        'error'
      );

      return false;
    }}

    async function generateReport(
  filters: ReportFilters,
  format: ReportFormat
): Promise<boolean> {

  if (!user || !canManage(user.role)) {

    setToast(
      'Você não possui permissão para gerar relatórios.',
      'error'
    );

    return false;
  }

  try {

    const data = buildReportData(
      user,
      filters,
      overrides,
      attendanceRecords,
      justifications
    );

    await exportReport(data, format);

    setToast(
      'Relatório gerado com sucesso.'
    );

    return true;

  } catch (error) {

    setToast(
      error instanceof Error
        ? error.message
        : 'Não foi possível gerar o relatório.',
      'error'
    );

    return false;

  }
}

  if(!user)return <Login onLogin={onLogin}/>;
  const admin=canManage(user.role);
  const effectiveAttendanceRecords =
  mergeJustificationAttendance(
    attendanceRecords,
    justifications
  );
  const confirmKey=user.id+'|'+localDateKey(start);
  function acknowledge() {if(!user)return;const next={...confirmations,[confirmKey]:new Date().toISOString()};setConfirmations(next);const persisted=saveConfirmations(next);setToast(persisted?'Ciência da escala registrada.':'Ciência registrada apenas nesta sessão.');}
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
      


{page === 'reports' && admin ? (
  <Relatorios
    user={user}
    overrides={overrides}
    onGenerate={generateReport}
  />
) : page === 'employees' && admin ? (
  <Funcionarios
    start={start}
    setStart={setStart}
    query={query}
    setQuery={setQuery}
    applied={applied}
    setApplied={setApplied}
    overrides={overrides}
    records={effectiveAttendanceRecords}
    onEdit={setEditing}
  />
) : page === 'attendance' && admin ? (
  <ControlePresenca
    user={user}
    overrides={overrides}
    records={effectiveAttendanceRecords}
    onRegister={registerAttendance}
  />
) : page === 'justification' && user.role !== 'III' ? (
  <JustificarFalta
    user={user}
    overrides={overrides}
    onSubmit={submitJustification}
  />
) : page === 'review' && user.role === 'III' ? (
  <AnalisarJustificativas
    user={user}
    records={justifications}
    onReview={reviewJustification}
  />
) : (
  <MinhaEscala
    user={user}
    start={start}
    setStart={setStart}
    overrides={overrides}
    confirmed={!!confirmations[confirmKey]}
    onAcknowledge={acknowledge}
    records={effectiveAttendanceRecords}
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


    {toast && (
      <div
        className={
          'toast' +
          (toast.type === 'error' ? ' toast-error' : '')
        }
        role={toast.type === 'error' ? 'alert' : 'status'}
      >

        {toast.type === 'error' ? (
          <CircleX size={20} />
        ) : (
          <CheckCircle2 size={20} />
        )}

        <span>{toast.message}</span>

        <button
          className="icon-btn"
          onClick={() => setToast('')}
          aria-label="Fechar mensagem"
        >
          <X size={16} />
        </button>

      </div>
    )}
  </div>;
}
