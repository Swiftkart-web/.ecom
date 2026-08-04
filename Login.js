/* ==========================================================
   SWIFTKART LOGIN.JS
   Firebase Email / Password Authentication
   ========================================================== */


/* ==========================================================
   FIREBASE
   ========================================================== */

import {

    auth

} from "./firebase.js";


import {

    signInWithEmailAndPassword,

    setPersistence,

    browserLocalPersistence,

    browserSessionPersistence,

    onAuthStateChanged

} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


/* ==========================================================
   HTML ELEMENTS
   ========================================================== */

const loginForm =
    document.getElementById("loginForm");

const emailInput =
    document.getElementById("email");

const passwordInput =
    document.getElementById("password");

const rememberMe =
    document.getElementById("rememberMe");

const loginBtn =
    document.getElementById("loginBtn");

const loginBtnText =
    document.getElementById("loginBtnText");

const messageBox =
    document.getElementById("messageBox");

const togglePassword =
    document.getElementById("togglePassword");


/* ==========================================================
   DEBUG
   ========================================================== */

console.log(
    "SwiftKart Login.js loaded."
);


/* ==========================================================
   MESSAGE
   ========================================================== */

function showMessage(
    message,
    type = "error"
) {

    messageBox.textContent =
        message;

    messageBox.className =
        "message-box " + type;

}


function clearMessage() {

    messageBox.textContent =
        "";

    messageBox.className =
        "message-box";

}


/* ==========================================================
   LOADING
   ========================================================== */

function setLoading(
    loading
) {

    loginBtn.disabled =
        loading;


    if (loading) {

        loginBtn.classList.add(
            "loading"
        );

        loginBtnText.textContent =
            "Logging in...";

    }

    else {

        loginBtn.classList.remove(
            "loading"
        );

        loginBtnText.textContent =
            "Login";

    }

}


/* ==========================================================
   SHOW / HIDE PASSWORD
   ========================================================== */

togglePassword.addEventListener(

    "click",

    function () {

        if (
            passwordInput.type ===
            "password"
        ) {

            passwordInput.type =
                "text";

        }

        else {

            passwordInput.type =
                "password";

        }

    }

);


/* ==========================================================
   FIREBASE ERROR MESSAGE
   ========================================================== */

function getLoginErrorMessage(
    error
) {

    switch (
        error.code
    ) {

        case "auth/invalid-credential":

            return (
                "Incorrect email or password."
            );


        case "auth/invalid-email":

            return (
                "Please enter a valid email address."
            );


        case "auth/user-disabled":

            return (
                "This account has been disabled."
            );


        case "auth/user-not-found":

            return (
                "No account was found with this email."
            );


        case "auth/wrong-password":

            return (
                "Incorrect password."
            );


        case "auth/too-many-requests":

            return (
                "Too many login attempts. Please wait and try again later."
            );


        case "auth/network-request-failed":

            return (
                "Network error. Check your internet connection."
            );


        case "auth/operation-not-allowed":

            return (
                "Email/Password login is not enabled in Firebase."
            );


        default:

            return (
                error.message ||
                "Unable to login."
            );

    }

}


/* ==========================================================
   LOGIN FORM
   ========================================================== */

loginForm.addEventListener(

    "submit",

    async function (event) {

        event.preventDefault();

        clearMessage();


        const email =
            emailInput.value
                .trim()
                .toLowerCase();


        const password =
            passwordInput.value;


        if (!email) {

            showMessage(
                "Please enter your email address."
            );

            return;

        }


        if (!password) {

            showMessage(
                "Please enter your password."
            );

            return;

        }


        setLoading(true);


        try {

            /* ------------------------------------------
               PERSISTENCE
            ------------------------------------------ */

            if (
                rememberMe.checked
            ) {

                await setPersistence(

                    auth,

                    browserLocalPersistence

                );

            }

            else {

                await setPersistence(

                    auth,

                    browserSessionPersistence

                );

            }


            /* ------------------------------------------
               LOGIN
            ------------------------------------------ */

            const credential =
                await signInWithEmailAndPassword(

                    auth,

                    email,

                    password

                );


            const user =
                credential.user;


            /* ------------------------------------------
               USER INFORMATION
            ------------------------------------------ */

            console.log(
                "Login successful."
            );


            console.log(
                "Firebase UID:",
                user.uid
            );


            console.log(
                "Email:",
                user.email
            );


            /* ------------------------------------------
               LOCAL STORAGE
            ------------------------------------------ */

            localStorage.setItem(

                "customerEmail",

                user.email || ""

            );


            localStorage.setItem(

                "customerName",

                user.displayName ||
                "Customer"

            );


            localStorage.setItem(

                "swiftkartUserId",

                user.uid

            );


            /* ------------------------------------------
               SUCCESS
            ------------------------------------------ */

            showMessage(

                "Login successful! Redirecting...",

                "success"

            );


            setTimeout(

                function () {

                    window.location.href =
                        "dashboard.html";

                },

                900

            );

        }

        catch (error) {

            console.error(
                "Login error:",
                error
            );


            showMessage(

                getLoginErrorMessage(
                    error
                )

            );


            setLoading(false);

        }

    }

);


/* ==========================================================
   AUTH STATE CHECK
   ========================================================== */

onAuthStateChanged(

    auth,

    function (user) {

        if (user) {

            console.log(
                "Currently authenticated UID:",
                user.uid
            );

        }

    }

);


/* ==========================================================
   END
   ========================================================== */