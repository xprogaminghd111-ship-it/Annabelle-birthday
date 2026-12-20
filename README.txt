ANNABELLE BIRTHDAY — PRIVATE IN-APP NOTIFICATIONS

Files included:
- index.html: replacement website file with admin option to send to all guests or one selected guest.
- firestore.rules: full rules file with a privateNotifications collection rule.

Deployment:
1. Back up your current index.html.
2. Replace the deployed index.html with this one.
3. Review the included firestore.rules against your live rules before publishing. If you use it, publish it in Firebase Console > Firestore Database > Rules.
4. Test with one guest account before sending to everyone.

Privacy: private messages are stored separately in privateNotifications and each guest can read only documents addressed to their own Firebase Auth UID.

Important: This adds private messages inside the website/app Notification Centre and login popup. It does NOT by itself send Android push notifications to the phone notification tray. FCM push delivery requires token registration and a trusted server-side sender.
