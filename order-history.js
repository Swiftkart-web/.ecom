/* ==========================================================
   SWIFTKART ORDER-HISTORY.JS
   ==========================================================

   FEATURES
   ----------------------------------------------------------
   ✔ Firebase Authentication REQUIRED
   ✔ Firebase UID identifies the customer
   ✔ Email required
   ✔ Only logged-in user's orders are loaded
   ✔ Reads customer/address data from Firestore
   ✔ Saved address detection
   ✔ "Use Saved Address" button
   ✔ Full address form when no address exists
   ✔ Save/update address in Firestore
   ✔ Order history
   ✔ Search orders
   ✔ Order details modal
   ✔ Product information
   ✔ Order summary
   ✔ Refresh / retry
   ✔ Firebase Firestore
   ✔ Compatible with SKOR0000000001 IDs

   FIRESTORE STRUCTURE
   ----------------------------------------------------------

   users
      └── FIREBASE_UID
            ├── name
            ├── email
            ├── phone
            ├── address
            ├── house
            ├── area
            ├── city
            ├── state
            ├── pincode
            └── updatedAt

   orders
      └── ORDER_DOCUMENT
            ├── uid
            ├── email
            ├── customerName
            ├── phone
            ├── address
            ├── products
            ├── total
            ├── paymentMethod
            ├── paymentStatus
            ├── orderStatus
            └── orderDate

   ========================================================== */


/* ==========================================================
   FIREBASE
   ========================================================== */

import { db } from "./firebase.js";

import {
    getAuth,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    collection,
    getDocs,
    query,
    where,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import { app } from "./firebase.js";


/* ==========================================================
   FIREBASE AUTH
   ========================================================== */

const auth = getAuth(app);


/* ==========================================================
   HTML ELEMENTS
   ========================================================== */

const ordersContainer =
    document.getElementById(
        "ordersContainer"
    );

const loadingState =
    document.getElementById(
        "loadingState"
    );

const errorState =
    document.getElementById(
        "errorState"
    );

const emptyState =
    document.getElementById(
        "emptyState"
    );

const noSearchState =
    document.getElementById(
        "noSearchState"
    );

const errorMessage =
    document.getElementById(
        "errorMessage"
    );

const orderSearch =
    document.getElementById(
        "orderSearch"
    );

const clearSearchBtn =
    document.getElementById(
        "clearSearchBtn"
    );

const refreshBtn =
    document.getElementById(
        "refreshBtn"
    );

const retryBtn =
    document.getElementById(
        "retryBtn"
    );

const shopNowBtn =
    document.getElementById(
        "shopNowBtn"
    );

const backBtn =
    document.getElementById(
        "backBtn"
    );

const orderModal =
    document.getElementById(
        "orderModal"
    );

const modalContent =
    document.getElementById(
        "modalContent"
    );

const closeModalBtn =
    document.getElementById(
        "closeModalBtn"
    );

const totalOrders =
    document.getElementById(
        "totalOrders"
    );

const confirmedOrders =
    document.getElementById(
        "confirmedOrders"
    );

const pendingOrders =
    document.getElementById(
        "pendingOrders"
    );


/* ==========================================================
   VARIABLES
   ========================================================== */

let allOrders = [];

let currentOrders = [];

let currentUser = null;

let userProfile = null;


/* ==========================================================
   START
   ========================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        /*
        Firebase decides whether
        the user is logged in.
        */

        onAuthStateChanged(
            auth,
            async function (user) {

                if (!user) {

                    /*
                    Login is REQUIRED.
                    */

                    window.location.replace(
                        "login.html"
                    );

                    return;

                }


                /*
                Email is REQUIRED.
                */

                if (!user.email) {

                    showLoginError(
                        "Your account does not have an email address. Please login with an email account."
                    );

                    return;

                }


                currentUser =
                    user;


                /*
                Save basic user information.
                */

                localStorage.setItem(
                    "firebaseUID",
                    user.uid
                );

                localStorage.setItem(
                    "customerEmail",
                    user.email
                );


                if (user.displayName) {

                    localStorage.setItem(
                        "customerName",
                        user.displayName
                    );

                }


                /*
                Load user profile first.
                */

                await loadUserProfile();


                /*
                Then load orders.
                */

                await loadOrders();

            }
        );

    }
);


/* ==========================================================
   USER PROFILE
   ========================================================== */

