

// Function to calculate the total price of all items in the cart
function calculateCartTotal() {
 // NOTE: Assuming item.price is in PKR (or whatever currency), we treat it as a number.
 return cart.reduce((total, item) => total + (item.price * item.qty), 0);
}

// Global variable for the minimum order requirement (Using PKR for consistency with HTML)
const MINIMUM_ORDER_VALUE = 500; // Example: Minimum delivery value (e.g., 2000 PKR)

// Function to format price as currency (e.g., 2500 -> 2,500 PKR)
function formatPrice(price) {
    // We use Intl.NumberFormat for better currency presentation (Pakistan Rupee example)
    return new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(price);
}



//                 HAMBURGER MENU TOGGLE
// ==========================================================
const hamburger = document.querySelector('.hamburger');
const navlist = document.querySelector('.navlist');

if (hamburger && navlist) {
    hamburger.addEventListener('click', () => {
        navlist.classList.toggle('show');
    });
}



//                 PRODUCT DETAIL MODAL LOGIC (CRITICAL NEW LOGIC)

// Global selectors for the modal elements
const modal = document.getElementById('productModal');
const closeBtn = modal?.querySelector('.close-modal-btn');
const modalImage = document.getElementById('modalImage');
const modalName = document.getElementById('modalName');
const modalPrice = document.getElementById('modalPrice');
const modalDescription = document.getElementById('modalDescription');
const modalQtyInput = modal?.querySelector('.modal-actions .qty-input');
const modalAddToCartBtn = modal?.querySelector('.add-to-cart-modal');

const closeModal = () => {
    if (modal) {
        modal.classList.remove('show');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const menuItems = document.querySelectorAll("[data-type='item']");

    if (modal) {
        // 2. Close Modal Listeners
        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
        }
        // Close modal when clicking outside (on the dark overlay)
        modal.addEventListener('click', (e) => {
            if (e.target.id === 'productModal') {
                closeModal();
            }
        });
        // Reset quantity input whenever the modal is opened/closed
        modal.addEventListener('transitionend', () => {
            if (modal.classList.contains('show') && modalQtyInput) {
                modalQtyInput.value = 1;
            }
        });
    }

    // 1. Open Modal Logic
    menuItems.forEach(card => {
        card.addEventListener('click', function(event) {
            
            // CRITICAL: Stop the event if user clicked the "Add to Cart" button or quantity input
            if (event.target.classList.contains('add-to-cart') || event.target.classList.contains('qty-input')) {
                // Let the direct cart logic (below) handle this click
                return; 
            }
            
            // --- Get Product Data from the clicked card ---
            const name = this.getAttribute('data-name');
            const price = parseFloat(this.getAttribute('data-price'));
            const description = this.getAttribute('data-description');
            const imageSrc = this.querySelector('img').src; 
            
            // --- Fill Modal with Data ---
            if (modalImage) {
                modalImage.src = imageSrc;
            }
            if (modalName) {
                modalName.textContent = name;
            }
            if (modalPrice) {
                // Use the formatting function
                modalPrice.textContent = formatPrice(price); 
            }
            if (modalDescription) {
                modalDescription.textContent = description;
            }
            
            // Set data attributes on the Modal button to allow adding to cart later
            if (modalAddToCartBtn) {
                modalAddToCartBtn.setAttribute('data-name', name);
                modalAddToCartBtn.setAttribute('data-price', price);
                modalAddToCartBtn.setAttribute('data-image', imageSrc);
            }

            // Show the Modal
            if (modal) {
                modal.classList.add('show');
            }
        });
    });
    
    // 3. Modal's 'Add to Cart' button logic
    if (modalAddToCartBtn) {
        modalAddToCartBtn.addEventListener('click', () => {
            const name = modalAddToCartBtn.getAttribute('data-name');
            const price = parseFloat(modalAddToCartBtn.getAttribute('data-price'));
            const image = modalAddToCartBtn.getAttribute('data-image');
            const qty = parseInt(modalQtyInput.value);
            
            if (qty < 1) {
                showCartNotification('Please select a valid quantity (1 or more).', true);
                return;
            }
            
            addItemToCart(name, price, qty, image);
            closeModal(); // Close the modal after adding
            toggleCart(true); // Open the cart drawer
            showCartNotification(`✅ ${name} x${qty} added to cart!`);
        });
    }

});


// ==========================================================
//                 SCROLL TO TOP ARROW (User Request)
// ==========================================================
const scrollTopBtn = document.createElement('button');
scrollTopBtn.id = 'scrollTopBtn';
scrollTopBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>'; // Using Font Awesome for better styling
document.body.appendChild(scrollTopBtn);

