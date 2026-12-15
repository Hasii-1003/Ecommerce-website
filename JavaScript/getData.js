let productsContainer=[];
let allProducts=[];
let activeCategory = "All";
let activeSort = "featured";
let activeSearch = "";
let linkName=document.getElementsByClassName("categories_link");
let searchInput = document.getElementById("productSearch");
let sortSelect = document.getElementById("sort");

getData()
async function getData(){
    let response = await  fetch('json/products.json');
    let json=await response.json();
    allProducts=json;
    productsContainer=[...allProducts];
    applyProductControls();
}
function applyProductControls(){
    productsContainer = allProducts.filter(product => {
        let matchesCategory = activeCategory === "All" || product.category === activeCategory;
        let searchTarget = `${product.name} ${product.category} ${product.description}`.toLowerCase();
        let matchesSearch = searchTarget.includes(activeSearch.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    productsContainer.sort((a, b) => {
        let priceA = parseFloat(a.price.replace("$", ""));
        let priceB = parseFloat(b.price.replace("$", ""));

        if (activeSort === "name-asc") return a.name.localeCompare(b.name);
        if (activeSort === "name-desc") return b.name.localeCompare(a.name);
        if (activeSort === "price-asc") return priceA - priceB;
        if (activeSort === "price-desc") return priceB - priceA;
        return Number(Boolean(b.isTrending)) - Number(Boolean(a.isTrending));
    });

    displayProducts();
}
function displayProducts(){
    let container=``;
    for(let i=0;i<productsContainer.length;i++ ){
        container+=`
        <div class="product-card" data-id="${productsContainer[i].id}">
        <div class="card-img">
            <img  onclick=displayDetails(${productsContainer[i].id});
             src=${productsContainer[i].images[0]}
             alt=${productsContainer[i].name}>
            <a href=""  class="addToCart">
                <ion-icon name="cart-outline" class="Cart"></ion-icon>
            </a>
        </div>
        <div class="card-info">
             <h4 class="product-name" onclick=displayDetails(${productsContainer[i].id});>${productsContainer[i].name}</h4>
             <h5 class="product-price">${productsContainer[i].price}</h5>
        </div>
    </div>`
    }
    if (productsContainer.length === 0) {
        container = `<div class="no-products">
            <ion-icon name="search-outline"></ion-icon>
            <h3>No products found</h3>
            <p>Try another search or category.</p>
        </div>`;
    }
    document.getElementById("productCount").innerHTML = `${productsContainer.length} ${productsContainer.length === 1 ? "Product" : "Products"}`;
    document.querySelector('.products .content').innerHTML = container;
      // Adding event listener to each "addToCart" link
      let addToCartLinks = document.querySelectorAll('.addToCart');
      addToCartLinks.forEach(link => {
          link.addEventListener('click', function(event) {
              event.preventDefault();
              let productCard = event.target.closest('.product-card');
              if (productCard && productCard.dataset.id) {
                  let id_product = productCard.dataset.id;
                  addToCart(id_product);
                  document.body.classList.add("showCart");
              }
          });
      });
}
function getCategory(e){
    e.preventDefault();
    let category = e.target.getAttribute('productCategory');
    activeCategory = category || "All";
    setActiveLink(e.target)
    try{
        applyProductControls();
    }catch(e){
        console.log("not found")
    }
    if (window.innerWidth <= 768) {
        // to close when use select category
        toggleSidebar();
    }
}
function setActiveLink(activeLink) {
    Array.from(linkName).forEach(link => {
        link.classList.remove('active');
    });
    activeLink.classList.add('active');
}

Array.from(linkName).forEach(function(element){
    element.addEventListener('click',getCategory);
})

if (searchInput) {
    searchInput.addEventListener("input", function(event) {
        activeSearch = event.target.value.trim();
        applyProductControls();
    });
}

if (sortSelect) {
    sortSelect.addEventListener("change", function(event) {
        activeSort = event.target.value;
        applyProductControls();
    });
}

function toggleSidebar() {
    var sidebar = document.querySelector(".aside");
    sidebar.classList.toggle("open");
}

function displayDetails(productId){
    window.location.href = `ProductDetails.html?productId=${productId}`;
}
