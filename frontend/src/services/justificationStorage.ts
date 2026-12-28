import type {
  JustificationRecord,
  JustificationRecords
} from '../domain/justification';

import type { JustificationDecision } from '../domain/justification';

const DATABASE_NAME = 'iton-alpha-justifications';
const DATABASE_VERSION = 1;

function openDatabase(): Promise<IDBDatabase> {

  return new Promise((resolve, reject) => {

    const request = indexedDB.open(
      DATABASE_NAME,
      DATABASE_VERSION
    );

    request.onupgradeneeded = () => {

      const db = request.result;

      if (!db.objectStoreNames.contains('records')) {
        db.createObjectStore('records', {
          keyPath: 'id'
        });
      }

      if (!db.objectStoreNames.contains('attachments')) {
        db.createObjectStore('attachments', {
          keyPath: 'id'
        });
      }
    };

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => reject(request.error);
  });
}

function requestResult<T>(
  request: IDBRequest<T>
): Promise<T> {

  return new Promise((resolve, reject) => {

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => reject(request.error);
  });
}

export async function addJustification(
  record: JustificationRecord,
  file: File | null
): Promise<void> {

  const db = await openDatabase();

  try {

    const transaction = db.transaction(
      ['records', 'attachments'],
      'readwrite'
    );

    const completion = new Promise<void>((resolve, reject) => {

      transaction.oncomplete = () => resolve();

      transaction.onabort = () =>
        reject(transaction.error || new Error('Falha ao salvar'));
    });

    transaction.objectStore('records').add(record);

    if (file && record.attachment) {

      transaction.objectStore('attachments').add({
        id: record.attachment.id,
        blob: file
      });
    }

    await completion;

  } finally {
    db.close();
  }
}

export async function loadJustificationRecords():
  Promise<JustificationRecords> {

  const db = await openDatabase();

  try {

    const transaction = db.transaction('records', 'readonly');

    const records = await requestResult<JustificationRecord[]>(
      transaction.objectStore('records').getAll()
    );

    return Object.fromEntries(
      records.map(record => [record.id, record])
    );

  } finally {
    db.close();
  }
}

export async function loadJustificationAttachment(
  attachmentId: string
): Promise<Blob | null> {

  const db = await openDatabase();

  try {

    const transaction = db.transaction(
      'attachments',
      'readonly'
    );

    const result = await requestResult(
      transaction.objectStore('attachments').get(attachmentId)
    );

    return result?.blob || null;

  } finally {
    db.close();
  }
}


export async function reviewStoredJustification(
  id: string,
  decision: JustificationDecision,
  reviewerId: string
): Promise<JustificationRecord> {

  const db = await openDatabase();

  try {

    return await new Promise((resolve, reject) => {

      const transaction = db.transaction(
        'records',
        'readwrite'
      );

      const store = transaction.objectStore('records');

      let updated: JustificationRecord | undefined;
      let failure: Error | undefined;

      transaction.oncomplete = () => {

        if (updated) {
          resolve(updated);
        } else {
          reject(new Error('Justificativa não atualizada.'));
        }
      };

      transaction.onabort = () =>
        reject(
          failure ||
          transaction.error ||
          new Error('Falha ao atualizar justificativa.')
        );

      const request = store.get(id);

      request.onsuccess = () => {

        const current = request.result as
          JustificationRecord | undefined;

        if (
          !current ||
          current.status !== 'Pendente de análise'
        ) {

          failure = new Error(
            'A justificativa não está mais pendente.'
          );

          transaction.abort();
          return;
        }

        if (
          decision === 'Atestado médico' &&
          !current.attachment
        ) {

          failure = new Error(
            'Não existe atestado anexado.'
          );

          transaction.abort();
          return;
        }

        updated = {
          ...current,
          status: decision,
          reviewedBy: reviewerId,
          reviewedAt: new Date().toISOString()
        };

        store.put(updated);
      };
    });

  } finally {
    db.close();
  }
}

