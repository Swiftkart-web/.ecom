document
.getElementById("searchBtn")
.addEventListener("click", searchProduct);

function searchProduct() {

    const input = document
        .getElementById("searchInput")
        .value
        .trim();

    if (input === "") {
        alert("Please enter a product name.");
        return;
    }

    window.location.href =
        "products.html?search=" +
        encodeURIComponent(input);

}/