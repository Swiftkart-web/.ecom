/* ==========================================================
   SWIFTKART ORDER.JS
   ==========================================================

   Features:
   ✓ Checkout payload
   ✓ Firebase Firestore
   ✓ Automatic SKOR Order ID
   ✓ COD / UPI / Card status
   ✓ EmailJS
   ✓ Order confirmation
   ✓ Confetti
   ✓ Success video
   ✓ Cart cleanup
   ✓ Duplicate click protection

   ========================================================== */


/* ==========================================================
   FIREBASE IMPORTS
   ========================================================== */

import { db } from "./firebase.js";

import {

    doc,

    setDoc,

    runTransaction,

    serverTimestamp

} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* ==========================================================
   HTML ELEMENTS
   ========================================================== */

const placeOrderBtn =
    document.getElementById("placeOrderBtn");

const backBtn =
    document.getElementById("backBtn");

const processingScreen =
    document.getElementById("processingScreen");

const processingMessage =
    document.getElementById("processingMessage");

const successScreen =
    document.getElementById("successScreen");

const successMessage =
    document.getElementById("successMessage");

const successOrderId =
    document.getElementById("successOrderId");

const videoScreen =
    document.getElementById("videoScreen");

const successVideo =
    document.getElementById("successVideo");

const skipBtn =
    document.getElementById("skipBtn");


/* ==========================================================
   CHECK ELEMENTS
   ========================================================== */

console.log(
    "SwiftKart Order.js loaded successfully."
);


if (!placeOrderBtn) {

    console.error(
        "placeOrderBtn not found."
    );

}


/* ==========================================================
   EMAILJS INITIALIZATION
   ========================================================== */

if (
    typeof emailjs !== "undefined"
) {

    emailjs.init({
    publicKey: "2wunAnxH_6e_SSwfQ"
});

    console.log(
        "EmailJS initialized."
    );

}

else {

    console.warn(
        "EmailJS library not available."
    );

}


/* ==========================================================
   VARIABLES
   ========================================================== */

let currentOrderId = "";

let orderData = {};

let orderProcessing = false;

let orderFinished = false;

let stepTimer = null;


/* ==========================================================
   CHECKOUT DATA
   ========================================================== */

function getCheckoutData() {

    /*
       Primary payload created by checkout.js
    */

    const keys = [

        "swiftkart_order_payload",

        "swiftkart_checkout"

    ];


    for (
        const key of keys
    ) {

        const saved =
            localStorage.getItem(key);


        if (!saved) {

            continue;

        }


        try {

            const data =
                JSON.parse(saved);


            if (data) {

                console.log(
                    "Checkout data found:",
                    key
                );

                return data;

            }

        }

        catch (error) {

            console.error(
                "Invalid checkout data:",
                error
            );

        }

    }


    return null;

}


/* ==========================================================
   GENERATE ORDER ID
   ==========================================================

   Example:

   SKOR0000000001
   SKOR0000000002
   SKOR0000000003

   ========================================================== */

async function generateOrderId() {

    const counterRef =
        doc(
            db,
            "orderCounter",
            "counter"
        );


    const orderId =
        await runTransaction(

            db,

            async (transaction) => {

                const counterDoc =
                    await transaction.get(
                        counterRef
                    );


                let lastNumber = 0;


                if (
                    counterDoc.exists()
                ) {

                    lastNumber =
                        Number(
                            counterDoc
                                .data()
                                .lastOrderNumber
                        ) || 0;

                }


                const nextNumber =
                    lastNumber + 1;


                transaction.set(

                    counterRef,

                    {

                        lastOrderNumber:
                            nextNumber

                    },

                    {

                        merge: true

                    }

                );


                return (

                    "SKOR" +

                    String(nextNumber)
                        .padStart(10, "0")

                );

            }

        );


    return orderId;

}


/* ==========================================================
   PLACE ORDER
   ========================================================== */

