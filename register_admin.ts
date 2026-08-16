import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import appletConfig from './firebase-applet-config.json' assert { type: 'json' };

const app = initializeApp(appletConfig);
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
    console.log('User profile saved in Firestore. You can now login with ansarahammad369@gmail.com / admin123456');
    process.exit(0);
  } catch (err: any) {
    if (err.code === 'auth/email-already-in-use') {
      console.log('User already exists!');
    } else {
      console.error(err);
    }
    process.exit(1);
  }
}

register();
