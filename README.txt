ANNABELLE BIRTHDAY WEBSITE — IMAGEKIT PHOTO GALLERY RELEASE
==========================================================

This package starts from your latest guest portal release and changes the photo workflow from Firebase Storage to ImageKit. Firebase Authentication and Firestore remain in use. Photo uploads and private-photo access are handled by Netlify Functions using Firebase Admin and ImageKit server credentials.

WHAT IS INCLUDED
- Existing bilingual guest portal, login, invitation codes, food status, announcements, wishes, support inbox and admin dashboard.
- Guest photo upload with Public Gallery or Admin Only choice.
- Public guest photos start as pending and require admin approval.
- Admin Only photos are visible only to the uploader and admin through permission-checked, short-lived signed ImageKit URLs.
- Admin photo uploads are marked Admin ✓ Verified by the trusted server function.
- Admin can view, approve/reject and delete photos; delete removes the ImageKit file too.
- ImageKit private files are not published as permanent public URLs.

IMPORTANT: NOT YET LIVE-TESTED
This package has not been deployed to or tested against your live Firebase, ImageKit or Netlify accounts. Test with a spare guest account and test photos before relying on it. Do not publish service-account JSON or private keys in the website folder or Git repository.

NETLIFY ENVIRONMENT VARIABLES
Add these under your site's project environment variables, scope Production:
1. IMAGEKIT_PRIVATE_KEY = your newly regenerated ImageKit Private Key.
2. IMAGEKIT_PUBLIC_KEY = your ImageKit Public Key.
3. FIREBASE_SERVICE_ACCOUNT_JSON = the complete JSON content of a Firebase service-account key for project annabelle-b-day.

Firebase service account setup:
- Firebase Console > Project settings > Service accounts > Generate new private key.
- Keep the downloaded JSON private. Copy its complete contents into the Netlify variable FIREBASE_SERVICE_ACCOUNT_JSON. Never upload it into the website ZIP or send it in chat.
- This is a powerful server credential. Limit who can access Netlify environment variables. If exposed, revoke/rotate it in Google Cloud IAM.
- Netlify Functions require these variables at runtime. After adding/changing them, trigger a new deploy.

IMAGEKIT
The ImageKit URL endpoint is configured in netlify/functions/_shared.js as https://ik.imagekit.io/dnxdtalel. If your endpoint changes, update it there. Uploads are marked private and stored under /annabelle-birthday/guest or /annabelle-birthday/admin.

DEPLOY
1. Publish the included firestore.rules in Firebase Console > Firestore Database > Rules.
2. In Netlify, deploy the CONTENTS of this folder (index.html, netlify/, package.json, netlify.toml, firestore.rules, README.txt) to the site root. Do not upload the enclosing folder as an extra nested directory.
3. Ensure Netlify detects netlify/functions and installs package.json dependencies (firebase-admin and imagekit).
4. Add the three environment variables above and redeploy.
5. Open the live site and test a guest Public upload, admin approval, another guest viewing the approved photo, guest Admin Only upload, another guest being denied, admin view, and admin deletion.

FIRESTORE RULES
The included rules deny browser-side creation of photo metadata. The trusted Netlify Functions create photo records after verifying Firebase ID tokens and account roles. Guest gallery queries are constrained to approved public photos and the current user's own Admin Only photos. Admins can review and manage all photo records.

SECURITY NOTES
- Do not put IMAGEKIT_PRIVATE_KEY or FIREBASE_SERVICE_ACCOUNT_JSON in index.html, public GitHub, or any client-side file.
- Private image access is issued as a signed URL that expires after 5 minutes. Anyone who obtains a signed URL may use it until it expires; do not share private signed URLs.
- The website's Firebase web config and ImageKit public key are not secret. Firestore Rules and server-side token checks enforce access.
- If you already uploaded photos using Firebase Storage, they are not automatically migrated into ImageKit.
- This package does not change your existing account registration/authentication flow or repair unrelated Firestore permission issues.


RELEASE NOTES — 20 DEC 2026
- Bilingual schedule cards now translate fully (not only the navigation tabs).
- Admin login field is explicitly an email address because Firebase Email/Password authentication requires the Firebase admin email, not a display username. The signed-in UID must still have admins/{uid} with role=admin.
- Netlify Firebase service-account setup now validates the full JSON value and returns a clear configuration error. Paste the complete downloaded Firebase service-account JSON file contents into FIREBASE_SERVICE_ACCOUNT_JSON; do NOT paste the Node.js sample snippet.
- Required Netlify production environment variables: FIREBASE_SERVICE_ACCOUNT_JSON, IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY. Ensure Functions and Runtime scopes are enabled and redeploy after changes.
- Photo uploads remain server-side via Netlify Functions; private photos are served only after UID/admin permission checks with short-lived signed ImageKit URLs.

IMPORTANT: Keep the existing Firestore rules unless a specific permission error occurs. Never commit service-account JSON or ImageKit private keys to GitHub.
