import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDq9145jTdl3DKEr4TLG0g82SF7Gya4XT0",
  authDomain: "aziarahs-eduweb.firebaseapp.com",
  projectId: "aziarahs-eduweb",
  storageBucket: "aziarahs-eduweb.firebasestorage.app",
  messagingSenderId: "960200060337",
  appId: "1:960200060337:web:0f8c5b662f1e968168a190"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function register() {
  try {
    const cred = await createUserWithEmailAndPassword(auth, 'ansarahammad369@gmail.com', 'admin123456');
    const user = cred.user;
    console.log('Created user:', user.uid);
    
    await setDoc(doc(db, 'users', user.uid), {
      id: user.uid,
      email: 'ansarahammad369@gmail.com',
      displayName: 'Super Administrator',
      role: 'super_admin',
      institutionId: 'INST-DEMO',
      tenantId: 'INST-DEMO',
      status: 'active',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    console.log('User profile saved in Firestore.');
    process.exit(0);
  } catch (err: any) {
    if (err.code === 'auth/email-already-in-use') {
      console.log('User already exists! Attempting to login and update role...');
      try {
         const cred2 = await signInWithEmailAndPassword(auth, 'ansarahammad369@gmail.com', 'admin123456');
         const user2 = cred2.user;
         await setDoc(doc(db, 'users', user2.uid), {
            id: user2.uid,
            email: 'ansarahammad369@gmail.com',
            displayName: 'Super Administrator',
            role: 'super_admin',
            institutionId: 'INST-DEMO',
            tenantId: 'INST-DEMO',
            status: 'active',
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
          console.log('User profile updated in Firestore.');
          process.exit(0);
      } catch(e) {
         console.error("Login failed", e);
         process.exit(1);
      }
    } else {
      console.error(err);
      process.exit(1);
    }
  }
}

register();