async function loadUserProfile() {

    if (!currentUser) {

        return;

    }


    try {

        const userRef =
            doc(
                db,
                "users",
                currentUser.uid
            );


        const snapshot =
            await getDoc(
                userRef
            );


        if (snapshot.exists()) {

            userProfile =
                snapshot.data();

        }

        else {

            /*
            User document doesn't exist.
            Create a basic profile.
            */

            userProfile = {

                uid:
                    currentUser.uid,

                email:
                    currentUser.email,

                name:
                    currentUser.displayName ||
                    "",

                phone:
                    "",

                address:
                    "",

                house:
                    "",

                area:
                    "",

                city:
                    "",

                state:
                    "",

                pincode:
                    ""

            };

        }


        /*
        Display address UI.
        */

        showAddressSection();


    }

    catch (error) {

        console.error(
            "USER PROFILE ERROR:",
            error
        );


        userProfile = {

            uid:
                currentUser.uid,

            email:
                currentUser.email,

            name:
                currentUser.displayName ||
                "",

            phone:
                "",

            address:
                "",

            house:
                "",

            area:
                "",

            city:
                "",

            state:
                "",

            pincode:
                ""

        };


        showAddressSection();

    }

}


/* ==========================================================
   CHECK ADDRESS
   ========================================================== */

function hasSavedAddress() {

    if (!userProfile) {

        return false;

    }


    /*
    Check all important address
    information.
    */

    const address =
        String(
            userProfile.address ||
            ""
        ).trim();

    const house =
        String(
            userProfile.house ||
            ""
        ).trim();

    const area =
        String(
            userProfile.area ||
            ""
        ).trim();

    const city =
        String(
            userProfile.city ||
            ""
        ).trim();

    const state =
        String(
            userProfile.state ||
            ""
        ).trim();

    const pincode =
        String(
            userProfile.pincode ||
            ""
        ).trim();


    /*
    Require at least the main
    delivery information.
    */

    return Boolean(

        address &&
        city &&
        state &&
        pincode

    );

}


/* ==========================================================
   ADDRESS SECTION
   ========================================================== */

function showAddressSection() {

    /*
    Create a section automatically.

    This means you don't have to add
    special HTML to order-history.html.
    */

    let section =
        document.getElementById(
            "savedAddressSection"
        );


    if (!section) {

        section =
            document.createElement(
                "section"
            );

        section.id =
            "savedAddressSection";


        section.style.cssText = `

            margin:15px 0;
            padding:16px;
            background:#ffffff;
            border-radius:14px;
            border:1px solid #e5e5e5;
            box-shadow:0 2px 8px rgba(0,0,0,.05);

        `;


        /*
        Put before order container.
        */

        if (ordersContainer) {

            ordersContainer.parentNode.insertBefore(
                section,
                ordersContainer
            );

        }

        else {

            document.body.prepend(
                section
            );

        }

    }


    /*
    Existing address
    */

    if (hasSavedAddress()) {

        section.innerHTML = `

            <div style="
                font-weight:700;
                font-size:17px;
                margin-bottom:8px;
            ">

                📍 Delivery Address

            </div>


            <div style="
                font-size:14px;
                line-height:1.6;
                color:#555;
                margin-bottom:12px;
            ">

                ${escapeHTML(
                    buildAddressText()
                )}

            </div>


            <button
                id="useSavedAddressBtn"
                type="button"
                style="
                    width:100%;
                    padding:12px;
                    border:0;
                    border-radius:10px;
                    background:#00a8ff;
                    color:white;
                    font-size:15px;
                    font-weight:600;
                    cursor:pointer;
                "
            >

                ✓ Use Saved Address

            </button>


            <button
                id="editAddressBtn"
                type="button"
                style="
                    width:100%;
                    padding:11px;
                    margin-top:8px;
                    border:1px solid #00a8ff;
                    border-radius:10px;
                    background:white;
                    color:#008ed6;
                    font-size:14px;
                    cursor:pointer;
                "
            >

                Edit Address

            </button>

        `;


        const useBtn =
            document.getElementById(
                "useSavedAddressBtn"
            );


        if (useBtn) {

            useBtn.addEventListener(
                "click",
                function () {

                    /*
                    Save the address for
                    other SwiftKart pages.
                    */

                    saveAddressToLocalStorage();

                    showToast(
                        "Saved address selected ✓"
                    );

                }
            );

        }


        const editBtn =
            document.getElementById(
                "editAddressBtn"
            );


        if (editBtn) {

            editBtn.addEventListener(
                "click",
                function () {

                    showAddressForm();

                }
            );

        }

    }

    else {

        /*
        No address exists.
        Show full form.
        */

        showAddressForm();

    }

}


/* ==========================================================
   BUILD ADDRESS TEXT
   ========================================================== */

