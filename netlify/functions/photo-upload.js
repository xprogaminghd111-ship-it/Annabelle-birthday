
import admin from 'firebase-admin';
import { identity, json, errorResponse } from './_shared.js';

const MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif'
]);

export default async function handler(req) {
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  try {
    const user = await identity(req);
    const body = await req.json();

    const { file, fileName, mimeType } = body || {};

    const adminUpload = body?.adminUpload === true;
    const visibility = adminUpload ? 'public' : body?.visibility;

    if (adminUpload && !user.isAdmin) {
      return json({ error: 'Admin permission required.' }, 403);
    }

    if (!adminUpload && !user.isGuest) {
      return json({ error: 'An active guest account is required.' }, 403);
    }

    if (!['public', 'admin'].includes(visibility)) {
      return json({ error: 'Choose Public Gallery or Admin Only.' }, 400);
    }

    if (!ALLOWED_TYPES.has(mimeType)) {
      return json({
        error: 'Only JPG, PNG, WEBP or GIF images are allowed.'
      }, 400);
    }

    if (typeof file !== 'string' || !file.length) {
      return json({ error: 'Please choose an image.' }, 400);
    }

    const base64 = file.replace(
      /^data:image\/[a-zA-Z0-9.+-]+;base64,/,
      ''
    );

    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
      return json({ error: 'Invalid image data.' }, 400);
    }

    const estimatedBytes =
      Math.floor(base64.length * 3 / 4) -
      (base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0);

    if (estimatedBytes <= 0 || estimatedBytes > MAX_BYTES) {
      return json({ error: 'Choose an image smaller than 5 MB.' }, 400);
    }

    const safeName = String(fileName || 'photo')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 100) || 'photo';

    const folder = adminUpload
      ? '/annabelle-birthday/admin'
      : '/annabelle-birthday/guest';

    const uploaded = await user.imagekit.upload({
      file: base64,
      fileName: `${Date.now()}-${safeName}`,
      folder,
      useUniqueFileName: true,
      isPrivateFile: true,
      tags: ['annabelle-birthday']
    });

    const status = adminUpload
      ? 'approved'
      : visibility === 'public'
        ? 'pending'
        : 'private';

    const record = {
      uid: user.uid,
      name: user.username,
      fileName: safeName,
      imagePath: uploaded.filePath,
      imageFileId: uploaded.fileId,
      visibility,
      status,
      isAdmin: adminUpload,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const ref = await user.db.collection('photos').add(record);

    return json({
      ok: true,
      photoId: ref.id,
      status
    });

  } catch (error) {
    return errorResponse(error, 'Photo upload failed.');
  }
}
