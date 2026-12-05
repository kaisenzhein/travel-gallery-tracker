'use client';

import { useState, useEffect, useRef } from 'react';
import Icon from '../Icons';
import Photo from '../Photo';
import { regions } from '@/lib/validation';

const emptyDestination = {
  name: '',
  province: '',
  region: 'Southern',
  category_id: 1,
  description: '',
  image_url: '',
  image_credit: '',
  image_source: '',
  highlights: [],
  featured: false,
};

// The same controlled form is used for creating and editing a destination.
export default function DestinationForm({ destination, categories, onSave, onClose }) {
  const [form, setForm] = useState(() => destination ? { ...destination } : { ...emptyDestination });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus();
    };
  }, []);

  function updateField(name, value) {
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave(form);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  function handleCancel(event) {
    event.preventDefault();
    if (!saving) onClose();
  }

  const canPreviewPhoto = /^(https:\/\/|\/images\/)/.test(form.image_url);

  return (
    <dialog ref={dialogRef} className="edit-dialog" onCancel={handleCancel} aria-labelledby="destination-form-title">
      <div className="dialog-heading">
        <div>
          <span className="eyebrow">DESTINATION DETAILS</span>
          <h2 id="destination-form-title">{destination?.request_id ? 'Approve a suggested place' : destination ? 'Edit destination' : 'Add a new place'}</h2>
        </div>
        <button className="icon-button" onClick={onClose} disabled={saving} aria-label="Close destination form">
          <Icon name="close" />
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="form-field">
            Destination name
            <input required minLength={2} maxLength={100} autoFocus value={form.name}
              onChange={(event) => updateField('name', event.target.value)} placeholder="e.g. Railay Beach" />
          </label>
          <label className="form-field">
            Province
            <input required minLength={2} maxLength={100} value={form.province}
              onChange={(event) => updateField('province', event.target.value)} placeholder="e.g. Krabi" />
          </label>
          <label className="form-field">
            Region
            <div className="native-select">
              <select value={form.region} onChange={(event) => updateField('region', event.target.value)}>
                {regions.map((region) => <option key={region}>{region}</option>)}
              </select>
              <Icon name="chevron" size={15} />
            </div>
          </label>
          <label className="form-field">
            Category
            <div className="native-select">
              <select value={form.category_id}
                onChange={(event) => updateField('category_id', Number(event.target.value))}>
                {categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
              </select>
              <Icon name="chevron" size={15} />
            </div>
          </label>
        </div>
        <label className="form-field">
          Description
          <textarea required minLength={20} maxLength={2000} rows={3} value={form.description}
            onChange={(event) => updateField('description', event.target.value)}
            placeholder="What makes this destination worth visiting?" />
        </label>
        <label className="form-field">
          Photo URL
          <input required maxLength={2000} value={form.image_url}
            onChange={(event) => updateField('image_url', event.target.value)}
            placeholder="https://... or /images/my-photo.jpg" />
          <small>Use an HTTPS image link, or place your own photo in public/images.</small>
        </label>
        {canPreviewPhoto && <Photo src={form.image_url} alt="Destination photo preview" className="form-photo-preview" />}
        <div className="form-grid">
          <label className="form-field">
            Photo credit
            <input maxLength={150} value={form.image_credit}
              onChange={(event) => updateField('image_credit', event.target.value)} placeholder="Photographer name" />
          </label>
          <label className="form-field">
            Photo source <span>(optional)</span>
            <input type="url" maxLength={2000} value={form.image_source}
              onChange={(event) => updateField('image_source', event.target.value)}
              placeholder="https://unsplash.com/photos/..." />
          </label>
        </div>
        <label className="form-field">
          Highlights <span>(one per line, up to 5)</span>
          <textarea rows={3} value={form.highlights.join('\n')}
            onChange={(event) => updateField('highlights', event.target.value.split('\n'))}
            placeholder={'Limestone cliffs\nLong-tail boats\nSunset by the sea'} />
        </label>
        <label className="checkbox-field">
          <input type="checkbox" checked={form.featured}
            onChange={(event) => updateField('featured', event.target.checked)} />
          Feature this destination near the top of the gallery
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-footer">
          <button type="button" className="button subtle" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="button primary" disabled={saving}>{saving ? 'Saving...' : 'Save destination'}</button>
        </div>
      </form>
    </dialog>
  );
}