window.addEventListener('scroll', () => {
    // Show the button after scrolling 300px
    if (window.scrollY > 300) {
        scrollTopBtn.classList.add('show');
    } else {
        scrollTopBtn.classList.remove('show');
    }
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});


// ==========================================================
//                      CART DRAWER
// ==========================================================
const cartDrawer = document.createElement('div');
cartDrawer.classList.add('cart-drawer');
cartDrawer.innerHTML = `
    <div class="cart-header">
      <h3>Cart</h3>
      <button class="close-cart">&times;</button>
    </div>
    <div class="cart-content"></div>
    <div class="cart-footer">
        <div class="cart-total">
            <h4>Total:</h4>
            <span id="cart-total-display">${formatPrice(0)}</span>
        </div>
        <div class="cart-actions">
            <button id="goToOrderBtn" onclick="location.href='order.html'">Proceed to Order</button>
        </div>
    </div>
`;
document.body.appendChild(cartDrawer);

const overlay = document.createElement('div');
overlay.classList.add('overlay');
overlay.style.display = 'none';
document.body.appendChild(overlay);

const closeCartBtn = cartDrawer.querySelector('.close-cart');
closeCartBtn.addEventListener('click', () => toggleCart(false));
overlay.addEventListener('click', () => toggleCart(false));

const cartBtn = document.getElementById('cartBtn'); // Using the button from HTML

if (cartBtn) {
    cartBtn.addEventListener('click', () => toggleCart(true));
}

function toggleCart(open) {
    if (open) {
        cartDrawer.classList.add('open');
        overlay.style.display = 'block';
    } else {
        cartDrawer.classList.remove('open');
        overlay.style.display = 'none';
    }
}

// ==========================================================
//           ADD TO CART FUNCTIONALITY & STORAGE (MODIFIED)
// ==========================================================

// Initialise cart from local storage if available
let cart = JSON.parse(localStorage.getItem('cakeryCart')) || [];

function saveCart() {
    localStorage.setItem('cakeryCart', JSON.stringify(cart));
}

function updateCart() {
    const total = calculateCartTotal();
    document.getElementById('cart-total-display').textContent = formatPrice(total);
    
    // Clear and re-render cart items
    const cartContent = cartDrawer.querySelector('.cart-content');
    cartContent.innerHTML = '';
    
    if (cart.length === 0) {
        cartContent.innerHTML = `<p class="empty-txt">Your cart is empty.</p>`;
    } else {
        cart.forEach((item, idx) => {
            const cartItem = document.createElement('div');
            cartItem.classList.add('cart-item');
            cartItem.innerHTML = ` 
                <img src="${item.image}" alt="${item.name}"> 
                <div class="c-info"> 
                    <p>${item.name}</p> 
                    <small>${formatPrice(item.price)} x ${item.qty}</small> 
                </div> 
                <div class="c-actions"> 
                    <button class="increase" data-index="${idx}">+</button> 
                    <button class="decrease" data-index="${idx}">-</button> 
                    <button class="remove" data-index="${idx}">&times;</button> 
                </div>
            `;
            cartContent.appendChild(cartItem);
        });
        
        // Add event listeners to the rendered items
        cartContent.querySelectorAll('.increase').forEach(btn => btn.addEventListener('click', handleCartAction));
        cartContent.querySelectorAll('.decrease').forEach(btn => btn.addEventListener('click', handleCartAction));
        cartContent.querySelectorAll('.remove').forEach(btn => btn.addEventListener('click', handleCartAction));
    }
    
    saveCart();
    updateCartCount();
}

function handleCartAction(e) {
    const btn = e.target;
    const idx = parseInt(btn.dataset.index);

    if (btn.classList.contains('increase')) {
        cart[idx].qty++;
    } else if (btn.classList.contains('decrease')) {
        if (cart[idx].qty > 1) {
            cart[idx].qty--;
        }
    } else if (btn.classList.contains('remove')) {
        cart.splice(idx, 1);
    }
    updateCart();
}

function addItemToCart(name, price, qty, image) {
    const existing = cart.find(item => item.name === name);
    price = parseFloat(price);
    qty = parseInt(qty);
    
    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ name, price, qty, image });
    }
    updateCart();
}

// Cart notification (Enhanced for better feedback)
function showCartNotification(text, isError = false) {
    let notif = document.querySelector('.cart-notification');
    if (!notif) {
        notif = document.createElement('div');
        notif.classList.add('cart-notification');
        document.body.appendChild(notif);
    }
    
    notif.textContent = text;
    
    // Use a class for error styling (requires CSS)
    if (isError) {
        notif.classList.add('error');
    } else {
        notif.classList.remove('error');
    }
    
    notif.classList.add('show');
    setTimeout(() => {
        notif.classList.remove('show');
        notif.classList.remove('error'); // Cleanup class
    }, 2500); // Increased visibility time
}

