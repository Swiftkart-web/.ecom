/* =========================================================
   SWIFTKART DASHBOARD.JS
   COMPLETE CLEAN VERSION

   Product source:
   Js/product.json

   Firebase:
   Authentication
   Firestore Cart/{USER_UID}

   Features:
   • Product JSON loading
   • Random products
   • Flash Deals
   • New Arrivals
   • Trending Products
   • Recommended Products
   • Search
   • Category filtering
   • Wishlist
   • Add Cart
   • Firestore Cart
   • Buy Now
   • Cart badge
   • Recently Viewed
   • Product navigation
   • Share Product
   • Theme
   • Toast
========================================================= */


/* =========================================================
   1. FIREBASE IMPORTS
========================================================= */

import {
    db,
    auth
} from "./firebase.js";


import {
    doc,
    getDoc,
    setDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


console.log(
    "✅ SwiftKart dashboard.js loaded"
);


/* =========================================================
   2. GLOBAL VARIABLES
========================================================= */

let allProducts = [];

let cart = [];

let wishlist = [];

let currentUser = null;

let cartLoading = false;

let authInitialized = false;


/* =========================================================
   3. HTML ELEMENTS
========================================================= */

let heroBanner = null;

let flashDeals = null;

let newArrivals = null;

let trendingProducts = null;

let recommendedProducts = null;

let searchInput = null;

let searchBtn = null;


/* =========================================================
   4. INITIALIZE HTML ELEMENTS
========================================================= */

function initializeElements() {

    heroBanner =
        document.getElementById(
            "heroBanner"
        );


    flashDeals =
        document.getElementById(
            "flashDeals"
        );


    newArrivals =
        document.getElementById(
            "newArrivals"
        );


    trendingProducts =
        document.getElementById(
            "trendingProducts"
        );


    recommendedProducts =
        document.getElementById(
            "recommendedProducts"
        );


    searchInput =
        document.getElementById(
            "searchInput"
        );


    searchBtn =
        document.getElementById(
            "searchBtn"
        );


    console.log(
        "Dashboard elements initialized:",
        {
            heroBanner,
            flashDeals,
            newArrivals,
            trendingProducts,
            recommendedProducts,
            searchInput,
            searchBtn
        }
    );

}


/* =========================================================
   5. WISHLIST LOAD
========================================================= */

function loadWishlist() {

    try {

        const saved =
            localStorage.getItem(
                "wishlist"
            );


        if (!saved) {

            wishlist = [];

            return;

        }


        const parsed =
            JSON.parse(
                saved
            );


        wishlist =
            Array.isArray(parsed)
                ? parsed
                : [];

    }

    catch (error) {

        console.error(
            "❌ Wishlist loading error:",
            error
        );


        wishlist = [];

    }

}


/* =========================================================
   6. SAVE WISHLIST
========================================================= */

function saveWishlist() {

    try {

        localStorage.setItem(
            "wishlist",
            JSON.stringify(
                wishlist
            )
        );

    }

    catch (error) {

        console.error(
            "❌ Wishlist save error:",
            error
        );

    }

}


/* =========================================================
   7. HTML ESCAPE
========================================================= */

function escapeHTML(value) {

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


/* =========================================================
   8. MONEY FORMAT
========================================================= */

function formatMoney(value) {

    const number =
        Number(value);


    if (
        Number.isNaN(number)
    ) {

        return "0";

    }


    return number.toLocaleString(
        "en-IN"
    );

}


/* =========================================================
   9. SHUFFLE
========================================================= */

function shuffle(array) {

    const copy =
        Array.isArray(array)
            ? [...array]
            : [];


    for (
        let i = copy.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(
                Math.random() *
                (i + 1)
            );


        [
            copy[i],
            copy[j]
        ] = [
            copy[j],
            copy[i]
        ];

    }


    return copy;

}


/* =========================================================
   10. HERO BANNER
========================================================= */

function loadBanner() {

    if (!heroBanner) {

        return;

    }


    /*
       If you have ad1.png ... ad100.png
       this will randomly select one.
    */

    const number =
        Math.floor(
            Math.random() * 100
        ) + 1;


    const path =
        `images/ad${number}.png`;


    heroBanner.src =
        path;


    heroBanner.onerror =
        function () {

            /*
               Prevent infinite error loop.
            */

            this.onerror = null;


            console.warn(
                "⚠️ Banner not found:",
                path
            );

        };

}


/* =========================================================
   11. PRODUCT IMAGE
========================================================= */

function getProductImage(product) {

    if (
        product &&
        product.image &&
        String(
            product.image
        ).trim() !== ""
    ) {

        return String(
            product.image
        ).trim();

    }


    return "images/logo.jpg";

}


/* =========================================================
   12. CREATE PRODUCT CARD
========================================================= */

function createCard(product) {

    if (!product) {

        return "";

    }


    const id =
        String(
            product.id ?? ""
        );


    if (!id) {

        return "";

    }


    const name =
        product.name ||
        "SwiftKart Product";


    const image =
        getProductImage(
            product
        );


    const price =
        Number(
            product.price
        ) || 0;


    /*
       IMPORTANT:
       Your JSON uses "mrp"
       NOT "oldPrice".
    */

    const mrp =
        Number(
            product.mrp
        ) || 0;


    const rating =
        product.rating !== undefined
            ? product.rating
            : "4.5";


    let discount = 0;


    if (
        mrp > price &&
        mrp > 0
    ) {

        discount =
            Math.round(
                (
                    (
                        mrp -
                        price
                    ) /
                    mrp
                ) * 100
            );

    }


    const saving =
        Math.max(
            0,
            mrp - price
        );


    const isWishlisted =
        wishlist.some(
            item =>
                String(item) === id
        );


    return `

        <div
            class="product-card"
            data-product-id="${escapeHTML(id)}"
        >

            ${
                discount > 0
                    ? `
                        <div class="discount">
                            ${discount}% OFF
                        </div>
                    `
                    : ""
            }


            <button
                type="button"
                class="wishlist"
                data-wishlist-id="${escapeHTML(id)}"
                title="Wishlist"
                aria-label="Wishlist"
            >

                ${
                    isWishlisted
                        ? "❤️"
                        : "🤍"
                }

            </button>


            <img
                src="${escapeHTML(image)}"
                alt="${escapeHTML(name)}"
                class="product-image-click"
                loading="lazy"
                data-product-image-id="${escapeHTML(id)}"
                onerror="
                    this.onerror=null;
                    this.src='images/logo.jpg';
                "
            >


            <div class="product-info">


                <div class="product-name">

                    ${escapeHTML(name)}

                </div>


                <div class="rating">

                    ⭐ ${escapeHTML(rating)}

                </div>


                <div class="price">


                    <div class="new-price">

                        ₹${formatMoney(price)}

                    </div>


                    ${
                        mrp > price
                            ? `
                                <div class="old-price">

                                    ₹${formatMoney(mrp)}

                                </div>
                            `
                            : ""
                    }


                </div>


                ${
                    saving > 0
                        ? `
                            <div class="offer">

                                Save ₹${formatMoney(saving)}

                            </div>
                        `
                        : ""
                }


                <div class="delivery">

                    Free Delivery

                </div>


                <div class="buttons">


                    <button
                        type="button"
                        class="cart-btn"
                        data-cart-id="${escapeHTML(id)}"
                    >

                        <i
                            class="fa-solid fa-cart-plus"
                        ></i>

                        Add Cart

                    </button>


                    <button
                        type="button"
                        class="buy-btn"
                        data-buy-id="${escapeHTML(id)}"
                    >

                        Buy

                    </button>


                </div>


            </div>


        </div>

    `;

}


/* =========================================================
   13. DISPLAY PRODUCTS
========================================================= */

function displayProducts(
    container,
    products
) {

    if (!container) {

        console.warn(
            "Product container not found."
        );

        return;

    }


    container.innerHTML = "";


    if (
        !Array.isArray(products) ||
        products.length === 0
    ) {

        container.innerHTML = `

            <div
                style="
                    width:100%;
                    padding:30px 15px;
                    text-align:center;
                    color:#777;
                "
            >

                No products found.

            </div>

        `;

        return;

    }


    const html =
        products
            .map(
                product =>
                    createCard(product)
            )
            .join("");


    container.innerHTML =
        html;

}


/* =========================================================
   14. LOAD PRODUCTS
========================================================= */

async function loadProducts() {

    console.log(
        "🔄 Loading Js/product.json..."
    );


    try {

        /*
           dashboard.html is in the ROOT.

           Folder:
           SwiftKart/
           ├── dashboard.html
           └── Js/
               ├── dashboard.js
               ├── firebase.js
               └── product.json

           Therefore:
        */

        const response =
            await fetch(
                "Js/product.json?cache=" +
                Date.now()
            );


        if (!response.ok) {

            throw new Error(
                `HTTP ${response.status} - ${response.statusText}`
            );

        }


        const data =
            await response.json();


        console.log(
            "📦 JSON data:",
            data
        );


        if (
            !Array.isArray(data)
        ) {

            throw new Error(
                "product.json must contain an array."
            );

        }


        /*
           Keep only products having IDs.
        */

        allProducts =
            data.filter(
                product =>
                    product &&
                    product.id !== undefined &&
                    product.id !== null
            );


        console.log(
            "✅ Products loaded:",
            allProducts.length
        );


        if (
            allProducts.length === 0
        ) {

            throw new Error(
                "No valid products found."
            );

        }


        renderDashboardProducts();


    }

    catch (error) {

        console.error(
            "❌ PRODUCT LOADING ERROR:",
            error
        );


        showProductLoadError(
            error.message
        );

    }

}


/* =========================================================
   15. PRODUCT ERROR
========================================================= */

function showProductLoadError(
    message
) {

    const containers = [

        flashDeals,
        newArrivals,
        trendingProducts,
        recommendedProducts

    ];


    containers.forEach(
        container => {

            if (!container) {

                return;

            }


            container.innerHTML = `

                <div
                    style="
                        width:100%;
                        padding:30px 15px;
                        text-align:center;
                    "
                >

                    <h3>
                        ⚠️ Unable to load products
                    </h3>


                    <p>
                        Please check your
                        product.json file.
                    </p>


                    <small>
                        ${escapeHTML(message)}
                    </small>

                </div>

            `;

        }
    );

}


/* =========================================================
   16. RENDER DASHBOARD
========================================================= */

function renderDashboardProducts() {

    if (
        !Array.isArray(allProducts) ||
        allProducts.length === 0
    ) {

        return;

    }


    const products =
        shuffle(
            allProducts
        );


    /*
       IMPORTANT:
       You currently have 22 products.

       Old code used:
       slice(28, 38)

       That made Recommended Products empty.

       We distribute products dynamically.
    */


    const total =
        products.length;


    let flash = [];

    let newProducts = [];

    let trending = [];

    let recommended = [];


    if (
        total <= 8
    ) {

        flash =
            products;


    }

    else {

        flash =
            products.slice(
                0,
                Math.min(
                    8,
                    total
                )
            );


        const remaining =
            products.slice(
                8
            );


        const chunk =
            Math.ceil(
                remaining.length / 3
            );


        newProducts =
            remaining.slice(
                0,
                chunk
            );


        trending =
            remaining.slice(
                chunk,
                chunk * 2
            );


        recommended =
            remaining.slice(
                chunk * 2
            );

    }


    /*
       If there are fewer than
       4 sections worth of products,
       repeat shuffled products.
    */

    if (
        newProducts.length === 0 &&
        total > 0
    ) {

        newProducts =
            shuffle(
                products
            ).slice(
                0,
                Math.min(
                    8,
                    total
                )
            );

    }


    if (
        trending.length === 0 &&
        total > 0
    ) {

        trending =
            shuffle(
                products
            ).slice(
                0,
                Math.min(
                    8,
                    total
                )
            );

    }


    if (
        recommended.length === 0 &&
        total > 0
    ) {

        recommended =
            shuffle(
                products
            ).slice(
                0,
                Math.min(
                    8,
                    total
                )
            );

    }


    displayProducts(
        flashDeals,
        flash
    );


    displayProducts(
        newArrivals,
        newProducts
    );


    displayProducts(
        trendingProducts,
        trending
    );


    displayProducts(
        recommendedProducts,
        recommended
    );


    console.log(
        "✅ Dashboard rendered"
    );

}


/* =========================================================
   17. FIND PRODUCT
========================================================= */

function findProduct(id) {

    return allProducts.find(
        product =>
            String(
                product.id
            ) ===
            String(id)
    );

}


/* =========================================================
   18. FIRESTORE CART REFERENCE
========================================================= */

function getCartReference() {

    if (!currentUser) {

        return null;

    }


    return doc(
        db,
        "Cart",
        currentUser.uid
    );

}


/* =========================================================
   19. LOAD CART
========================================================= */

async function loadCartFromFirestore() {

    if (!currentUser) {

        cart = [];

        updateCartBadge();

        return;

    }


    if (cartLoading) {

        return;

    }


    cartLoading = true;


    try {

        console.log(
            "🛒 Loading Firestore cart..."
        );


        const cartRef =
            getCartReference();


        const snapshot =
            await getDoc(
                cartRef
            );


        if (
            snapshot.exists()
        ) {

            const data =
                snapshot.data();


            cart =
                Array.isArray(
                    data.items
                )
                    ? data.items
                    : [];


            /*
               Clean invalid cart data.
            */

            cart =
                cart.filter(
                    item =>
                        item &&
                        item.id !== undefined
                );


        }

        else {

            cart = [];


            await saveCartToFirestore();

        }


        updateCartBadge();


        console.log(
            "✅ Firestore cart loaded:",
            cart
        );

    }

    catch (error) {

        console.error(
            "❌ Firestore cart load error:",
            error
        );


        cart = [];


        updateCartBadge();


        showToast(
            "❌ Unable to load cart"
        );

    }

    finally {

        cartLoading = false;

    }

}


/* =========================================================
   20. SAVE CART
========================================================= */

async function saveCartToFirestore() {

    if (!currentUser) {

        console.warn(
            "⚠️ User not logged in."
        );

        return false;

    }


    try {

        const cartRef =
            getCartReference();


        await setDoc(
            cartRef,
            {

                userId:
                    currentUser.uid,

                email:
                    currentUser.email ||
                    "",

                items:
                    cart,

                updatedAt:
                    new Date().toISOString()

            },
            {
                merge: true
            }
        );


        console.log(
            "✅ Cart saved to Firestore"
        );


        return true;

    }

    catch (error) {

        console.error(
            "❌ Cart save error:",
            error
        );


        showToast(
            "❌ Unable to save cart"
        );


        return false;

    }

}


/* =========================================================
   21. ADD TO CART
========================================================= */

async function addToCart(id) {

    if (!currentUser) {

        showToast(
            "🔐 Please login first"
        );


        setTimeout(
            () => {

                window.location.href =
                    "login.html";

            },
            700
        );


        return;

    }


    const product =
        findProduct(id);


    if (!product) {

        showToast(
            "❌ Product not found"
        );


        return;

    }


    /*
       Don't allow out-of-stock
       product if stock is specified.
    */

    if (
        String(
            product.stock || ""
        ).toLowerCase()
        ===
        "out of stock"
    ) {

        showToast(
            "❌ Product is out of stock"
        );


        return;

    }


    const existing =
        cart.find(
            item =>
                String(
                    item.id
                ) ===
                String(id)
        );


    if (existing) {

        const quantity =
            Number(
                existing.quantity
            ) || 1;


        if (
            quantity >= 99
        ) {

            showToast(
                "Maximum quantity is 99"
            );


            return;

        }


        existing.quantity =
            quantity + 1;

    }

    else {

        cart.push({

            ...product,

            quantity: 1

        });

    }


    updateCartBadge();


    const saved =
        await saveCartToFirestore();


    if (saved) {

        showToast(
            `🛒 ${product.name} added to Cart`
        );

    }

}


/* =========================================================
   22. BUY NOW
========================================================= */

async function buyNow(id) {

    if (!currentUser) {

        showToast(
            "🔐 Please login first"
        );


        setTimeout(
            () => {

                window.location.href =
                    "login.html";

            },
            700
        );


        return;

    }


    const product =
        findProduct(id);


    if (!product) {

        showToast(
            "❌ Product not found"
        );


        return;

    }


    if (
        String(
            product.stock || ""
        ).toLowerCase()
        ===
        "out of stock"
    ) {

        showToast(
            "❌ Product is out of stock"
        );


        return;

    }


    /*
       Buy Now should checkout
       ONLY this product.

       Therefore we replace the cart
       with this product.
    */

    cart = [

        {
            ...product,
            quantity: 1
        }

    ];


    updateCartBadge();


    const saved =
        await saveCartToFirestore();


    if (!saved) {

        return;

    }


    showToast(
        "⚡ Opening checkout..."
    );


    setTimeout(
        () => {

            window.location.href =
                "checkout.html";

        },
        500
    );

}


/* =========================================================
   23. OPEN CART
========================================================= */

function openCart() {

    window.location.href =
        "Cart.html";

}


/* =========================================================
   24. CART BADGE
========================================================= */

function updateCartBadge() {

    const badges =
        document.querySelectorAll(
            "#cartBadge, .cart-count, .cart-badge"
        );


    let total = 0;


    cart.forEach(
        item => {

            const quantity =
                Number(
                    item.quantity
                );


            total +=
                quantity > 0
                    ? quantity
                    : 1;

        }
    );


    badges.forEach(
        badge => {

            badge.textContent =
                String(total);


            /*
               Hide badge when empty.
            */

            if (
                total === 0
            ) {

                badge.style.display =
                    "none";

            }

            else {

                badge.style.display =
                    "";

            }

        }
    );


    console.log(
        "🛒 Cart quantity:",
        total
    );

}


/* =========================================================
   25. WISHLIST
========================================================= */

function toggleWishlist(id) {

    const productId =
        String(id);


    const index =
        wishlist.findIndex(
            item =>
                String(item) ===
                productId
        );


    if (
        index >= 0
    ) {

        wishlist.splice(
            index,
            1
        );


        showToast(
            "💔 Removed from Wishlist"
        );

    }

    else {

        wishlist.push(
            productId
        );


        showToast(
            "❤️ Added to Wishlist"
        );

    }


    saveWishlist();


    updateWishlistButtons();

}


/* =========================================================
   26. UPDATE WISHLIST BUTTONS
========================================================= */

function updateWishlistButtons() {

    document
        .querySelectorAll(
            ".wishlist[data-wishlist-id]"
        )
        .forEach(
            button => {

                const id =
                    button.dataset
                        .wishlistId;


                const saved =
                    wishlist.some(
                        item =>
                            String(item) ===
                            String(id)
                    );


                button.textContent =
                    saved
                        ? "❤️"
                        : "🤍";

            }
        );

}


/* =========================================================
   27. SAVE RECENTLY VIEWED
========================================================= */

function saveRecentlyViewed(id) {

    let viewed = [];


    try {

        const saved =
            localStorage.getItem(
                "recentProducts"
            );


        viewed =
            saved
                ? JSON.parse(saved)
                : [];


        if (
            !Array.isArray(viewed)
        ) {

            viewed = [];

        }

    }

    catch {

        viewed = [];

    }


    viewed =
        viewed.filter(
            item =>
                String(item) !==
                String(id)
        );


    viewed.unshift(
        id
    );


    viewed =
        viewed.slice(
            0,
            10
        );


    localStorage.setItem(
        "recentProducts",
        JSON.stringify(
            viewed
        )
    );

}


/* =========================================================
   28. SHARE PRODUCT
========================================================= */

async function shareProduct(id) {

    const product =
        findProduct(id);


    if (!product) {

        return;

    }


    const productUrl =
        new URL(
            "product.html",
            window.location.href
        );


    productUrl.searchParams.set(
        "id",
        id
    );


    const url =
        productUrl.href;


    if (
        navigator.share
    ) {

        try {

            await navigator.share({

                title:
                    product.name,

                text:
                    "Check out this product on SwiftKart!",

                url:
                    url

            });

        }

        catch (error) {

            /*
               User cancelled sharing.
            */

            console.log(
                "Share cancelled."
            );

        }

    }

    else {

        try {

            await navigator.clipboard.writeText(
                url
            );


            showToast(
                "🔗 Product link copied"
            );

        }

        catch {

            showToast(
                "❌ Unable to copy link"
            );

        }

    }

}


/* =========================================================
   29. SEARCH
========================================================= */

function searchProduct() {

    if (!searchInput) {

        return;

    }


    const keyword =
        searchInput.value.trim();


    if (!keyword) {

        showToast(
            "🔎 Please enter a product name"
        );


        return;

    }


    window.location.href =
        "product.html?search=" +
        encodeURIComponent(
            keyword
        );

}


/* =========================================================
   30. SEARCH SUGGESTIONS
========================================================= */

function searchSuggestions() {

    if (!searchInput) {

        return;

    }


    const keyword =
        searchInput.value
            .trim()
            .toLowerCase();


    if (
        keyword.length < 2
    ) {

        return;

    }


    const results =
        allProducts
            .filter(
                product => {

                    const name =
                        String(
                            product.name ||
                            ""
                        ).toLowerCase();


                    const brand =
                        String(
                            product.brand ||
                            ""
                        ).toLowerCase();


                    const category =
                        String(
                            product.category ||
                            ""
                        ).toLowerCase();


                    return (
                        name.includes(keyword) ||
                        brand.includes(keyword) ||
                        category.includes(keyword)
                    );

                }
            )
            .slice(
                0,
                5
            );


    console.log(
        "🔎 Search suggestions:",
        results
    );

}


/* =========================================================
   31. CATEGORY FILTER
========================================================= */

function setupCategories() {

    const categories =
        document.querySelectorAll(
            ".category"
        );


    if (
        categories.length === 0
    ) {

        console.log(
            "ℹ️ No .category elements found."
        );


        return;

    }


    categories.forEach(
        category => {

            category.addEventListener(
                "click",
                function(event) {

                    event.preventDefault();


                    categories.forEach(
                        item => {

                            item.classList.remove(
                                "active"
                            );

                        }
                    );


                    this.classList.add(
                        "active"
                    );


                    const selected =
                        this.textContent
                            .trim()
                            .toLowerCase();


                    console.log(
                        "Category selected:",
                        selected
                    );


                    if (
                        selected === "all"
                    ) {

                        renderDashboardProducts();

                        return;

                    }


                    const filtered =
                        allProducts.filter(
                            product => {

                                return String(
                                    product.category ||
                                    ""
                                )
                                    .trim()
                                    .toLowerCase()
                                    ===
                                    selected;

                            }
                        );


                    /*
                       Show filtered products
                       in New Arrivals.
                    */

                    displayProducts(
                        newArrivals,
                        shuffle(
                            filtered
                        )
                    );


                    if (
                        filtered.length === 0
                    ) {

                        showToast(
                            "No products in this category"
                        );

                    }

                }
            );

        }
    );

}


/* =========================================================
   32. CARD CLICK EVENTS
========================================================= */

function setupCardEvents() {

    document.addEventListener(
        "click",
        function(event) {

            /*
               ADD CART
            */

            const cartButton =
                event.target.closest(
                    ".cart-btn"
                );


            if (cartButton) {

                event.preventDefault();


                const id =
                    cartButton.dataset
                        .cartId;


                if (id) {

                    addToCart(id);

                }


                return;

            }


            /*
               BUY NOW
            */

            const buyButton =
                event.target.closest(
                    ".buy-btn"
                );


            if (buyButton) {

                event.preventDefault();


                const id =
                    buyButton.dataset
                        .buyId;


                if (id) {

                    buyNow(id);

                }


                return;

            }


            /*
               WISHLIST
            */

            const wishlistButton =
                event.target.closest(
                    ".wishlist"
                );


            if (wishlistButton) {

                event.preventDefault();


                const id =
                    wishlistButton.dataset
                        .wishlistId;


                if (id) {

                    toggleWishlist(id);

                }


                return;

            }


            /*
               PRODUCT IMAGE
            */

            const image =
                event.target.closest(
                    ".product-image-click"
                );


            if (image) {

                event.preventDefault();


                const card =
                    image.closest(
                        ".product-card"
                    );


                if (!card) {

                    return;

                }


                const id =
                    card.dataset
                        .productId;


                if (!id) {

                    return;

                }


                saveRecentlyViewed(
                    id
                );


                window.location.href =
                    "product.html?id=" +
                    encodeURIComponent(
                        id
                    );


                return;

            }

        }
    );

}


/* =========================================================
   33. TOAST
========================================================= */

function showToast(message) {

    const old =
        document.querySelector(
            ".swiftkart-toast"
        );


    if (old) {

        old.remove();

    }


    const toast =
        document.createElement(
            "div"
        );


    toast.className =
        "swiftkart-toast";


    toast.textContent =
        message;


    toast.style.position =
        "fixed";


    toast.style.left =
        "50%";


    toast.style.bottom =
        "25px";


    toast.style.transform =
        "translateX(-50%)";


    toast.style.background =
        "#111827";


    toast.style.color =
        "#fff";


    toast.style.padding =
        "12px 18px";


    toast.style.borderRadius =
        "10px";


    toast.style.fontSize =
        "14px";


    toast.style.fontWeight =
        "600";


    toast.style.zIndex =
        "999999";


    toast.style.maxWidth =
        "90%";


    toast.style.textAlign =
        "center";


    toast.style.boxShadow =
        "0 6px 20px rgba(0,0,0,.25)";


    document.body.appendChild(
        toast
    );


    setTimeout(
        () => {

            if (
                toast.parentNode
            ) {

                toast.remove();

            }

        },
        2500
    );

}


/* =========================================================
   34. THEME
========================================================= */

function loadTheme() {

    const source =
        localStorage.getItem(
            "themeSource"
        ) || "system";


    if (
        source === "system"
    ) {

        const dark =
            window.matchMedia(
                "(prefers-color-scheme: dark)"
            ).matches;


        document.body.classList.toggle(
            "dark",
            dark
        );


        document.body.classList.toggle(
            "light",
            !dark
        );

    }

    else {

        const mode =
            localStorage.getItem(
                "themeMode"
            ) || "light";


        document.body.classList.remove(
            "light",
            "dark"
        );


        document.body.classList.add(
            mode
        );

    }

}


/* =========================================================
   35. DOM READY
========================================================= */

function initializeDashboard() {

    console.log(
        "🚀 Initializing SwiftKart dashboard..."
    );


    initializeElements();


    loadWishlist();


    loadTheme();


    updateCartBadge();


    loadBanner();


    setupCategories();


    setupCardEvents();


    /*
       Search button
    */

    if (searchBtn) {

        searchBtn.addEventListener(
            "click",
            searchProduct
        );

    }


    /*
       Search Enter key
    */

    if (searchInput) {

        searchInput.addEventListener(
            "keydown",
            function(event) {

                if (
                    event.key === "Enter"
                ) {

                    event.preventDefault();

                    searchProduct();

                }

            }
        );


        searchInput.addEventListener(
            "input",
            searchSuggestions
        );

    }


    /*
       Load products exactly ONCE.
    */

    loadProducts();


    console.log(
        "✅ Dashboard initialization complete"
    );

}


/* =========================================================
   36. FIREBASE AUTH
========================================================= */

onAuthStateChanged(
    auth,
    async function(user) {

        currentUser =
            user;


        authInitialized =
            true;


        if (user) {

            console.log(
                "👤 SwiftKart user:",
                user.email ||
                user.uid
            );


            await loadCartFromFirestore();

        }

        else {

            console.log(
                "ℹ️ No user logged in."
            );


            cart = [];


            updateCartBadge();

        }

    }
);


/* =========================================================
   37. PAGE SHOW
========================================================= */

window.addEventListener(
    "pageshow",
    function() {

        if (
            authInitialized &&
            currentUser &&
            !cartLoading
        ) {

            loadCartFromFirestore();

        }

    }
);


/* =========================================================
   38. BANNER AUTO CHANGE
========================================================= */

setInterval(
    function() {

        loadBanner();

    },
    10000
);


/* =========================================================
   39. PRODUCT REFRESH
========================================================= */

setInterval(
    function() {

        if (
            allProducts.length > 0
        ) {

            renderDashboardProducts();

        }

    },
    60000
);


/* =========================================================
   40. START
========================================================= */

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeDashboard
    );

}

else {

    initializeDashboard();

}


console.log(
    "✅ SwiftKart Dashboard Firestore Version Ready"
);