async function placeOrder() {

    if (orderProcessing) {

        return;

    }


    if (orderFinished) {

        return;

    }


    orderProcessing = true;


    if (placeOrderBtn) {

        placeOrderBtn.disabled =
            true;

    }


    try {

        /* ==============================================
           PROCESSING SCREEN
        ============================================== */

        showProcessing(
            "Preparing your order..."
        );


        /* ==============================================
           GET CHECKOUT
        ============================================== */

        const checkout =
            getCheckoutData();


        if (!checkout) {

            throw new Error(
                "Checkout information was not found."
            );

        }


        console.log(
            "Checkout payload:",
            checkout
        );


        /* ==============================================
           PRODUCTS
        ============================================== */

        const products =
            getProducts(
                checkout
            );


        if (
            products.length === 0
        ) {

            throw new Error(
                "No products were found in your order."
            );

        }


        /* ==============================================
           CUSTOMER
        ============================================== */

        const customer =
            checkout.customer ||
            {};


        const customerName =

            customer.fullName ||

            customer.name ||

            localStorage.getItem(
                "customerName"
            ) ||

            "Customer";


        const phone =

            customer.phone ||

            localStorage.getItem(
                "customerPhone"
            ) ||

            "";


        const email =

            customer.email ||

            localStorage.getItem(
                "customerEmail"
            ) ||

            "";


        /* ==============================================
           ADDRESS
        ============================================== */

        const address =
            buildAddress(
                customer
            );


        /* ==============================================
           TOTALS
        ============================================== */

        const subtotal =
            Number(
                checkout.subtotal
            ) || 0;


        const discount =
            Number(
                checkout.discount
            ) || 0;


        const delivery =
            Number(
                checkout.delivery
            ) || 0;


        const total =
            Number(
                checkout.total
            ) || 0;


        /* ==============================================
           PAYMENT
        ============================================== */

        const paymentMethodCode =

            checkout.paymentMethod ||

            "cod";


        const paymentMethodName =

            checkout.paymentMethodName ||

            getPaymentMethodName(
                paymentMethodCode
            );


        let paymentStatus;


        if (
            paymentMethodCode === "cod"
        ) {

            paymentStatus =
                "Pending";

        }

        else {

            /*
              IMPORTANT:

              This assumes online payment has
              already been successfully completed.

              If you later connect Razorpay/Stripe,
              change this according to the
              actual gateway result.
            */

            paymentStatus =
                "Paid";

        }


        /* ==============================================
           ORDER ID
        ============================================== */

        showProcessing(
            "Generating Order ID..."
        );


        currentOrderId =
            await generateOrderId();


        console.log(
            "Order ID:",
            currentOrderId
        );


        /* ==============================================
           ORDER DATA
        ============================================== */

        orderData = {

            orderId:
                currentOrderId,

            customerName:
                customerName,

            email:
                email,

            phone:
                phone,

            address:
                address,

            products:
                products,

            subtotal:
                subtotal,

            discount:
                discount,

            delivery:
                delivery,

            total:
                total,

            coupon:
                checkout.coupon ||
                null,

            paymentMethod:
                paymentMethodName,

            paymentMethodCode:
                paymentMethodCode,

            paymentStatus:
                paymentStatus,

            orderStatus:
                "Confirmed",

            orderNote:
                checkout.note ||
                "",

            orderDate:
                new Date()
                    .toLocaleString(
                        "en-IN"
                    )

        };


        /* ==============================================
           SAVE FIRESTORE
        ============================================== */

        showProcessing(
            "Saving your order..."
        );


        await saveOrder();


        /* ==============================================
           EMAIL
        ============================================== */

        showProcessing(
            "Sending confirmation email..."
        );


        await sendOrderEmail();


        /* ==============================================
           CLEAR CHECKOUT DATA
        ============================================== */

        clearCheckoutData();


        /* ==============================================
           SHOW SUCCESS
        ============================================== */

        if (processingScreen) {

            processingScreen.style.display =
                "none";

        }


        showSuccess();


    }

    catch (error) {

        console.error(
            "SwiftKart order error:",
            error
        );


        if (processingScreen) {

            processingScreen.style.display =
                "none";

        }


        orderProcessing =
            false;


        if (placeOrderBtn) {

            placeOrderBtn.disabled =
                false;

        }


        alert(

            "Unable to place your order.\n\n" +

            error.message +

            "\n\nPlease try again."

        );

    }

}


/* ==========================================================
   GET PRODUCTS
   ========================================================== */

function getProducts(
    checkout
) {

    if (
        Array.isArray(
            checkout.items
        )
    ) {

        return checkout.items;

    }


    if (
        Array.isArray(
            checkout.products
        )
    ) {

        return checkout.products;

    }


    return [];

}


/* ==========================================================
   BUILD ADDRESS
   ========================================================== */

function buildAddress(
    customer
) {

    if (!customer) {

        return "Not Available";

    }


    const parts = [];


    if (
        customer.address
    ) {

        parts.push(
            customer.address
        );

    }


    if (
        customer.landmark
    ) {

        parts.push(
            "Landmark: " +
            customer.landmark
        );

    }


    if (
        customer.city
    ) {

        parts.push(
            customer.city
        );

    }


    if (
        customer.state
    ) {

        parts.push(
            customer.state
        );

    }


    if (
        customer.pincode
    ) {

        parts.push(
            "PIN: " +
            customer.pincode
        );

    }


    if (
        customer.addressType
    ) {

        parts.push(
            "(" +
            customer.addressType +
            ")"
        );

    }


    if (
        parts.length === 0
    ) {

        return "Not Available";

    }


    return parts.join(
        ", "
    );

}


