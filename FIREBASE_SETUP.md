# Firebase Authentication Setup Guide
## Charlotte Connect - TSA Webmaster 2026

This guide will walk you through setting up Firebase Authentication for your Charlotte Connect website.

---

## Phase 1: Create Firebase Project

### Step 1: Go to Firebase Console
1. Visit [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. Sign in with your Google account
3. Click **"Add project"** or **"Create a project"**

### Step 2: Configure Your Project
1. **Project name**: Enter `charlotte-connect` (or your preferred name)
2. **Google Analytics**: You can disable this for the competition (optional)
3. Click **"Create project"**
4. Wait for the project to be created (takes ~30 seconds)
5. Click **"Continue"** when ready

---

## Phase 2: Register Your Web App

### Step 1: Add Web App to Project
1. In your Firebase project dashboard, click the **web icon** (`</>`) to add a web app
2. **App nickname**: Enter `Charlotte Connect Web`
3. **Firebase Hosting**: Leave unchecked (we're using local hosting)
4. Click **"Register app"**

### Step 2: Copy Your Configuration
You'll see a code snippet that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

**IMPORTANT**: Copy this entire configuration object!

### Step 3: Update Your Code
1. Open `js/firebase-config.js` in your code editor
2. Find the `firebaseConfig` object at the top (lines 7-14)
3. **Replace** the placeholder values with your actual Firebase configuration
4. Save the file

**Before:**
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  // ...
};
```

**After:**
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",  // Your actual API key
  authDomain: "your-project.firebaseapp.com",      // Your actual domain
  // ... (rest of your config)
};
```

---

## Phase 3: Enable Authentication Methods

### Step 1: Enable Email/Password Authentication
1. In Firebase Console, click **"Authentication"** in the left sidebar
2. Click **"Get started"** if this is your first time
3. Click the **"Sign-in method"** tab
4. Click on **"Email/Password"**
5. Toggle **"Enable"** to ON
6. Click **"Save"**

**Note**: Do NOT enable "Email link (passwordless sign-in)" - we're using traditional email/password.

---

## Phase 4: Set Up Firestore Database

### Step 1: Create Firestore Database
1. In Firebase Console, click **"Firestore Database"** in the left sidebar
2. Click **"Create database"**
3. **Security rules**: Select **"Start in test mode"** (for development)
   - We'll secure this properly later
4. **Location**: Choose `us-central` or your nearest region
5. Click **"Enable"**

### Step 2: Configure Security Rules (Important!)
1. Click the **"Rules"** tab in Firestore
2. Replace the default rules with these:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Users can only read/write their own activity
    match /userActivity/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Click **"Publish"**

**What these rules do:**
- Users can only access their own data
- Anonymous users cannot read or write anything
- Prevents unauthorized access to user profiles

---

## Phase 5: Create Demo Account (For Competition)

### Step 1: Manually Create Demo User
1. In Firebase Console, go to **"Authentication"** → **"Users"** tab
2. Click **"Add user"**
3. **Email**: `demo@charlotteconnect.org`
4. **Password**: `demo2026`
5. Click **"Add user"**

This demo account is already shown on your login page for judges to test!

---

## Phase 6: Test Your Setup

### Step 1: Start Local Server
```bash
cd /Users/kartheekeadara/Documents/Webmaster2026
python3 -m http.server 8765
```

### Step 2: Test Sign Up
1. Open `http://localhost:8765/signup.html`
2. Fill out the registration form with a test email
3. Click "Create account"
4. You should be redirected to the homepage
5. Check that you see your name/avatar in the navbar (top right)

### Step 3: Test Login
1. Click "Sign out" in the user menu
2. Go to `http://localhost:8765/login.html`
3. Enter your test credentials
4. Click "Sign in"
5. You should be redirected to the homepage and logged in

### Step 4: Test Demo Account
1. Sign out if logged in
2. Go to `http://localhost:8765/login.html`
3. Use the demo credentials shown on the page:
   - Email: `demo@charlotteconnect.org`
   - Password: `demo2026`
4. Click "Sign in"

### Step 5: Test Profile Page
1. While logged in, click your avatar/name in the navbar
2. Click "My Profile"
3. You should see your profile page with empty saved resources
4. Browse the directory and "save" some resources (feature coming next)

---

## Phase 7: Verify in Firebase Console

### Check Users
1. Go to Firebase Console → **Authentication** → **Users**
2. You should see your test account(s) listed
3. Verify email addresses and creation dates

### Check Firestore Data
1. Go to Firebase Console → **Firestore Database** → **Data**
2. You should see two collections:
   - `users` - Contains user profiles
   - `userActivity` - Contains saved resources and view history
3. Click into a user document to see their data

---

## Troubleshooting

### Issue: "Firebase SDK not loaded"
**Solution**: Make sure you have internet connection. The Firebase SDK loads from CDN.

### Issue: "Permission denied" errors
**Solution**: 
1. Check that your Firestore security rules are set correctly (Phase 4, Step 2)
2. Make sure you're logged in when trying to save data

### Issue: Login fails with "wrong-password"
**Solution**: 
1. Use the password reset feature
2. Or create a new account with signup

### Issue: "Auth domain not authorized"
**Solution**:
1. Go to Firebase Console → **Authentication** → **Settings** → **Authorized domains**
2. Add `localhost` to the list
3. Save changes

### Issue: Can't see user menu in navbar
**Solution**:
1. Check browser console for errors (F12 → Console tab)
2. Verify Firebase config is correct in `js/firebase-config.js`
3. Make sure you're actually logged in (check Firebase Console → Authentication → Users)

---

## Features Implemented

✅ **Core Authentication**
- Email/password registration
- Email/password login
- Logout functionality
- Password reset via email
- Session persistence (stay logged in)

✅ **User Interface**
- Login page with demo account info
- Sign up page with validation
- Password reset page
- User menu in navbar (shows when logged in)
- Login button (shows when logged out)
- Profile page with user info

✅ **Data Storage**
- User profiles in Firestore
- Saved resources tracking
- Browsing history tracking
- Last active timestamps

✅ **Personalization**
- Recommendations based on saved resources
- Integration with existing localStorage system
- Syncs across devices when logged in

✅ **Security**
- Firestore security rules
- Password requirements (8+ characters)
- Protected profile page (login required)
- Secure token-based authentication

---

## Next Steps (Optional Enhancements)

### Add "Save" Buttons to Resource Cards
1. Edit `directory.html` and `resource.html`
2. Add bookmark button to each resource card
3. Use `saveResource(slug)` and `unsaveResource(slug)` functions
4. Update UI to show saved state

### Add Email Verification
1. In Firebase Console → Authentication → Templates
2. Customize the verification email template
3. In `js/firebase-config.js`, add email verification after signup

### Add Profile Picture Upload
1. Enable Firebase Storage in console
2. Add file upload input to profile page
3. Store image URL in user profile document

---

## Competition Demo Tips

1. **Have the demo account ready**: Judges can use `demo@charlotteconnect.org` / `demo2026`
2. **Pre-save some resources**: Log in as demo user and save 3-4 resources before judging
3. **Show the flow**: 
   - Start logged out → Browse directory → Click "Save" → Prompted to login
   - Login → Resource is saved → View in profile
4. **Highlight security**: Mention Firestore security rules and Firebase's enterprise-grade security
5. **Emphasize real functionality**: This is NOT a mockup - it's a fully functional auth system

---

## Important Notes

⚠️ **API Keys in Code**: Your Firebase API key is safe to include in client-side code. It's not a secret - Firebase uses it to identify your project, and security is enforced through Firestore rules and Authentication.

⚠️ **Test Mode**: Your Firestore is currently in "test mode" (open for 30 days). Before deploying publicly, update security rules to production mode.

⚠️ **Free Tier Limits**: Firebase free tier includes:
- 50,000 reads/day
- 20,000 writes/day
- 10GB storage
- 50,000 authentication users

This is MORE than enough for a competition and even a production school project!

---

## Support

If you encounter any issues:
1. Check the browser console for error messages (F12 → Console)
2. Check Firebase Console for authentication/database errors
3. Verify your configuration in `js/firebase-config.js`
4. Make sure your local server is running

Good luck with your TSA competition! 🏆
