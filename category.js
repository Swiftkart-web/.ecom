/* =================================
   SWIFTKART CATEGORIES
================================= */

const categories = [

    {
        name: "Groceries",
        icon: "fa-basket-shopping",
        description: "Daily essentials",
        page: "cate/groceries.html"
    },

    {
        name: "Food",
        icon: "fa-burger",
        description: "Food & snacks",
        page: "cate/food.html"
    },

    {
        name: "Mobiles",
        icon: "fa-mobile-screen-button",
        description: "Phones & accessories",
        page: "cate/mobiles.html"
    },

    {
        name: "Electronics",
        icon: "fa-headphones",
        description: "Electronic products",
        page: "cate/electronics.html"
    },

    {
        name: "Fashion",
        icon: "fa-shirt",
        description: "Clothes & fashion",
        page: "cate/fashion.html"
    },

    {
        name: "Beauty & Personal Care",
        icon: "fa-spray-can-sparkles",
        description: "Beauty products",
        page: "cate/beauty.html"
    },

    {
        name: "Home & Kitchen",
        icon: "fa-house",
        description: "Home essentials",
        page: "cate/home-kitchen.html"
    },

    {
        name: "Appliances",
        icon: "fa-blender",
        description: "Home appliances",
        page: "cate/appliances.html"
    },

    {
        name: "Books",
        icon: "fa-book",
        description: "Books & reading",
        page: "cate/books.html"
    },

    {
        name: "Toys & Games",
        icon: "fa-puzzle-piece",
        description: "Fun & games",
        page: "cate/toys.html"
    },

    {
        name: "Baby Products",
        icon: "fa-baby",
        description: "Baby essentials",
        page: "cate/baby.html"
    },

    {
        name: "Stationery",
        icon: "fa-pen",
        description: "School & office",
        page: "cate/stationery.html"
    },

    {
        name: "Automotive",
        icon: "fa-car",
        description: "Car & bike products",
        page: "Cate/maintain.html"
    }

];


/* =================================
   LOAD CATEGORIES
================================= */

const categoryGrid =
    document.getElementById("categoryGrid");

const categoryCount =
    document.getElementById("categoryCount");

const noResult =
    document.getElementById("noResult");


function displayCategories(list) {

    categoryGrid.innerHTML = "";

    categoryCount.textContent =
        list.length + " Categories";


    if (list.length === 0) {

        noResult.style.display = "block";

        return;
    }


    noResult.style.display = "none";


    list.forEach(category => {

        const card =
            document.createElement("div");

        card.className =
            "category-card";


        card.innerHTML = `

            <div class="category-icon">

                <i class="fa-solid ${category.icon}"></i>

            </div>

            <h3>
                ${category.name}
            </h3>

            <p>
                ${category.description}
            </p>

        `;


        card.onclick = function() {

            openCategory(category);

        };


        categoryGrid.appendChild(card);

    });

}


/* =================================
   OPEN CATEGORY
================================= */

function openCategory(category) {

    /*
       Sends category name to the
       selected category page.
    */

    window.location.href =
        category.page +
        "?category=" +
        encodeURIComponent(category.name);

}


/* =================================
   SEARCH
================================= */

function searchCategories() {

    const input =
        document.getElementById("searchInput");

    const search =
        input.value.toLowerCase().trim();


    const filtered =
        categories.filter(category =>

            category.name
            .toLowerCase()
            .includes(search)

        );


    displayCategories(filtered);

}


/* =================================
   CLEAR SEARCH
================================= */

function clearSearch() {

    document.getElementById("searchInput").value = "";

    displayCategories(categories);

}


/* =================================
   BACK BUTTON
================================= */

function goBack() {

    if (history.length > 1) {

        history.back();

    } else {

        window.location.href = "store.html";

    }

}


/* =================================
   SIDE MENU
================================= */

function openMenu() {

    document
        .getElementById("sideMenu")
        .classList.add("open");

    document
        .getElementById("menuOverlay")
        .classList.add("show");

}


function closeMenu() {

    document
        .getElementById("sideMenu")
        .classList.remove("open");

    document
        .getElementById("menuOverlay")
        .classList.remove("show");

}


/* =================================
   START
================================= */

displayCategories(categories);