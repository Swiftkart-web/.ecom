/* ==========================================================
   SWIFTKART PROFILE.JS
   Firebase Authentication Profile System
   ========================================================== */

import { auth } from "./firebase.js";

import {
    onAuthStateChanged,
    updateProfile,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


/* ==========================================================
   HTML ELEMENTS
========================================================== */

const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

const nameValue = document.getElementById("nameValue");
const emailValue = document.getElementById("emailValue");
const phoneValue = document.getElementById("phoneValue");
const uidValue = document.getElementById("uidValue");

const profilePhoto = document.getElementById("profilePhoto");

const editProfileBtn = document.getElementById("editProfileBtn");
const editModal = document.getElementById("editModal");
const closeModalBtn = document.getElementById("closeModalBtn");

const editName = document.getElementById("editName");
const editPhone = document.getElementById("editPhone");

const saveProfileBtn = document.getElementById("saveProfileBtn");

const logoutBtn = document.getElementById("logoutBtn");

const accountStatus = document.getElementById("accountStatus");

const loginModal = document.getElementById("loginModal");
const loginNowBtn = document.getElementById("loginNowBtn");
const closeLoginModalBtn = document.getElementById("closeLoginModalBtn");

const backBtn = document.getElementById("backBtn");
const settingsBtn = document.getElementById("settingsBtn");
const profileSettingsBtn = document.getElementById("profileSettingsBtn");

const ordersBtn = document.getElementById("ordersBtn");
const notificationsBtn = document.getElementById("notificationsBtn");

const copyUidBtn = document.getElementById("copyUidBtn");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");


/* ==========================================================
   CURRENT USER
========================================================== */

let currentUser = null;


/* ==========================================================
   TOAST
========================================================== */

function showToast(message) {

    if (!toast || !toastMessage) {
        alert(message);
        return;
    }

    toastMessage.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


/* ==========================================================
   LOAD PROFILE
========================================================== */

function loadProfile(user) {

    currentUser = user;

    const name =
        user.displayName ||
        localStorage.getItem("customerName") ||
        "SwiftKart User";

    const email =
        user.email ||
        localStorage.getItem("customerEmail") ||
        "No email";

    const phone =
        user.phoneNumber ||
        localStorage.getItem("customerPhone") ||
        "No phone number";


    /* ------------------------------------------
       PROFILE HEADER
    ------------------------------------------ */

    if (profileName) {
        profileName.textContent = name;
    }

    if (profileEmail) {
        profileEmail.textContent = email;
    }


    /* ------------------------------------------
       PERSONAL INFORMATION
    ------------------------------------------ */

    if (nameValue) {
        nameValue.textContent = name;
    }

    if (emailValue) {
        emailValue.textContent = email;
    }

    if (phoneValue) {
        phoneValue.textContent = phone;
    }

    if (uidValue) {
        uidValue.textContent = user.uid;
    }


    /* ------------------------------------------
       EDIT INPUTS
    ------------------------------------------ */

    if (editName) {
        editName.value =
            user.displayName ||
            localStorage.getItem("customerName") ||
            "";
    }

    if (editPhone) {
        editPhone.value =
            user.phoneNumber ||
            localStorage.getItem("customerPhone") ||
            "";
    }


    /* ------------------------------------------
       PROFILE PHOTO
    ------------------------------------------ */

    if (profilePhoto) {

        if (user.photoURL) {

            profilePhoto.src = user.photoURL;

        } else {

            profilePhoto.src = "Images/profile.png";

        }
    }


    /* ------------------------------------------
       ACCOUNT STATUS
    ------------------------------------------ */

    if (accountStatus) {

        accountStatus.classList.remove("guest");
        accountStatus.classList.add("logged-in");

        accountStatus.innerHTML = `
            <i class="fa-solid fa-circle"></i>
            Logged In
        `;
    }


    /* ------------------------------------------
       LOCAL STORAGE
    ------------------------------------------ */

    localStorage.setItem("customerName", name);
    localStorage.setItem("customerEmail", email);
    localStorage.setItem("customerPhone", phone);

}


/* ==========================================================
   AUTH STATE
========================================================== */

onAuthStateChanged(auth, (user) => {

    if (user) {

        console.log("SwiftKart user logged in:", user.uid);

        loadProfile(user);

        /* Close login modal if it was open */
        if (loginModal) {
            loginModal.classList.remove("active");
        }

    } else {

        console.log("No Firebase user logged in.");

        currentUser = null;

        showLoggedOutState();

    }

});


/* ==========================================================
   LOGGED OUT STATE
========================================================== */

function showLoggedOutState() {

    if (profileName) {
        profileName.textContent = "Guest User";
    }

    if (profileEmail) {
        profileEmail.textContent = "Not logged in";
    }

    if (nameValue) {
        nameValue.textContent = "Not set";
    }

    if (emailValue) {
        emailValue.textContent = "Not set";
    }

    if (phoneValue) {
        phoneValue.textContent = "Not set";
    }

    if (uidValue) {
        uidValue.textContent = "Guest";
    }


    if (accountStatus) {

        accountStatus.classList.remove("logged-in");
        accountStatus.classList.add("guest");

        accountStatus.innerHTML = `
            <i class="fa-solid fa-circle"></i>
            Guest Account
        `;
    }

}


/* ==========================================================
   OPEN EDIT PROFILE MODAL
========================================================== */

if (editProfileBtn) {

    editProfileBtn.addEventListener("click", () => {

        if (!currentUser) {

            if (loginModal) {
                loginModal.classList.add("active");
            } else {
                window.location.href = "login.html";
            }

            return;
        }


        /* Put current information into inputs */

        if (editName) {
            editName.value =
                currentUser.displayName ||
                localStorage.getItem("customerName") ||
                "";
        }


        if (editPhone) {
            editPhone.value =
                currentUser.phoneNumber ||
                localStorage.getItem("customerPhone") ||
                "";
        }


        if (editModal) {
            editModal.classList.add("active");
        }

    });

}


/* ==========================================================
   CLOSE EDIT MODAL
========================================================== */

if (closeModalBtn) {

    closeModalBtn.addEventListener("click", () => {

        if (editModal) {
            editModal.classList.remove("active");
        }

    });

}


/* ==========================================================
   CLOSE MODAL WHEN CLICKING OUTSIDE
========================================================== */

if (editModal) {

    editModal.addEventListener("click", (event) => {

        if (event.target === editModal) {
            editModal.classList.remove("active");
        }

    });

}


/* ==========================================================
   SAVE PROFILE
========================================================== */

if (saveProfileBtn) {

    saveProfileBtn.addEventListener("click", async () => {

        if (!currentUser) {

            showToast("Please login first.");

            return;
        }


        const newName =
            editName
                ? editName.value.trim()
                : "";

        const newPhone =
            editPhone
                ? editPhone.value.trim()
                : "";


        if (!newName) {

            showToast("Please enter your name.");

            return;
        }


        try {

            saveProfileBtn.disabled = true;

            saveProfileBtn.innerHTML = `
                <i class="fa-solid fa-spinner fa-spin"></i>
                Saving...
            `;


            /* --------------------------------------
               UPDATE FIREBASE DISPLAY NAME
            -------------------------------------- */

            await updateProfile(currentUser, {

                displayName: newName

            });


            /* --------------------------------------
               SAVE LOCAL DATA
            -------------------------------------- */

            localStorage.setItem(
                "customerName",
                newName
            );

            localStorage.setItem(
                "customerPhone",
                newPhone
            );


            /* --------------------------------------
               UPDATE SCREEN
            -------------------------------------- */

            if (profileName) {
                profileName.textContent = newName;
            }

            if (nameValue) {
                nameValue.textContent = newName;
            }

            if (phoneValue) {
                phoneValue.textContent =
                    newPhone || "No phone number";
            }


            /* --------------------------------------
               CLOSE MODAL
            -------------------------------------- */

            if (editModal) {
                editModal.classList.remove("active");
            }


            showToast("Profile updated successfully!");

            console.log("Profile saved.");


        } catch (error) {

            console.error(
                "Profile update error:",
                error
            );

            alert(
                "Unable to update profile.\n\n" +
                error.message
            );

        } finally {

            saveProfileBtn.disabled = false;

            saveProfileBtn.innerHTML = `
                <i class="fa-solid fa-check"></i>
                Save Changes
            `;

        }

    });

}


/* ==========================================================
   LOGOUT
========================================================== */

if (logoutBtn) {

    logoutBtn.addEventListener("click", async () => {

        const confirmLogout = confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmLogout) {
            return;
        }


        try {

            await signOut(auth);


            localStorage.removeItem("customerName");
            localStorage.removeItem("customerEmail");
            localStorage.removeItem("customerPhone");


            showToast("You have been logged out.");


            setTimeout(() => {

                window.location.href =
                    "login.html";

            }, 800);


        } catch (error) {

            console.error(
                "Logout error:",
                error
            );

            alert(
                "Logout failed.\n\n" +
                error.message
            );

        }

    });

}


/* ==========================================================
   LOGIN BUTTON
========================================================== */

if (loginNowBtn) {

    loginNowBtn.addEventListener("click", () => {

        window.location.href = "login.html";

    });

}


/* ==========================================================
   CLOSE LOGIN MODAL
========================================================== */

if (closeLoginModalBtn) {

    closeLoginModalBtn.addEventListener("click", () => {

        if (loginModal) {
            loginModal.classList.remove("active");
        }

    });

}


/* ==========================================================
   COPY USER ID
========================================================== */

if (copyUidBtn) {

    copyUidBtn.addEventListener("click", async () => {

        if (!currentUser) {

            showToast("Please login first.");

            return;
        }


        try {

            await navigator.clipboard.writeText(
                currentUser.uid
            );

            showToast("User ID copied!");

        } catch (error) {

            console.error(error);

            showToast("Unable to copy User ID.");

        }

    });

}


/* ==========================================================
   BACK BUTTON
========================================================== */

if (backBtn) {

    backBtn.addEventListener("click", () => {

        if (document.referrer) {

            history.back();

        } else {

            window.location.href = "index.html";

        }

    });

}


/* ==========================================================
   SETTINGS
========================================================== */

if (settingsBtn) {

    settingsBtn.addEventListener("click", () => {

        window.location.href = "settings.html";

    });

}

if (profileSettingsBtn) {

    profileSettingsBtn.addEventListener("click", () => {

        window.location.href = "setting.html";

    });

}


/* ==========================================================
   ORDERS
========================================================== */

if (ordersBtn) {

    ordersBtn.addEventListener("click", () => {

        window.location.href = "order-history.html";

    });

}


/* ==========================================================
   NOTIFICATIONS
========================================================== */

if (notificationsBtn) {

    notificationsBtn.addEventListener("click", () => {

        window.location.href = "notifications.html";

    });

}


/* ==========================================================
   PROFILE IMAGE ERROR
========================================================== */

if (profilePhoto) {

    profilePhoto.addEventListener("error", () => {

        profilePhoto.src = "Images/logo.jpg";

    });

}


/* ==========================================================
   DEBUG FUNCTION
========================================================== */

window.getSwiftKartUser = function() {

    if (!currentUser) {

        console.log("No user currently logged in.");

        return null;

    }


    console.log("SwiftKart User:", currentUser);

    console.log("UID:", currentUser.uid);

    console.log("Name:", currentUser.displayName);

    console.log("Email:", currentUser.email);

    console.log("Phone:", currentUser.phoneNumber);


    return currentUser;

};


/* ==========================================================
   END
========================================================== */