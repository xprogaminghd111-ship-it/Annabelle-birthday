
import { identity, json } from './_shared.js';

export default async (req) => {
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  try {
    const user = await identity(req);

    if (!user.isAdmin) {
      return json({ error: 'Admin permission required.' }, 403);
    }

    const { photoId } = await req.json();

    if (typeof photoId !== 'string' || !photoId) {
      return json({ error: 'Missing photo ID.' }, 400);
    }

    const ref = user.db.doc(`photos/${photoId}`);
    const snap = await ref.get();

    if (!snap.exists) {
      return json({ error: 'Photo not found.' }, 404);
    }

    const fileId = snap.data().imageFileId;

    if (fileId) {
      await user.imagekit.deleteFile(fileId);
    }

    await ref.delete();

    return json({ ok: true });

  } catch (error) {
    return json({
      error: error.message || 'Delete failed.'
    }, 400);
  }
};