function buildAddressText() {

    if (!userProfile) {

        return "";

    }


    const parts = [

        userProfile.house,

        userProfile.area,

        userProfile.address,

        userProfile.city,

        userProfile.state,

        userProfile.pincode

    ];


    return parts
        .filter(
            function (part) {

                return String(
                    part ||
                    ""
                ).trim();

            }
        )
        .join(", ");

}


/* ==========================================================
   ADDRESS FORM
   ========================================================== */

function showAddressForm() {

    let section =
        document.getElementById(
            "savedAddressSection"
        );


    if (!section) {

        return;

    }


    section.innerHTML = `

        <div style="
            font-weight:700;
            font-size:18px;
            margin-bottom:6px;
        ">

            📍 Add Delivery Address

        </div>


        <div style="
            font-size:13px;
            color:#666;
            margin-bottom:14px;
        ">

            Add your delivery details to make
            future SwiftKart orders faster.

        </div>


        <div style="margin-bottom:10px;">

            <input
                id="addressName"
                type="text"
                placeholder="Full name"
                value="${escapeAttribute(
                    userProfile?.name ||
                    currentUser?.displayName ||
                    ""
                )}"
                style="${inputStyle()}"
            >

        </div>


        <div style="margin-bottom:10px;">

            <input
                id="addressPhone"
                type="tel"
                placeholder="Phone number"
                maxlength="10"
                value="${escapeAttribute(
                    userProfile?.phone ||
                    ""
                )}"
                style="${inputStyle()}"
            >

        </div>


        <div style="margin-bottom:10px;">

            <input
                id="addressHouse"
                type="text"
                placeholder="House / Flat / Building"
                value="${escapeAttribute(
                    userProfile?.house ||
                    ""
                )}"
                style="${inputStyle()}"
            >

        </div>


        <div style="margin-bottom:10px;">

            <input
                id="addressArea"
                type="text"
                placeholder="Area / Street / Locality"
                value="${escapeAttribute(
                    userProfile?.area ||
                    ""
                )}"
                style="${inputStyle()}"
            >

        </div>


        <div style="margin-bottom:10px;">

            <textarea
                id="addressLine"
                rows="3"
                placeholder="Complete address"
                style="
                    ${inputStyle()}
                    resize:vertical;
                "
            >${escapeHTML(
                userProfile?.address ||
                ""
            )}</textarea>

        </div>


        <div style="
            display:grid;
            grid-template-columns:1fr 1fr;
            gap:10px;
            margin-bottom:10px;
        ">

            <input
                id="addressCity"
                type="text"
                placeholder="City"
                value="${escapeAttribute(
                    userProfile?.city ||
                    ""
                )}"
                style="${inputStyle()}"
            >


            <input
                id="addressState"
                type="text"
                placeholder="State"
                value="${escapeAttribute(
                    userProfile?.state ||
                    ""
                )}"
                style="${inputStyle()}"
            >

        </div>


        <div style="margin-bottom:12px;">

            <input
                id="addressPincode"
                type="text"
                inputmode="numeric"
                maxlength="6"
                placeholder="PIN code"
                value="${escapeAttribute(
                    userProfile?.pincode ||
                    ""
                )}"
                style="${inputStyle()}"
            >

        </div>


        <button
            id="saveAddressBtn"
            type="button"
            style="
                width:100%;
                padding:13px;
                border:0;
                border-radius:10px;
                background:#00a8ff;
                color:white;
                font-size:15px;
                font-weight:700;
                cursor:pointer;
            "
        >

            Save Delivery Address

        </button>

    `;


    const saveBtn =
        document.getElementById(
            "saveAddressBtn"
        );


    if (saveBtn) {

        saveBtn.addEventListener(
            "click",
            saveAddress
        );

    }

}


/* ==========================================================
   INPUT STYLE
   ========================================================== */

function inputStyle() {

    return `

        width:100%;
        box-sizing:border-box;
        padding:12px;
        border:1px solid #d5d5d5;
        border-radius:9px;
        outline:none;
        font-size:14px;
        background:#fff;

    `;

}


/* ==========================================================
   SAVE ADDRESS
   ========================================================== */

