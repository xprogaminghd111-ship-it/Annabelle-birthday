
import { identity, json } from './_shared.js';

export default async (req) => {
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  try {
    const user = await identity(req);
    const { photoId } = await req.json();

    if (typeof photoId !== 'string' || !photoId) {
      return json({ error: 'Missing photo ID.' }, 400);
    }

    const snap = await user.db.doc(`photos/${photoId}`).get();

    if (!snap.exists) {
      return json({ error: 'Photo not found.' }, 404);
    }

    const p = snap.data();

    const permitted =
      user.isAdmin ||
      p.uid === user.uid ||
      (user.isGuest && p.visibility === 'public' && p.status === 'approved');

    if (!permitted) {
      return json({ error: 'You do not have permission to view this photo.' }, 403);
    }

    if (!p.imagePath) {
      return json({ error: 'Photo file path is missing.' }, 404);
    }

    const url = user.imagekit.url({
      path: p.imagePath,
      signed: true,
      expireSeconds: 300
    });

    return json({ url });

  } catch (e) {
    return json({ error: e.message || 'Could not retrieve photo.' }, 400);
  }
};
