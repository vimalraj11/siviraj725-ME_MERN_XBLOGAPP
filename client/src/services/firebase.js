const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = Boolean(config.apiKey && config.authDomain)

let authPromise = null

// Loaded on first use: keeps Firebase out of the main bundle,
// and getAuth would throw at start-up when the keys are missing.
const getFirebaseAuth = () => {
  if (!isFirebaseConfigured) return Promise.reject(new Error('Google login is not configured yet.'))
  if (!authPromise) {
    authPromise = Promise.all([import('firebase/app'), import('firebase/auth')]).then(
      ([{ initializeApp }, firebaseAuth]) => ({ auth: firebaseAuth.getAuth(initializeApp(config)), firebaseAuth }),
    )
  }
  return authPromise
}

/** Opens the Google popup and returns the profile the backend needs. */
export async function signInWithGoogle() {
  const { auth, firebaseAuth } = await getFirebaseAuth()
  const res = await firebaseAuth.signInWithPopup(auth, new firebaseAuth.GoogleAuthProvider())
  const { displayName, email, photoURL } = res.user
  return { name: displayName, email, avatar: photoURL || '' }
}

export const signOutGoogle = () =>
  authPromise ? authPromise.then(({ auth, firebaseAuth }) => firebaseAuth.signOut(auth)) : Promise.resolve()