const addToCartButtons = document.querySelectorAll('.add-to-cart');

addToCartButtons.forEach(btn => {
    btn.addEventListener('click', e => {
        const card = e.target.closest('.card');
        const name = card.dataset.name;
        const price = parseFloat(card.dataset.price);
        const qtyInput = card.querySelector('.qty-input');
        
        // Basic input validation
        if (!qtyInput || qtyInput.value < 1) {
            showCartNotification('Please select a valid quantity (1 or more).', true);
            return;
        }

        const qty = parseInt(qtyInput.value);
        const image = card.querySelector('img').src;

        addItemToCart(name, price, qty, image);

        toggleCart(true); // Open the cart drawer
        showCartNotification(`✅ ${name} x${qty} added to cart!`);
    });
});

// ==========================================================
//               CART COUNT IN NAVBAR
// ==========================================================
// You had a redundant cart button creation, using the HTML one now.
const cartCountSpan = document.getElementById('cartBtn')?.querySelector('.cart-count'); 

function updateCartCount() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartCountSpan) {
        cartCountSpan.textContent = totalQty;
        // Optionally show/hide the badge
        cartCountSpan.style.display = totalQty > 0 ? 'block' : 'none'; 
    }
}

// Initial call to load cart data and update display
updateCart();


// ==========================================================
//             SEARCH BAR FILTER (User Request)
// ==========================================================

function filterMenuItems() {
    // Check if we are on the menu page
    if (!document.getElementById('menuSearch')) return;
    
    const input = document.getElementById('menuSearch');
    const filter = input.value.toLowerCase(); 
    
    const cardContainer = document.getElementById('menuItems');
    if (!cardContainer) return;

    const cards = cardContainer.getElementsByClassName('card');

    for (let i = 0; i < cards.length; i++) {
        // Target the element that holds the product name
        const detail = cards[i].querySelector('.detail');
        // Target the h4 that contains the product name (which is the second h4 in the HTML structure)
        const titleElement = detail ? detail.querySelector('h4:last-of-type') : null;

        if (titleElement) {
            const titleText = titleElement.textContent || titleElement.innerText;
            
            if (titleText.toLowerCase().includes(filter)) {
                cards[i].style.display = ""; // Show the card
            } else {
                cards[i].style.display = "none"; // Hide the card
            }
        }
    }
}

// Attach the search function to the input on the menu page
document.getElementById('menuSearch')?.addEventListener('keyup', filterMenuItems);


// ==========================================================
//           ORDER PAGE LOGIC (User Requests)
// ==========================================================

const orderForm = document.getElementById('orderForm');
const fillFromCartBtn = document.getElementById('fillFromCart');
const orderItemsTextarea = document.getElementById('orderItems');

if (fillFromCartBtn) {
    fillFromCartBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert("Your cart is empty. Please add items from the Menu page.");
            return;
        }
        
        // 1. Fill the order summary with item names and quantities
        orderItemsTextarea.value = cart.map(item => `${item.name} x ${item.qty}`).join('\n');
        
        // 2. Add the total price to the order summary for clarity
        const total = calculateCartTotal();
        orderItemsTextarea.value += `\n----------------------\nTOTAL: ${formatPrice(total)}`;
    });
}


if (orderForm) {
    orderForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // 1. Check Minimum Order Value (User Request)
        const total = calculateCartTotal();
        
        if (total < MINIMUM_ORDER_VALUE) {
            alert(`❌ Delivery Minimum not met! The minimum order value for delivery is ${formatPrice(MINIMUM_ORDER_VALUE)}. Your current total is ${formatPrice(total)}.`);
            return;
        }

        // 2. Gather Customization Notes (If fields were added in HTML)
        const customText = document.getElementById('customText')?.value || 'N/A';
        const notes = document.getElementById('notes')?.value || 'N/A';

        // 3. Confirmation Message (User Request)
        const confirmMessage = 
            `✅ Order Confirmed!\n\n` + 
            `Total Price: ${formatPrice(total)}\n` +
            `Order Items: \n${cart.map(item => `- ${item.name} x ${item.qty}`).join('\n')}\n\n` +
            `Custom Text: ${customText}\n` +
            `Notes: ${notes}\n\n` +
            `Thank you for choosing Cakery! We will contact you soon.`;

        alert(confirmMessage);

        // 4. Final step: Clear the cart after successful "submission"
        cart = [];
        saveCart();
        updateCart();
        orderForm.reset(); // Clear the form fields
        orderItemsTextarea.value = ''; // Clear order summary
    });
}

// Contact Form Logic
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Simple confirmation logic
        alert('✅ Message Sent! Thank you for contacting Cakery. We will respond soon.');
        
        // Clear the form
        contactForm.reset();
    });
}