async function saveAddress() {

    if (!currentUser) {

        return;

    }


    const name =
        getValue("addressName");

    const phone =
        getValue("addressPhone");

    const house =
        getValue("addressHouse");

    const area =
        getValue("addressArea");

    const address =
        getValue("addressLine");

    const city =
        getValue("addressCity");

    const state =
        getValue("addressState");

    const pincode =
        getValue("addressPincode");


    /*
    VALIDATION
    */

    if (!name) {

        alert(
            "Please enter your full name."
        );

        return;

    }


    if (!phone || !/^[0-9]{10}$/.test(phone)) {

        alert(
            "Please enter a valid 10-digit phone number."
        );

        return;

    }


    if (!house) {

        alert(
            "Please enter your house / flat details."
        );

        return;

    }


    if (!area) {

        alert(
            "Please enter your area / locality."
        );

        return;

    }


    if (!address) {

        alert(
            "Please enter your complete address."
        );

        return;

    }


    if (!city) {

        alert(
            "Please enter your city."
        );

        return;

    }


    if (!state) {

        alert(
            "Please enter your state."
        );

        return;

    }


    if (!/^[0-9]{6}$/.test(pincode)) {

        alert(
            "Please enter a valid 6-digit PIN code."
        );

        return;

    }


    const saveBtn =
        document.getElementById(
            "saveAddressBtn"
        );


    if (saveBtn) {

        saveBtn.disabled =
            true;

        saveBtn.textContent =
            "Saving...";

    }


    try {

        const data = {

            uid:
                currentUser.uid,

            name:
                name,

            email:
                currentUser.email,

            phone:
                phone,

            house:
                house,

            area:
                area,

            address:
                address,

            city:
                city,

            state:
                state,

            pincode:
                pincode,

            updatedAt:
                serverTimestamp()

        };


        /*
        users/{firebaseUID}
        */

        await setDoc(

            doc(
                db,
                "users",
                currentUser.uid
            ),

            data,

            {
                merge:true
            }

        );


        /*
        Update local profile.
        */

        userProfile = {

            ...userProfile,

            ...data

        };


        /*
        Save basic information locally
        too, so checkout/order pages
        can use it.
        */

        localStorage.setItem(
            "customerName",
            name
        );

        localStorage.setItem(
            "customerEmail",
            currentUser.email
        );

        localStorage.setItem(
            "customerPhone",
            phone
        );

        localStorage.setItem(
            "customerAddress",
            address
        );

        localStorage.setItem(
            "customerCity",
            city
        );

        localStorage.setItem(
            "customerState",
            state
        );

        localStorage.setItem(
            "customerPincode",
            pincode
        );


        showAddressSection();


        showToast(
            "Delivery address saved successfully ✓"
        );

    }

    catch (error) {

        console.error(
            "SAVE ADDRESS ERROR:",
            error
        );


        alert(
            "Unable to save address.\n\n" +
            (
                error.message ||
                "Please try again."
            )
        );


        if (saveBtn) {

            saveBtn.disabled =
                false;

            saveBtn.textContent =
                "Save Delivery Address";

        }

    }

}


/* ==========================================================
   SAVE ADDRESS TO LOCAL STORAGE
   ========================================================== */

function saveAddressToLocalStorage() {

    if (!userProfile) {

        return;

    }


    localStorage.setItem(
        "customerName",
        userProfile.name ||
        ""
    );

    localStorage.setItem(
        "customerEmail",
        userProfile.email ||
        currentUser?.email ||
        ""
    );

    localStorage.setItem(
        "customerPhone",
        userProfile.phone ||
        ""
    );

    localStorage.setItem(
        "customerAddress",
        userProfile.address ||
        ""
    );

    localStorage.setItem(
        "customerHouse",
        userProfile.house ||
        ""
    );

    localStorage.setItem(
        "customerArea",
        userProfile.area ||
        ""
    );

    localStorage.setItem(
        "customerCity",
        userProfile.city ||
        ""
    );

    localStorage.setItem(
        "customerState",
        userProfile.state ||
        ""
    );

    localStorage.setItem(
        "customerPincode",
        userProfile.pincode ||
        ""
    );

}


/* ==========================================================
   GET INPUT VALUE
   ========================================================== */

function getValue(id) {

    const element =
        document.getElementById(
            id
        );


    return element
        ? element.value.trim()
        : "";

}


/* ==========================================================
   LOAD ORDERS
   ========================================================== */

