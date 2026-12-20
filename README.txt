ANNABELLE BIRTHDAY WEBSITE - COMPLETE UPDATED PACKAGE

This package combines the latest feature-upgrade index.html and Firestore rules with the existing Netlify functions and project configuration from the previous complete project package.

Included:
- index.html (latest feature upgrade)
- firestore.rules (includes eventSchedule and notifications access rules)
- netlify/functions/ (existing photo upload/review/delete/url functions and shared helpers)
- netlify.toml
- package.json

IMPORTANT DEPLOYMENT NOTES
1. Back up your current GitHub repository before replacing files.
2. Upload/replace the files and folders in this ZIP in the repository root. Do not upload the ZIP itself as a single file.
3. Keep your existing Netlify environment variables, including ImageKit and Firebase service-account variables. Do not expose private keys.
4. Deploy the included Firestore rules in Firebase Console only after reviewing them against your current live rules. Do not delete Firestore data or Firebase Auth users.
5. Existing photo functions are retained. Do not delete netlify/functions.
6. After deployment, test admin login, guest login, registration, announcements, photo upload/approval, wishes, Chinese/English switching, guest check-in, live status/schedule, notifications, and tutorial on a test guest account.

The browser-based JavaScript syntax was checked when this package was assembled. A successful syntax check does not replace live Firebase/Netlify testing. Backend integrations and Firestore permissions depend on the environment variables and live project configuration.
