/* =========================================================
   SWIFTKART CHECKOUT.JS
   FIRESTORE CART → ORDER.JS
========================================================= */

import { db, auth } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


const CART_COLLECTION = "Cart";
const ORDER_PAGE = "orders.html";


let currentUser = null;
let checkoutData = null;
let checkoutItems = [];
let processing = false;
let toastTimer;


/* =========================================================
   LOAD FIRESTORE CART
========================================================= */

async function loadCheckout() {

    if (!currentUser) {

        showEmptyCheckout();

        return;

    }


    try {

        const ref =
            doc(
                db,
                CART_COLLECTION,
                currentUser.uid
            );


        const snapshot =
            await getDoc(ref);


        if (!snapshot.exists()) {

            showEmptyCheckout();

            return;

        }


        const data =
            snapshot.data();


        if (
            !Array.isArray(data.items) ||
            !data.items.length
        ) {

            showEmptyCheckout();

            return;

        }


        checkoutItems =
            data.items;


        checkoutData = {

            ...data,

            items:
                checkoutItems

        };


        renderCheckout();

    }

    catch (error) {

        console.error(
            "CHECKOUT FIRESTORE ERROR:",
            error
        );

        showEmptyCheckout();

        showToast(
            "Could not load checkout."
        );

    }

}


/* =========================================================
   EMPTY
========================================================= */

function showEmptyCheckout() {

    const content =
        document.getElementById(
            "checkoutContent"
        );

    const empty =
        document.getElementById(
            "emptyCheckout"
        );


    if (content) {
        content.style.display =
            "none";
    }

    if (empty) {
        empty.style.display =
            "block";
    }

}


/* =========================================================
   RENDER
========================================================= */

function renderCheckout() {

    const content =
        document.getElementById(
            "checkoutContent"
        );

    const empty =
        document.getElementById(
            "emptyCheckout"
        );


    if (content) {
        content.style.display =
            "grid";
    }

    if (empty) {
        empty.style.display =
            "none";
    }


    renderItems();

    updateSummary();

}


/* =========================================================
   ITEMS
========================================================= */

function renderItems() {

    const container =
        document.getElementById(
            "checkoutItems"
        );


    if (!container) {
        return;
    }


    let quantityTotal = 0;


    container.innerHTML =
        checkoutItems
            .map(item => {

                const name =
                    item.name ||
                    item.title ||
                    "SwiftKart Product";


                const price =
                    Number(
                        item.price ||
                        item.sellingPrice ||
                        0
                    );


                const quantity =
                    Math.max(
                        1,
                        Number(
                            item.quantity
                        ) || 1
                    );


                const image =
                    item.image ||
                    item.img ||
                    "logo.jpg";


                quantityTotal +=
                    quantity;


                return `

                    <div class="checkout-item">

                        <img
                            class="checkout-item-image"
                            src="${esc(image)}"
                            alt="${esc(name)}"
                            onerror="this.src='logo.jpg'"
                        >

                        <div class="checkout-item-details">

                            <div class="checkout-item-name">
                                ${esc(name)}
                            </div>

                            <div class="checkout-item-meta">
                                Qty: ${quantity}
                            </div>

                            <div class="checkout-item-price">
                                ₹${money(
                                    price *
                                    quantity
                                )}
                            </div>

                        </div>

                    </div>

                `;

            })
            .join("");


    const count =
        document.getElementById(
            "summaryItemCount"
        );


    if (count) {

        count.textContent =
            `${quantityTotal} ${
                quantityTotal === 1
                    ? "item"
                    : "items"
            }`;

    }

}


/* =========================================================
   SUMMARY
========================================================= */

function updateSummary() {

    if (!checkoutData) {
        return;
    }


    const subtotal =
        Number(
            checkoutData.subtotal
        ) ||
        calculateSubtotal();


    const discount =
        Number(
            checkoutData.discount
        ) || 0;


    const delivery =
        Number(
            checkoutData.delivery
        ) || 0;


    const total =
        Number(
            checkoutData.total
        ) ||
        Math.max(
            0,
            subtotal - discount
        ) +
        delivery;


    setText(
        "checkoutSubtotal",
        "₹" + money(subtotal)
    );


    setText(
        "checkoutDiscount",
        "- ₹" + money(discount)
    );


    const deliveryElement =
        document.getElementById(
            "checkoutDelivery"
        );


    if (deliveryElement) {

        deliveryElement.textContent =
            delivery === 0 &&
            subtotal - discount > 0
                ? "FREE"
                : "₹" +
                  money(delivery);

    }


    setText(
        "checkoutTotal",
        "₹" + money(total)
    );


    const coupon =
        document.getElementById(
            "couponText"
        );


    const couponDisplay =
        document.getElementById(
            "couponDisplay"
        );


    if (
        checkoutData.coupon &&
        coupon &&
        couponDisplay
    ) {

        coupon.textContent =
            "Coupon " +
            checkoutData.coupon +
            " applied";

        couponDisplay.classList.add(
            "show"
        );

    }

}


