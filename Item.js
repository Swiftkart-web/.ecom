// ============================
// SwiftKart item.js
// ============================

const loader = document.getElementById("loader");
const category = document.getElementById("category");
const name = document.getElementById("name");
const brand = document.getElementById("brand");

const rating = document.getElementById("rating");

const price = document.getElementById("price");
const mrp = document.getElementById("mrp");
const offer = document.getElementById("offer");

const stock = document.getElementById("stock");
const description = document.getElementById("description");

const highlights = document.getElementById("highlights");
const specifications = document.getElementById("specifications");
const reviews = document.getElementById("reviews");

const wishlistBtn = document.getElementById("wishlistBtn");
const shareBtn = document.getElementById("shareBtn");

const cartBtn = document.getElementById("cartBtn");
const buyBtn = document.getElementById("buyBtn");


// ------------------------------
// Get Product ID
// ------------------------------

const id = new URLSearchParams(window.location.search).get("id");


// ------------------------------
// Load Product
// ------------------------------
fetch("Js/product.json")
.then(async res => {
    console.log("Status:", res.status);

    const text = await res.text();
    console.log(text);

    return JSON.parse(text);
})
.then(products => {

    const product = products.find(item => item.id == id);

    if(!product){

        loader.style.display = "none";

        document.body.innerHTML = `
        <div style="padding:40px;text-align:center;">
            <h2>Product Not Found</h2>
            <p>This product doesn't exist.</p>
        </div>
        `;

        return;
    }

    // --------------------------
    // Product Details
    // --------------------------

    document.title = product.name + " | SwiftKart";

    

    category.textContent = product.category || "";

    name.textContent = product.name;

    brand.textContent = product.brand || "";

    rating.innerHTML = `${product.rating} <i class="fa-solid fa-star"></i>`;

    price.textContent = "₹" + product.price;

    mrp.textContent = product.mrp ? "₹" + product.mrp : "";

    offer.textContent = product.offer || "";

    stock.textContent = product.stock || "";

    description.textContent = product.description || "";


    // --------------------------
    // Gallery
    // --------------------------

    // --------------------------
// Image Slider
// --------------------------
const sliderTrack = document.getElementById("sliderTrack");
const dots = document.getElementById("dots");
console.log(sliderTrack);
console.log(dots);
sliderTrack.innerHTML = "";
dots.innerHTML = "";

let currentSlide = 0;

if (!product.gallery || product.gallery.length === 0) {

    sliderTrack.innerHTML = `
        <div class="no-images">
            No additional images available
        </div>
    `;

    dots.style.display = "none";

} else {

    dots.style.display = "flex";

    const images = product.gallery;

    images.forEach((img, index) => {

        sliderTrack.innerHTML += `<img src="${img}" alt="${product.name}">`;

        const dot = document.createElement("span");

        if (index === 0) dot.classList.add("active");

        dot.onclick = () => {
            currentSlide = index;
            updateSlider();
        };

        dots.appendChild(dot);

    });

    const allDots = dots.querySelectorAll("span");

    function updateSlider() {

        sliderTrack.style.transform =
            `translateX(-${currentSlide * 100}%)`;

        allDots.forEach(dot => dot.classList.remove("active"));
        allDots[currentSlide].classList.add("active");

    }

    let startX = 0;

    sliderTrack.addEventListener("touchstart", e => {
        startX = e.touches[0].clientX;
    });

    sliderTrack.addEventListener("touchend", e => {

        const endX = e.changedTouches[0].clientX;

        if (endX < startX - 50 && currentSlide < images.length - 1) {
            currentSlide++;
            updateSlider();
        }

        if (endX > startX + 50 && currentSlide > 0) {
            currentSlide--;
            updateSlider();
        }

    });

}


    // --------------------------
    // Highlights
    // --------------------------

    highlights.innerHTML="";

    if(product.highlights){

        product.highlights.forEach(text=>{

            const li=document.createElement("li");

            li.textContent=text;

            highlights.appendChild(li);

        });

    }


    // --------------------------
    // Specifications
    // --------------------------

    specifications.innerHTML="";

    if(product.specifications){

        Object.entries(product.specifications).forEach(([key,value])=>{

            specifications.innerHTML+=`

            <tr>

                <td>${key}</td>

                <td>${value}</td>

            </tr>

            `;

        });

    }


    // --------------------------
    // Reviews
    // --------------------------

    reviews.innerHTML="";

    if(product.reviews && product.reviews.length>0){

        product.reviews.forEach(review=>{

            reviews.innerHTML+=`

            <div class="review">

                <div class="review-user">

                    ${review.user}

                </div>

                <div class="review-rating">

                    ⭐ ${review.rating}/5

                </div>

                <div class="review-comment">

                    ${review.comment}

                </div>

            </div>

            `;

        });

    }else{

        reviews.innerHTML="<p>No reviews yet.</p>";

    }


    // --------------------------
    // Wishlist
    // --------------------------

    wishlistBtn.onclick=()=>{

        wishlistBtn.classList.toggle("fa-regular");

        wishlistBtn.classList.toggle("fa-solid");

        wishlistBtn.style.color="red";

    };


    // --------------------------
    // Share
    // --------------------------

    shareBtn.onclick=()=>{

        if(navigator.share){

            navigator.share({

                title:product.name,

                text:product.description,

                url:window.location.href

            });

        }else{

            navigator.clipboard.writeText(window.location.href);

            alert("Product link copied!");

        }

    };


    // --------------------------
    // Cart
    // --------------------------

    cartBtn.onclick=()=>{

        let cart=JSON.parse(localStorage.getItem("cart"))||[];

        cart.push(product);

        localStorage.setItem("cart",JSON.stringify(cart));

        alert("Added to Cart");

    };


    // --------------------------
    // Buy
    // --------------------------

    buyBtn.onclick=()=>{

        localStorage.setItem("buyNow",JSON.stringify(product));

        window.location.href="checkout.html";

    };


    loader.style.display="none";

})

.catch(error=>{

    console.error(error);

    loader.style.display="none";

});
