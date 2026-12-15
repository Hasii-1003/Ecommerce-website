window.onscroll = function() {scrollFunction()};

function scrollFunction() {
    let scrollBtn = document.getElementById("scrollBtn");
    if (!scrollBtn) return;

    if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
        scrollBtn.style.display = "block";
    } else {
        scrollBtn.style.display = "none";
    }
}

let scrollButton = document.getElementById("scrollBtn");
if (scrollButton) {
    scrollButton.addEventListener("click", function() {
        document.body.scrollTop = 0; 
        document.documentElement.scrollTop = 0; 
    });
}

// nav 
var nav = document.getElementById('header');
var scrollUp = "scroll-up";
var scrollDown = "scroll-down";
var lastScroll = 0;

if (window.addEventListener) {
    window.addEventListener("scroll", scrollHandler);
} else {
    window.attachEvent("scroll", scrollHandler);
}

function scrollHandler() {
     if (!nav) return;
     var currentScroll = window.pageYOffset;
     if (currentScroll === 0) {
         nav.classList.remove(scrollDown);
         nav.classList.remove(scrollUp);
        return;
     }
     if (currentScroll > lastScroll && !nav.classList.contains(scrollDown)) {
                // down
        nav.classList.remove(scrollUp);
        nav.classList.add(scrollDown);
    } 
    else if (currentScroll < lastScroll && nav.classList.contains(scrollDown)) {
                // up
        nav.classList.remove(scrollDown);
        nav.classList.add(scrollUp);
    }
    lastScroll = currentScroll;
}

// cart 
let closeCart = document.querySelector('.closeCart');
let iconCart = document.querySelector('.icon-cart');
let body = document.querySelector('body');

function openCartDrawer() {
    body.classList.add('showCart');
}

function closeCartDrawer() {
    body.classList.remove('showCart');
}

if (iconCart) {
    iconCart.addEventListener('click', (event) => {
        event.preventDefault();
        body.classList.toggle('showCart');
    });
}

if (closeCart) {
    closeCart.addEventListener('click', closeCartDrawer);
}

document.addEventListener("click", function(event) {
    if (!body.classList.contains("showCart")) return;
    if (event.target.closest(".cart-section") || event.target.closest(".icon-cart") || event.target.closest(".addToCart") || event.target.closest("#btn_add")) return;
    closeCartDrawer();
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeCartDrawer();
    }
});

function viewCart(){
    window.location.href = "cartPage.html"
}

// ---------- accounts ----------
// Accounts live in localStorage under "users"; the signed-in user's email is in "currentUser".
// This is a front-end demo only: real sites must check passwords on a server.

// Drop the old plain-text keys left by earlier versions of the site.
localStorage.removeItem("email");
localStorage.removeItem("password");

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem("users")) || [];
    } catch (error) {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

function findUser(email) {
    let normalized = email.trim().toLowerCase();
    return getUsers().find(user => user.email === normalized);
}

function getCurrentUser() {
    let email = localStorage.getItem("currentUser");
    return email ? findUser(email) : undefined;
}

function signIn(email) {
    localStorage.setItem("currentUser", email.trim().toLowerCase());
}

async function hashPassword(email, password) {
    let text = email.trim().toLowerCase() + ":" + password;
    if (window.crypto && crypto.subtle) {
        let bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        return Array.from(new Uint8Array(bytes)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    // Fallback for browsers without Web Crypto (e.g. plain http on a LAN address).
    let hash = 5381;
    for (let i = 0; i < text.length; i++) {
        hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
    }
    return "djb2-" + (hash >>> 0).toString(16);
}

function setupUI() {
    let logout = document.getElementById("display_login");
    let login = document.getElementById("login_btn");
    let userName = document.getElementById("user_name");
    let user = getCurrentUser();

    if (user) {
        if (logout) logout.style.display = "flex";
        if (login) login.style.display = "none";
        if (userName) userName.textContent = user.firstName;
    } else {
        if (logout) logout.style.display = "none";
        if (login) login.style.display = "inline-block";
        if (userName) userName.textContent = "";
    }
}

function logout(){
    localStorage.removeItem("currentUser");
    setupUI();
}
setupUI();
