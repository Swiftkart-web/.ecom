/* =========================================================
   SWIFTKART NOTIFICATIONS.JS
   =========================================================

   Firestore structure:

   Notifications
   └── USER_UID
       └── items
           └── NOTIFICATION_ID

   Features:
   • Firebase Authentication
   • Firestore notifications
   • Real-time notification loading
   • Unread counter
   • Mark notification as read
   • Mark all as read
   • Delete notification
   • Clear all notifications
   • Create notification
   ========================================================= */


/* =========================================================
   FIREBASE
========================================================= */

import {
    auth,
    db
} from "./firebase.js";


import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


import {
    collection,
    addDoc,
    query,
    orderBy,
    onSnapshot,
    updateDoc,
    deleteDoc,
    doc,
    serverTimestamp,
    writeBatch,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =========================================================
   DOM ELEMENTS
========================================================= */

const notificationList =
    document.getElementById("notificationList");

const emptyState =
    document.getElementById("emptyState");

const loading =
    document.getElementById("loading");

const unreadCount =
    document.getElementById("unreadCount");

const markAllBtn =
    document.getElementById("markAllBtn");

const markAllTextBtn =
    document.getElementById("markAllTextBtn");

const clearAllBtn =
    document.getElementById("clearAllBtn");


/* =========================================================
   VARIABLES
========================================================= */

let currentUser = null;

let unsubscribeNotifications = null;


/* =========================================================
   FIRESTORE NOTIFICATION COLLECTION
========================================================= */

function getNotificationCollection(uid) {

    return collection(
        db,
        "Notifications",
        uid,
        "items"
    );

}


/* =========================================================
   FIREBASE AUTHENTICATION
========================================================= */

onAuthStateChanged(auth, user => {

    currentUser = user;


    /* -----------------------------------------
       USER NOT LOGGED IN
    ----------------------------------------- */

    if (!user) {

        if (unsubscribeNotifications) {

            unsubscribeNotifications();

            unsubscribeNotifications = null;

        }


        loading.classList.add("hidden");


        notificationList.innerHTML = "";


        emptyState.classList.remove(
            "hidden"
        );


        unreadCount.textContent =
            "Please login";


        return;

    }


    /* -----------------------------------------
       USER LOGGED IN
    ----------------------------------------- */

    loadNotifications(user.uid);

});


/* =========================================================
   LOAD NOTIFICATIONS
========================================================= */

function loadNotifications(uid) {

    loading.classList.remove(
        "hidden"
    );


    const notificationRef =
        getNotificationCollection(uid);


const notificationQuery = query(notificationRef);


    /* -----------------------------------------
       REMOVE OLD LISTENER
    ----------------------------------------- */

    if (unsubscribeNotifications) {

        unsubscribeNotifications();

    }


    /* -----------------------------------------
       REAL-TIME FIRESTORE LISTENER
    ----------------------------------------- */

    unsubscribeNotifications =
        onSnapshot(

            notificationQuery,

            snapshot => {

                loading.classList.add(
                    "hidden"
                );


                notificationList.innerHTML =
                    "";


                /* --------------------------------
                   NO NOTIFICATIONS
                -------------------------------- */

                if (snapshot.empty) {

                    emptyState.classList.remove(
                        "hidden"
                    );


                    unreadCount.textContent =
                        "0 unread";


                    return;

                }


                emptyState.classList.add(
                    "hidden"
                );


                let unread = 0;


                /* --------------------------------
                   DISPLAY NOTIFICATIONS
                -------------------------------- */

                snapshot.forEach(
                    notificationDoc => {

                        const data =
                            notificationDoc.data();


                        if (
                            data.read !== true
                        ) {

                            unread++;

                        }


                        renderNotification(

                            notificationDoc.id,

                            data

                        );

                    }
                );


                updateUnreadCount(
                    unread
                );

            },


            error => {

                console.error(
                    "Firestore notification error:",
                    error
                );


                loading.textContent =
                    "Unable to load notifications.";


                unreadCount.textContent =
                    "Error";

            }

        );

}


/* =========================================================
   RENDER NOTIFICATION
========================================================= */

function renderNotification(
    notificationId,
    data
) {

    const notification =
        document.createElement("div");


    notification.className =
        "notification";


    /* -----------------------------------------
       UNREAD
    ----------------------------------------- */

    if (data.read !== true) {

        notification.classList.add(
            "unread"
        );

    }


    /* -----------------------------------------
       ICON
    ----------------------------------------- */

    const icon =
        data.icon ||
        getNotificationIcon(
            data.type
        );


    /* -----------------------------------------
       CONTENT
    ----------------------------------------- */

    notification.innerHTML = `

        <div class="notification-icon">
            ${escapeHTML(icon)}
        </div>


        <div class="notification-content">

            <div class="notification-title">
                ${escapeHTML(
                    data.title ||
                    "SwiftKart"
                )}
            </div>


            <div class="notification-message">
                ${escapeHTML(
                    data.message ||
                    ""
                )}
            </div>


            <div class="notification-time">
                ${formatNotificationTime(
                    data.createdAt
                )}
            </div>

        </div>


        <button
            class="notification-delete"
            type="button"
            aria-label="Delete notification"
        >
            ×
        </button>

    `;


    /* -----------------------------------------
       CLICK NOTIFICATION
    ----------------------------------------- */

    notification.addEventListener(
        "click",
        () => {

            markAsRead(
                notificationId
            );

        }
    );


    /* -----------------------------------------
       DELETE BUTTON
    ----------------------------------------- */

    const deleteButton =
        notification.querySelector(
            ".notification-delete"
        );


    deleteButton.addEventListener(
        "click",
        event => {

            event.stopPropagation();


            deleteNotification(
                notificationId
            );

        }
    );


    notificationList.appendChild(
        notification
    );

}


/* =========================================================
   UPDATE UNREAD COUNT
========================================================= */

function updateUnreadCount(
    count
) {

    unreadCount.textContent =
        `${count} unread`;

}


/* =========================================================
   MARK ONE AS READ
========================================================= */

async function markAsRead(
    notificationId
) {

    if (!currentUser) {

        return;

    }


    try {

        const notificationRef =
            doc(

                db,

                "Notifications",

                currentUser.uid,

                "items",

                notificationId

            );


        await updateDoc(

            notificationRef,

            {

                read: true

            }

        );

    }

    catch (error) {

        console.error(
            "Mark as read error:",
            error
        );

    }

}


/* =========================================================
   MARK ALL AS READ
========================================================= */

async function markAllAsRead() {

    if (!currentUser) {

        alert(
            "Please login first."
        );

        return;

    }


    try {

        const notificationRef =
            getNotificationCollection(
                currentUser.uid
            );


        const snapshot =
            await getDocs(
                notificationRef
            );


        if (snapshot.empty) {

            return;

        }


        const batch =
            writeBatch(db);


        snapshot.forEach(
            notificationDoc => {

                const data =
                    notificationDoc.data();


                if (
                    data.read !== true
                ) {

                    batch.update(

                        notificationDoc.ref,

                        {

                            read: true

                        }

                    );

                }

            }
        );


        await batch.commit();


    }

    catch (error) {

        console.error(
            "Mark all as read error:",
            error
        );

    }

}


/* =========================================================
   DELETE ONE NOTIFICATION
========================================================= */

async function deleteNotification(
    notificationId
) {

    if (!currentUser) {

        return;

    }


    try {

        const notificationRef =
            doc(

                db,

                "Notifications",

                currentUser.uid,

                "items",

                notificationId

            );


        await deleteDoc(
            notificationRef
        );


    }

    catch (error) {

        console.error(
            "Delete notification error:",
            error
        );

    }

}


/* =========================================================
   CLEAR ALL NOTIFICATIONS
========================================================= */

async function clearAllNotifications() {

    if (!currentUser) {

        alert(
            "Please login first."
        );

        return;

    }


    const confirmed =
        confirm(
            "Delete all SwiftKart notifications?"
        );


    if (!confirmed) {

        return;

    }


    try {

        const notificationRef =
            getNotificationCollection(
                currentUser.uid
            );


        const snapshot =
            await getDocs(
                notificationRef
            );


        if (snapshot.empty) {

            return;

        }


        const batch =
            writeBatch(db);


        snapshot.forEach(
            notificationDoc => {

                batch.delete(
                    notificationDoc.ref
                );

            }
        );


        await batch.commit();


    }

    catch (error) {

        console.error(
            "Clear all notifications error:",
            error
        );

    }

}


/* =========================================================
   CREATE NOTIFICATION
=========================================================

   This function can later be used by:

   • checkout.js
   • order.js
   • admin.js
   • delivery.js
   • payment.js

   Example:

   await createNotification({

       title: "Order placed 🎉",

       message:
           "Your order has been placed successfully.",

       type: "order",

       orderId: "SKOR0000000001"

   });

========================================================= */

export async function createNotification({

    title,

    message,

    type = "general",

    orderId = "",

    icon = ""

}) {

    if (!currentUser) {

        throw new Error(
            "User is not logged in."
        );

    }


    const notificationRef =
        getNotificationCollection(
            currentUser.uid
        );


    const notificationData = {

        title:
            title || "SwiftKart",


        message:
            message || "",


        type,


        orderId,


        icon:
            icon ||
            getNotificationIcon(
                type
            ),


        read: false,


        createdAt:
            serverTimestamp()

    };


    return await addDoc(

        notificationRef,

        notificationData

    );

}


/* =========================================================
   NOTIFICATION ICONS
========================================================= */

function getNotificationIcon(
    type
) {

    const icons = {

        order: "📦",

        confirmed: "✅",

        shipped: "🚚",

        delivery: "🛵",

        delivered: "🎉",

        offer: "🏷️",

        payment: "💳",

        security: "🔐",

        general: "🔔"

    };


    return (
        icons[type] ||
        icons.general
    );

}


/* =========================================================
   FORMAT TIMESTAMP
========================================================= */

function formatNotificationTime(
    timestamp
) {

    if (!timestamp) {

        return "Just now";

    }


    try {

        const date =
            timestamp.toDate();


        return date.toLocaleString(

            "en-IN",

            {

                day: "numeric",

                month: "short",

                year: "numeric",

                hour: "numeric",

                minute: "2-digit"

            }

        );

    }

    catch {

        return "Just now";

    }

}


/* =========================================================
   HTML SECURITY
========================================================= */

function escapeHTML(
    value
) {

    return String(value)

        .replaceAll(
            "&",
            "&amp;"
        )

        .replaceAll(
            "<",
            "&lt;"
        )

        .replaceAll(
            ">",
            "&gt;"
        )

        .replaceAll(
            '"',
            "&quot;"
        )

        .replaceAll(
            "'",
            "&#039;"
        );

}


/* =========================================================
   BUTTON EVENTS
========================================================= */

if (markAllBtn) {

    markAllBtn.addEventListener(
        "click",
        markAllAsRead
    );

}


if (markAllTextBtn) {

    markAllTextBtn.addEventListener(
        "click",
        markAllAsRead
    );

}


if (clearAllBtn) {

    clearAllBtn.addEventListener(
        "click",
        clearAllNotifications
    );

}


/* =========================================================
   TEST FUNCTION
=========================================================

   You can temporarily run:

   window.createTestNotification()

   from the browser console.

========================================================= */

window.createTestNotification =
    async function () {

        try {

            await createNotification({

                title:
                    "Welcome to SwiftKart 🎉",

                message:
                    "Your SwiftKart notification system is working!",

                type:
                    "general"

            });


            console.log(
                "Test notification created."
            );


        }

        catch (error) {

            console.error(
                "Test notification failed:",
                error
            );

        }

    };
    onAuthStateChanged(auth, user => {

    if (user) {

        console.log(
            "SWIFTKART LOGGED-IN UID:",
            user.uid
        );

    } else {

        console.log(
            "SWIFTKART: NO USER LOGGED IN"
        );

    }

});
window.testSwiftKartFirestore = async function () {

    console.log("Starting Firestore test...");

    try {

        if (!currentUser) {

            console.error("❌ No Firebase user found.");

            return;

        }

        console.log(
            "✅ Logged in UID:",
            currentUser.uid
        );


        const testRef = collection(
            db,
            "Notifications",
            currentUser.uid,
            "items"
        );


        const snapshot = await getDocs(testRef);


        console.log(
            "✅ Firestore connection successful."
        );


        console.log(
            "Documents found:",
            snapshot.size
        );


        snapshot.forEach(item => {

            console.log(
                "Notification:",
                item.id,
                item.data()
            );

        });

    }

    catch (error) {

        console.error(
            "❌ FIRESTORE TEST ERROR:",
            error
        );

    }

};