/* =========================================================
   SWIFTKART CART.JS
   FIRESTORE CART
========================================================= */

import { db, auth } from "./firebase.js";

import {
    doc,
    getDoc,
    setDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


const CART_COLLECTION = "Cart";


const COUPONS = {

    "15285": 25,
    "15385": 50,
    "0C5CDC": 99,
    "SWK01ST": 60

};


let cart = [];
let currentUser = null;
let appliedCoupon = null;
let toastTimer;


/* =========================================================
   FIRESTORE
========================================================= */

function cartRef() {

    return currentUser
        ? doc(
            db,
            CART_COLLECTION,
            currentUser.uid
        )
        : null;

}


/* =========================================================
   LOAD CART
========================================================= */

async function loadCart() {

    if (!currentUser) {

        cart = [];
        appliedCoupon = null;
        renderCart();

        return;

    }


    try {

        const snapshot =
            await getDoc(
                cartRef()
            );


        if (snapshot.exists()) {

            const data =
                snapshot.data();

            cart =
                Array.isArray(data.items)
                    ? data.items
                    : [];

            const coupon =
                String(
                    data.coupon || ""
                ).toUpperCase();

            appliedCoupon =
                COUPONS[coupon]
                    ? coupon
                    : null;

        }

        else {

            cart = [];
            appliedCoupon = null;

        }


        renderCart();

    }

    catch (error) {

        console.error(
            "CART LOAD ERROR:",
            error
        );

        cart = [];

        renderCart();

        showToast(
            "Unable to load cart."
        );

    }

}


/* =========================================================
   TOTALS
========================================================= */

function totals() {

    const subtotal =
        cart.reduce(
            (sum, item) =>
                sum +
                Number(item.price || 0) *
                Math.max(
                    1,
                    Number(item.quantity) || 1
                ),
            0
        );


    const discount =
        appliedCoupon
            ? Math.round(
                subtotal *
                COUPONS[appliedCoupon] /
                100
            )
            : 0;


    const afterDiscount =
        Math.max(
            0,
            subtotal - discount
        );


const delivery = afterDiscount <= 99 ? 40 : afterDiscount < 199 ? 20 : 0;


    return {

        subtotal,

        discount,

        delivery,

        total:
            afterDiscount +
            delivery,

        coupon:
            appliedCoupon

    };

}


/* =========================================================
   SAVE CART
========================================================= */

async function saveCart() {

    if (!currentUser) {
        return false;
    }


    try {

        const t =
            totals();


        await setDoc(
            cartRef(),
            {

                userId:
                    currentUser.uid,

                email:
                    currentUser.email || "",

                items:
                    cart,

                subtotal:
                    t.subtotal,

                discount:
                    t.discount,

                delivery:
                    t.delivery,

                total:
                    t.total,

                coupon:
                    t.coupon,

                updatedAt:
                    new Date().toISOString()

            }
        );


        return true;

    }

    catch (error) {

        console.error(
            "CART SAVE ERROR:",
            error
        );

        showToast(
            "Unable to save cart."
        );

        return false;

    }

}


/* =========================================================
   RENDER
========================================================= */

function renderCart() {

    const container =
        document.getElementById(
            "cartItems"
        );

    const content =
        document.getElementById(
            "cartContent"
        );

    const empty =
        document.getElementById(
            "emptyCart"
        );


    if (!container) {
        return;
    }


    updateCounts();


    if (!currentUser) {

        content.style.display =
            "grid";

        empty.style.display =
            "none";


        container.innerHTML = `

            <div style="
                padding:40px 20px;
                text-align:center;
            ">

                <i
                    class="fa-solid fa-user-lock"
                    style="
                        font-size:40px;
                        color:#087cff;
                        margin-bottom:15px;
                    "
                ></i>

                <h3>
                    Please login to view your cart
                </h3>

                <p style="
                    color:#6b7280;
                    margin:10px 0 20px;
                ">
                    Your cart is connected to your
                    SwiftKart account.
                </p>

                <button
                    id="cartLogin"
                    style="
                        background:#087cff;
                        color:white;
                        border:0;
                        padding:12px 20px;
                        border-radius:8px;
                        font-weight:700;
                    "
                >
                    Login / Signup
                </button>

            </div>
        `;


        document
            .getElementById(
                "cartLogin"
            )
            ?.addEventListener(
                "click",
                () =>
                    location.href =
                    "signup.html"
            );

        return;

    }


    if (!cart.length) {

        content.style.display =
            "none";

        empty.style.display =
            "block";

        return;

    }


    content.style.display =
        "grid";

    empty.style.display =
        "none";


    container.innerHTML =
        cart.map(
            (item, index) => {

                const price =
                    Number(item.price || 0);

                const oldPrice =
                    Number(
                        item.oldPrice || 0
                    );

                const quantity =
                    Math.max(
                        1,
                        Number(item.quantity) || 1
                    );

                const discount =
                    oldPrice > price
                        ? Math.round(
                            ((oldPrice - price) /
                                oldPrice) * 100
                        )
                        : 0;


                return `

                <div class="cart-item">

                    <div class="product-image">

                        <img
                            src="${esc(item.image || "logo.jpg")}"
                            alt="${esc(item.name)}"
                            onerror="this.src='logo.jpg'"
                        >

                    </div>


                    <div class="product-details">

                        <div class="product-name">
                            ${esc(item.name)}
                        </div>

                        <div class="product-description">
                            ${esc(
                                item.description ||
                                "SwiftKart product"
                            )}
                        </div>


                        <div class="product-price">

                            <span class="current-price">
                                ₹${money(price)}
                            </span>

                            ${
                                oldPrice > price
                                    ? `
                                    <span class="old-price">
                                        ₹${money(oldPrice)}
                                    </span>

                                    <span class="discount">
                                        ${discount}% OFF
                                    </span>
                                    `
                                    : ""
                            }

                        </div>


                        <div class="item-bottom">

                            <div class="quantity-box">

                                <button
                                    class="qty-btn"
                                    data-action="minus"
                                    data-index="${index}"
                                >
                                    −
                                </button>

                                <span class="qty-value">
                                    ${quantity}
                                </span>

                                <button
                                    class="qty-btn"
                                    data-action="plus"
                                    data-index="${index}"
                                >
                                    +
                                </button>

                            </div>


                            <div class="item-actions">

                                <button
                                    class="action-btn"
                                    data-action="wishlist"
                                    data-index="${index}"
                                >
                                    ♡ Save
                                </button>

                                <button
                                    class="action-btn remove-btn"
                                    data-action="remove"
                                    data-index="${index}"
                                >
                                    🗑 Remove
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

                `;

            }
        )
        .join("");


    container
        .querySelectorAll(
            "[data-action]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                async () => {

                    const index =
                        Number(
                            button.dataset.index
                        );

                    const action =
                        button.dataset.action;


                    if (
                        action === "plus"
                    ) {

                        await changeQuantity(
                            index,
                            1
                        );

                    }


                    if (
                        action === "minus"
                    ) {

                        await changeQuantity(
                            index,
                            -1
                        );

                    }


                    if (
                        action === "remove"
                    ) {

                        await removeItem(
                            index
                        );

                    }


                    if (
                        action === "wishlist"
                    ) {

                        await moveToWishlist(
                            index
                        );

                    }

                }
            );

        });

}


