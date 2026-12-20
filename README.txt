ANNABELLE BIRTHDAY WEBSITE — COMPLETE PACKAGE

FILES
- index.html: bilingual guest website and admin dashboard
- firestore.rules: Firebase security rules
- netlify.toml / package.json: Netlify build and function configuration
- netlify/functions/: secure ImageKit upload, signed photo access, deletion, and admin review

IMPORTANT BEFORE DEPLOYMENT
This ZIP cannot contain your private credentials. Keep these values in Netlify Environment variables; NEVER paste them into index.html or GitHub:
1. FIREBASE_SERVICE_ACCOUNT_JSON — the complete Firebase service-account JSON
2. IMAGEKIT_PUBLIC_KEY
3. IMAGEKIT_PRIVATE_KEY

For all three variables, enable the Functions scope and Production deploy context. After saving, trigger a fresh Netlify deployment. If FIREBASE_SERVICE_ACCOUNT_JSON is missing or malformed, photo uploads will fail with a clear error.

DEPLOYMENT
1. Back up your current GitHub repository first.
2. Extract this ZIP and replace the repository files with all files/folders in this ZIP. Do not put the ZIP itself into GitHub.
3. Ensure netlify/functions contains _shared.js, photo-upload.js, photo-url.js, photo-delete.js, and photo-review.js.
4. Commit the changes to the main branch and wait for Netlify to publish.
5. Confirm Netlify Environment variables listed above are configured for Functions / Production, then redeploy if you changed them.
6. Test admin login, guest login, one guest photo upload, admin photo approval/rejection, guest status check, gallery view, and photo deletion.

PHOTO BEHAVIOUR
- Guests can select multiple photos. The browser resizes each image to JPEG before upload to reduce Netlify request size.
- Public guest photos start as pending. Admin can approve or reject them. A rejection requires a reason, which appears in the guest's status area.
- Admin-only guest photos are private and visible only to the uploader and admin.
- Admin uploads are automatically approved for the public gallery.
- Photo links are signed and short-lived; the site does not expose the ImageKit private key.

FIRESTORE
Publish firestore.rules in Firebase Console → Firestore Database → Rules. These rules allow only admins to review/delete photo records; uploads and photo metadata are written by trusted Netlify functions using Firebase Admin SDK.

LIMITATIONS / SECURITY
- The Firebase web config in index.html is public by design. Service-account JSON and ImageKit private key are secrets.
- Do not share your service-account JSON or passwords in chat or commit them to GitHub.
- The site uses the existing Firebase project and Firestore collections. Do not delete existing data.
- If the current Firebase rules or collection schema have been manually changed, back them up and compare before publishing rules.
