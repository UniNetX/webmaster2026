/**
 * Firebase Configuration and Authentication Utilities
 * Charlotte Connect - TSA Webmaster 2026
 */

// Firebase configuration (from Firebase Console)
const firebaseConfig = {
  apiKey: "AIzaSyCAhjyUuQn5kT6Ymn3d-M_vimXkmwKaXq4",
  authDomain: "charlotte-connect.firebaseapp.com",
  projectId: "charlotte-connect",
  storageBucket: "charlotte-connect.firebasestorage.app",
  messagingSenderId: "232139279628",
  appId: "1:232139279628:web:991c9e743be9c8255a4d29"
};

// Initialize Firebase
let auth = null;
let db = null;

// Initialize Firebase when the script loads
function initializeFirebase() {
  try {
    if (typeof firebase !== 'undefined') {
      firebase.initializeApp(firebaseConfig);
      auth = firebase.auth();
      db = firebase.firestore();
      console.log('Firebase initialized successfully');
      
      // Set up auth state listener
      setupAuthStateListener();
    } else {
      console.error('Firebase SDK not loaded');
    }
  } catch (error) {
    console.error('Error initializing Firebase:', error);
  }
}

// Auth state listener - runs whenever user logs in/out
function setupAuthStateListener() {
  auth.onAuthStateChanged(function(user) {
    if (user) {
      // User is signed in
      console.log('User signed in:', user.email);
      updateUIForLoggedInUser(user);
      
      // Sync personalization data
      if (typeof syncUserData === 'function') {
        syncUserData(user.uid);
      }
    } else {
      // User is signed out
      console.log('User signed out');
      updateUIForLoggedOutUser();
    }
  });
}

// Update UI when user is logged in
function updateUIForLoggedInUser(user) {
  // Update navbar
  const loginBtn = document.getElementById('login-btn');
  const userMenu = document.getElementById('user-menu');
  
  if (loginBtn) loginBtn.style.display = 'none';
  if (userMenu) {
    userMenu.style.display = 'block';
    const userName = document.getElementById('user-name');
    const userEmail = document.getElementById('user-email');
    if (userName) userName.textContent = user.displayName || user.email.split('@')[0];
    if (userEmail) userEmail.textContent = user.email;
  }
  
  // Show personalized content
  const personalizedSections = document.querySelectorAll('.requires-auth');
  personalizedSections.forEach(function(section) {
    section.style.display = 'block';
  });
  
  // Hide login prompts
  const loginPrompts = document.querySelectorAll('.login-prompt');
  loginPrompts.forEach(function(prompt) {
    prompt.style.display = 'none';
  });

  // Refresh recommendations with user's name
  if (typeof window.refreshRecommendations === 'function') {
    window.refreshRecommendations(user);
  }
}

// Update UI when user is logged out
function updateUIForLoggedOutUser() {
  // Update navbar
  const loginBtn = document.getElementById('login-btn');
  const userMenu = document.getElementById('user-menu');
  
  if (loginBtn) loginBtn.style.display = 'block';
  if (userMenu) userMenu.style.display = 'none';
  
  // Hide personalized content
  const personalizedSections = document.querySelectorAll('.requires-auth');
  personalizedSections.forEach(function(section) {
    section.style.display = 'none';
  });
  
  // Show login prompts
  const loginPrompts = document.querySelectorAll('.login-prompt');
  loginPrompts.forEach(function(prompt) {
    prompt.style.display = 'block';
  });
}

// Sign up with email and password
async function signUpWithEmail(email, password, displayName) {
  try {
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;
    
    // Update display name
    if (displayName) {
      await user.updateProfile({
        displayName: displayName
      });
    }
    
    // Create user document in Firestore
    await db.collection('users').doc(user.uid).set({
      email: email,
      displayName: displayName || '',
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      preferences: {
        categories: [],
        location: 'Charlotte, NC'
      }
    });
    
    // Create user activity document
    await db.collection('userActivity').doc(user.uid).set({
      savedResources: [],
      savedEvents: [],
      viewedResources: [],
      searchHistory: [],
      lastActive: firebase.firestore.FieldValue.serverTimestamp()
    });
    
    return { success: true, user: user };
  } catch (error) {
    console.error('Sign up error:', error);
    return { success: false, error: error.message };
  }
}

