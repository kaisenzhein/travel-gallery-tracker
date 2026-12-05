import { MAX_ORIGINAL_BYTES, MAX_PHOTO_BYTES } from './photo-limits.js';

// Resizing in the browser avoids uploading large phone originals.
export async function preparePhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose JPEG, PNG or WebP photos. Convert HEIC photos to JPEG first.');
  if (file.size > MAX_ORIGINAL_BYTES) throw new Error('Each original photo must be 10 MB or smaller.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (image.width * image.height > 50000000) throw new Error('Choose a photo under 50 megapixels.');
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.8, 0.65, 0.5, 0.35]) {
      const data = canvas.toDataURL('image/jpeg', quality);
      if (Math.ceil((data.length - data.indexOf(',') - 1) * 3 / 4) <= MAX_PHOTO_BYTES) return { data };
    }
    throw new Error('This photo is too detailed to upload. Try a smaller version.');
  } catch (error) {
    throw new Error(error.message || 'Unable to read this photo.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