/* =========================================================
   QUANTITY
========================================================= */

async function changeQuantity(
    index,
    amount
) {

    if (!cart[index]) {
        return;
    }


    cart[index].quantity =
        Math.min(
            99,
            Math.max(
                0,
                Number(cart[index].quantity || 1) +
                amount
            )
        );


    if (
        cart[index].quantity === 0
    ) {

        cart.splice(
            index,
            1
        );

    }


    renderCart();

    await saveCart();

}


/* =========================================================
   REMOVE
========================================================= */

async function removeItem(index) {

    if (!cart[index]) {
        return;
    }


    const name =
        cart[index].name ||
        "Product";


    cart.splice(
        index,
        1
    );


    await saveCart();

    renderCart();


    showToast(
        `${name} removed.`
    );

}


/* =========================================================
   CLEAR
========================================================= */

async function clearCart() {

    if (!cart.length) {

        showToast(
            "Cart is already empty."
        );

        return;

    }


    if (
        !confirm(
            "Clear your entire cart?"
        )
    ) {
        return;
    }


    cart = [];

    appliedCoupon = null;


    const input =
        document.getElementById(
            "couponInput"
        );

    if (input) {
        input.value = "";
    }


    const message =
        document.getElementById(
            "couponMessage"
        );

    if (message) {
        message.textContent = "";
    }


    await saveCart();

    renderCart();


    showToast(
        "Cart cleared."
    );

}


/* =========================================================
   COUPON
========================================================= */

