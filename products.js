// Total number of banner images in /images/
const TOTAL_IMAGES = 5;

// Select all banner images
const bannerImages = document.querySelectorAll(".carousel .slides img");

// Keep track of already used images
const used = new Set();

bannerImages.forEach(img => {
    let random;

    do {
        random = Math.floor(Math.random() * TOTAL_IMAGES) + 1;
    } while (used.has(random));

    used.add(random);

    img.src = `images/store/banner${random}.jpg`;
    img.alt = `Banner ${random}`;
});

// ===============================
// SWIFTKART PRODUCTS
// ===============================

console.log("product.js loaded");

const container = document.getElementById("productsContainer");

const params = new URLSearchParams(window.location.search);
const search = (params.get("search") || "").trim().toLowerCase();

// Change this if your file is named differently
const JSON_FILE = "Js/product.json";

// ===============================
// LOAD PRODUCTS
// ===============================

fetch(JSON_FILE)
.then(response => {

    if (!response.ok) {
        throw new Error("Unable to load " + JSON_FILE);
    }

    return response.json();

})
.then(products => {

    console.log("Products loaded:", products.length);

    let filtered = products;

    if (search !== "") {

        filtered = products.filter(product => {

            const name = (product.name || "").toLowerCase();
            const description = (product.description || "").toLowerCase();

            return (
                name.includes(search) ||
                description.includes(search)
            );

        });

    }

    displayProducts(filtered);

})
.catch(error => {

    console.error(error);

    container.innerHTML = `
        <h2 style="text-align:center;padding:40px;">
            Failed to load products.
        </h2>
    `;

});

// ===============================
// DISPLAY PRODUCTS
// ===============================

function displayProducts(products) {

    container.innerHTML = "";

    if (products.length === 0) {

        container.innerHTML = `
            <h2 style="text-align:center;padding:40px;">
            sorry! No products found. 
            If any bugs contact at this <a style="color:blue; background:white;"href="mailto:swiftkart.help@zohomail.in">
             button</a>
            </h2>
        `;

        return;

    }

    products.forEach(product => {

        container.innerHTML += `
            <div class="pro">

                <a href="item.html?id=${product.id}">

                    <img class="img"
                         src="${product.image}"
                         alt="${product.name}">

                    <div class="info">

                        <h3>${product.name}</h3>

                        <p>${product.description}</p>

                        <div class="price">
                            ₹${product.price}
                        </div>

                        <div class="bottom">

                            <span class="offer">
                                ${product.offer}
                            </span>

                            <span class="rating">
                                ⭐ ${product.rating}
                            </span>

                        </div>

                    </div>

                </a>

            </div>
        `;

    });

}