async function loadOrders() {

    showOnly(
        loadingState
    );


    if (!currentUser) {

        return;

    }


    try {

        /*
        IMPORTANT:

        We DON'T download every order.

        We only ask Firestore for orders
        belonging to the current user.
        */


        const ordersRef =
            collection(
                db,
                "orders"
            );


        /*
        First try UID.

        Order.js should save:

        uid: currentUser.uid
        */

        let snapshot;


        try {

            const uidQuery =
                query(

                    ordersRef,

                    where(
                        "uid",
                        "==",
                        currentUser.uid
                    )

                );


            snapshot =
                await getDocs(
                    uidQuery
                );

        }

        catch (uidError) {

            console.warn(
                "UID order query failed:",
                uidError
            );


            snapshot = null;

        }


        allOrders = [];


        if (snapshot) {

            snapshot.forEach(
                function (docSnapshot) {

                    const data =
                        docSnapshot.data();


                    allOrders.push({

                        firestoreId:
                            docSnapshot.id,

                        ...data

                    });

                }
            );

        }


        /*
        Compatibility for older orders.

        If no UID orders were found,
        search by email.

        New orders should always use UID.
        */

        if (
            allOrders.length === 0 &&
            currentUser.email
        ) {

            try {

                const emailQuery =
                    query(

                        ordersRef,

                        where(
                            "email",
                            "==",
                            currentUser.email
                        )

                    );


                const emailSnapshot =
                    await getDocs(
                        emailQuery
                    );


                emailSnapshot.forEach(
                    function (
                        docSnapshot
                    ) {

                        const data =
                            docSnapshot.data();


                        /*
                        Prevent duplicate.
                        */

                        const alreadyExists =
                            allOrders.some(
                                function (item) {

                                    return (
                                        item.firestoreId ===
                                        docSnapshot.id
                                    );

                                }
                            );


                        if (!alreadyExists) {

                            allOrders.push({

                                firestoreId:
                                    docSnapshot.id,

                                ...data

                            });

                        }

                    }
                );

            }

            catch (emailError) {

                console.warn(
                    "Email order query failed:",
                    emailError
                );

            }

        }


        /*
        Sort newest first.
        */

        allOrders.sort(
            function (a, b) {

                return (
                    getOrderTime(b) -
                    getOrderTime(a)
                );

            }
        );


        currentOrders =
            [...allOrders];


        updateSummary();


        if (
            allOrders.length === 0
        ) {

            showOnly(
                emptyState
            );

            return;

        }


        renderOrders(
            allOrders
        );

    }

    catch (error) {

        console.error(
            "ORDER HISTORY ERROR:",
            error
        );


        if (errorMessage) {

            errorMessage.textContent =
                error.message ||
                "Unable to load your orders.";

        }


        showOnly(
            errorState
        );

    }

}


/* ==========================================================
   RENDER ORDERS
   ========================================================== */

function renderOrders(
    orders
) {

    if (!ordersContainer) {

        return;

    }


    ordersContainer.innerHTML =
        "";


    if (
        !orders ||
        orders.length === 0
    ) {

        showOnly(
            noSearchState
        );

        return;

    }


    showOnly(
        ordersContainer
    );


    orders.forEach(
        function (order) {

            const card =
                createOrderCard(
                    order
                );


            ordersContainer.appendChild(
                card
            );

        }
    );

}


/* ==========================================================
   CREATE ORDER CARD
   ========================================================== */

function createOrderCard(
    order
) {

    const card =
        document.createElement(
            "article"
        );


    card.className =
        "order-card";


    const statusClass =
        getStatusClass(
            order.orderStatus
        );


    const statusText =
        order.orderStatus ||
        "Confirmed";


    const products =
        Array.isArray(
            order.products
        )
            ? order.products
            : [];


    const firstProducts =
        products.slice(
            0,
            3
        );


    const productHTML =
        firstProducts.map(
            function (item) {

                return createProductHTML(
                    item
                );

            }
        ).join("");


    const moreCount =
        products.length > 3
            ? products.length - 3
            : 0;


    card.innerHTML = `

        <div class="order-top">

            <div>

                <div class="order-id">

                    ${escapeHTML(
                        order.orderId ||
                        "Unknown Order"
                    )}

                </div>

                <div class="order-date">

                    ${escapeHTML(
                        formatOrderDate(
                            order
                        )
                    )}

                </div>

            </div>


            <span
                class="status ${statusClass}"
            >

                ${escapeHTML(
                    statusText
                )}

            </span>

        </div>


        <div class="order-products">

            ${
                productHTML ||
                `
                <div class="product-row">

                    <div class="product-info">

                        <div class="product-name">
                            SwiftKart Order
                        </div>

                        <div class="product-qty">
                            Product details unavailable
                        </div>

                    </div>

                </div>
                `
            }


            ${
                moreCount > 0
                    ? `
                    <div style="
                        font-size:12px;
                        color:#777;
                        padding-top:5px;
                    ">

                        + ${moreCount}
                        more product(s)

                    </div>
                    `
                    : ""
            }

        </div>


        <div class="order-bottom">

            <div class="order-total-row">

                <span class="total-label">
                    Total
                </span>

                <span class="total-value">

                    ₹${formatMoney(
                        order.total
                    )}

                </span>

            </div>


            <div class="payment-row">

                Payment:
                ${escapeHTML(
                    order.paymentMethod ||
                    "Not Available"
                )}

                ·

                ${escapeHTML(
                    order.paymentStatus ||
                    "Pending"
                )}

            </div>


            <button
                class="view-order-btn"
                type="button"
            >

                View Order Details

            </button>

        </div>

    `;


    const button =
        card.querySelector(
            ".view-order-btn"
        );


    if (button) {

        button.addEventListener(
            "click",
            function () {

                openOrderDetails(
                    order
                );

            }
        );

    }


    return card;

}