/* ==========================================================
   SAVE ORDER
   ========================================================== */

async function saveOrder() {

    const orderRef =
        doc(
            db,
            "orders",
            orderData.orderId
        );


    await setDoc(

        orderRef,

        {

            orderId:
                orderData.orderId,

            customerName:
                orderData.customerName,

            email:
                orderData.email,

            phone:
                orderData.phone,

            address:
                orderData.address,

            products:
                orderData.products,

            subtotal:
                orderData.subtotal,

            discount:
                orderData.discount,

            delivery:
                orderData.delivery,

            total:
                orderData.total,

            coupon:
                orderData.coupon,

            paymentMethod:
                orderData.paymentMethod,

            paymentMethodCode:
                orderData.paymentMethodCode,

            paymentStatus:
                orderData.paymentStatus,

            orderStatus:
                orderData.orderStatus,

            orderNote:
                orderData.orderNote,

            orderDate:
                serverTimestamp()

        }

    );


    console.log(
        "Firestore order saved:",
        orderData.orderId
    );

}


/* ==========================================================
   SEND EMAIL
   ========================================================== */

async function sendOrderEmail() {

    if (
        typeof emailjs === "undefined"
    ) {

        console.warn(
            "EmailJS is unavailable."
        );

        return;

    }


    if (
        !orderData.email
    ) {

        console.log(
            "No customer email found."
        );

        return;

    }


    const productsText =
        formatProductsForEmail(
            orderData.products
        );


    try {

        await emailjs.send(

    "service_t88d9gw",

    "template_mcj21op",

    {
        customer_name: orderData.customerName,
        email: orderData.email,
        phone: orderData.phone,
        order_id: orderData.orderId,
        order_date: orderData.orderDate,
        payment_method: orderData.paymentMethod,
        payment_status: orderData.paymentStatus,

        subtotal:
            "₹" + formatMoney(orderData.subtotal),

        discount:
            "₹" + formatMoney(orderData.discount),

        delivery:
            orderData.delivery === 0
                ? "FREE"
                : "₹" + formatMoney(orderData.delivery),

        total:
            "₹" + formatMoney(orderData.total),

        address: orderData.address,

        products:
            productsText,

        order_status:
            orderData.orderStatus
    }

);


        console.log(
            "Confirmation email sent."
        );

    }

    catch (error) {

        /*
           IMPORTANT:

           Firestore order is already saved.
           Therefore email failure should not
           cancel the customer's order.
        */

        console.error(
            "EmailJS error:",
            error
        );

    }

}


/* ==========================================================
   FORMAT PRODUCTS
   ========================================================== */

function formatProductsForEmail(
    products
) {

    if (
        !Array.isArray(products) ||
        products.length === 0
    ) {

        return "No Products";

    }


    return products.map(

        function (
            item,
            index
        ) {

            const name =

                item.name ||

                item.title ||

                "Product";


            const price =

                Number(
                    item.price ||
                    item.sellingPrice ||
                    0
                );


            const quantity =

                Number(
                    item.quantity
                ) || 1;


            const itemTotal =
                price * quantity;


            return (

                (index + 1) +

                ". " +

                name +

                " | Qty: " +

                quantity +

                " | ₹" +

                formatMoney(
                    itemTotal
                )

            );

        }

    ).join("\n");

}


/* ==========================================================
   PAYMENT METHOD NAME
   ========================================================== */

function getPaymentMethodName(
    method
) {

    switch (
        String(method).toLowerCase()
    ) {

        case "cod":

            return "Cash on Delivery";


        case "upi":

            return "UPI";


        case "card":

            return "Credit / Debit Card";


        case "online":

            return "Online Payment";


        default:

            return "Cash on Delivery";

    }

}


/* ==========================================================
   PROCESSING SCREEN
   ========================================================== */

function showProcessing(
    message
) {

    if (!processingScreen) {

        return;

    }


    processingScreen.style.display =
        "flex";


    processingScreen.setAttribute(
        "aria-hidden",
        "false"
    );


    if (processingMessage) {

        processingMessage.textContent =
            message;

    }

}


/* ==========================================================
   SUCCESS
   ========================================================== */

function showSuccess() {

    if (!successScreen) {

        finishOrder();

        return;

    }


    successScreen.style.display =
        "flex";


    successScreen.setAttribute(
        "aria-hidden",
        "false"
    );


    if (successOrderId) {

        successOrderId.textContent =
            currentOrderId;

    }


    if (successMessage) {

        successMessage.textContent =
            "Your order has been confirmed successfully.";

    }


    createConfetti();


    setTimeout(

        function () {

            playVideo();

        },

        2500

    );

}


