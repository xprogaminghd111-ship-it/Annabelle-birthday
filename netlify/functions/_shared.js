
import admin from 'firebase-admin';
import ImageKit from 'imagekit';

let appInstance;

function firebaseServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!raw) {
    throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_JSON. Add it in Netlify environment variables for Functions and Production, then redeploy.');
  }

  let parsed;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON. Paste the complete service-account JSON value into Netlify without surrounding quotes.');
  }

  if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
    throw new Error('Firebase service-account JSON is missing project_id, client_email or private_key.');
  }

  parsed.private_key = String(parsed.private_key).replace(/\\n/g, '\n');
  return parsed;
}

export function services() {
  if (!process.env.IMAGEKIT_PUBLIC_KEY || !process.env.IMAGEKIT_PRIVATE_KEY) {
    throw new Error('ImageKit keys are missing. Configure IMAGEKIT_PUBLIC_KEY and IMAGEKIT_PRIVATE_KEY in Netlify Functions / Production.');
  }

  if (!appInstance) {
    const existing = admin.apps.find(a => a.name === 'annabelle-netlify');

    appInstance = existing || admin.initializeApp(
      { credential: admin.credential.cert(firebaseServiceAccount()) },
      'annabelle-netlify'
    );
  }

  const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: 'https://ik.imagekit.io/dnxdtalel'
  });

  return {
    auth: admin.auth(appInstance),
    db: admin.firestore(appInstance),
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
