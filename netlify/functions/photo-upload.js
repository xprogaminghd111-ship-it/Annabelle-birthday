
import admin from 'firebase-admin';
import { identity, json } from './_shared.js';

export default async (req) => {
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  try {
    const user = await identity(req);
    const body = await req.json();

    const { file, fileName, mimeType } = body;
    const adminUpload = body.adminUpload === true;
    const visibility = adminUpload ? 'public' : body.visibility;

    if (adminUpload && !user.isAdmin) {
      return json({ error: 'Admin permission required.' }, 403);
    }

    if (!adminUpload && !user.isGuest) {
      return json({ error: 'Active guest account required.' }, 403);
    }

    if (!['public', 'admin'].includes(visibility)) {
      return json({ error: 'Invalid photo privacy setting.' }, 400);
    }

    if (!file || typeof file !== 'string' || file.length > 4800000) {
      return json({ error: 'Processed photo is too large. Please choose a smaller image.' }, 413);
    }

    if (mimeType !== 'image/jpeg') {
      return json({ error: 'Photo processing failed. Please select a JPG, PNG or WEBP image and try again.' }, 400);
    }

    const safeName = String(fileName || 'photo.jpg')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 100);

    const folder = adminUpload
      ? '/annabelle-birthday/admin'
      : '/annabelle-birthday/guest';

    const uploaded = await user.imagekit.upload({
      file,
      fileName: `${Date.now()}-${safeName}`,
      folder,
      useUniqueFileName: true,
      isPrivateFile: true,
      tags: ['annabelle-birthday']
    });

    const status = adminUpload
      ? 'approved'
      : (visibility === 'public' ? 'pending' : 'private');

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

  } catch (e) {
    return json({ error: e.message || 'Upload failed.' }, 400);
  }
};
