
import admin from 'firebase-admin';
import ImageKit from 'imagekit';

let initialized;

export function services() {
  if (!initialized) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

    if (!raw) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not configured in Netlify.');
    }

    initialized = admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(raw))
    });
  }

  const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: 'https://ik.imagekit.io/dnxdtalel'
  });

  return {
    auth: admin.auth(),
    db: admin.firestore(),
    imagekit
  };
}

export async function identity(req) {
  const h = req.headers.get('authorization') || '';

  if (!h.startsWith('Bearer ')) {
    throw new Error('Please sign in again.');
  }

  const { auth, db, imagekit } = services();
  const decoded = await auth.verifyIdToken(h.slice(7));

  const [adminSnap, guestSnap] = await Promise.all([
    db.doc(`admins/${decoded.uid}`).get(),
    db.doc(`guests/${decoded.uid}`).get()
  ]);

  const isAdmin = adminSnap.exists && adminSnap.data().role === 'admin';
  const isGuest = guestSnap.exists && guestSnap.data().status === 'active';

  if (!isAdmin && !isGuest) {
    throw new Error('Your account is not authorised.');
  }

  return {
    uid: decoded.uid,
    isAdmin,
    isGuest,
    username: isAdmin ? 'Admin' : (guestSnap.data().username || 'Guest'),
    auth,
    db,
    imagekit
  };
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }
  });
}
