
import { useEffect, useState } from 'react';

import type {
  JustificationAttachment
} from '../domain/justification';

import {
  loadJustificationAttachment
} from '../services/justificationStorage';

type Props = {
  attachment: JustificationAttachment;
};

export default function JustificationAttachmentPreview({
  attachment
}: Props) {

  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {

    let active = true;
    let objectUrl: string | null = null;

    setUrl(null);
    setError(false);

    loadJustificationAttachment(attachment.id)
      .then(blob => {

        if (!active) return;

        if (!blob) {
          setError(true);
          return;
        }

        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {

      active = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };

  }, [attachment.id]);

  return (
    <div className="justification-attachment-preview">

      <strong>Atestado anexado</strong>

      <small>{attachment.name}</small>

      {url && (
        <img
          src={url}
          alt="Imagem anexada à justificativa"
        />
      )}

      {error && (
        <p className="error-message">
          Não foi possível carregar a imagem.
        </p>
      )}

      {!url && !error && (
        <p>Carregando imagem...</p>
      )}

    </div>
  );
}
