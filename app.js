// app.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// 🔴 YOUR FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyBDDcaOYBsPFv5-bOnUe_Z-fF82tqNr5xg",
  authDomain: "retailos-management--system.firebaseapp.com",
  projectId: "retailos-management--system",
  storageBucket: "retailos-management--system.firebasestorage.app",
  messagingSenderId: "1078114824015",
  appId: "1:1078114824015:web:2e3fb7d73279766b785f3a",
  measurementId: "G-WW3GTDB3DD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// --- LOGIN LOGIC ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('errorMsg');
        const loginBtn = document.getElementById('loginBtn');
        
        loginBtn.textContent = "Logging in...";
        errorDiv.textContent = "";

        try {
            // 1. Authenticate with Firebase
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // 2. Check the 'users' collection for their role
            const userDocRef = doc(db, "users", user.uid);
            const userDocSnap = await getDoc(userDocRef);

            if (userDocSnap.exists()) {
                const role = userDocSnap.data().role;
                // Admin goes to Launcher, Attendant goes to POS
                if (role === 'admin') {
                    window.location.href = 'admin-home.html';
                } else {
                    window.location.href = 'pos.html';
                }
            } else {
                // Fallback if user exists in Auth but not in Firestore
                errorDiv.textContent = "User account not fully set up. Contact Admin.";
                await signOut(auth);
                loginBtn.textContent = "Sign In";
            }
        } catch (error) {
            errorDiv.textContent = "Login failed: " + error.message;
            loginBtn.textContent = "Sign In";
        }
    });
}

// --- PAGE PROTECTION & NAVIGATION ---
const currentPage = window.location.pathname.split('/').pop() || 'index.html';

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        // If not logged in, kick out to index.html (the login page)
        if (currentPage !== 'index.html' && currentPage !== '') {
            window.location.href = 'index.html'; 
        }
    } else {
        // If they are logged in, verify their role before letting them view a page
        if (currentPage === 'index.html' || currentPage === '') {
            const userDoc = await getDoc(doc(db, "users", user.uid));
            if(userDoc.exists() && userDoc.data().role === 'admin') {
                window.location.href = 'admin-home.html';
            } else {
                window.location.href = 'pos.html';
            }
        } 
        // SECURITY CHECK: If Attendant tries to open admin-home.html, kick them out
        else if (currentPage === 'admin-home.html') {
            const userDoc = await getDoc(doc(db, "users", user.uid));
            if (!userDoc.exists() || userDoc.data().role !== 'admin') {
                alert("Access Denied. Admins only.");
                window.location.href = 'pos.html';
            }
        }
    }
});

// --- LOGOUT LOGIC ---
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        signOut(auth).then(() => {
            window.location.href = 'index.html';
        });
    });
}