/* ==========================================================
   PRODUCT HTML
   ========================================================== */

function createProductHTML(
    item
) {

    if (!item) {

        return "";

    }


    const name =
        item.name ||
        item.title ||
        "Product";


    const quantity =
        Number(
            item.quantity
        ) || 1;


    const price =
        Number(
            item.price ||
            item.sellingPrice ||
            0
        );


    const image =
        item.image ||
        item.imageUrl ||
        item.img ||
        "";


    return `

        <div class="product-row">

            ${
                image
                    ? `
                    <img
                        class="product-image"
                        src="${escapeAttribute(
                            image
                        )}"
                        alt="${escapeAttribute(
                            name
                        )}"
                        onerror="
                            this.style.display='none'
                        "
                    >
                    `
                    : `
                    <div
                        class="product-image"
                        style="
                            display:flex;
                            align-items:center;
                            justify-content:center;
                            font-size:22px;
                        "
                    >
                        📦
                    </div>
                    `
            }


            <div class="product-info">

                <div class="product-name">

                    ${escapeHTML(
                        name
                    )}

                </div>

                <div class="product-qty">

                    Qty:
                    ${quantity}

                </div>

            </div>


            <div class="product-price">

                ₹${formatMoney(
                    price * quantity
                )}

            </div>

        </div>

    `;

}


/* ==========================================================
   ORDER DETAILS
   ========================================================== */

function openOrderDetails(
    order
) {

    if (
        !orderModal ||
        !modalContent
    ) {

        return;

    }


    const products =
        Array.isArray(
            order.products
        )
            ? order.products
            : [];


    const productsHTML =
        products.map(
            function (item) {

                const name =
                    item.name ||
                    item.title ||
                    "Product";


                const quantity =
                    Number(
                        item.quantity
                    ) || 1;


                const price =
                    Number(
                        item.price ||
                        item.sellingPrice ||
                        0
                    );


                return `

                    <div class="detail-product">

                        <strong>

                            ${escapeHTML(
                                name
                            )}

                        </strong>

                        <br>

                        <small>

                            Quantity:
                            ${quantity}

                            &nbsp; | &nbsp;

                            ₹${formatMoney(
                                price
                            )}

                        </small>

                    </div>

                `;

            }
        ).join("");


    modalContent.innerHTML = `

        <h2 class="modal-title">
            Order Details
        </h2>


        <div class="detail-row">

            <span class="detail-label">
                Order ID
            </span>

            <span class="detail-value">

                ${escapeHTML(
                    order.orderId ||
                    "N/A"
                )}

            </span>

        </div>


        <div class="detail-row">

            <span class="detail-label">
                Order Date
            </span>

            <span class="detail-value">

                ${escapeHTML(
                    formatOrderDate(
                        order
                    )
                )}

            </span>

        </div>


        <div class="detail-row">

            <span class="detail-label">
                Customer
            </span>

            <span class="detail-value">

                ${escapeHTML(
                    order.customerName ||
                    userProfile?.name ||
                    currentUser?.displayName ||
                    "Customer"
                )}

            </span>

        </div>


        <div class="detail-row">

            <span class="detail-label">
                Email
            </span>

            <span class="detail-value">

                ${escapeHTML(
                    order.email ||
                    currentUser?.email ||
                    "N/A"
                )}

            </span>

        </div>


        <div class="detail-row">

            <span class="detail-label">
                Phone
            </span>

            <span class="detail-value">

                ${escapeHTML(
                    order.phone ||
                    userProfile?.phone ||
                    "Not Available"
                )}

            </span>

        </div>


        <div class="detail-row">

            <span class="detail-label">
                Delivery Address
            </span>

            <span class="detail-value">

                ${escapeHTML(
                    order.address ||
                    buildAddressText() ||
                    "Not Available"
                )}

            </span>

        </div>


        <div class="detail-row">

            <span class="detail-label">
                Order Status
            </span>

            <span class="detail-value">

                ${escapeHTML(
                    order.orderStatus ||
                    "Confirmed"
                )}

            </span>

        </div>


        <div class="detail-row">

            <span class="detail-label">
                Payment Method
            </span>

            <span class="detail-value">

                ${escapeHTML(
                    order.paymentMethod ||
                    "Not Available"
                )}

            </span>

        </div>


        <div class="detail-row">

            <span class="detail-label">
                Payment Status
            </span>

            <span class="detail-value">

                ${escapeHTML(
                    order.paymentStatus ||
                    "Pending"
                )}

            </span>

        </div>


        <div class="detail-products">

            <h3>
                Products
            </h3>

            <br>

            ${
                productsHTML ||
                "<p>No product details available.</p>"
            }

        </div>


        <div class="detail-row">

            <span class="detail-label">
                Subtotal
            </span>

            <span class="detail-value">

                ₹${formatMoney(
                    order.subtotal
                )}

            </span>

        </div>


        <div class="detail-row">

            <span class="detail-label">
                Discount
            </span>

            <span class="detail-value">

                ₹${formatMoney(
                    order.discount
                )}

            </span>

        </div>


        <div class="detail-row">

            <span class="detail-label">
                Delivery
            </span>

            <span class="detail-value">

                ${
                    Number(
                        order.delivery
                    ) === 0
                        ? "FREE"
                        : "₹" +
                          formatMoney(
                              order.delivery
                          )
                }

            </span>

        </div>


        <div class="detail-total">

            Total:
            ₹${formatMoney(
                order.total
            )}

        </div>

    `;


    orderModal.classList.add(
        "show"
    );

}