async function applyCoupon() {

    const input =
        document.getElementById(
            "couponInput"
        );

    const message =
        document.getElementById(
            "couponMessage"
        );


    if (!input || !message) {
        return;
    }


    const code =
        input.value
            .trim()
            .toUpperCase();


    if (!cart.length) {

        message.textContent =
            "Add products first.";

        message.style.color =
            "#ef4444";

        return;

    }


    if (!COUPONS[code]) {

        appliedCoupon = null;

        message.textContent =
            "Invalid coupon code.";

        message.style.color =
            "#ef4444";

        await saveCart();

        renderCart();

        return;

    }


    appliedCoupon =
        code;


    message.textContent =
        `${code} applied — ${COUPONS[code]}% OFF`;

    message.style.color =
        "#16a34a";


    await saveCart();

    renderCart();


    showToast(
        "Coupon applied."
    );

}


/* =========================================================
   WISHLIST
========================================================= */

async function moveToWishlist(index) {

    const item =
        cart[index];

    if (!item) {
        return;
    }


    let wishlist = [];

    try {

        wishlist =
            JSON.parse(
                localStorage.getItem(
                    "swiftkart_wishlist"
                ) || "[]"
            );

        if (
            !Array.isArray(wishlist)
        ) {
            wishlist = [];
        }

    }

    catch {

        wishlist = [];

    }


    if (
        !wishlist.some(
            x =>
                String(x.id) ===
                String(item.id)
        )
    ) {

        wishlist.push(item);

    }


    localStorage.setItem(
        "swiftkart_wishlist",
        JSON.stringify(wishlist)
    );


    cart.splice(
        index,
        1
    );


    await saveCart();

    renderCart();


    showToast(
        "Moved to wishlist ❤️"
    );

}


/* =========================================================
   CHECKOUT
========================================================= */

async function goToCheckout() {

    if (!cart.length) {

        showToast(
            "Your cart is empty."
        );

        return;

    }


    if (!currentUser) {

        showToast(
            "Please login first."
        );

        setTimeout(
            () =>
                location.href =
                "signup.html",
            700
        );

        return;

    }


    const saved =
        await saveCart();


    if (!saved) {
        return;
    }


    location.href =
        "checkout.html";

}


/* =========================================================
   COUNTS
========================================================= */

function updateCounts() {

    const count =
        cart.reduce(
            (sum, item) =>
                sum +
                Math.max(
                    1,
                    Number(item.quantity) || 1
                ),
            0
        );


    const header =
        document.getElementById(
            "headerCartCount"
        );

    if (header) {
        header.textContent = count;
    }


    const itemCount =
        document.getElementById(
            "itemCount"
        );

    if (itemCount) {

        itemCount.textContent =
            `${count} ${
                count === 1
                    ? "item"
                    : "items"
            }`;

    }


    const subtitle =
        document.getElementById(
            "cartSubtitle"
        );

    if (subtitle) {

        subtitle.textContent =
            count
                ? `${count} ${
                    count === 1
                        ? "item"
                        : "items"
                } ready for checkout.`
                : "Your cart is waiting for some products.";

    }


    updateSummary();

}


/* =========================================================
   SUMMARY
========================================================= */

function updateSummary() {

    const t =
        totals();


    const set =
        (id, value) => {

            const el =
                document.getElementById(
                    id
                );

            if (el) {
                el.textContent =
                    value;
            }

        };


    set(
        "subtotal",
        "₹" + money(t.subtotal)
    );

    set(
        "discount",
        "- ₹" + money(t.discount)
    );


    const delivery =
        document.getElementById(
            "delivery"
        );


    if (delivery) {

        delivery.textContent =
            t.delivery === 0 &&
            t.subtotal > 0
                ? "FREE"
                : "₹" +
                  money(t.delivery);

    }


    set(
        "total",
        "₹" + money(t.total)
    );

}


/* =========================================================
   NAVIGATION
========================================================= */

function continueShopping() {

    location.href =
        "store.html";

}


function goBack() {

    if (
        history.length > 1
    ) {

        history.back();

    }

    else {

        location.href =
            "store.html";

    }

}


/* =========================================================
   HELPERS
========================================================= */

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
   FIREBASE AUTH
========================================================= */

onAuthStateChanged(
    auth,
    async user => {

        currentUser =
            user;

        await loadCart();

    }
);


/* =========================================================
   GLOBAL
========================================================= */

window.changeQuantity =
    changeQuantity;

window.removeItem =
    removeItem;

window.clearCart =
    clearCart;

window.applyCoupon =
    applyCoupon;

window.moveToWishlist =
    moveToWishlist;

window.goToCheckout =
    goToCheckout;

window.continueShopping =
    continueShopping;

window.goBack =
    goBack;


console.log(
    "SwiftKart cart.js ready."
);