
import { useState, useRef, useEffect } from 'react';
import type { FormEvent } from 'react';

import { UploadCloud, FileImage, X } from 'lucide-react';

import DatePicker from 'react-datepicker';
import { ptBR } from 'date-fns/locale';

import { getShift } from '../domain/schedule';

import type {
  Employee,
  Overrides
} from '../domain/schedule';

import {
  canSubmitJustification,
  justificationDeadline,
  validateAttachment,
  validateAbsencePeriod
} from '../domain/justification';

type Period = 'full' | 'morning' | 'afternoon' | 'specific';

export type JustificationFormData = {
  date: Date;
  startTime: string;
  endTime: string;
  text: string;
  attachment: File | null;
};

type JustificarFaltaProps = {
  user: Employee;
  overrides: Overrides;
  onSubmit: (
    data: JustificationFormData
  ) => Promise<boolean>;
};

export default function JustificarFalta({
  user,
  overrides,
  onSubmit
}: JustificarFaltaProps) {

  const [date, setDate] = useState<Date | null>(null);
  const [period, setPeriod] = useState<Period>('full');

  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmEmpty, setConfirmEmpty] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const shift = date
    ? getShift(user, date, overrides)
    : null;

  const startTime =
    period === 'specific'
      ? customStart
      : period === 'afternoon' && shift
        ? (shift.start > '12:00' ? shift.start : '12:00')
        : shift?.start || '';

  const endTime =
    period === 'specific'
      ? customEnd
      : period === 'morning' && shift
        ? (shift.end < '12:00' ? shift.end : '12:00')
        : shift?.end || '';

  useEffect(() => {
    if (confirmEmpty && !dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, [confirmEmpty]);

  function changeDate(value: Date | null) {

    setDate(value);
    setPeriod('full');
    setError('');

    if (value) {
      const selectedShift = getShift(user, value, overrides);

      setCustomStart(selectedShift.start);
      setCustomEnd(selectedShift.end);
    }
  }

  function formatTime(value: string): string {

    const digits = value.replace(/\D/g, '').slice(0, 4);

    return digits.length > 2
      ? digits.slice(0, 2) + ':' + digits.slice(2)
      : digits;
  }

  function checkForm(): string | undefined {

    if (!date || !shift) {
      return 'Selecione a data da ausência.';
    }

    if (!canSubmitJustification(user, date, shift)) {
      return 'O prazo para justificar esta falta foi encerrado.';
    }

    return validateAbsencePeriod(
      shift,
      date,
      startTime,
      endTime
    );
  }

  async function send() {

    const problem = checkForm();

    if (problem || !date) {
      setError(problem || 'Selecione uma data.');
      return;
    }

    setBusy(true);
    setError('');

    try {

      const success = await onSubmit({
        date,
        startTime,
        endTime,
        text: text.trim(),
        attachment
      });

      if (success) {
        setDate(null);
        setPeriod('full');
        setCustomStart('');
        setCustomEnd('');
        setText('');
        setAttachment(null);

        if (fileRef.current) {
          fileRef.current.value = '';
        }
      } else {
        setError('Não foi possível enviar a justificativa.');
      }

    } catch {
      setError('Não foi possível enviar a justificativa.');
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e: FormEvent) {

    e.preventDefault();

    const problem = checkForm();

    if (problem) {
      setError(problem);
      return;
    }

    if (!text.trim() && !attachment) {
      setConfirmEmpty(true);
      return;
    }

    void send();
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Justificativas de faltas</h1>
          <p>
            Envie sua justificativa de ausência para análise.
          </p>
        </div>
      </div>

      <section className="attendance-card">

        <form
          className="attendance-form"
          onSubmit={handleSubmit}
        >

          <label>
            Data da falta

            <DatePicker
              selected={date}
              onChange={(value: Date | null) =>
                changeDate(value)
              }
              dateFormat="dd/MM/yyyy"
              locale={ptBR}
              placeholderText="dd/mm/aaaa"
              maxDate={new Date()}
              filterDate={(value: Date) =>
                canSubmitJustification(
                  user,
                  value,
                  getShift(user, value, overrides)
                )
              }
            />
          </label>

          {date && shift && (
            <div className="attendance-summary">
              <strong>Jornada planejada</strong>

              <p>{shift.start} às {shift.end}</p>

              <p>
                Prazo de justificativa: {
                  justificationDeadline(date)
                    .toLocaleDateString('pt-BR')
                } às 23h59
              </p>
            </div>
          )}

          <label>
            Período da ausência

            <select
              value={period}
              disabled={!date}
              onChange={e => {
                setPeriod(e.target.value as Period);
                setError('');
              }}
            >
              <option value="full">
                Jornada completa
              </option>

              <option
                value="morning"
                disabled={!shift || shift.start >= '12:00'}
              >
                Período da manhã
              </option>

              <option
                value="afternoon"
                disabled={!shift || shift.end <= '12:00'}
              >
                Período da tarde
              </option>

              <option value="specific">
                Horário específico
              </option>
            </select>
          </label>

          {period === 'specific' && (
            <div className="justification-time-grid">

              <label>
                Horário inicial
                <input
                  value={customStart}
                  inputMode="numeric"
                  placeholder="HH:MM"
                  maxLength={5}
                  onChange={e =>
                    setCustomStart(formatTime(e.target.value))
                  }
                />
              </label>

              <label>
                Horário final
                <input
                  value={customEnd}
                  inputMode="numeric"
                  placeholder="HH:MM"
                  maxLength={5}
                  onChange={e =>
                    setCustomEnd(formatTime(e.target.value))
                  }
                />
              </label>

            </div>
          )}

          <label>
            Justificativa (opcional)

            <textarea
              rows={5}
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Descreva o motivo da sua ausência..."
            />
          </label>

          <div className="justification-attachment">

            <strong>Atestado médico (opcional)</strong>

            <div className="attachment-box">

              {attachment ? (
                <FileImage size={32} />
              ) : (
                <UploadCloud size={32} />
              )}

              <span>
                {attachment
                  ? attachment.name
                  : 'Adicionar foto do atestado'}
              </span>

              <small>JPG ou PNG · Até 5 MB</small>

              <input
                ref={fileRef}
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={e => {

                  const file = e.target.files?.[0];

                  if (!file) return;

                  const problem = validateAttachment(
                    file.type,
                    file.size
                  );

                  if (problem) {
                    setError(problem);
                    setAttachment(null);
                    e.target.value = '';
                    return;
                  }

                  setAttachment(file);
                  setError('');
                }}
              />

              {attachment && (
                <button
                  className="button neutral"
                  type="button"
                  onClick={() => {
                    setAttachment(null);

                    if (fileRef.current) {
                      fileRef.current.value = '';
                    }
                  }}
                >
                  <X size={16} />
                  Remover foto
                </button>
              )}

            </div>
          </div>

          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          <button
            className="button primary"
            type="submit"
            disabled={busy || !date}
          >
            {busy ? 'Enviando...' : 'Justificar falta'}
          </button>

        </form>

      </section>

      {confirmEmpty && (
        <dialog
          ref={dialogRef}
          className="justification-dialog"
          onCancel={e => {
            e.preventDefault();
            setConfirmEmpty(false);
          }}
        >

          <h2>Certeza que quer enviar essa justificativa?</h2>

          <p>
            Nenhum campo foi preenchido e toda justificativa é analisada.
          </p>

          <div className="justification-dialog-actions">

            <button
              className="button neutral"
              onClick={() => setConfirmEmpty(false)}
            >
              Voltar
            </button>

            <button
              className="button primary"
              onClick={() => {
                setConfirmEmpty(false);
                void send();
              }}
            >
              Enviar mesmo assim
            </button>

          </div>

        </dialog>
      )}

    </>
  );
}