/* ==========================================================
   CLOSE MODAL
   ========================================================== */

function closeModal() {

    if (!orderModal) {

        return;

    }


    orderModal.classList.remove(
        "show"
    );

}


if (closeModalBtn) {

    closeModalBtn.addEventListener(
        "click",
        closeModal
    );

}


if (orderModal) {

    orderModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                orderModal
            ) {

                closeModal();

            }

        }
    );

}


/* ==========================================================
   SEARCH
   ========================================================== */

if (orderSearch) {

    orderSearch.addEventListener(
        "input",
        function () {

            const keyword =
                orderSearch.value
                    .trim()
                    .toLowerCase();


            if (!keyword) {

                currentOrders =
                    [...allOrders];

                updateSummary();

                renderOrders(
                    currentOrders
                );

                return;

            }


            currentOrders =
                allOrders.filter(
                    function (order) {

                        const orderId =
                            String(
                                order.orderId ||
                                ""
                            ).toLowerCase();


                        const customerName =
                            String(
                                order.customerName ||
                                ""
                            ).toLowerCase();


                        const phone =
                            String(
                                order.phone ||
                                ""
                            ).toLowerCase();


                        const products =
                            Array.isArray(
                                order.products
                            )
                                ? order.products
                                    .map(
                                        function (
                                            item
                                        ) {

                                            return (
                                                item.name ||
                                                item.title ||
                                                ""
                                            );

                                        }
                                    )
                                    .join(" ")
                                    .toLowerCase()
                                : "";


                        return (

                            orderId.includes(
                                keyword
                            )

                            ||

                            customerName.includes(
                                keyword
                            )

                            ||

                            phone.includes(
                                keyword
                            )

                            ||

                            products.includes(
                                keyword
                            )

                        );

                    }
                );


            if (
                currentOrders.length === 0
            ) {

                if (ordersContainer) {

                    ordersContainer.innerHTML =
                        "";

                }

                showOnly(
                    noSearchState
                );

                return;

            }


            renderOrders(
                currentOrders
            );

        }
    );

}


/* ==========================================================
   CLEAR SEARCH
   ========================================================== */

if (clearSearchBtn) {

    clearSearchBtn.addEventListener(
        "click",
        function () {

            if (orderSearch) {

                orderSearch.value =
                    "";

            }


            currentOrders =
                [...allOrders];


            updateSummary();


            renderOrders(
                currentOrders
            );

        }
    );

}


/* ==========================================================
   REFRESH
   ========================================================== */

if (refreshBtn) {

    refreshBtn.addEventListener(
        "click",
        function () {

            loadOrders();

        }
    );

}


/* ==========================================================
   RETRY
   ========================================================== */

if (retryBtn) {

    retryBtn.addEventListener(
        "click",
        function () {

            loadOrders();

        }
    );

}


/* ==========================================================
   SHOP NOW
   ========================================================== */

if (shopNowBtn) {

    shopNowBtn.addEventListener(
        "click",
        function () {

            window.location.href =
                "dashboard.html";

        }
    );

}


/* ==========================================================
   BACK
   ========================================================== */

if (backBtn) {

    backBtn.addEventListener(
        "click",
        function () {

            if (
                document.referrer
            ) {

                history.back();

            }

            else {

                window.location.href =
                    "dashboard.html";

            }

        }
    );

}


/* ==========================================================
   SUMMARY
   ========================================================== */