/* ==========================================================
   VIDEO
   ========================================================== */

function playVideo() {

    if (!videoScreen) {

        finishOrder();

        return;

    }


    if (!successVideo) {

        finishOrder();

        return;

    }


    videoScreen.style.display =
        "flex";


    videoScreen.setAttribute(
        "aria-hidden",
        "false"
    );


    try {

        successVideo.currentTime =
            0;

    }

    catch (error) {

        console.warn(
            error
        );

    }


    const playPromise =
        successVideo.play();


    if (
        playPromise &&
        typeof playPromise.catch ===
        "function"
    ) {

        playPromise.catch(

            function (error) {

                console.warn(
                    "Video autoplay issue:",
                    error
                );


                /*
                   If video cannot play,
                   automatically continue.
                */

                setTimeout(

                    finishOrder,

                    3000

                );

            }

        );

    }

}


/* ==========================================================
   VIDEO END
   ========================================================== */

if (successVideo) {

    successVideo.addEventListener(

        "ended",

        function () {

            finishOrder();

        }

    );

}


/* ==========================================================
   SKIP VIDEO
   ========================================================== */

if (skipBtn) {

    skipBtn.addEventListener(

        "click",

        function () {

            if (successVideo) {

                successVideo.pause();

                successVideo.currentTime =
                    0;

            }


            finishOrder();

        }

    );

}


/* ==========================================================
   FINISH ORDER
   ========================================================== */

function finishOrder() {

    if (orderFinished) {

        return;

    }


    orderFinished = true;


    if (stepTimer) {

        clearTimeout(
            stepTimer
        );

    }


    if (successVideo) {

        successVideo.pause();

    }


    if (videoScreen) {

        videoScreen.style.display =
            "none";

    }


    if (successScreen) {

        successScreen.style.display =
            "none";

    }


    alert(

        "Thank you for shopping with SwiftKart!\n\n" +

        "Your Order ID:\n" +

        currentOrderId

    );


    window.location.href =
        "dashboard.html";

}


/* ==========================================================
   CONFETTI
   ========================================================== */

function createConfetti() {

    const colors = [

        "#ff9900",

        "#2ecc71",

        "#3498db",

        "#e74c3c",

        "#9b59b6"

    ];


    for (
        let i = 0;
        i < 80;
        i++
    ) {

        const confetti =
            document.createElement(
                "div"
            );


        confetti.className =
            "confetti";


        confetti.style.left =
            Math.random() *
            100 +
            "vw";


        confetti.style.top =
            "-20px";


        confetti.style.background =
            colors[
                Math.floor(
                    Math.random() *
                    colors.length
                )
            ];


        confetti.style.animationDelay =
            Math.random() *
            2 +
            "s";


        confetti.style.animationDuration =
            (
                Math.random() *
                3 +
                2
            ) +
            "s";


        document.body.appendChild(
            confetti
        );


        setTimeout(

            function () {

                confetti.remove();

            },

            8000

        );

    }

}


/* ==========================================================
   CLEAR CHECKOUT DATA
   ========================================================== */

function clearCheckoutData() {

    /*
       Remove only checkout/order temporary data.

       Your product.json remains untouched.
    */

    localStorage.removeItem(
        "swiftkart_cart"
    );

    localStorage.removeItem(
        "swiftkart_checkout"
    );

    localStorage.removeItem(
        "swiftkart_order_payload"
    );

}


/* ==========================================================
   MONEY
   ========================================================== */

function formatMoney(
    value
) {

    return Number(
        value || 0
    ).toLocaleString(
        "en-IN"
    );

}


/* ==========================================================
   BACK TO CHECKOUT
   ========================================================== */

if (backBtn) {

    backBtn.addEventListener(

        "click",

        function () {

            if (orderProcessing) {

                return;

            }


            window.location.href =
                "checkout.html";

        }

    );

}


/* ==========================================================
   PAGE LOAD
   ========================================================== */

window.addEventListener(

    "load",

    function () {

        if (processingScreen) {

            processingScreen.style.display =
                "none";

        }


        if (successScreen) {

            successScreen.style.display =
                "none";

        }


        if (videoScreen) {

            videoScreen.style.display =
                "none";

        }


        console.log(
            "SwiftKart Order page ready."
        );

    }

);


/* ==========================================================
   PLACE ORDER BUTTON
   ========================================================== */

if (placeOrderBtn) {

    placeOrderBtn.addEventListener(

        "click",

        placeOrder

    );

}


/* ==========================================================
   END OF ORDER.JS
   ========================================================== */