// Sign in with email and password
async function signInWithEmail(email, password) {
  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    
    // Update last active timestamp
    await db.collection('userActivity').doc(userCredential.user.uid).update({
      lastActive: firebase.firestore.FieldValue.serverTimestamp()
    });
    
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error('Sign in error:', error);
    return { success: false, error: error.message };
  }
}

// Sign out
async function signOut() {
  try {
    await auth.signOut();
    return { success: true };
  } catch (error) {
    console.error('Sign out error:', error);
    return { success: false, error: error.message };
  }
}

// Send password reset email
async function sendPasswordReset(email) {
  try {
    await auth.sendPasswordResetEmail(email);
    return { success: true };
  } catch (error) {
    console.error('Password reset error:', error);
    return { success: false, error: error.message };
  }
}

// Get current user
function getCurrentUser() {
  return auth ? auth.currentUser : null;
}

// Check if user is logged in
function isUserLoggedIn() {
  return auth && auth.currentUser !== null;
}

// Save resource to user's favorites
async function saveResource(resourceSlug) {
  const user = getCurrentUser();
  if (!user) {
    return { success: false, error: 'User not logged in' };
  }
  
  try {
    await db.collection('userActivity').doc(user.uid).update({
      savedResources: firebase.firestore.FieldValue.arrayUnion(resourceSlug),
      lastActive: firebase.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error saving resource:', error);
    return { success: false, error: error.message };
  }
}

// Remove resource from user's favorites
async function unsaveResource(resourceSlug) {
  const user = getCurrentUser();
  if (!user) {
    return { success: false, error: 'User not logged in' };
  }
  
  try {
    await db.collection('userActivity').doc(user.uid).update({
      savedResources: firebase.firestore.FieldValue.arrayRemove(resourceSlug)
    });
    return { success: true };
  } catch (error) {
    console.error('Error unsaving resource:', error);
    return { success: false, error: error.message };
  }
}

// Get user's saved resources
async function getSavedResources() {
  const user = getCurrentUser();
  if (!user) {
    return [];
  }
  
  try {
    const doc = await db.collection('userActivity').doc(user.uid).get();
    if (doc.exists) {
      return doc.data().savedResources || [];
    }
    return [];
  } catch (error) {
    console.error('Error getting saved resources:', error);
    return [];
  }
}

// Save event to user's bookmarks
async function saveEvent(eventId) {
  const user = getCurrentUser();
  if (!user) {
    return { success: false, error: 'User not logged in' };
  }
  try {
    await db.collection('userActivity').doc(user.uid).update({
      savedEvents: firebase.firestore.FieldValue.arrayUnion(eventId),
      lastActive: firebase.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    if (error.code === 'not-found' || error.message && error.message.includes('No document')) {
      await db.collection('userActivity').doc(user.uid).set({
        savedResources: [],
        savedEvents: [eventId],
        viewedResources: [],
        searchHistory: [],
        lastActive: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
      return { success: true };
    }
    console.error('Error saving event:', error);
    return { success: false, error: error.message };
  }
}

// Remove event from user's bookmarks
async function unsaveEvent(eventId) {
  const user = getCurrentUser();
  if (!user) {
    return { success: false, error: 'User not logged in' };
  }
  try {
    await db.collection('userActivity').doc(user.uid).update({
      savedEvents: firebase.firestore.FieldValue.arrayRemove(eventId)
    });
    return { success: true };
  } catch (error) {
    console.error('Error unsaving event:', error);
    return { success: false, error: error.message };
  }
}

// Get user's saved event IDs
async function getSavedEvents() {
  const user = getCurrentUser();
  if (!user) {
    return [];
  }
  try {
    const doc = await db.collection('userActivity').doc(user.uid).get();
    if (doc.exists) {
      return doc.data().savedEvents || [];
    }
    return [];
  } catch (error) {
    console.error('Error getting saved events:', error);
    return [];
  }
}

// Track resource view
async function trackResourceView(resourceSlug) {
  const user = getCurrentUser();
  if (!user) {
    return;
  }
  
  try {
    await db.collection('userActivity').doc(user.uid).update({
      viewedResources: firebase.firestore.FieldValue.arrayUnion(resourceSlug),
      lastActive: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (error) {
    console.error('Error tracking view:', error);
  }
}

// Initialize Firebase when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeFirebase);
} else {
  initializeFirebase();
}