function updateSummary() {

    if (totalOrders) {

        totalOrders.textContent =
            allOrders.length;

    }


    let confirmed = 0;

    let pending = 0;


    allOrders.forEach(
        function (order) {

            const status =
                String(
                    order.orderStatus ||
                    ""
                ).toLowerCase();


            if (
                status === "confirmed"
            ) {

                confirmed++;

            }


            const payment =
                String(
                    order.paymentStatus ||
                    ""
                ).toLowerCase();


            if (
                payment === "pending"
            ) {

                pending++;

            }

        }
    );


    if (confirmedOrders) {

        confirmedOrders.textContent =
            confirmed;

    }


    if (pendingOrders) {

        pendingOrders.textContent =
            pending;

    }

}


/* ==========================================================
   SHOW ONLY
   ========================================================== */

function showOnly(
    element
) {

    const elements = [

        loadingState,

        errorState,

        emptyState,

        noSearchState,

        ordersContainer

    ];


    elements.forEach(
        function (item) {

            if (!item) {

                return;

            }


            item.classList.add(
                "hidden"
            );

        }
    );


    if (element) {

        element.classList.remove(
            "hidden"
        );

    }

}


/* ==========================================================
   LOGIN ERROR
   ========================================================== */

function showLoginError(
    message
) {

    if (errorMessage) {

        errorMessage.textContent =
            message;

    }


    showOnly(
        errorState
    );

}


/* ==========================================================
   ORDER DATE
   ========================================================== */

function formatOrderDate(
    order
) {

    if (
        order.orderDate &&
        typeof order.orderDate.toDate ===
        "function"
    ) {

        return order.orderDate
            .toDate()
            .toLocaleString(
                "en-IN"
            );

    }


    if (
        order.orderDate &&
        order.orderDate.seconds
    ) {

        return new Date(

            Number(
                order.orderDate.seconds
            ) * 1000

        ).toLocaleString(
            "en-IN"
        );

    }


    if (
        typeof order.orderDate ===
        "string"
    ) {

        return order.orderDate;

    }


    return "Date unavailable";

}


/* ==========================================================
   ORDER TIME
   ========================================================== */

function getOrderTime(
    order
) {

    try {

        if (
            order.orderDate &&
            typeof order.orderDate.toDate ===
            "function"
        ) {

            return order.orderDate
                .toDate()
                .getTime();

        }


        if (
            order.orderDate &&
            order.orderDate.seconds
        ) {

            return Number(
                order.orderDate.seconds
            ) * 1000;

        }


        if (
            typeof order.orderDate ===
            "string"
        ) {

            const date =
                new Date(
                    order.orderDate
                );


            if (
                !isNaN(
                    date.getTime()
                )
            ) {

                return date.getTime();

            }

        }

    }

    catch (error) {

        console.warn(
            "Unable to read order date.",
            error
        );

    }


    return 0;

}


/* ==========================================================
   STATUS CLASS
   ========================================================== */

function getStatusClass(
    status
) {

    const value =
        String(
            status ||
            ""
        ).toLowerCase();


    if (
        value.includes(
            "cancel"
        )
    ) {

        return "status-cancelled";

    }


    if (
        value.includes(
            "pending"
        )
    ) {

        return "status-pending";

    }


    return "status-confirmed";

}


/* ==========================================================
   MONEY
   ========================================================== */

function formatMoney(
    value
) {

    return Number(
        value || 0
    ).toLocaleString(
        "en-IN"
    );

}


/* ==========================================================
   TOAST
   ========================================================== */

function showToast(
    message
) {

    let toast =
        document.getElementById(
            "swiftkartToast"
        );


    if (!toast) {

        toast =
            document.createElement(
                "div"
            );

        toast.id =
            "swiftkartToast";


        toast.style.cssText = `

            position:fixed;
            left:50%;
            bottom:25px;
            transform:translateX(-50%);
            background:#222;
            color:white;
            padding:12px 18px;
            border-radius:10px;
            font-size:14px;
            z-index:99999;
            box-shadow:0 4px 15px rgba(0,0,0,.2);

        `;


        document.body.appendChild(
            toast
        );

    }


    toast.textContent =
        message;


    toast.style.display =
        "block";


    clearTimeout(
        toast._timer
    );


    toast._timer =
        setTimeout(
            function () {

                toast.style.display =
                    "none";

            },
            2500
        );

}


/* ==========================================================
   HTML SECURITY
   ========================================================== */

function escapeHTML(
    value
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        String(
            value ??
            ""
        );


    return div.innerHTML;

}


function escapeAttribute(
    value
) {

    return String(
        value ??
        ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        );

}


/* ==========================================================
   END
   ========================================================== */

console.log(
    "SwiftKart Order History loaded."
);