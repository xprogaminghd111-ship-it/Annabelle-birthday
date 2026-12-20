
import admin from 'firebase-admin';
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

    const { photoId, status, reason = '' } = await req.json();

    if (typeof photoId !== 'string' || !photoId) {
      return json({ error: 'Missing photo ID.' }, 400);
    }

    if (!['approved', 'rejected'].includes(status)) {
      return json({ error: 'Invalid review status.' }, 400);
    }

    if (
      status === 'rejected' &&
      (!String(reason).trim() || String(reason).trim().length > 500)
    ) {
      return json({
        error: 'Please provide a rejection reason (maximum 500 characters).'
      }, 400);
    }

    const ref = user.db.doc(`photos/${photoId}`);
    const snap = await ref.get();

    if (!snap.exists) {
      return json({ error: 'Photo not found.' }, 404);
    }

    const photo = snap.data();

    if (photo.visibility !== 'public') {
      return json({
        error: 'Only public-gallery submissions can be reviewed.'
      }, 400);
    }

    await ref.update({
      status,
      rejectionReason: status === 'rejected'
        ? String(reason).trim()
        : admin.firestore.FieldValue.delete(),
      reviewedAt: admin.firestore.FieldValue.serverTimestamp(),
      reviewedBy: user.uid
    });

    return json({ ok: true, status });

  } catch (e) {
    return json({ error: e.message || 'Photo review failed.' }, 400);
  }
};