/* =========================================================
   SUBTOTAL
========================================================= */

function calculateSubtotal() {

    return checkoutItems.reduce(
        (total, item) => {

            return total +
                Number(
                    item.price ||
                    item.sellingPrice ||
                    0
                ) *
                Math.max(
                    1,
                    Number(
                        item.quantity
                    ) || 1
                );

        },
        0
    );

}


/* =========================================================
   VALIDATE ADDRESS
========================================================= */

function validateAddress() {

    clearErrors();


    let valid = true;


    const name =
        value("fullName");

    const phone =
        value("phone")
            .replace(/\D/g, "");

    const address =
        value("address");

    const city =
        value("city");

    const state =
        value("state");

    const pincode =
        value("pincode")
            .replace(/\D/g, "");


    if (name.length < 2) {

        error(
            "fullName",
            "Enter your full name."
        );

        valid = false;

    }


    if (
        !/^[6-9]\d{9}$/.test(
            phone
        )
    ) {

        error(
            "phone",
            "Enter a valid 10-digit mobile number."
        );

        valid = false;

    }


    if (
        address.length < 5
    ) {

        error(
            "address",
            "Enter your complete address."
        );

        valid = false;

    }


    if (
        city.length < 2
    ) {

        error(
            "city",
            "Enter your city."
        );

        valid = false;

    }


    if (
        state.length < 2
    ) {

        error(
            "state",
            "Enter your state."
        );

        valid = false;

    }


    if (
        !/^\d{6}$/.test(
            pincode
        )
    ) {

        error(
            "pincode",
            "Enter a valid 6-digit PIN code."
        );

        valid = false;

    }


    return valid;

}


/* =========================================================
   PREPARE ORDER
========================================================= */

function prepareOrderData() {

    const addressType =
        document.querySelector(
            'input[name="addressType"]:checked'
        );


    const payment =
        document.querySelector(
            'input[name="paymentMethod"]:checked'
        );


    const customer = {

        fullName:
            value("fullName"),

        phone:
            value("phone"),

        email:
            value("email") ||
            currentUser?.email ||
            "",

        address:
            value("address"),

        city:
            value("city"),

        state:
            value("state"),

        pincode:
            value("pincode"),

        landmark:
            value("landmark"),

        addressType:
            addressType?.value ||
            "Home"

    };


    const paymentCode =
        payment?.value ||
        "cod";


    const paymentName = {

        cod:
            "Cash on Delivery",

        upi:
            "UPI",

        card:
            "Credit / Debit Card"

    }[paymentCode] ||
    "Cash on Delivery";


    const subtotal =
        Number(
            checkoutData.subtotal
        ) ||
        calculateSubtotal();


    const discount =
        Number(
            checkoutData.discount
        ) || 0;


    const delivery =
        Number(
            checkoutData.delivery
        ) || 0;


    const total =
        Number(
            checkoutData.total
        ) ||
        Math.max(
            0,
            subtotal - discount
        ) +
        delivery;


    const payload = {

        userId:
            currentUser.uid,

        email:
            customer.email,

        items:
            checkoutItems,

        subtotal:
            subtotal,

        discount:
            discount,

        delivery:
            delivery,

        total:
            total,

        coupon:
            checkoutData.coupon ||
            null,

        customer:
            customer,

        paymentMethod:
            paymentCode,

        paymentMethodName:
            paymentName,

        note:
            value("orderNote"),

        createdAt:
            new Date().toISOString()

    };


    /*
       Keep these for your existing Order.js.
    */

    localStorage.setItem(
        "customerName",
        customer.fullName
    );

    localStorage.setItem(
        "customerPhone",
        customer.phone
    );

    localStorage.setItem(
        "customerEmail",
        customer.email
    );

    localStorage.setItem(
        "address",
        buildAddress(customer)
    );

    localStorage.setItem(
        "orderedProducts",
        JSON.stringify(
            checkoutItems
        )
    );

    localStorage.setItem(
        "cartTotal",
        String(total)
    );

    localStorage.setItem(
        "paymentMethod",
        paymentName
    );

    localStorage.setItem(
        "paymentMethodCode",
        paymentCode
    );

    localStorage.setItem(
        "orderNote",
        payload.note
    );

    localStorage.setItem(
        "swiftkart_order_payload",
        JSON.stringify(payload)
    );


    return payload;

}


