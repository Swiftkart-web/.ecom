/* ==========================================================
   SWIFTKART SIGNUP.JS
   Firebase Authentication + Firestore
   ========================================================== */


/* ==========================================================
   FIREBASE
   ========================================================== */

import {

    auth,

    db

} from "./firebase.js";


import {

    createUserWithEmailAndPassword,

    updateProfile

} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


import {

    doc,

    setDoc,

    serverTimestamp

} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* ==========================================================
   HTML ELEMENTS
   ========================================================== */

const signupForm =
    document.getElementById("signupForm");

const fullNameInput =
    document.getElementById("fullName");

const emailInput =
    document.getElementById("email");

const phoneInput =
    document.getElementById("phone");

const passwordInput =
    document.getElementById("password");

const confirmPasswordInput =
    document.getElementById("confirmPassword");

const termsInput =
    document.getElementById("terms");

const signupBtn =
    document.getElementById("signupBtn");

const signupBtnText =
    document.getElementById("signupBtnText");

const messageBox =
    document.getElementById("messageBox");

const togglePassword =
    document.getElementById("togglePassword");

const toggleConfirmPassword =
    document.getElementById("toggleConfirmPassword");


/* ==========================================================
   DEBUG
   ========================================================== */

console.log(
    "SwiftKart Signup.js loaded."
);


/* ==========================================================
   SHOW MESSAGE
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


/* ==========================================================
   CLEAR MESSAGE
   ========================================================== */

function clearMessage() {

    messageBox.textContent = "";

    messageBox.className =
        "message-box";

}


/* ==========================================================
   LOADING
   ========================================================== */

function setLoading(
    loading
) {

    signupBtn.disabled =
        loading;

    if (loading) {

        signupBtn.classList.add(
            "loading"
        );

        signupBtnText.textContent =
            "Creating Account...";

    }

    else {

        signupBtn.classList.remove(
            "loading"
        );

        signupBtnText.textContent =
            "Create Account";

    }

}


/* ==========================================================
   PASSWORD VISIBILITY
   ========================================================== */

function togglePasswordVisibility(
    input
) {

    if (
        input.type ===
        "password"
    ) {

        input.type =
            "text";

    }

    else {

        input.type =
            "password";

    }

}


/* ==========================================================
   TOGGLE PASSWORD
   ========================================================== */

togglePassword.addEventListener(

    "click",

    function () {

        togglePasswordVisibility(
            passwordInput
        );

    }

);


/* ==========================================================
   TOGGLE CONFIRM PASSWORD
   ========================================================== */

toggleConfirmPassword.addEventListener(

    "click",

    function () {

        togglePasswordVisibility(
            confirmPasswordInput
        );

    }

);


/* ==========================================================
   PHONE INPUT
   ========================================================== */

phoneInput.addEventListener(

    "input",

    function () {

        this.value =
            this.value.replace(
                /\D/g,
                ""
            ).slice(0, 10);

    }

);


/* ==========================================================
   VALIDATE PASSWORD
   ========================================================== */

function validatePassword(
    password
) {

    if (
        password.length < 6
    ) {

        return (
            "Password must contain at least 6 characters."
        );

    }

    return null;

}


/* ==========================================================
   FIREBASE ERROR
   ========================================================== */

function getFirebaseErrorMessage(
    error
) {

    switch (
        error.code
    ) {

        case "auth/email-already-in-use":

            return (
                "This email is already registered. Please login instead."
            );


        case "auth/invalid-email":

            return (
                "Please enter a valid email address."
            );


        case "auth/weak-password":

            return (
                "Password is too weak. Use at least 6 characters."
            );


        case "auth/network-request-failed":

            return (
                "Network error. Please check your internet connection."
            );


        case "auth/operation-not-allowed":

            return (
                "Email/Password authentication is not enabled in Firebase Console."
            );


        default:

            return (
                error.message ||
                "Unable to create your account."
            );

    }

}


/* ==========================================================
   SIGNUP
   ========================================================== */

signupForm.addEventListener(

    "submit",

    async function (event) {

        event.preventDefault();

        clearMessage();


        /* ----------------------------------------------
           GET VALUES
        ---------------------------------------------- */

        const fullName =
            fullNameInput.value.trim();


        const email =
            emailInput.value.trim()
                .toLowerCase();


        const phone =
            phoneInput.value.trim();


        const password =
            passwordInput.value;


        const confirmPassword =
            confirmPasswordInput.value;


        /* ----------------------------------------------
           BASIC VALIDATION
        ---------------------------------------------- */

        if (
            fullName.length < 2
        ) {

            showMessage(
                "Please enter your full name."
            );

            return;

        }


        if (
            !/^\d{10}$/.test(phone)
        ) {

            showMessage(
                "Please enter a valid 10-digit phone number."
            );

            return;

        }


        const passwordError =
            validatePassword(
                password
            );


        if (passwordError) {

            showMessage(
                passwordError
            );

            return;

        }


        if (
            password !==
            confirmPassword
        ) {

            showMessage(
                "Passwords do not match."
            );

            return;

        }


        if (
            !termsInput.checked
        ) {

            showMessage(
                "Please accept the terms and privacy policy."
            );

            return;

        }


        /* ----------------------------------------------
           START LOADING
        ---------------------------------------------- */

        setLoading(true);


        try {

            /* ------------------------------------------
               CREATE FIREBASE USER
            ------------------------------------------ */

            const credential =
                await createUserWithEmailAndPassword(

                    auth,

                    email,

                    password

                );


            const user =
                credential.user;


            console.log(
                "Firebase account created."
            );


            console.log(
                "Firebase UID:",
                user.uid
            );


            /* ------------------------------------------
               UPDATE FIREBASE DISPLAY NAME
            ------------------------------------------ */

            await updateProfile(

                user,

                {

                    displayName:
                        fullName

                }

            );


            /* ------------------------------------------
               SAVE USER PROFILE
               Firestore:

               users
                 └── UID
            ------------------------------------------ */

            await setDoc(

                doc(
                    db,
                    "users",
                    user.uid
                ),

                {

                    uid:
                        user.uid,

                    fullName:
                        fullName,

                    email:
                        email,

                    phone:
                        phone,

                    createdAt:
                        serverTimestamp(),

                    updatedAt:
                        serverTimestamp()

                }

            );


            /* ------------------------------------------
               LOCAL STORAGE
               ------------------------------------------ */

            localStorage.setItem(
                "customerName",
                fullName
            );


            localStorage.setItem(
                "customerEmail",
                email
            );


            localStorage.setItem(
                "customerPhone",
                phone
            );


            localStorage.setItem(
                "swiftkartUserId",
                user.uid
            );


            /* ------------------------------------------
               SUCCESS
            ------------------------------------------ */

            showMessage(

                "Account created successfully! Redirecting...",

                "success"

            );


            /* ------------------------------------------
               REDIRECT
            ------------------------------------------ */

            setTimeout(

                function () {

                    window.location.href =
                        "dashboard.html";

                },

                1200

            );

        }

        catch (error) {

            console.error(
                "Signup error:",
                error
            );


            showMessage(
                getFirebaseErrorMessage(
                    error
                )
            );


            setLoading(false);

        }

    }

);