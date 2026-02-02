# 🚀 Quick Start - Authentication Setup
## Get your login system working in 10 minutes!

---

## Step 1: Create Firebase Project (3 min)

1. Go to https://console.firebase.google.com/
2. Click "Add project"
3. Name it "charlotte-connect"
4. Disable Google Analytics (optional)
5. Click "Create project"

---

## Step 2: Add Web App (2 min)

1. Click the web icon (`</>`) in your Firebase project
2. App nickname: "Charlotte Connect Web"
3. Click "Register app"
4. **COPY the firebaseConfig object** - you'll need this!

---

## Step 3: Update Your Code (1 min)

1. Open `js/firebase-config.js`
2. Replace lines 7-14 with YOUR Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "YOUR-ACTUAL-API-KEY",           // ← Paste your values here
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

3. Save the file

---

## Step 4: Enable Authentication (2 min)

1. In Firebase Console, click "Authentication" (left sidebar)
2. Click "Get started"
3. Click "Sign-in method" tab
4. Click "Email/Password"
5. Toggle "Enable" to ON
6. Click "Save"

---

## Step 5: Create Firestore Database (2 min)

1. Click "Firestore Database" (left sidebar)
2. Click "Create database"
3. Select "Start in **test mode**"
4. Choose location: "us-central" (or nearest)
5. Click "Enable"

### Set Security Rules:
1. Click "Rules" tab
2. Replace everything with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /userActivity/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Click "Publish"

---

## Step 6: Create Demo Account (1 min)

1. Go to Authentication → Users tab
2. Click "Add user"
3. Email: `demo@charlotteconnect.org`
4. Password: `demo2026`
5. Click "Add user"

---

## Step 7: TEST IT! (1 min)

```bash
cd /Users/kartheekeadara/Documents/Webmaster2026
python3 -m http.server 8765
```

Then open: http://localhost:8765/signup.html

1. Create a test account
2. You should be redirected to homepage
3. See your name/avatar in top right navbar
4. Click it → dropdown menu appears
5. Click "My Profile" → see your profile page
6. Click "Sign out" → back to logged out state

---

## ✅ Done!

Your authentication system is now live!

### Test the Demo Account:
1. Go to http://localhost:8765/login.html
2. Use: `demo@charlotteconnect.org` / `demo2026`
3. Login successful!

---

## 🆘 Troubleshooting

### "Firebase SDK not loaded"
→ Check your internet connection (Firebase loads from CDN)

### "Permission denied" in Firestore
→ Make sure you set the security rules in Step 5

### Can't see user menu after login
→ Open browser console (F12) and check for errors
→ Verify your Firebase config is correct in `js/firebase-config.js`

### Login button doesn't work
→ Make sure you completed Step 3 (updated firebase-config.js)
→ Check that Authentication is enabled in Firebase Console

---

## 📚 Need More Help?

- **Full Setup Guide**: See `FIREBASE_SETUP.md`
- **What Was Built**: See `AUTH_SUMMARY.md`
- **Firebase Docs**: https://firebase.google.com/docs/auth

---

## 🎯 For Competition Judges

**Demo Account:**
- Email: `demo@charlotteconnect.org`
- Password: `demo2026`

**What to Test:**
1. Login with demo account
2. Browse directory and save resources
3. View profile page
4. Sign out and sign back in
5. Saved resources persist!

---

## 🎉 You're All Set!

You now have a fully functional authentication system using Firebase - the same technology used by Spotify, The New York Times, and thousands of other companies.

**This is NOT a mockup - it's real, production-ready authentication!**

Good luck with your TSA competition! 🏆
