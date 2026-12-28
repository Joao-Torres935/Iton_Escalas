import type {
  JustificationRecord,
  JustificationRecords
} from '../domain/justification';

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
