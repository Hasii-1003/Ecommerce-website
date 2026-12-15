// Checkout page. Uses cart helpers from cart.js (cart, saveCart, checkCart, calculateOrderTotal,
// activePromoCode) and account helpers from main.js (getCurrentUser).
// Orders are kept in localStorage under "orders": a front-end demo, not a real payment system.

const checkoutView = document.getElementById("checkoutView");
const confirmationView = document.getElementById("confirmationView");
const emptyView = document.getElementById("emptyView");
const checkoutForm = document.getElementById("checkoutForm");
const placeOrderButton = document.getElementById("placeOrder");
const PAYMENT_LABELS = { cash: "Cash on delivery", card: "Card on delivery" };

const currentUser = getCurrentUser();
if (!currentUser) {
    window.location.replace("login.html?next=checkout.html");
} else {
    showCheckout();
}

function formatMoney(amount) {
    return `$${amount.toFixed(2)}`;
}

function priceOf(item) {
    return parseFloat(String(item.price).replace("$", "")) || 0;
}

function showOnly(view) {
    [checkoutView, confirmationView, emptyView].forEach(v => v.hidden = v !== view);
    window.scrollTo(0, 0);
}

function showCheckout() {
    if (cart.length === 0) {
        showOnly(emptyView);
        return;
    }
    showOnly(checkoutView);
    prefillForm();
    renderSummary();
}

// Re-render the summary whenever the cart drawer changes the cart.
const baseCheckCart = checkCart;
checkCart = function() {
    baseCheckCart();
    if (!currentUser || !confirmationView.hidden) return;
    if (cart.length === 0) {
        showOnly(emptyView);
    } else {
        renderSummary();
    }
};

// ---------- summary ----------
function renderItems(list, items) {
    list.innerHTML = "";
    items.forEach(item => {
        let li = document.createElement("li");
        let img = document.createElement("img");
        img.src = item.image || (item.images && item.images[0]) || "";
        img.alt = "";
        let info = document.createElement("div");
        let name = document.createElement("div");
        name.className = "item_name";
        name.textContent = item.name;
        let qty = document.createElement("div");
        qty.className = "item_qty";
        qty.textContent = `Qty ${item.quantity} × ${formatMoney(priceOf(item))}`;
        info.append(name, qty);
        let total = document.createElement("span");
        total.className = "item_total";
        total.textContent = formatMoney(priceOf(item) * item.quantity);
        li.append(img, info, total);
        list.appendChild(li);
    });
}

function currentTotals() {
    let subtotal = cart.reduce((sum, item) => sum + priceOf(item) * item.quantity, 0);
    return { subtotal, ...calculateOrderTotal(subtotal) };
}

function renderSummary() {
    renderItems(document.getElementById("orderItems"), cart);
    let totals = currentTotals();
    document.getElementById("checkoutSubtotal").textContent = formatMoney(totals.subtotal);
    document.getElementById("checkoutDelivery").textContent = formatMoney(totals.delivery);
    document.getElementById("checkoutTotal").textContent = formatMoney(totals.total);

    let discountRow = document.getElementById("checkoutDiscountRow");
    discountRow.style.display = totals.discount > 0 ? "flex" : "none";
    document.getElementById("checkoutDiscountLabel").textContent = activePromoCode ? `Discount (${activePromoCode})` : "Discount";
    document.getElementById("checkoutDiscount").textContent = `-${formatMoney(totals.discount)}`;
}

// ---------- form ----------
const FIELDS = {
    fullName: { label: "Full name", required: true },
    phone: { label: "Phone number", required: true, pattern: /^\+?[\d\s\-()]{7,20}$/, patternMessage: "Enter a valid phone number" },
    address: { label: "Street address", required: true },
    city: { label: "City", required: true },
    postalCode: { label: "Postal code", required: false, pattern: /^[A-Za-z0-9\s\-]{3,10}$/, patternMessage: "Enter a valid postal code" },
    country: { label: "Country", required: true }
};

function prefillForm() {
    let saved = currentUser.shipping || {};
    let input = id => document.getElementById(id);
    if (!input("fullName").value) input("fullName").value = saved.fullName || `${currentUser.firstName} ${currentUser.lastName}`.trim();
    ["phone", "address", "city", "postalCode", "country"].forEach(id => {
        if (!input(id).value && saved[id]) input(id).value = saved[id];
    });
}

