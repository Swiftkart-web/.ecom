/* =========================================================
   SWIFTKART STORE.JS
   product.json + Firebase Auth + Firestore Cart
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
const PRODUCT_FILE = "Js/product.json";

let currentUser = null;
let cart = [];
let products = [];
let toastTimer;


/* =========================================================
   HELPERS
========================================================= */

const money = n =>
    Number(n || 0).toLocaleString("en-IN");

const esc = v =>
    String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");


function productName(p) {
    return p.name || p.title || p.productName || "SwiftKart Product";
}

function productId(p, index) {
    return String(
        p.id ||
        p.productId ||
        p.code ||
        `SK${String(index + 1).padStart(6, "0")}`
    );
}

function productPrice(p) {
    return Number(
        p.price ||
        p.sellingPrice ||
        p.salePrice ||
        p.currentPrice ||
        0
    );
}

function productOldPrice(p) {
    return Number(
        p.oldPrice ||
        p.mrp ||
        p.originalPrice ||
        0
    );
}

function productImage(p) {
    return (
        p.image ||
        p.img ||
        p.imageUrl ||
        p.productImage ||
        "logo.jpg"
    );
}

function productDescription(p) {
    return (
        p.description ||
        p.shortDescription ||
        ""
    );
}


/* =========================================================
   LOAD PRODUCT.JSON
========================================================= */

async function loadProducts() {

    try {

        const response =
            await fetch(PRODUCT_FILE, {
                cache: "no-store"
            });

        if (!response.ok) {
            throw new Error(
                `product.json HTTP ${response.status}`
            );
        }

        const data =
            await response.json();

        if (Array.isArray(data)) {
            products = data;
        }

        else if (Array.isArray(data.products)) {
            products = data.products;
        }

        else if (Array.isArray(data.items)) {
            products = data.items;
        }

        else {
            throw new Error(
                "product.json must contain an array."
            );
        }

        console.log(
            "SwiftKart products loaded:",
            products.length
        );

        renderProducts();

    }

    catch (error) {

        console.error(
            "PRODUCT JSON ERROR:",
            error
        );

        showStoreMessage(
            "Products could not be loaded."
        );

    }
}


/* =========================================================
   PRODUCT CARD
========================================================= */

function productCard(product, index) {

    const id =
        productId(product, index);

    const name =
        productName(product);

    const price =
        productPrice(product);

    const oldPrice =
        productOldPrice(product);

    const image =
        productImage(product);

    const description =
        productDescription(product);

    let discount = "";

    if (oldPrice > price && price > 0) {

        discount =
            Math.round(
                ((oldPrice - price) /
                    oldPrice) * 100
            );

    }

    return `

        <div
            class="product-card"
            data-product-id="${esc(id)}"
        >

            ${
                discount
                    ? `<span class="discount">
                        -${discount}%
                       </span>`
                    : ""
            }

            <img
                src="${esc(image)}"
                alt="${esc(name)}"
                loading="lazy"
                onerror="this.src='logo.jpg'"
            >

            <h4>
                ${esc(name)}
            </h4>

            <p>
                ₹${money(price)}
            </p>

            <button
                type="button"
                class="add-cart-btn"
                data-product-id="${esc(id)}"
            >

                <i class="fa-solid fa-cart-shopping"></i>

                Add to Cart

            </button>

        </div>
    `;
}


/* =========================================================
   RENDER PRODUCTS
========================================================= */

function renderProducts() {

    const rows =
        document.querySelectorAll(
            ".product-row"
        );

    if (!rows.length) {

        console.warn(
            "No .product-row found."
        );

        return;

    }


    /*
       First row = Flash Sale
       Second row = New Arrivals
    */

    const first =
        rows[0];

    const second =
        rows[1];


    if (first) {

        first.innerHTML =
            products
                .slice(0, 8)
                .map(productCard)
                .join("");

    }


    if (second) {

        second.innerHTML =
            products
                .slice(8, 16)
                .map(productCard)
                .join("");

    }


    /*
       If there are fewer than 9 products,
       use the remaining products.
    */

    if (
        second &&
        !second.children.length
    ) {

        second.innerHTML =
            products
                .slice(0, 8)
                .map(productCard)
                .join("");

    }


    bindProductButtons();

}


/* =========================================================
   ADD BUTTON EVENTS
========================================================= */

function bindProductButtons() {

    document
        .querySelectorAll(
            ".add-cart-btn"
        )
        .forEach(button => {

            button.onclick =
                async () => {

                    const id =
                        button.dataset.productId;

                    const index =
                        products.findIndex(
                            (p, i) =>
                                productId(p, i) ===
                                String(id)
                        );

                    if (index < 0) {

                        showStoreMessage(
                            "Product not found."
                        );

                        return;

                    }

                    await addToCart(
                        products[index],
                        index
                    );

                };

        });

}


/* =========================================================
   FIRESTORE CART
========================================================= */

function cartRef() {

    if (!currentUser) {
        return null;
    }

    return doc(
        db,
        CART_COLLECTION,
        currentUser.uid
    );

}


async function loadCart() {

    if (!currentUser) {

        cart = [];

        updateCartCount();

        return;

    }

    try {

        const snapshot =
            await getDoc(
                cartRef()
            );

        if (
            snapshot.exists()
        ) {

            const data =
                snapshot.data();

            cart =
                Array.isArray(data.items)
                    ? data.items
                    : [];

        }

        else {

            cart = [];

        }

        updateCartCount();

    }

    catch (error) {

        console.error(
            "STORE CART LOAD ERROR:",
            error
        );

        cart = [];

        updateCartCount();

    }

}


