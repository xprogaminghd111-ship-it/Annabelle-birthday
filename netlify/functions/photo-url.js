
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

    const photo = snap.data();

    const permitted =
      user.isAdmin ||
      photo.uid === user.uid ||
      (user.isGuest &&
        photo.visibility === 'public' &&
        photo.status === 'approved');

    if (!permitted) {
      return json({
        error: 'You do not have permission to view this photo.'
      }, 403);
    }

    const url = user.imagekit.url({
      path: photo.imagePath,
      signed: true,
      expireSeconds: 300
    });

    return json({ url });

  } catch (error) {
    return json({
      error: error.message || 'Could not retrieve photo.'
    }, 400);
  }
};
