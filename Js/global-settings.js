/* ==========================================================
   SWIFTKART GLOBAL SETTINGS
   Applies Firebase preferences to EVERY PAGE

   Firestore:
   Users/{UID}/settings/preferences

   Supports:
   - Dark Mode
   - Font Size
   - Theme
   - LocalStorage cache
   ========================================================== */

import {
    getAuth,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import {
    app,
    db
} from "./firebase.js";


/* ==========================================================
   FIREBASE AUTH
   ========================================================== */

const auth = getAuth(app);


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
   LOCAL STORAGE KEY
   ========================================================== */

const SETTINGS_KEY =
    "swiftkart_settings";


/* ==========================================================
   APPLY DARK MODE
   ========================================================== */

function applyDarkMode(enabled) {

    if (!document.body) return;


    document.body.classList.toggle(
        "dark-mode",
        enabled === true
    );

}


/* ==========================================================
   APPLY FONT SIZE
   ========================================================== */

function applyFontSize(size) {

    if (!document.body) return;


    document.body.classList.remove(

        "font-small",
        "font-medium",
        "font-large"

    );


    const validSizes = [

        "small",
        "medium",
        "large"

    ];


    if (!validSizes.includes(size)) {

        size = "medium";

    }


    document.body.classList.add(
        "font-" + size
    );

}


/* ==========================================================
   APPLY THEME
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


    const validThemes = [

        "blue",
        "green",
        "white",
        "red",
        "orange"

    ];


    if (!validThemes.includes(theme)) {

        theme = "white";

    }


    document.body.classList.add(
        "theme-" + theme
    );


    localStorage.setItem(
        "swiftkart_theme",
        theme
    );

}


/* ==========================================================
   APPLY ALL SETTINGS
   ========================================================== */

function applySettings(settings) {

    const finalSettings = {

        ...DEFAULT_SETTINGS,

        ...(settings || {})

    };


    applyDarkMode(
        finalSettings.darkMode
    );


    applyFontSize(
        finalSettings.fontSize
    );


    applyTheme(
        finalSettings.theme
    );


    /*
       Save the latest Firebase settings
       to LocalStorage.
    */

    localStorage.setItem(

        SETTINGS_KEY,

        JSON.stringify(
            finalSettings
        )

    );


    console.log(
        "SwiftKart global settings applied:",
        finalSettings
    );

}


/* ==========================================================
   LOAD LOCAL SETTINGS FIRST
   ========================================================== */

function loadLocalSettings() {

    try {

        const saved =
            localStorage.getItem(
                SETTINGS_KEY
            );


        if (!saved) {

            applySettings(
                DEFAULT_SETTINGS
            );

            return;

        }


        const settings =
            JSON.parse(saved);


        applySettings(
            settings
        );


    }

    catch (error) {

        console.warn(
            "SwiftKart local settings error:",
            error
        );


        applySettings(
            DEFAULT_SETTINGS
        );

    }

}


/* ==========================================================
   LOAD FIREBASE SETTINGS
   ========================================================== */

async function loadFirebaseSettings(uid) {

    try {

        const settingsRef =
            doc(
                db,
                "Users",
                uid,
                "settings",
                "preferences"
            );


        const snapshot =
            await getDoc(
                settingsRef
            );


        if (!snapshot.exists()) {

            console.log(
                "SwiftKart: No Firebase settings found."
            );

            return;

        }


        const firebaseSettings =
            snapshot.data();


        applySettings(
            firebaseSettings
        );


    }

    catch (error) {

        console.error(
            "SwiftKart global Firebase settings error:",
            error
        );

        /*
           Local settings are already applied,
           so the page continues working.
        */

    }

}


/* ==========================================================
   START IMMEDIATELY
   ========================================================== */

/*
   Apply cached settings first.

   This makes the page respond immediately.
*/

loadLocalSettings();


/* ==========================================================
   FIREBASE AUTH STATE
   ========================================================== */

onAuthStateChanged(
    auth,
    (user) => {

        if (!user) {

            console.log(
                "SwiftKart Global Settings: Guest user."
            );

            return;

        }


        console.log(
            "SwiftKart Global Settings UID:",
            user.uid
        );


        loadFirebaseSettings(
            user.uid
        );

    }
);


/* ==========================================================
   EXPORT
   ========================================================== */

export {

    applySettings,

    applyDarkMode,

    applyFontSize,

    applyTheme

};
