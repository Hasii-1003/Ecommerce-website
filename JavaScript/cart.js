let cart = [];
let products = [];
let totalPrice = document.getElementById("total_price");
let cartCounter = document.getElementById("cart-counter");
let cartItemsCount = document.getElementById("cart_counts");
const cartTextElements = document.querySelectorAll(".cart_products");
const btnControl = document.querySelector(".btn_control");
const cartTotal = document.querySelector(".cart_total");
const deliveryFee = 70;
const promoCodes = {
    STYLE10: { type: "percent", value: 10, message: "STYLE10 applied. You saved 10%." },
    FREESHIP: { type: "shipping", value: deliveryFee, message: "FREESHIP applied. Delivery is free." },
    SA20: { type: "percent", value: 20, message: "SA20 applied. You saved 20%." }
};
let activePromoCode = localStorage.getItem("promoCode") || "";
let productsReady = getCartProducts();

loadCart();
checkCart();

async function getCartProducts() {
    let response = await fetch('json/products.json');
    let json = await response.json();
    products = json;
}
function loadCart() {
    let storedCart = localStorage.getItem('cart');
    if (storedCart) {
        cart = JSON.parse(storedCart);
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

async function addToCart(productId,inputQuantity = 1) {
    if (!products.length) {
        await productsReady;
    }
    let product = products.find(p => p.id == productId);
    let quantity = Math.max(1, parseInt(inputQuantity) || 1);
    if (product) {
        let existingProduct = cart.find(p => p.id == productId);
        if (existingProduct) {
            existingProduct.quantity += quantity;
        } else {
            let productWithQuantity = { ...product, quantity: quantity };
            cart.push(productWithQuantity);
        }
        saveCart();
        checkCart();
        showMiniToast(`${product.name} added to your bag`);
    }
}

function addCartToHTML() {
    let content = ``;
    cart.forEach((product, index) => {
        let price = parseFloat(product.price.replace('$', ''));
        let totalPrice = price * product.quantity;
        content += `
        <div class="cart_product">
            <div class="cart_product_img">  
                <img src=${product.images[0]}>
            </div>
            <div class="cart_product_info">  
                <div class="top_card">
                    <div class="left_card">
                        <h4 class="product_name">${product.name}</h4>
                        <span class="product_price">${product.price}</span>
                    </div>
                    <div class="remove_product" onclick="removeFromCart(${index})">
                        <ion-icon name="close-outline"></ion-icon>
                    </div>
                </div>
                <div class="buttom_card">
                    <div class="counts">
                        <button class="counts_btns minus"  onclick="decreaseQuantity(${index})">-</button>
                        <input type="number" inputmode="numeric" name="productCount" min="1" step="1" max="999"
                            class="product_count"  value=${product.quantity} onchange="updateQuantity(${index}, this.value)" oninput="updateQuantity(${index}, this.value)">
                        <button  class="counts_btns plus" onclick="increaseQuantity(${index})">+</button>
                    </div>
                    <span class="total_price">$${totalPrice.toFixed(2)}</span>
                </div>
            </div>
        </div>`;
    });
    cartTextElements.forEach(element => {
        element.innerHTML = content;
    });;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    checkCart();
}
function increaseQuantity(index){
    cart[index].quantity += 1;
    saveCart();
    checkCart();
}
function decreaseQuantity(index) {
    if (cart[index].quantity > 1) {
        cart[index].quantity -= 1;
        saveCart();
        checkCart();
    } else {
        removeFromCart(index);
    }
}
function updateQuantity(index, value) {
    let quantity = Math.max(1, Math.min(999, parseInt(value) || 1));
    cart[index].quantity = quantity;
    saveCart();
    checkCart();
}

function updateTotalPrice() {
    let total = cart.reduce((sum, product) => {
        let price = parseFloat(product.price.replace('$', ''));
        return sum + (price * product.quantity);
    }, 0);
    if (totalPrice) {
        totalPrice.innerHTML = `$${total.toFixed(2)}`;
    }
    let orderTotal = calculateOrderTotal(total);
    localStorage.setItem("total price" , orderTotal.total);
    return total;
}

// Initial call to display the cart products on page load
function checkCart(){
    if (cart.length == 0) {
        cartTextElements.forEach(element => {
            element.classList.add("empty");
            element.innerHTML = `<div class="empty_cart_state">
                <ion-icon name="bag-handle-outline"></ion-icon>
                <p>Your cart is empty</p>
                <a href="products.html">Start shopping</a>
            </div>`;
        })
        if (cartCounter) cartCounter.innerHTML = 0;
        if (btnControl) btnControl.style.display = "none";
        if (cartTotal) cartTotal.style.display = "none";
        checkCartPage(0,0);
    } else {
        cartTextElements.forEach(element => {
            element.classList.remove("empty");
        })
        addCartToHTML();
        let totalQuantity = cart.reduce((sum, product) => sum + product.quantity, 0);
        if (cartCounter) cartCounter.innerHTML = totalQuantity;
        if (btnControl) btnControl.style.display = "flex";
        if (cartTotal) cartTotal.style.display = "flex";
        let total = updateTotalPrice();
        checkCartPage(total,totalQuantity);       
    }
}
// Add cart page not cart section
function checkCartPage(total,totalQuantity){
    if (window.location.pathname.includes("cartPage.html")) {
        if (cart.length == 0) {
            cartItemsCount.innerHTML = `(0 items)`;
            document.getElementById("Subtotal").innerHTML = `$0.00`;
            document.getElementById("Delivery").innerHTML = `$0.00`;
            updateDiscountRow(0);
            document.getElementById("total_order").innerHTML = `$0.00`;
        }
        else{
            cartItemsCount.innerHTML = `(${totalQuantity} items)`;
            displayInCartPage(total);
        }
    }
}
function displayInCartPage(total){
    let subTotal = document.getElementById("Subtotal");
    subTotal.innerHTML = `$${total.toFixed(2)}`;
    let order = calculateOrderTotal(total);
    document.getElementById("Delivery").innerHTML = `$${order.delivery.toFixed(2)}`;
    updateDiscountRow(order.discount);
    document.getElementById("total_order").innerHTML = `$${order.total.toFixed(2)}`;
}
function checkOut(){
    if (cart.length != 0) {
        if (getCurrentUser()) {
          window.location.href = "checkout.html";
        }
        else {
          window.location.href = "login.html?next=checkout.html";
        }
     }
}

function calculateOrderTotal(subtotal) {
    let delivery = subtotal > 0 ? deliveryFee : 0;
    let discount = 0;
    let promo = promoCodes[activePromoCode];

    if (promo && subtotal > 0) {
        if (promo.type === "percent") {
            discount = subtotal * (promo.value / 100);
        }
        if (promo.type === "shipping") {
            discount = Math.min(delivery, promo.value);
        }
    }

    return {
        delivery,
        discount,
        total: Math.max(0, subtotal + delivery - discount)
    };
}

function updateDiscountRow(discount) {
    let discountRow = document.getElementById("discountRow");
    let discountValue = document.getElementById("Discount");
    if (!discountRow || !discountValue) return;

    discountRow.style.display = discount > 0 ? "flex" : "none";
    discountValue.innerHTML = `-$${discount.toFixed(2)}`;
}

function setupPromoCode() {
    let applyButton = document.getElementById("applyPromo");
    let promoInput = document.getElementById("code");
    let promoMessage = document.getElementById("promoMessage");
    if (!applyButton || !promoInput || !promoMessage) return;

    promoInput.value = activePromoCode;

    applyButton.addEventListener("click", function() {
        let code = promoInput.value.trim().toUpperCase();
        if (!code) {
            activePromoCode = "";
            localStorage.removeItem("promoCode");
            promoMessage.textContent = "Promo code removed.";
            promoMessage.className = "promo_message";
            checkCart();
            return;
        }

        if (promoCodes[code]) {
            activePromoCode = code;
            localStorage.setItem("promoCode", code);
            promoMessage.textContent = promoCodes[code].message;
            promoMessage.className = "promo_message success";
        } else {
            activePromoCode = "";
            localStorage.removeItem("promoCode");
            promoMessage.textContent = "That promo code is not valid. Try STYLE10, SA20, or FREESHIP.";
            promoMessage.className = "promo_message error";
        }
        checkCart();
    });

    promoInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            applyButton.click();
        }
    });
}

function showMiniToast(message) {
    let toast = document.querySelector(".mini-toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.className = "mini-toast";
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");

    window.clearTimeout(showMiniToast.timer);
    showMiniToast.timer = window.setTimeout(function() {
        toast.classList.remove("show");
    }, 1800);
}

setupPromoCode();
