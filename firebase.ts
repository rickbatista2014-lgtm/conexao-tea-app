
import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBgNAPna2N0J-QL6YKhq_9Tyrdw8quwiYU",
  authDomain: "conexao998-ae774.firebaseapp.com",
  projectId: "conexao998-ae774",
  storageBucket: "conexao998-ae774.appspot.com",
  messagingSenderId: "635463893212",
  appId: "1:635463893212:web:46dc8153047c5b0f737419",
  measurementId: "G-D193WLSW37"
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: [
    indexedDBLocalPersistence,
    browserLocalPersistence
  ]
});

const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
