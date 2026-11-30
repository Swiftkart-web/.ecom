
// =================================
// SwiftKart Pay JavaScript
// File: js/pay.js
// =================================

document.addEventListener("DOMContentLoaded", () => {

    // Footer year
    document.getElementById("year").textContent =
        new Date().getFullYear();

    // ---------------------------------
    // PAYMENT AMOUNT
    // ---------------------------------

    // Read the amount from the URL:
    // pay.html?amount=499

    const params = new URLSearchParams(
        window.location.search
    );

    const amountFromURL = Number(
        params.get("amount")
    );

    // Replace this demo amount with your real
    // checkout/order amount from your backend.
    const orderAmount =
        Number.isFinite(amountFromURL) &&
        amountFromURL > 0
            ? amountFromURL
            : 499;

    const delivery = 0;
    const discount = 0;

    const total =
        Math.max(0, orderAmount + delivery - discount);

    function formatMoney(value) {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
        }).format(value);
    }

    document.getElementById("payAmount").textContent =
        formatMoney(total);

    document.getElementById("orderAmount").textContent =
        formatMoney(orderAmount);

    document.getElementById("deliveryAmount").textContent =
        formatMoney(delivery);

    document.getElementById("discountAmount").textContent =
        "−" + formatMoney(discount);

    document.getElementById("finalAmount").textContent =
        formatMoney(total);

    // ---------------------------------
    // PAYMENT METHOD SELECTION
    // ---------------------------------

    const methodCards =
        document.querySelectorAll(".method-card");

    const upiPanel =
        document.getElementById("upiPanel");

    const qrPanel =
        document.getElementById("qrPanel");

    const codPanel =
        document.getElementById("codPanel");

    const panels = {
        upi: upiPanel,
        qr: qrPanel,
        cod: codPanel
    };

    let selectedMethod = "upi";

    methodCards.forEach(card => {

        card.addEventListener("click", () => {

            methodCards.forEach(item => {
                item.classList.remove("active");
            });

            card.classList.add("active");

            selectedMethod =
                card.dataset.method;

            Object.values(panels).forEach(panel => {
                panel.classList.add("hidden");
            });

            panels[selectedMethod]
                .classList.remove("hidden");
        });

    });

    // ---------------------------------
    // UPI PAYMENT
    // ---------------------------------

    const upiPayBtn =
        document.getElementById("upiPayBtn");

    upiPayBtn.addEventListener("click", () => {

        const upiId =
            document.getElementById("upiId")
                .value.trim();

        if (!upiId) {
            alert("Please enter the merchant UPI ID.");
            return;
        }

        // Basic format check.
        // Confirm the actual merchant ID separately.
        const upiPattern =
            /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/;

        if (!upiPattern.test(upiId)) {
            alert("Please enter a valid UPI ID.");
            return;
        }

        // UPI intent opens a compatible UPI app.
        // It does NOT verify payment or guarantee
        // that the payment is completed.

        const paymentURL = new URL("upi://pay");

        paymentURL.searchParams.set("pa", upiId);
        paymentURL.searchParams.set(
            "pn",
            "SwiftKart"
        );

        paymentURL.searchParams.set(
            "am",
            total.toFixed(2)
        );

        paymentURL.searchParams.set(
            "cu",
            "INR"
        );

        paymentURL.searchParams.set(
            "tn",
            "SwiftKart Order Payment"
        );

        window.location.href =
            paymentURL.toString();

    });

    // ---------------------------------
    // CASH ON DELIVERY
    // ---------------------------------

    document.getElementById("codBtn")
        .addEventListener("click", () => {

            const confirmed = confirm(
                "Continue with Cash on Delivery?"
            );

            if (!confirmed) return;

            // Demo only:
            // Connect this button to your real
            // order creation system.

            alert(
                "COD selected. Connect this page " +
                "to your SwiftKart order system " +
                "to confirm the order."
            );

        });

});
