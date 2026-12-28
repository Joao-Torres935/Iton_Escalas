
import { useState, useEffect, useRef } from 'react';

import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  FileText,
  Check,
  X
} from 'lucide-react';

import {
  EMPLOYEES,
  ADMIN
} from '../domain/schedule';

import type { Employee } from '../domain/schedule';

import {
  canReviewJustification
} from '../domain/justification';

import type {
  JustificationRecords,
  JustificationRecord,
  JustificationDecision
} from '../domain/justification';

import JustificationAttachmentPreview
  from '../components/JustificationAttachmentPreview';

type Props = {
  user: Employee;
  records: JustificationRecords;
  onReview: (
    id: string,
    decision: JustificationDecision
  ) => Promise<boolean>;
};

export default function AnalisarJustificativas({
  user,
  records,
  onReview
}: Props) {

  const [openedEmployees, setOpenedEmployees] =
    useState<string[]>([]);

  const [openedJustifications, setOpenedJustifications] =
    useState<string[]>([]);

  const [classification, setClassification] =
    useState<JustificationRecord | null>(null);

  const [choice, setChoice] =
    useState<JustificationDecision | ''>('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const dialogRef = useRef<HTMLDialogElement>(null);

  const employees = [...EMPLOYEES, ADMIN]
    .filter(employee => canReviewJustification(user, employee))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  const pending = Object.values(records)
    .filter(record => record.status === 'Pendente de análise');

  useEffect(() => {

    if (classification && !dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }

  }, [classification]);

  function toggleEmployee(id: string) {

    setOpenedEmployees(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );
  }

  function toggleJustification(id: string) {

    setOpenedJustifications(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );
  }

  async function review(
    id: string,
    decision: JustificationDecision
  ) {

    setBusy(true);
    setError('');

    try {

      const success = await onReview(id, decision);

      if (success) {

        setOpenedJustifications(previous =>
          previous.filter(item => item !== id)
        );

        setClassification(null);
        setChoice('');

      } else {
        setError('Não foi possível analisar a justificativa.');
      }

    } catch {

      setError('Não foi possível analisar a justificativa.');

    } finally {

      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Analisar justificativas</h1>
          <p>
            Consulte e classifique as justificativas dos funcionários.
          </p>
        </div>
      </div>

      <section className="review-card">

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        {employees.map(employee => {

          const items = pending
            .filter(record => record.employeeId === employee.id)
            .sort((a, b) => a.date.localeCompare(b.date));

          const opened = openedEmployees.includes(employee.id);

          return (
            <div
              className="review-employee"
              key={employee.id}
            >

              <button
                className="review-tree-button"
                aria-expanded={opened}
                onClick={() => toggleEmployee(employee.id)}
              >

                {opened
                  ? <ChevronDown size={18} />
                  : <ChevronRight size={18} />
                }

                {opened
                  ? <FolderOpen size={20} />
                  : <Folder size={20} />
                }

                <strong>
                  {employee.name}: {items.length}
                </strong>

              </button>

              {opened && (
                <div className="review-items">

                  {items.length === 0 && (
                    <p className="review-empty">
                      Nenhuma justificativa pendente.
                    </p>
                  )}

                  {items.map(record => {

                    const expanded =
                      openedJustifications.includes(record.id);

                    return (
                      <div key={record.id}>

                        <button
                          className="review-tree-button"
                          aria-expanded={expanded}
                          onClick={() =>
                            toggleJustification(record.id)
                          }
                        >

                          {expanded
                            ? <ChevronDown size={17} />
                            : <ChevronRight size={17} />
                          }

                          <FileText size={18} />

                          Falta do dia {
                            record.date.split('-').reverse().join('/')
                          }

                        </button>

                        {expanded && (
                          <div className="review-details">

                            <p>
                              <strong>Período:</strong>{' '}
                              {record.startTime} às {record.endTime}
                            </p>

                            <div className="review-text">

                              <strong>Justificativa</strong>

                              <p>
                                {record.text ||
                                  'Nenhum texto foi informado.'}
                              </p>

                            </div>

                            {record.attachment && (
                              <JustificationAttachmentPreview
                                attachment={record.attachment}
                              />
                            )}

                            <div className="review-actions">

                              <button
                                className="button review-approve"
                                disabled={busy}
                                onClick={() => {

                                  if (record.attachment) {
                                    setError('');
                                    setChoice('');
                                    setClassification(record);
                                  } else {
                                    void review(
                                      record.id,
                                      'Falta justificada'
                                    );
                                  }
                                }}
                              >
                                <Check size={17} />
                                Falta justificada
                              </button>

                              <button
                                className="button review-reject"
                                disabled={busy}
                                onClick={() =>
                                  void review(
                                    record.id,
                                    'Falta injustificada'
                                  )
                                }
                              >
                                <X size={17} />
                                Falta não justificada
                              </button>

                            </div>

                          </div>
                        )}

                      </div>
                    );
                  })}

                </div>
              )}

            </div>
          );
        })}

      </section>

      {classification && (
        <dialog
          ref={dialogRef}
          className="justification-dialog"
          onCancel={e => {
            e.preventDefault();

            if (!busy) {
              setClassification(null);
              setChoice('');
            }
          }}
        >

          <h2>Classificar falta</h2>

          <p>Selecione a classificação da justificativa.</p>

          <div className="classification-options">

            <label>
              <input
                type="radio"
                name="classification"
                checked={choice === 'Falta justificada'}
                onChange={() =>
                  setChoice('Falta justificada')
                }
              />
              Somente falta justificada
            </label>

            <label>
              <input
                type="radio"
                name="classification"
                checked={choice === 'Atestado médico'}
                onChange={() =>
                  setChoice('Atestado médico')
                }
              />
              Falta com atestado médico
            </label>

          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="justification-dialog-actions">

            <button
              className="button neutral"
              disabled={busy}
              onClick={() => {
                setClassification(null);
                setChoice('');
                setError('');
              }}
            >
              Voltar
            </button>

            <button
              className="button primary"
              disabled={!choice || busy}
              onClick={() => {

                if (choice) {
                  void review(
                    classification.id,
                    choice
                  );
                }
              }}
            >
              Confirmar
            </button>

          </div>

        </dialog>
      )}

    </>
  );
}
