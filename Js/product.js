/* ===========================
   Carousel
=========================== */

const slides = document.querySelector(".slides");
const dots = document.querySelectorAll(".dot");

let index = 0;

function showSlide(i){

    slides.style.transform = `translateX(-${i * 100}%)`;

    dots.forEach(dot => dot.classList.remove("active"));

    dots[i].classList.add("active");

}

setInterval(() => {

    index++;

    if(index >= dots.length){
        index = 0;
    }

    showSlide(index);

},3000);


/* ===========================
   Products
=========================== */

const cards = document.querySelectorAll(".pro");

setTimeout(loadProducts,4000);

function loadProducts(){

    fetch("Js/product.json")

    .then(response => {

        if(!response.ok){
            throw new Error("Server Error");
        }

        return response.json();

    })

    .then(products => {

        // Read search text from URL
        const params = new URLSearchParams(window.location.search);
        const searchWord = (params.get("search") || "").toLowerCase().trim();

        let displayProducts = [];

        if(searchWord === ""){

            // No search → show random products
            displayProducts = [...products];

            for(let i = displayProducts.length - 1; i > 0; i--){

                const j = Math.floor(Math.random() * (i + 1));

                [displayProducts[i], displayProducts[j]] =
                [displayProducts[j], displayProducts[i]];

            }

        }else{

            // Search products
            displayProducts = products.filter(product =>

                product.name.toLowerCase().includes(searchWord) ||

                (product.description &&
                product.description.toLowerCase().includes(searchWord)) ||

                (product.category &&
                product.category.toLowerCase().includes(searchWord))

            );

        }

        // No results
        if(displayProducts.length === 0){

            document.querySelector(".box").innerHTML = `
            <div style="width:100%;padding:40px;text-align:center;">
                <h2>No products found</h2>
                <p>Try another search.</p>
            </div>
            `;

            return;

        }

        cards.forEach((card,index)=>{

            if(index >= displayProducts.length){

                card.style.display = "none";
                return;

            }

            const product = displayProducts[index];

            card.style.display = "block";

            card.innerHTML = `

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

<div class="offer">
${product.offer}
</div>

<div class="rating">
 <img src="">${product.rating}
</div>

</div>

</div>

</a>

`;

        });

    })

    .catch(error => {

        console.error(error);

        cards.forEach(card => {

            card.innerHTML = `

<div style="padding:20px;text-align:center;width:100%;background-color:#cacaca;">

<h3>Unable to load products</h3>

<p>Please check server connection.</p>

</div>

`;

        });

    });

}
/* ===========================
   Products Loader
=========================== */

const container = document.getElementById("products");

setTimeout(loadAllProducts, 3000);

function loadProducts() {

    fetch("Js/product.json")

    .then(response => {

        if (!response.ok) {
            throw new Error("Server Error");
        }

        return response.json();

    })

    .then(products => {

        // Randomize products
        for (let i = products.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [products[i], products[j]] =
            [products[j], products[i]];

        }

        container.innerHTML = "";

        products.forEach(product => {

            container.innerHTML += `

<div class="card">

<a href="item.html?id=${product.id}" style="text-decoration:none;color:inherit;">

<img src="${product.image}" alt="${product.name}">

<h3>${product.name}</h3>

<p>₹${product.price}</p>

</a>

</div>

`;

        });

    })

    .catch(error => {

        console.error(error);

        container.innerHTML = `

<div style="padding:30px;text-align:center;width:100%;">

<h2>Unable to load products</h2>

<p>Please check your server or products.json file.</p>

</div>

`;

    });

}