function validateField(id) {
    let rule = FIELDS[id];
    let input = document.getElementById(id);
    let error = document.getElementById(id + "Error");
    let value = input.value.trim();
    let message = "";

    if (rule.required && !value) {
        message = `${rule.label} is required`;
    } else if (value && rule.pattern && !rule.pattern.test(value)) {
        message = rule.patternMessage;
    }

    input.classList.toggle("invalid", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    error.textContent = message;
    error.style.display = message ? "block" : "none";
    return !message;
}

Object.keys(FIELDS).forEach(id => {
    let input = document.getElementById(id);
    input.addEventListener("blur", () => input.value && validateField(id));
});

checkoutForm.addEventListener("submit", function(event) {
    event.preventDefault();
    if (cart.length === 0) {
        showOnly(emptyView);
        return;
    }

    let firstInvalid = null;
    Object.keys(FIELDS).forEach(id => {
        if (!validateField(id) && !firstInvalid) firstInvalid = document.getElementById(id);
    });
    if (firstInvalid) {
        firstInvalid.focus();
        return;
    }

    placeOrderButton.disabled = true;
    let order = placeOrder();
    showConfirmation(order);
});

// ---------- orders ----------
function getOrders() {
    try {
        return JSON.parse(localStorage.getItem("orders")) || [];
    } catch (error) {
        return [];
    }
}

function nextOrderId(orders) {
    let highest = orders.reduce((max, order) => Math.max(max, order.number || 0), 1000);
    return highest + 1;
}

function placeOrder() {
    let value = id => document.getElementById(id).value.trim();
    let shipping = {
        fullName: value("fullName"),
        phone: value("phone"),
        address: value("address"),
        city: value("city"),
        postalCode: value("postalCode"),
        country: value("country"),
        notes: value("notes")
    };
    let orders = getOrders();
    let number = nextOrderId(orders);
    let totals = currentTotals();

    let order = {
        number,
        id: `SA-${number}`,
        email: currentUser.email,
        createdAt: new Date().toISOString(),
        items: cart.map(item => ({
            id: item.id,
            name: item.name,
            price: priceOf(item),
            quantity: item.quantity,
            image: item.images && item.images[0]
        })),
        subtotal: totals.subtotal,
        delivery: totals.delivery,
        discount: totals.discount,
        promoCode: totals.discount > 0 ? activePromoCode : "",
        total: totals.total,
        payment: document.querySelector('input[name="payment"]:checked').value,
        shipping
    };

    orders.push(order);
    localStorage.setItem("orders", JSON.stringify(orders));
    rememberShipping(shipping);

    // Empty the bag and drop the used promo code.
    cart.length = 0;
    saveCart();
    activePromoCode = "";
    localStorage.removeItem("promoCode");
    localStorage.removeItem("total price");
    checkCart();

    return order;
}

// Save the address on the account so the next checkout is prefilled.
function rememberShipping(shipping) {
    let users = getUsers();
    let user = users.find(u => u.email === currentUser.email);
    if (!user) return;
    let { notes, ...address } = shipping;
    user.shipping = address;
    saveUsers(users);
}

function showConfirmation(order) {
    document.getElementById("confirmName").textContent = order.shipping.fullName.split(" ")[0];
    document.getElementById("confirmOrderId").textContent = order.id;
    document.getElementById("confirmDate").textContent = new Date(order.createdAt).toLocaleDateString(undefined, {
        year: "numeric", month: "long", day: "numeric"
    });
    document.getElementById("confirmTotal").textContent = formatMoney(order.total);
    document.getElementById("confirmPayment").textContent = PAYMENT_LABELS[order.payment];
    let s = order.shipping;
    document.getElementById("confirmAddress").textContent =
        [s.address, s.city, s.postalCode, s.country].filter(Boolean).join(", ");
    renderItems(document.getElementById("confirmItems"), order.items);

    showOnly(confirmationView);
    playCheckAnimation();
}

function playCheckAnimation() {
    if (!window.lottie) return;
    let container = document.getElementById("checkoutIcon");
    container.innerHTML = "";
    lottie.loadAnimation({
        container,
        renderer: "svg",
        loop: false,
        autoplay: true,
        path: "json/AnimationCheckoutPage.json"
    });
}
