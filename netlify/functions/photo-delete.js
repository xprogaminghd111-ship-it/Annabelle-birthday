
import { identity, json, errorResponse } from './_shared.js';

export default async function handler(req) {
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  try {
    const user = await identity(req);

    if (!user.isAdmin) {
      return json({ error: 'Admin permission required.' }, 403);
    }

    const body = await req.json();
    const photoId = body?.photoId;

    if (
      typeof photoId !== 'string' ||
      !/^[A-Za-z0-9_-]{10,150}$/.test(photoId)
    ) {
      return json({ error: 'A valid photo ID is required.' }, 400);
    }

    const ref = user.db.doc(`photos/${photoId}`);
    const snap = await ref.get();

    if (!snap.exists) {
      return json({ error: 'Photo not found.' }, 404);
    }

    const fileId = snap.data()?.imageFileId;

    if (fileId) {
      await user.imagekit.deleteFile(fileId);
    }

    await ref.delete();

    return json({ ok: true });

  } catch (error) {
    return errorResponse(error, 'Photo deletion failed.');
  }
}