async function saveCart() {

    if (!currentUser) {
        return false;
    }

    try {

        let subtotal = 0;

        cart.forEach(item => {

            subtotal +=
                Number(item.price || 0) *
                Math.max(
                    1,
                    Number(item.quantity) || 1
                );

        });


        const delivery =
            subtotal > 0 &&
            subtotal < 199
                ? 20
                : 0;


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
                    subtotal,

                discount:
                    0,

                delivery:
                    delivery,

                total:
                    subtotal + delivery,

                coupon:
                    null,

                updatedAt:
                    new Date().toISOString()

            }
        );


        console.log(
            "Firestore Cart saved."
        );

        return true;

    }

    catch (error) {

        console.error(
            "STORE CART SAVE ERROR:",
            error
        );

        showStoreMessage(
            "Could not save cart."
        );

        return false;

    }

}


/* =========================================================
   ADD TO CART
========================================================= */

async function addToCart(
    product,
    index
) {

    if (!currentUser) {

        showStoreMessage(
            "Please login first."
        );

        setTimeout(() => {

            window.location.href =
                "signup.html";

        }, 700);

        return;

    }


    await loadCart();


    const id =
        productId(product, index);


    const existing =
        cart.find(
            item =>
                String(item.id) ===
                String(id)
        );


    if (existing) {

        existing.quantity =
            Math.min(
                99,
                (Number(existing.quantity) || 1) + 1
            );

    }

    else {

        cart.push({

            id:
                id,

            name:
                productName(product),

            price:
                productPrice(product),

            oldPrice:
                productOldPrice(product),

            image:
                productImage(product),

            description:
                productDescription(product),

            quantity:
                1

        });

    }


    const saved =
        await saveCart();


    if (saved) {

        updateCartCount();

        showStoreMessage(
            existing
                ? "Quantity increased."
                : "Added to cart."
        );

    }

}


/* =========================================================
   CART COUNT
========================================================= */

function updateCartCount() {

    const count =
        cart.reduce(
            (total, item) =>
                total +
                Math.max(
                    1,
                    Number(item.quantity) || 1
                ),
            0
        );


    document
        .querySelectorAll(
            ".cart-count"
        )
        .forEach(
            el =>
                el.textContent = count
        );


    const header =
        document.getElementById(
            "headerCartCount"
        );

    if (header) {
        header.textContent = count;
    }


    const menu =
        document.getElementById(
            "menuCartCount"
        );

    if (menu) {
        menu.textContent = count;
    }

}


/* =========================================================
   SEARCH
========================================================= */

function setupSearch() {

    const input =
        document.getElementById(
            "storeSearch"
        );

    if (!input) {
        return;
    }


    input.addEventListener(
        "keydown",
        event => {

            if (
                event.key !==
                "Enter"
            ) {
                return;
            }


            const query =
                input.value.trim();


            if (!query) {
                return;
            }


            window.location.href =
                "product.html?search=" +
                encodeURIComponent(
                    query
                );

        }
    );

}


/* =========================================================
   MENU
========================================================= */

function setupMenu() {

    const menu =
        document.getElementById(
            "menuBtn"
        );

    const close =
        document.getElementById(
            "closeMenu"
        );

    const side =
        document.getElementById(
            "sideMenu"
        );

    const overlay =
        document.getElementById(
            "overlay"
        );


    const openMenu = () => {

        side?.classList.add(
            "active"
        );

        overlay?.classList.add(
            "show"
        );

        document.body.style.overflow =
            "hidden";

    };


    const closeMenu = () => {

        side?.classList.remove(
            "active"
        );

        overlay?.classList.remove(
            "show"
        );

        document.body.style.overflow =
            "";

    };


    menu?.addEventListener(
        "click",
        openMenu
    );

    close?.addEventListener(
        "click",
        closeMenu
    );

    overlay?.addEventListener(
        "click",
        closeMenu
    );

}


/* =========================================================
   TOAST
========================================================= */

function showStoreMessage(message) {

    let toast =
        document.getElementById(
            "storeToast"
        );


    if (!toast) {

        toast =
            document.createElement(
                "div"
            );

        toast.id =
            "storeToast";

        Object.assign(
            toast.style,
            {
                position: "fixed",
                left: "50%",
                bottom: "25px",
                transform: "translateX(-50%)",
                zIndex: "999999",
                background: "#111827",
                color: "#fff",
                padding: "12px 18px",
                borderRadius: "10px",
                fontSize: "13px",
                fontWeight: "600"
            }
        );

        document.body.appendChild(
            toast
        );

    }


    toast.textContent =
        message;


    clearTimeout(
        toastTimer
    );


    toastTimer =
        setTimeout(() => {

            toast.remove();

        }, 2200);

}


/* =========================================================
   AUTH
========================================================= */

onAuthStateChanged(
    auth,
    async user => {

        currentUser =
            user;

        console.log(
            "Store auth:",
            user
                ? user.email
                : "NOT LOGGED IN"
        );

        await loadCart();

    }
);


/* =========================================================
   START
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        setupSearch();

        setupMenu();

        loadProducts();

    }
);


/* =========================================================
   GLOBAL
========================================================= */

window.addToCart =
    addToCart;

window.updateStoreCartCount =
    updateCartCount;

console.log(
    "SwiftKart store.js ready."
);