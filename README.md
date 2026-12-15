# SA FashionStyle — E-commerce Website

A responsive online fashion store built with plain **HTML, CSS and JavaScript**: no frameworks, no build step, no backend. Shoppers can browse a catalog of 33 products, search and filter it, fill a shopping bag, create an account and place an order.

All data (accounts, cart, orders) is kept in the browser's `localStorage`, so the whole site runs as static files and can be hosted anywhere, including GitHub Pages.

## Features

**Shopping**
- Home page with a hero slider and trending products
- Shop page with category filters (Woman, Man, Accessories, Jewelry, Bags), live search and sorting by name or price
- Product details page with quantity picker and an "added to bag" animation
- Slide-out cart drawer, available on every page
- Full shopping bag page with quantity editing, delivery fee and promo codes

**Accounts**
- Sign up with first name, last name, email and password, with per-field validation
- Log in against saved accounts, with duplicate-email protection
- Passwords are stored as SHA-256 hashes, never as plain text
- Signed-in user's name shown in the header, with sign out

**Checkout**
- Only available when signed in and the bag isn't empty
- Shipping form with validation (name, phone, address, city, postal code, country, delivery notes)
- Payment choice: cash on delivery or card on delivery (no card details are collected online)
- Order summary with item photos, subtotal, delivery, discount and total
- Orders get a number (`SA-1001`, `SA-1002`, …) and a confirmation page
- The shipping address is remembered for the next order

## Try it

### Promo codes

| Code       | Effect              |
|------------|---------------------|
| `STYLE10`  | 10% off the bag     |
| `SA20`     | 20% off the bag     |
| `FREESHIP` | Free delivery ($70) |

### Run it locally

The pages load product data with `fetch()`, which browsers block when you open an HTML file directly from disk. Serve the folder with any static server instead:

```bash
git clone https://github.com/Hasii-1003/Ecommerce-website.git
cd Ecommerce-website
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

Other options: `npx serve`, or the **Live Server** extension in VS Code.

### Deploy to GitHub Pages

In the repository go to **Settings → Pages**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, and save. The site will be live at `https://hasii-1003.github.io/Ecommerce-website/` within a minute or two.

## Project structure

```
├── index.html            Home page
├── products.html         Shop: filter, search, sort
├── ProductDetails.html   Single product (?productId=…)
├── cartPage.html         Shopping bag and promo codes
├── checkout.html         Shipping form, order summary, confirmation
├── login.html            Log in
├── signup.html           Create account
├── JavaScript/
│   ├── main.js           Header, scroll button, cart drawer, account helpers
│   ├── cart.js           Cart state, totals, delivery fee, promo codes
│   ├── index.js          Home slider and trending products
│   ├── getData.js        Shop page listing, filters and sorting
│   ├── getDetails.js     Product details page
│   ├── validation.js     Login and signup forms
│   └── checkout.js       Checkout form, orders and confirmation
├── Style/                One stylesheet per page, plus main.css for shared parts
├── json/
│   ├── products.json     Product catalog
│   └── *.json            Lottie animations
└── images/               Product photos, logos and icons
```

### Data in `localStorage`

| Key           | Contents                                                  |
|---------------|-----------------------------------------------------------|
| `cart`        | Items in the bag with quantities                          |
| `promoCode`   | The applied promo code                                    |
| `users`       | Accounts: name, email, password hash, saved address       |
| `currentUser` | Email of the signed-in user                               |
| `orders`      | Placed orders: items, totals, shipping, payment method    |

To add or change products, edit `json/products.json`. Each product needs an `id`, `name`, `price` (e.g. `"$49.00"`), `images`, `category` and `description`. Set `isTrending: true` to feature it on the home page.

## Limitations

This is a front-end project, so it is a demo, not a production shop:

- Accounts and orders exist only in the visitor's own browser. Clearing site data removes them, and the shop owner can't see orders.
- Password checks happen in the browser, so they offer no real security.
- No real payments are taken.

Making it a real store would need a backend (or a service such as Firebase or Supabase) for accounts and orders, and a payment provider such as Stripe for card payments.

## Built with

- HTML5, CSS3 and vanilla JavaScript (ES2017+)
- [Ionicons](https://ionic.io/ionicons) for icons
- [Lottie](https://airbnb.io/lottie/) for animations
- Google Fonts: Poppins, Josefin Sans, Rubik
