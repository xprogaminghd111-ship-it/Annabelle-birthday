ANNABELLE BIRTHDAY WEBSITE — v3.6.10 REPLACEMENT

Files in this ZIP:
- index.html: replace the repository-root index.html
- firestore.rules: deploy in Firebase Console > Firestore Database > Rules
- storage.rules: deploy in Firebase Console > Storage > Rules

IMPORTANT:
1. Guest accounts are individual Firebase Authentication accounts. Each username has its own UID. Existing guest accounts are not recreated.
2. Photo uploads use Firebase Storage at guest-photos/<UID>/... and a Firestore photos document. The rules included here permit a signed-in active guest to create only their own photo metadata and upload only into their own folder.
3. The admin account must already have an admins/<UID> document with role='admin'.
4. Do not delete existing Firebase users or Firestore collections.
5. The site still uses the Firebase project configured in index.html.
6. Website Version and Server Version are displayed as 3.6.10. This is a release label; it does not independently deploy a server.

Deployment order:
A. Replace root index.html in GitHub.
B. Publish firestore.rules in Firebase.
C. Publish storage.rules in Firebase Storage.
D. Wait for Netlify's GitHub deployment, then test with two different guest accounts.

Test checklist:
- Register two separate usernames using two unused invitation codes.
- Confirm each has a different Firebase UID.
- Upload one image from each account.
- Admin dashboard > Photo Approval should show image previews and uploader UID.
- Approve one and reject the other with a reason.
- Confirm each guest sees only their own upload status.
- Test all food states: Available, Coming soon, Finished, Cancelled, Not sure.

The live Firebase/Netlify deployment has not been executed from this ZIP.
