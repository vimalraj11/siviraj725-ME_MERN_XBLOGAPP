import { initializeApp } from 'firebase/app'
import { GoogleAuthProvider, getAuth, signInWithPopup, signOut } from 'firebase/auth'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = Boolean(config.apiKey && config.authDomain)

let auth = null

// Initialise lazily: getAuth throws when the keys are missing.
const getFirebaseAuth = () => {
  if (!isFirebaseConfigured) throw new Error('Google login is not configured yet.')
  if (!auth) auth = getAuth(initializeApp(config))
  return auth
}

/** Opens the Google popup and returns the profile the backend needs. */
export async function signInWithGoogle() {
  const res = await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider())
  const { displayName, email, photoURL } = res.user
  return { name: displayName, email, avatar: photoURL || '' }
}

export const signOutGoogle = () => (auth ? signOut(auth) : Promise.resolve())
