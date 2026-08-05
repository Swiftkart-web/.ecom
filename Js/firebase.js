/* ==========================================================
   SWIFTKART FIREBASE.JS
   Shared Firebase Configuration
   Supports:
   - Firebase Authentication
   - Firestore Database
   ========================================================== */

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* ==========================================================
   FIREBASE CONFIG
   ========================================================== */

const firebaseConfig = {

    apiKey:
        "AIzaSyALCaTAZy4alM_p7Y0GXPdmX-k7Zp_tr8U",

    authDomain:
        "swiftkart-web.firebaseapp.com",

    projectId:
        "swiftkart-web",

    storageBucket:
        "swiftkart-web.firebasestorage.app",

    messagingSenderId:
        "1063383144416",

    appId:
        "1:1063383144416:web:29b62c487f46c2c1b9fd85"

};


/* ==========================================================
   INITIALIZE FIREBASE
   ========================================================== */

const app =
    initializeApp(firebaseConfig);


/* ==========================================================
   FIREBASE AUTHENTICATION
   ========================================================== */

const auth =
    getAuth(app);


/* ==========================================================
   FIRESTORE
   ========================================================== */

const db =
    getFirestore(app);


/* ==========================================================
   EXPORT
   ========================================================== */

export {
    app,
    auth,
    db
};


/* ==========================================================
   DEBUG
   ========================================================== */

console.log(
    "SwiftKart Firebase initialized successfully."
);