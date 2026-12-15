// Login and signup forms. Account helpers (findUser, hashPassword, signIn...) live in main.js.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;

function showError(input, message) {
    let alert = document.getElementById(input.id + "Error");
    input.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");
    if (alert) {
        alert.textContent = message;
        alert.style.display = "block";
    }
    return false;
}

function clearError(input) {
    let alert = document.getElementById(input.id + "Error");
    input.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
    if (alert) alert.style.display = "none";
    return true;
}

function showFormMessage(form, message) {
    let box = form.querySelector(".form_message");
    if (!box) return;
    box.textContent = message;
    box.style.display = message ? "block" : "none";
}

function checkRequired(input, label) {
    return input.value.trim() ? clearError(input) : showError(input, label + " is required");
}

function checkEmail(input) {
    if (!input.value.trim()) return showError(input, "Email is required");
    if (!EMAIL_PATTERN.test(input.value.trim())) return showError(input, "Enter a valid email address");
    return clearError(input);
}

function checkNewPassword(input) {
    if (input.value.length < MIN_PASSWORD_LENGTH) {
        return showError(input, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }
    return clearError(input);
}

function checkConfirmPassword(input, passwordInput) {
    if (!input.value) return showError(input, "Please confirm your password");
    if (input.value !== passwordInput.value) return showError(input, "Passwords do not match");
    return clearError(input);
}

// Only follow ?next= to a page of this site, never to another domain.
function redirectAfterAuth() {
    let next = new URLSearchParams(location.search).get("next");
    let allowed = ["checkout.html", "cartPage.html", "products.html", "index.html"];
    window.location.href = allowed.includes(next) ? next : "index.html";
}

// Keep ?next= when switching between the login and signup pages.
function carryNextParam(linkId) {
    let link = document.getElementById(linkId);
    if (link && location.search) link.href = link.getAttribute("href") + location.search;
}

// ---------- login ----------
let loginForm = document.getElementById("loginForm");
if (loginForm) {
    let email = document.getElementById("email");
    let password = document.getElementById("password");
    carryNextParam("signup");

    if (getCurrentUser()) redirectAfterAuth();

    email.addEventListener("blur", () => email.value && checkEmail(email));

    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();
        showFormMessage(loginForm, "");

        let valid = checkEmail(email);
        valid = (password.value ? clearError(password) : showError(password, "Password is required")) && valid;
        if (!valid) return;

        let user = findUser(email.value);
        let hash = await hashPassword(email.value, password.value);
        if (!user || user.passwordHash !== hash) {
            password.value = "";
            showFormMessage(loginForm, "Incorrect email or password.");
            return;
        }

        signIn(user.email);
        redirectAfterAuth();
    });
}

// ---------- signup ----------
let signupForm = document.getElementById("signupForm");
if (signupForm) {
    let firstName = document.getElementById("fname");
    let lastName = document.getElementById("lname");
    let email = document.getElementById("email");
    let password = document.getElementById("password");
    let confirmPassword = document.getElementById("confirmPassword");
    carryNextParam("login_link");

    if (getCurrentUser()) redirectAfterAuth();

    firstName.addEventListener("blur", () => firstName.value && checkRequired(firstName, "First name"));
    lastName.addEventListener("blur", () => lastName.value && checkRequired(lastName, "Last name"));
    email.addEventListener("blur", () => email.value && checkEmail(email));
    password.addEventListener("blur", () => password.value && checkNewPassword(password));
    confirmPassword.addEventListener("blur", () => confirmPassword.value && checkConfirmPassword(confirmPassword, password));

    signupForm.addEventListener("submit", async function(event) {
        event.preventDefault();
        showFormMessage(signupForm, "");

        let valid = checkRequired(firstName, "First name");
        valid = checkRequired(lastName, "Last name") && valid;
        valid = checkEmail(email) && valid;
        valid = checkNewPassword(password) && valid;
        valid = checkConfirmPassword(confirmPassword, password) && valid;
        if (!valid) return;

        if (findUser(email.value)) {
            showError(email, "An account with this email already exists");
            return;
        }

        let users = getUsers();
        users.push({
            firstName: firstName.value.trim(),
            lastName: lastName.value.trim(),
            email: email.value.trim().toLowerCase(),
            passwordHash: await hashPassword(email.value, password.value),
            createdAt: new Date().toISOString()
        });
        saveUsers(users);

        signIn(email.value);
        redirectAfterAuth();
    });
}
