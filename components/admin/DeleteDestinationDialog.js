'use client';

import { useState, useEffect, useRef } from 'react';
import Icon from '../Icons';

export default function DeleteDestinationDialog({ destination, onDelete, onClose }) {
  const dialogRef = useRef(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const opener = document.activeElement;
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus();
    };
  }, []);

  async function handleDelete() {
    setDeleting(true);
    setError('');
    try {
      await onDelete();
    } catch (error) {
      setError(error.message);
    } finally {
      setDeleting(false);
    }
  }

  function handleCancel(event) {
    event.preventDefault();
    if (!deleting) onClose();
  }

  return (
    <dialog ref={dialogRef} className="delete-dialog" onCancel={handleCancel} aria-labelledby="delete-title">
      <span className="danger-circle"><Icon name="trash" size={24} /></span>
      <h2 id="delete-title">Delete {destination.name}?</h2>
      <p>This will remove the destination and its saved travel records. This action cannot be undone.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-footer">
        <button className="button subtle" onClick={onClose} disabled={deleting}>Keep destination</button>
        <button className="button danger" onClick={handleDelete} disabled={deleting}>
          {deleting ? 'Deleting...' : 'Delete destination'}
        </button>
      </div>
    </dialog>
  );
}
