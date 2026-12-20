
import admin from 'firebase-admin';
import ImageKit from 'imagekit';

let cachedServices;

function readServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!raw || !raw.trim()) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT_JSON is not configured in Netlify. Check Functions and Production scopes, then redeploy.'
    );
  }

  try {
    const parsed = JSON.parse(raw);

    if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
      throw new Error('Missing project_id, client_email or private_key.');
    }

    parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
    return parsed;
  } catch (error) {
    throw new Error(`Invalid Firebase service account JSON: ${error.message}`);
  }
}

export function services() {
  if (cachedServices) return cachedServices;

  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

  if (!publicKey || !privateKey) {
    throw new Error('IMAGEKIT_PUBLIC_KEY or IMAGEKIT_PRIVATE_KEY is missing in Netlify.');
  }

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(readServiceAccount())
    });
  }

  const imagekit = new ImageKit({
    publicKey,
    privateKey,
    urlEndpoint: 'https://ik.imagekit.io/dnxdtalel'
  });

  cachedServices = {
    auth: admin.auth(),
    db: admin.firestore(),
    imagekit
  };

  return cachedServices;
}

export async function identity(req) {
  const authorization = req.headers.get('authorization') || '';

  if (!authorization.startsWith('Bearer ')) {
    throw new Error('Please sign in again. Login token is missing.');
  }

  const { auth, db, imagekit } = services();

  let decoded;

  try {
    decoded = await auth.verifyIdToken(authorization.slice(7));
  } catch {
    throw new Error('Your login has expired. Please sign in again.');
  }

  const [adminSnap, guestSnap] = await Promise.all([
    db.doc(`admins/${decoded.uid}`).get(),
    db.doc(`guests/${decoded.uid}`).get()
  ]);

  const isAdmin =
    adminSnap.exists && adminSnap.data()?.role === 'admin';

  const guest = guestSnap.exists ? guestSnap.data() : {};
  const isGuest = guestSnap.exists && guest.status === 'active';

  if (!isAdmin && !isGuest) {
    throw new Error('This account is not authorised. Contact the party admin.');
  }

  return {
    uid: decoded.uid,
    isAdmin,
    isGuest,
    username: isAdmin ? 'Admin' : (guest.username || 'Guest'),
    auth,
    db,
    imagekit
  };
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

export function errorResponse(error, fallback = 'Request failed.') {
  const message = error instanceof Error ? error.message : fallback;

  const status =
    /not authorised|not authorized|permission|required|sign in|login has expired/i.test(message)
      ? 403
      : 400;

  return json({ error: message || fallback }, status);
}
