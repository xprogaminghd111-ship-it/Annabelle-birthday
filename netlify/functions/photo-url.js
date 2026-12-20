
import { identity, json, errorResponse } from './_shared.js';

export default async function handler(req) {
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  try {
    const user = await identity(req);
    const body = await req.json();
    const photoId = body?.photoId;

    if (
      typeof photoId !== 'string' ||
      !/^[A-Za-z0-9_-]{10,150}$/.test(photoId)
    ) {
      return json({ error: 'A valid photo ID is required.' }, 400);
    }

    const snap = await user.db.doc(`photos/${photoId}`).get();

    if (!snap.exists) {
      return json({ error: 'Photo not found.' }, 404);
    }

    const photo = snap.data();

    const canView =
      user.isAdmin ||
      photo.uid === user.uid ||
      (
        user.isGuest &&
        photo.visibility === 'public' &&
        photo.status === 'approved'
      );

    if (!canView) {
      return json({
        error: 'You do not have permission to view this photo.'
      }, 403);
    }

    if (
      typeof photo.imagePath !== 'string' ||
      !photo.imagePath.startsWith('/')
    ) {
      return json({
        error: 'The stored photo path is missing or invalid.'
      }, 500);
    }

    const url = user.imagekit.url({
      path: photo.imagePath,
      signed: true,
      expireSeconds: 300
    });

    if (!url) {
      return json({
        error: 'Could not create a secure photo link.'
      }, 500);
    }

    return json({
      url,
      expiresIn: 300
    });

  } catch (error) {
    return errorResponse(error, 'Could not retrieve photo.');
  }
}
