/* ==========================================================
   SWIFTKART SETTINGS.JS
   Firebase Auth + Firestore Preferences
   + Customer Information
   + LocalStorage Cache

   FIRESTORE:

   Users
      └── USER_UID
           └── settings
                └── preferences
   ========================================================== */


import {
    getAuth,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


import {
    app,
    db
} from "./firebase.js";


/* ==========================================================
   FIREBASE AUTH
   ========================================================== */

const auth =
    getAuth(app);


/* ==========================================================
   CURRENT USER
   ========================================================== */

let currentUser = null;


/* ==========================================================
   HTML ELEMENTS
   ========================================================== */

const profileAvatar =
    document.getElementById("profileAvatar");

const profileName =
    document.getElementById("profileName");

const profileEmail =
    document.getElementById("profileEmail");

const darkModeToggle =
    document.getElementById("darkModeToggle");

const fontSizeSelect =
    document.getElementById("fontSizeSelect");

const notificationToggle =
    document.getElementById("notificationToggle");

const emailNotificationToggle =
    document.getElementById("emailNotificationToggle");

const orderNotificationToggle =
    document.getElementById("orderNotificationToggle");

const saveSettingsBtn =
    document.getElementById("saveSettingsBtn");

const resetSettingsBtn =
    document.getElementById("resetSettingsBtn");

const logoutBtn =
    document.getElementById("logoutBtn");

const backBtn =
    document.getElementById("backBtn");

const settingsToast =
    document.getElementById("settingsToast");


/* ==========================================================
   CUSTOMER INFORMATION INPUTS
   ========================================================== */

const customerNameInput =
    document.getElementById("customerNameInput");

const customerPhoneInput =
    document.getElementById("customerPhoneInput");

const customerAddressInput =
    document.getElementById("customerAddressInput");

const customerCityInput =
    document.getElementById("customerCityInput");

const customerStateInput =
    document.getElementById("customerStateInput");

const customerPincodeInput =
    document.getElementById("customerPincodeInput");


/* ==========================================================
   DEFAULT SETTINGS
   ========================================================== */

const DEFAULT_SETTINGS = {

    darkMode: false,

    fontSize: "medium",

    theme: "white",

    notifications: true,

    emailNotifications: true,

    orderNotifications: true

};


/* ==========================================================
   FIRESTORE SETTINGS LOCATION
   ========================================================== */

function getSettingsReference(uid) {

    return doc(
        db,
        "Users",
        uid,
        "settings",
        "preferences"
    );

}


/* ==========================================================
   TOAST
   ========================================================== */

function showToast(message) {

    if (!settingsToast) {

        alert(message);

        return;

    }


    settingsToast.textContent =
        message;


    settingsToast.classList.add(
        "show"
    );


    setTimeout(
        () => {

            settingsToast.classList.remove(
                "show"
            );

        },
        2500
    );

}


/* ==========================================================
   FIREBASE LOGIN CHECK
   ========================================================== */

onAuthStateChanged(
    auth,
    async (user) => {

        console.log(
            "Firebase Auth user:",
            user
        );


        /* ==================================================
           NOT LOGGED IN
           ================================================== */

        if (!user) {

            console.log(
                "No user logged in."
            );


            window.location.replace(
                "Signup.html"
            );


            return;

        }


        /* ==================================================
           LOGGED IN
           ================================================== */

        currentUser = user;


        console.log(
            "Logged in UID:",
            user.uid
        );


        /*
           Save UID locally
        */

        localStorage.setItem(
            "firebaseUID",
            user.uid
        );


        /*
           Load profile
        */

        loadUserProfile(
            user
        );


        /*
           Load customer information
        */

        loadCustomerInformation();


        /*
           Load settings from Firebase
        */

        await loadSettingsFromFirebase(
            user.uid
        );

    }
);


/* ==========================================================
   LOAD FIREBASE USER PROFILE
   ========================================================== */

function loadUserProfile(user) {

    const savedCustomerName =
        localStorage.getItem(
            "customerName"
        );


    const savedCustomerEmail =
        localStorage.getItem(
            "customerEmail"
        );


    /* USER NAME */

    if (profileName) {

        profileName.textContent =
            user.displayName ||
            savedCustomerName ||
            "SwiftKart User";

    }


    /* USER EMAIL */

    if (profileEmail) {

        profileEmail.textContent =
            user.email ||
            savedCustomerEmail ||
            "Email not added";

    }


    /* USER PHOTO */

    if (profileAvatar) {

        if (user.photoURL) {

            profileAvatar.src =
                user.photoURL;

        }

        else {

            profileAvatar.src =
                "Images/profile.png";

        }

    }


    /* SAVE BASIC USER DATA */

    if (user.displayName) {

        localStorage.setItem(
            "customerName",
            user.displayName
        );

    }


    if (user.email) {

        localStorage.setItem(
            "customerEmail",
            user.email
        );

    }

}


/* ==========================================================
   LOAD CUSTOMER INFORMATION
   ========================================================== */

function loadCustomerInformation() {

    if (customerNameInput) {

        customerNameInput.value =
            localStorage.getItem(
                "customerName"
            ) || "";

    }


    if (customerPhoneInput) {

        customerPhoneInput.value =
            localStorage.getItem(
                "customerPhone"
            ) || "";

    }


    if (customerAddressInput) {

        customerAddressInput.value =
            localStorage.getItem(
                "customerAddress"
            ) || "";

    }


    if (customerCityInput) {

        customerCityInput.value =
            localStorage.getItem(
                "customerCity"
            ) || "";

    }


    if (customerStateInput) {

        customerStateInput.value =
            localStorage.getItem(
                "customerState"
            ) || "";

    }


    if (customerPincodeInput) {

        customerPincodeInput.value =
            localStorage.getItem(
                "customerPincode"
            ) || "";

    }

}


/* ==========================================================
   SAVE CUSTOMER INFORMATION
   ========================================================== */

function saveCustomerInformation() {

    if (customerNameInput) {

        localStorage.setItem(
            "customerName",
            customerNameInput.value.trim()
        );

    }


    if (customerPhoneInput) {

        localStorage.setItem(
            "customerPhone",
            customerPhoneInput.value.trim()
        );

    }


    if (customerAddressInput) {

        localStorage.setItem(
            "customerAddress",
            customerAddressInput.value.trim()
        );

    }


    if (customerCityInput) {

        localStorage.setItem(
            "customerCity",
            customerCityInput.value.trim()
        );

    }


    if (customerStateInput) {

        localStorage.setItem(
            "customerState",
            customerStateInput.value.trim()
        );

    }


    if (customerPincodeInput) {

        localStorage.setItem(
            "customerPincode",
            customerPincodeInput.value.trim()
        );

    }

}


/* ==========================================================
   LOAD SETTINGS FROM FIRESTORE
   ========================================================== */

async function loadSettingsFromFirebase(uid) {

    try {

        console.log(
            "Loading SwiftKart settings from Firestore..."
        );


        const settingsRef =
            getSettingsReference(uid);


        const snapshot =
            await getDoc(
                settingsRef
            );


        /* ==================================================
           SETTINGS EXIST
           ================================================== */

        if (snapshot.exists()) {

            const firebaseSettings =
                snapshot.data();


            const settings = {

                ...DEFAULT_SETTINGS,

                ...firebaseSettings

            };


            console.log(
                "Firestore settings:",
                settings
            );


            /*
               Save Firebase version locally
               for fast loading.
            */

            localStorage.setItem(

                "swiftkart_settings",

                JSON.stringify(
                    settings
                )

            );


            /*
               Apply settings
            */

            applySettings(
                settings
            );


            return;

        }


        /* ==================================================
           SETTINGS DON'T EXIST
           ================================================== */

        console.log(
            "No settings document found."
        );


        /*
           Try existing LocalStorage settings first.
        */

        let localSettings = null;


        try {

            localSettings =
                JSON.parse(
                    localStorage.getItem(
                        "swiftkart_settings"
                    )
                );

        }

        catch (error) {

            console.warn(
                "Local settings invalid.",
                error
            );

        }


        const settings = {

            ...DEFAULT_SETTINGS,

            ...(localSettings || {})

        };


        /*
           Create Firestore settings
        */

        await setDoc(

            settingsRef,

            {
                ...settings,

                updatedAt:
                    serverTimestamp()
            },

            {
                merge: true
            }

        );


        /*
           Save local copy
        */

        localStorage.setItem(

            "swiftkart_settings",

            JSON.stringify(
                settings
            )

        );


        /*
           Apply
        */

        applySettings(
            settings
        );


        console.log(
            "Default settings uploaded to Firestore."
        );


    }

    catch (error) {

        console.error(
            "Firestore settings error:",
            error
        );


        /*
           Firebase failed.

           Keep website working with
           local settings.
        */

        loadLocalSettings();

    }

}


/* ==========================================================
   LOAD LOCAL SETTINGS
   ========================================================== */

function loadLocalSettings() {

    let savedSettings = null;


    try {

        savedSettings =
            JSON.parse(
                localStorage.getItem(
                    "swiftkart_settings"
                )
            );

    }

    catch (error) {

        console.warn(
            "Settings data invalid.",
            error
        );

    }


    const settings = {

        ...DEFAULT_SETTINGS,

        ...(savedSettings || {})

    };


    applySettings(
        settings
    );

}


/* ==========================================================
   APPLY SETTINGS
   ========================================================== */

function applySettings(settings) {

    if (darkModeToggle) {

        darkModeToggle.checked =
            settings.darkMode;

    }


    if (fontSizeSelect) {

        fontSizeSelect.value =
            settings.fontSize;

    }


    if (notificationToggle) {

        notificationToggle.checked =
            settings.notifications;

    }


    if (emailNotificationToggle) {

        emailNotificationToggle.checked =
            settings.emailNotifications;

    }


    if (orderNotificationToggle) {

        orderNotificationToggle.checked =
            settings.orderNotifications;

    }


    applyTheme(
        settings.theme
    );


    applyFontSize(
        settings.fontSize
    );


    applyDarkMode(
        settings.darkMode
    );

}


/* ==========================================================
   GET CURRENT SETTINGS
   ========================================================== */

function getCurrentSettings() {

    return {

        darkMode:
            darkModeToggle
                ? darkModeToggle.checked
                : false,


        fontSize:
            fontSizeSelect
                ? fontSizeSelect.value
                : "medium",


        theme:
            localStorage.getItem(
                "swiftkart_theme"
            ) ||
            "white",


        notifications:
            notificationToggle
                ? notificationToggle.checked
                : true,


        emailNotifications:
            emailNotificationToggle
                ? emailNotificationToggle.checked
                : true,


        orderNotifications:
            orderNotificationToggle
                ? orderNotificationToggle.checked
                : true

    };

}


/* ==========================================================
   SAVE SETTINGS
   ========================================================== */

async function saveSettings() {

    if (!currentUser) {

        showToast(
            "Please login first."
        );

        return;

    }


    /* SAVE CUSTOMER INFORMATION */

    saveCustomerInformation();


    /* GET SETTINGS */

    const settings =
        getCurrentSettings();


    /*
       Save locally FIRST.

       This means UI remains fast
       even if Firebase takes time.
    */

    localStorage.setItem(

        "swiftkart_settings",

        JSON.stringify(
            settings
        )

    );


    /* APPLY SETTINGS */

    applyDarkMode(
        settings.darkMode
    );


    applyFontSize(
        settings.fontSize
    );


    applyTheme(
        settings.theme
    );


    try {

        console.log(
            "Saving settings to Firestore..."
        );


        const settingsRef =
            getSettingsReference(
                currentUser.uid
            );


        await setDoc(

            settingsRef,

            {
                ...settings,

                updatedAt:
                    serverTimestamp()
            },

            {
                merge: true
            }

        );


        console.log(
            "Settings saved to Firestore."
        );


        showToast(
            "Settings saved to Firebase ✓"
        );


    }

    catch (error) {

        console.error(
            "Firebase save error:",
            error
        );


        showToast(
            "Saved locally, but Firebase save failed."
        );

    }

}


/* ==========================================================
   DARK MODE
   ========================================================== */

function applyDarkMode(enabled) {

    if (!document.body) return;


    document.body.classList.toggle(
        "dark-mode",
        enabled
    );

}


/* ==========================================================
   FONT SIZE
   ========================================================== */

function applyFontSize(size) {

    if (!document.body) return;


    document.body.classList.remove(

        "font-small",
        "font-medium",
        "font-large"

    );


    document.body.classList.add(
        "font-" + size
    );

}


/* ==========================================================
   THEME
   ========================================================== */

function applyTheme(theme) {

    if (!document.body) return;


    document.body.classList.remove(

        "theme-blue",
        "theme-green",
        "theme-white",
        "theme-red",
        "theme-orange"

    );


    document.body.classList.add(

        "theme-" +
        (
            theme ||
            "white"
        )

    );


    localStorage.setItem(
        "swiftkart_theme",
        theme || "white"
    );

}


/* ==========================================================
   THEME BUTTONS
   ========================================================== */

const themeButtons =
    document.querySelectorAll(
        ".theme-btn"
    );


themeButtons.forEach(
    (button) => {

        button.addEventListener(
            "click",
            () => {

                const theme =
                    button.dataset.theme;


                applyTheme(
                    theme
                );


                const settings =
                    getCurrentSettings();


                settings.theme =
                    theme;


                localStorage.setItem(

                    "swiftkart_settings",

                    JSON.stringify(
                        settings
                    )

                );


                showToast(
                    theme +
                    " theme selected"
                );

            }
        );

    }
);


/* ==========================================================
   DARK MODE LIVE CHANGE
   ========================================================== */

if (darkModeToggle) {

    darkModeToggle.addEventListener(
        "change",
        () => {

            applyDarkMode(
                darkModeToggle.checked
            );

        }
    );

}


/* ==========================================================
   FONT SIZE LIVE CHANGE
   ========================================================== */

if (fontSizeSelect) {

    fontSizeSelect.addEventListener(
        "change",
        () => {

            applyFontSize(
                fontSizeSelect.value
            );

        }
    );

}


/* ==========================================================
   SAVE BUTTON
   ========================================================== */

if (saveSettingsBtn) {

    saveSettingsBtn.addEventListener(
        "click",
        saveSettings
    );

}


/* ==========================================================
   RESET SETTINGS
   ========================================================== */

if (resetSettingsBtn) {

    resetSettingsBtn.addEventListener(
        "click",
        async () => {

            const confirmReset =
                confirm(
                    "Reset all SwiftKart settings?"
                );


            if (!confirmReset) {

                return;

            }


            const settings = {

                ...DEFAULT_SETTINGS

            };


            /*
               Local reset
            */

            localStorage.setItem(

                "swiftkart_settings",

                JSON.stringify(
                    settings
                )

            );


            localStorage.setItem(
                "swiftkart_theme",
                settings.theme
            );


            /*
               Apply reset
            */

            applySettings(
                settings
            );


            /*
               Firebase reset
            */

            if (currentUser) {

                try {

                    const settingsRef =
                        getSettingsReference(
                            currentUser.uid
                        );


                    await setDoc(

                        settingsRef,

                        {
                            ...settings,

                            updatedAt:
                                serverTimestamp()
                        },

                        {
                            merge: true
                        }

                    );


                    showToast(
                        "Settings reset successfully ✓"
                    );

                }

                catch (error) {

                    console.error(
                        "Firebase reset error:",
                        error
                    );


                    showToast(
                        "Reset locally, but Firebase update failed."
                    );

                }

            }

        }
    );

}


/* ==========================================================
   LOGOUT
   ========================================================== */

if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        async () => {

            const confirmLogout =
                confirm(
                    "Are you sure you want to logout?"
                );


            if (!confirmLogout) {

                return;

            }


            try {

                await signOut(
                    auth
                );


                localStorage.removeItem(
                    "firebaseUID"
                );


                showToast(
                    "Logged out successfully"
                );


                setTimeout(
                    () => {

                        window.location.replace(
                            "login.html"
                        );

                    },
                    500
                );

            }

            catch (error) {

                console.error(
                    "Logout error:",
                    error
                );


                alert(
                    "Unable to logout.\nPlease try again."
                );

            }

        }
    );

}


/* ==========================================================
   BACK BUTTON
   ========================================================== */

if (backBtn) {

    backBtn.addEventListener(
        "click",
        () => {

            if (
                window.history.length > 1
            ) {

                window.history.back();

            }

            else {

                window.location.href =
                    "dashboard.html";

            }

        }
    );

}


/* ==========================================================
   PAGE START
   ========================================================== */

console.log(
    "SwiftKart Settings.js loaded."
);