/* =========================================================
   PLACE ORDER
========================================================= */

async function placeOrder() {

    if (processing) {
        return;
    }


    if (!currentUser) {

        showToast(
            "Please login first."
        );

        return;

    }


    if (!checkoutItems.length) {

        showToast(
            "Your cart is empty."
        );

        return;

    }


    if (!validateAddress()) {

        showToast(
            "Please complete your delivery details."
        );

        return;

    }


    processing = true;


    const button =
        document.getElementById(
            "placeOrderBtn"
        );


    if (button) {

        button.disabled =
            true;

        button.innerHTML =
            `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Preparing Order...
            `;

    }


    try {

        prepareOrderData();


        sessionStorage.setItem(
            "swiftkart_checkout_started",
            "true"
        );


        location.href =
            ORDER_PAGE;

    }

    catch (error) {

        console.error(
            "ORDER PREPARATION ERROR:",
            error
        );

        processing = false;


        if (button) {

            button.disabled =
                false;

            button.innerHTML =
                `
                <i class="fa-solid fa-lock"></i>
                Place Order
                `;

        }


        showToast(
            "Unable to continue."
        );

    }

}


/* =========================================================
   INPUT RESTRICTIONS
========================================================= */

function setupInputs() {

    const phone =
        document.getElementById(
            "phone"
        );

    const pin =
        document.getElementById(
            "pincode"
        );


    phone?.addEventListener(
        "input",
        () => {

            phone.value =
                phone.value
                    .replace(
                        /\D/g,
                        ""
                    )
                    .slice(
                        0,
                        10
                    );

        }
    );


    pin?.addEventListener(
        "input",
        () => {

            pin.value =
                pin.value
                    .replace(
                        /\D/g,
                        ""
                    )
                    .slice(
                        0,
                        6
                    );

        }
    );


    const note =
        document.getElementById(
            "orderNote"
        );

    const counter =
        document.getElementById(
            "noteCount"
        );


    if (
        note &&
        counter
    ) {

        counter.textContent =
            note.value.length;


        note.addEventListener(
            "input",
            () => {

                counter.textContent =
                    note.value.length;

            }
        );

    }

}


/* =========================================================
   HELPERS
========================================================= */

function value(id) {

    const element =
        document.getElementById(
            id
        );

    return element
        ? element.value.trim()
        : "";

}


function setText(
    id,
    text
) {

    const element =
        document.getElementById(
            id
        );

    if (element) {
        element.textContent =
            text;
    }

}


function error(
    id,
    message
) {

    const input =
        document.getElementById(
            id
        );

    const messageElement =
        document.getElementById(
            id + "Error"
        );


    if (input) {

        input.style.borderColor =
            "#ef4444";

    }


    if (messageElement) {

        messageElement.textContent =
            message;

    }

}


function clearErrors() {

    document
        .querySelectorAll(
            ".error"
        )
        .forEach(
            el =>
                el.textContent = ""
        );


    document
        .querySelectorAll(
            ".input-wrap input, .input-wrap textarea"
        )
        .forEach(
            el =>
                el.style.borderColor = ""
        );

}


function buildAddress(a) {

    return [

        a.address,

        a.landmark
            ? "Landmark: " +
              a.landmark
            : "",

        a.city,

        a.state,

        a.pincode,

        "(" +
        a.addressType +
        ")"

    ]
        .filter(Boolean)
        .join(", ");

}


function money(value) {

    return Number(
        value || 0
    ).toLocaleString(
        "en-IN"
    );

}


function esc(value) {

    return String(
        value ?? ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


function showToast(message) {

    const toast =
        document.getElementById(
            "toast"
        );

    if (!toast) {
        return;
    }


    toast.textContent =
        message;

    toast.classList.add(
        "show"
    );


    clearTimeout(
        toastTimer
    );


    toastTimer =
        setTimeout(
            () =>
                toast.classList.remove(
                    "show"
                ),
            2500
        );

}


/* =========================================================
   NAVIGATION
========================================================= */

function goBackToCart() {

    location.href =
        "cart.html";

}


function goToStore() {

    location.href =
        "store.html";

}


/* =========================================================
   AUTH
========================================================= */

onAuthStateChanged(
    auth,
    async user => {

        currentUser =
            user;

        if (user) {

            console.log(
                "Checkout user:",
                user.email
            );

            await loadCheckout();

        }

        else {

            showEmptyCheckout();

        }

    }
);


/* =========================================================
   START
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    setupInputs
);


/* =========================================================
   GLOBAL
========================================================= */

window.placeOrder =
    placeOrder;

window.goBackToCart =
    goBackToCart;

window.goToStore =
    goToStore;


console.log(
    "SwiftKart checkout.js ready."
);