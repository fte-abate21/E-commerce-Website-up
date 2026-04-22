// Electronoid - Complete Store Functionality
const API_BASE_URL = 'http://localhost:5001';

// Enhanced sample data with better images and realistic products
const SAMPLE_PRODUCTS = [
  {
    "id": 1,
    "name": "iPhone 15 Pro Max",
    "description": "Revolutionary smartphone with titanium design, A17 Pro chip, and advanced camera system",
    "price": 1199.99,
    "image_url": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?ixlib=rb-4.0.3&w=300&h=300&fit=crop&crop=center",
    "category": "smartphones",
    "stock_quantity": 25,
    "is_on_deal": true,
    "rating": 4.8
  },
  {
    "id": 2,
    "name": "MacBook Pro 16-inch",
    "description": "Powerful laptop with M3 Pro chip, 16GB RAM, 1TB SSD for professional workflows",
    "price": 2499.99,
    "image_url": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?ixlib=rb-4.0.3&w=300&h=300&fit=crop&crop=center",
    "category": "laptops",
    "stock_quantity": 15,
    "is_on_deal": false,
    "rating": 4.9
  },
  {
    "id": 3,
    "name": "Sony WH-1000XM5",
    "description": "Industry-leading noise canceling wireless headphones with 30-hour battery life",
    "price": 399.99,
    "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&w=300&h=300&fit=crop&crop=center",
    "category": "headphones",
    "stock_quantity": 40,
    "is_on_deal": true,
    "rating": 4.7
  },
  {
    "id": 4,
    "name": "Apple Watch Series 9",
    "description": "Advanced smartwatch with health monitoring, GPS, and always-on retina display",
    "price": 429.99,
    "image_url": "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?ixlib=rb-4.0.3&w=300&h=300&fit=crop&crop=center",
    "category": "wearables",
    "stock_quantity": 35,
    "is_on_deal": false,
    "rating": 4.6
  }
];

// Cache and state management
let productsCache = null;
let cartCache = null;
let lastProductsCall = 0;
let lastCartCall = 0;
const CACHE_DURATION = 30000; // 30 seconds
let isProductsLoading = false;
let isCartLoading = false;

// Notification queue system
let notificationQueue = [];
let isShowingNotification = false;

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Electronoid frontend initialized');
    console.log('🔧 API Base URL:', API_BASE_URL);
    
    // Initialize all functionalities
    initMobileMenu();
    initCartSystem();
    loadFeaturedProducts(); // Call only once
    initNewsletter();
    initContactForm();
    initSearch();
    initAllButtonHandlers();
    initModalHandlers();
    setActivePage(); // Add active page detection
});

// Active page detection
function setActivePage() {
    const currentPage = getCurrentPage();
    const navLinks = document.querySelectorAll('.main-nav a');
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        const linkPage = getPageFromHref(link.getAttribute('href'));
        
        if (linkPage === currentPage) {
            link.classList.add('active');
        }
    });
    
    console.log(`📍 Active page: ${currentPage}`);
}

function getCurrentPage() {
    const path = window.location.pathname;
    let page = path.split('/').pop() || 'index.html';
    
    // Remove URL parameters
    page = page.split('?')[0];
    
    // Map pages to their identifiers
    const pageMap = {
        'index.html': 'home',
        'index': 'home',
        '': 'home',
        'products.html': 'products',
        'products': 'products',
        'categories.html': 'categories',
        'categories': 'categories',
        'deals.html': 'deals',
        'deals': 'deals',
        'about.html': 'about',
        'about': 'about',
        'cart.html': 'cart',
        'cart': 'cart',
        'contact.html': 'contact',
        'contact': 'contact',
        'signup.html': 'signup',
        'signup': 'signup'
    };
    
    return pageMap[page] || 'home';
}

function getPageFromHref(href) {
    if (!href) return '';
    
    // Remove .html and get the page name
    let page = href.replace('.html', '');
    
    // Remove URL parameters
    page = page.split('?')[0];
    
    // Remove leading slash
    page = page.replace(/^\//, '');
    
    // Special case for home page
    if (page === 'index' || page === '' || page === '/') {
        return 'home';
    }
    
    return page;
}

// 1. Mobile Menu Toggle
function initMobileMenu() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const mainNav = document.querySelector('.main-nav');
    
    if (mobileToggle && mainNav) {
        mobileToggle.addEventListener('click', () => {
            mainNav.classList.toggle('active');
            mobileToggle.classList.toggle('active');
        });
    }
}

// 2. Cart System
function initCartSystem() {
    updateCartDisplay();
    
    // Add to cart buttons for dynamically loaded products
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart-btn') || e.target.closest('.add-to-cart-btn')) {
            e.preventDefault();
            const button = e.target.classList.contains('add-to-cart-btn') ? e.target : e.target.closest('.add-to-cart-btn');
            const productId = button.dataset.productId;
            const productName = button.dataset.productName;
            const productPrice = button.dataset.productPrice;
            
            // Add loading state
            const originalText = button.innerHTML;
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
            button.disabled = true;
            
            addToCartAPI(productId, productName, productPrice).then(() => {
                button.innerHTML = originalText;
                button.disabled = false;
            });
        }
    });
}

async function addToCartAPI(productId, productName, price) {
    try {
        console.log(`🛒 Adding to cart: ${productName}`);
        const response = await fetch(`${API_BASE_URL}/api/cart/items`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                product_id: parseInt(productId),
                quantity: 1
            })
        });

        if (response.ok) {
            showNotification(`✅ ${productName} added to cart!`, 'success');
            // Clear cart cache to force refresh
            cartCache = null;
            updateCartDisplay();
        } else {
            throw new Error('Failed to add to cart');
        }
    } catch (error) {
        console.error('Cart error:', error);
        // Fallback to sample functionality
        showNotification(`✅ ${productName} added to cart! (Demo Mode)`, 'success');
        updateCartDisplay();
    }
}

async function updateCartDisplay() {
    const now = Date.now();
    
    // Use cache if available and not expired
    if (cartCache && (now - lastCartCall) < CACHE_DURATION) {
        console.log('📦 Using cached cart data');
        updateCartUI(cartCache);
        return;
    }
    
    // Prevent multiple simultaneous calls
    if (isCartLoading) {
        console.log('⏳ Cart data is already loading, skipping...');
        return;
    }
    
    isCartLoading = true;
    
    try {
        console.log('🔄 Fetching cart data from API...');
        const response = await fetch(`${API_BASE_URL}/api/cart`);
        if (response.ok) {
            const cartData = await response.json();
            // Update cache
            cartCache = cartData;
            lastCartCall = now;
            
            updateCartUI(cartData);
            console.log('✅ Cart data updated from API');
        } else {
            throw new Error('API returned error');
        }
    } catch (error) {
        console.error('Error fetching cart from API:', error);
        // Use sample cart data
        const sampleCartData = {
            items: [],
            item_count: 0,
            total: 0
        };
        cartCache = sampleCartData;
        lastCartCall = now;
        updateCartUI(sampleCartData);
    } finally {
        isCartLoading = false;
    }
}

function updateCartUI(cartData) {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const totalItems = cartData.item_count || 0;
        cartCount.textContent = totalItems;
    }
}

// 3. Featured Products - FIXED: Proper backend data handling
async function loadFeaturedProducts() {
    const now = Date.now();
    
    // Use cache if available and not expired
    if (productsCache && (now - lastProductsCall) < CACHE_DURATION) {
        console.log('📦 Using cached products data');
        renderProducts(productsCache);
        return;
    }
    
    // Prevent multiple simultaneous calls
    if (isProductsLoading) {
        console.log('⏳ Products are already loading, skipping...');
        return;
    }
    
    isProductsLoading = true;
    
    console.log('🔄 Loading featured products from backend...');
    
    try {
        // First, let's test if the backend is reachable
        const healthCheck = await fetch(`${API_BASE_URL}/api/health`);
        console.log('🏥 Backend health check:', healthCheck.status);
        
        if (!healthCheck.ok) {
            throw new Error('Backend health check failed');
        }

        // Now fetch the products
        const response = await fetch(`${API_BASE_URL}/api/products?limit=8`);
        console.log('📡 Featured products response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('📊 Full API Response:', data);
        
        // Extract products from the response
        let products = [];
        if (data.products && Array.isArray(data.products)) {
            products = data.products;
            console.log(`✅ Got ${products.length} products from backend API`);
        } else if (Array.isArray(data)) {
            products = data;
            console.log(`✅ Got ${products.length} products from direct array response`);
        } else {
            console.warn('⚠️ Unexpected API response format, trying to extract products...');
            // Try to find products in the response object
            for (const key in data) {
                if (Array.isArray(data[key]) && data[key].length > 0 && data[key][0].name) {
                    products = data[key];
                    console.log(`✅ Found products in key: ${key}`);
                    break;
                }
            }
        }
        
        if (products.length === 0) {
            throw new Error('No products found in API response');
        }
        
        // Update cache with REAL backend data
        productsCache = products;
        lastProductsCall = now;
        
        renderProducts(products);
        console.log('🎉 Successfully loaded products from backend!');

    } catch (err) {
        console.error("❌ Error loading featured products from backend:", err);
        
        // Try alternative endpoint as fallback
        console.log('🔄 Trying alternative API endpoint...');
        try {
            const altResponse = await fetch(`${API_BASE_URL}/api/products`);
            if (altResponse.ok) {
                const altData = await altResponse.json();
                let altProducts = [];
                
                if (altData.products && Array.isArray(altData.products)) {
                    altProducts = altData.products.slice(0, 8); // Take first 8
                } else if (Array.isArray(altData)) {
                    altProducts = altData.slice(0, 8); // Take first 8
                }
                
                if (altProducts.length > 0) {
                    productsCache = altProducts;
                    lastProductsCall = now;
                    renderProducts(altProducts);
                    console.log('✅ Loaded products from alternative endpoint');
                    return;
                }
            }
        } catch (altErr) {
            console.error('Alternative endpoint also failed:', altErr);
        }
        
        // Only use sample data as last resort - but use our enhanced sample data
        console.log('🔄 Using enhanced sample data as last resort...');
        // Take only 4 products for featured section to match your design
        const featuredSampleProducts = SAMPLE_PRODUCTS.slice(0, 4);
        productsCache = featuredSampleProducts;
        lastProductsCall = now;
        renderProducts(featuredSampleProducts);
        showNotification('⚠️ Using sample data (Backend connection issue)', 'info', 7000);
    } finally {
        isProductsLoading = false;
    }
}

function renderProducts(products) {
    const featuredContainer = document.getElementById("featured-products-container");
    
    if (!products || products.length === 0) {
        featuredContainer.innerHTML = `
            <div class="no-products">
                <i class="fas fa-box-open" style="font-size: 3rem; color: #ddd; margin-bottom: 15px;"></i>
                <h3 style="color: #666;">No Featured Products Available</h3>
                <p style="color: #888;">Check back later for new arrivals!</p>
            </div>
        `;
        return;
    }

    featuredContainer.innerHTML = products.map(product => `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image-container">
                <img src="${product.image_url || 'https://images.unsplash.com/photo-1556656793-08538906a9f8?ixlib=rb-4.0.3&w=300&h=300&fit=crop&crop=center'}" 
                     alt="${product.name}"
                     class="product-image"
                     onerror="this.src='https://images.unsplash.com/photo-1556656793-08538906a9f8?ixlib=rb-4.0.3&w=300&h=300&fit=crop&crop=center'">
                ${product.is_on_deal ? '<span class="deal-badge">🔥 Hot Deal</span>' : ''}
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description || 'Premium quality product with excellent features.'}</p>
                <div class="product-meta">
                    <p class="price">$${parseFloat(product.price).toFixed(2)}</p>
                    <div class="product-rating">
                        ${generateStarRating(product.rating || 4.5)}
                        <span class="rating-value">${(product.rating || 4.5).toFixed(1)}</span>
                    </div>
                </div>
                <button class="btn btn-primary add-to-cart-btn" 
                        data-product-id="${product.id}"
                        data-product-name="${product.name}"
                        data-product-price="${product.price}">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
            </div>
        </div>
    `).join('');

    console.log('✅ Featured products rendered successfully');
}

// Helper function to generate star ratings
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let stars = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    // Half star
    if (halfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

// 4. Newsletter Subscription
function initNewsletter() {
    const form = document.getElementById('newsletter-form');
    const messageDiv = document.getElementById('newsletter-message');

    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();

            const email = document.getElementById('newsletter-email').value.trim();
            if (!email) {
                return showMessage('Please enter your email address', 'error');
            }

            if (!isValidEmail(email)) {
                return showMessage('Please enter a valid email address', 'error');
            }

            try {
                const res = await fetch(`${API_BASE_URL}/api/newsletter`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email })
                });

                if (res.ok) {
                    const data = await res.json();
                    if (data.status === "success") {
                        showMessage(data.message, 'success');
                        form.reset();
                    } else {
                        showMessage(data.message || data.error || "Something went wrong", 'error');
                    }
                } else {
                    throw new Error('API returned error');
                }
            } catch (err) {
                console.error("Newsletter request failed:", err);
                showMessage("❌ Failed to subscribe. Please try again.", 'error');
            }
        });
    }

    function showMessage(text, type) {
        if (!messageDiv) return;
        
        messageDiv.textContent = text;
        messageDiv.className = `form-message ${type}`;
        messageDiv.style.display = 'block';
        setTimeout(() => { 
            if (messageDiv) {
                messageDiv.style.display = 'none'; 
            }
        }, 7000); // Increased from 5000 to 7000ms
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// 5. Contact Form
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('contactName').value.trim(),
                email: document.getElementById('contactEmail').value.trim(),
                subject: document.getElementById('contactSubject').value.trim(),
                message: document.getElementById('contactMessage').value.trim()
            };

            // Validation
            if (!formData.name || !formData.email || !formData.message) {
                showNotification('❌ Please fill in all required fields', 'error', 7000);
                return;
            }

            if (!isValidEmail(formData.email)) {
                showNotification('❌ Please enter a valid email address', 'error', 7000);
                return;
            }

            try {
                const response = await fetch(`${API_BASE_URL}/api/contact`, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });

                if (response.ok) {
                    showNotification('✅ Message sent successfully! We\'ll get back to you soon.', 'success', 8000);
                    contactForm.reset();
                } else {
                    throw new Error('API returned error');
                }
            } catch (error) {
                console.error('Contact form error:', error);
                showNotification('❌ Failed to send message. Please try again.', 'error', 7000);
            }
        });
    }
}

// 6. Search Functionality
function initSearch() {
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');
    
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const searchTerm = searchInput.value.trim();
            
            if (searchTerm.length > 0) {
                // Redirect to search page with query parameter
                window.location.href = `search.html?q=${encodeURIComponent(searchTerm)}`;
            } else {
                showNotification('🔍 Please enter a search term', 'info', 5000);
            }
        });
    }
    
    // Real-time search for current page
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', function(e) {
            clearTimeout(searchTimeout);
            const searchTerm = e.target.value.trim().toLowerCase();
            
            searchTimeout = setTimeout(() => {
                if (searchTerm.length > 2) {
                    filterProducts(searchTerm);
                } else if (searchTerm.length === 0) {
                    resetProductFilter();
                }
            }, 500);
        });
    }
}

function filterProducts(searchTerm) {
    const products = document.querySelectorAll('.product-card, .category-card');
    let visibleCount = 0;
    
    products.forEach(item => {
        const name = item.querySelector('h3')?.textContent.toLowerCase() || '';
        const description = item.querySelector('.product-description')?.textContent.toLowerCase() || '';
        const category = item.querySelector('p')?.textContent.toLowerCase() || '';
        
        const shouldShow = name.includes(searchTerm) || 
                          description.includes(searchTerm) ||
                          category.includes(searchTerm);
        
        item.style.display = shouldShow ? 'block' : 'none';
        if (shouldShow) visibleCount++;
    });
    
    if (visibleCount === 0 && searchTerm.length > 0) {
        showNotification('🔍 No products found matching your search', 'info', 6000);
    }
}

function resetProductFilter() {
    document.querySelectorAll('.product-card, .category-card').forEach(item => {
        item.style.display = 'block';
    });
}

// 7. Shopping Cart Modal Functions
function initModalHandlers() {
    // Cart modal
    const cartModal = document.getElementById('cartModal');
    
    if (cartModal) {
        // Open cart - only call when explicitly clicked
        document.querySelector('.cart-icon')?.addEventListener('click', function(e) {
            e.preventDefault();
            openCart();
        });
        
        // Close modals
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', function() {
                this.closest('.modal').style.display = 'none';
            });
        });
        
        // Checkout button
        document.getElementById('checkoutBtn')?.addEventListener('click', proceedToCheckout);
        
        // Checkout form
        document.getElementById('checkoutForm')?.addEventListener('submit', handleCheckout);
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

async function openCart() {
    try {
        console.log('🛒 Opening cart modal...');
        const response = await fetch(`${API_BASE_URL}/api/cart`);
        
        if (response.ok) {
            const cartData = await response.json();
            displayCartItems(cartData);
        } else {
            throw new Error('API returned error');
        }
    } catch (error) {
        console.error('Error loading cart from API:', error);
        // Show empty cart in demo mode
        displayCartItems({
            items: [],
            item_count: 0,
            total: 0
        });
    }
    
    document.getElementById('cartModal').style.display = 'block';
}

function displayCartItems(cartData) {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartItems || !cartTotal) return;
    
    if (!cartData.items || cartData.items.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart"><p>Your cart is empty</p><a href="products.html" class="btn btn-primary">Start Shopping</a></div>';
        cartTotal.textContent = '';
        if (document.getElementById('checkoutBtn')) {
            document.getElementById('checkoutBtn').disabled = true;
        }
        return;
    }
    
    cartItems.innerHTML = cartData.items.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">
                <img src="${item.product.image_url || 'https://images.unsplash.com/photo-1556656793-08538906a9f8?ixlib=rb-4.0.3&w=60&h=60&fit=crop&crop=center'}" alt="${item.product.name}">
            </div>
            <div class="cart-item-details">
                <h4>${item.product.name}</h4>
                <p>$${item.product.price} × ${item.quantity}</p>
            </div>
            <div class="cart-item-total">
                <strong>$${(item.product.price * item.quantity).toFixed(2)}</strong>
                <button onclick="removeFromCart(${item.product.id})" class="btn-remove">🗑️</button>
            </div>
        </div>
    `).join('');
    
    cartTotal.textContent = `Total: $${cartData.total.toFixed(2)}`;
    if (document.getElementById('checkoutBtn')) {
        document.getElementById('checkoutBtn').disabled = false;
    }
}

async function removeFromCart(productId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/cart/items/${productId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            // Clear cart cache
            cartCache = null;
            await openCart(); // Refresh cart display
            updateCartDisplay();
            showNotification('✅ Item removed from cart', 'success', 6000);
        } else {
            throw new Error('API returned error');
        }
    } catch (error) {
        console.error('Error removing from cart:', error);
        showNotification('❌ Failed to remove item from cart', 'error', 7000);
    }
}

function proceedToCheckout() {
    const cartModal = document.getElementById('cartModal');
    const checkoutModal = document.getElementById('checkoutModal');
    
    if (cartModal) cartModal.style.display = 'none';
    if (checkoutModal) checkoutModal.style.display = 'block';
    
    // Populate checkout summary
    const checkoutSummary = document.getElementById('checkoutSummary');
    if (checkoutSummary) {
        checkoutSummary.innerHTML = document.getElementById('cartItems').innerHTML;
    }
}

async function handleCheckout(e) {
    e.preventDefault();
    
    const email = document.getElementById('checkoutEmail').value.trim();
    
    if (!email || !isValidEmail(email)) {
        showNotification('❌ Please enter a valid email address', 'error', 7000);
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/checkout`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: email })
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification(`🎉 Order placed successfully! Order ID: ${result.order_id}`, 'success', 8000);
        } else {
            throw new Error('API returned error');
        }
    } catch (error) {
        console.error('Checkout error:', error);
        showNotification('❌ Failed to process checkout. Please try again.', 'error', 7000);
    }
    
    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) checkoutModal.style.display = 'none';
    
    // Clear cart cache
    cartCache = null;
    updateCartDisplay();
    
    // Clear form
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) checkoutForm.reset();
}

// 8. Button Handlers
function initAllButtonHandlers() {
    // Category buttons
    document.querySelectorAll('.category-card .btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const category = e.target.closest('.category-card').dataset.categoryName;
            showNotification(`🛍️ Browsing ${category}...`, 'info', 5000);
        });
    });
    
    // Hero buttons
    document.getElementById('hero-shop-now')?.addEventListener('click', () => {
        showNotification('🛒 Opening products...', 'info', 5000);
    });
    
    document.getElementById('hero-learn-more')?.addEventListener('click', () => {
        showNotification('📖 Learning more...', 'info', 5000);
    });
    
    // Deal buttons
    document.getElementById('explore-deals')?.addEventListener('click', () => {
        showNotification('🔥 Checking out deals...', 'info', 5000);
    });
}

// 9. Product Details Modal
async function showProductDetails(productId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/products/${productId}`);
        if (response.ok) {
            const product = await response.json();
            createProductModal(product);
        } else {
            throw new Error('API returned error');
        }
    } catch (error) {
        console.error('Error loading product details:', error);
        showNotification('❌ Failed to load product details', 'error', 7000);
    }
}

function createProductModal(product) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close">&times;</span>
            <div class="product-details">
                <div class="product-details-image">
                    <img src="${product.image_url || 'https://images.unsplash.com/photo-1556656793-08538906a9f8?ixlib=rb-4.0.3&w=400&h=400&fit=crop&crop=center'}" alt="${product.name}">
                </div>
                <div class="product-details-info">
                    <h2>${product.name}</h2>
                    <p class="product-description">${product.description}</p>
                    <div class="product-price">
                        <span class="current-price">$${product.price}</span>
                        ${product.is_on_deal ? '<span class="deal-badge">🔥 Hot Deal</span>' : ''}
                    </div>
                    <div class="product-stock">
                        ${product.stock_quantity > 0 ? 
                          `<span class="in-stock">✅ ${product.stock_quantity} in stock</span>` : 
                          '<span class="out-of-stock">❌ Out of stock</span>'}
                    </div>
                    <div class="product-actions">
                        <button class="btn btn-primary add-to-cart-btn" 
                                data-product-id="${product.id}"
                                data-product-name="${product.name}"
                                data-product-price="${product.price}">
                            🛒 Add to Cart
                        </button>
                        <button class="btn btn-outline">
                            ❤️ Add to Wishlist
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'block';
    
    // Close modal
    modal.querySelector('.close').onclick = () => modal.remove();
    modal.onclick = (e) => {
        if (e.target === modal) modal.remove();
    };
}

// 10. IMPROVED NOTIFICATION SYSTEM
function showNotification(message, type = 'success', duration = 6000) {
    // Remove existing notifications if too many
    const existingNotifications = document.querySelectorAll('.notification');
    if (existingNotifications.length > 3) {
        existingNotifications[0].remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">${message}</div>
        <button class="notification-close" aria-label="Close notification">&times;</button>
        <div class="notification-progress"></div>
    `;

    // Add to document
    document.body.appendChild(notification);

    // Force reflow
    void notification.offsetWidth;

    // Show notification with animation
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);

    // Close button functionality
    notification.querySelector('.notification-close').onclick = () => {
        hideNotification(notification);
    };

    // Auto-hide after duration
    let timeoutId = setTimeout(() => {
        hideNotification(notification);
    }, duration);

    // Pause auto-hide on hover
    notification.addEventListener('mouseenter', () => {
        clearTimeout(timeoutId);
        const progressBar = notification.querySelector('.notification-progress');
        if (progressBar) {
            progressBar.style.animationPlayState = 'paused';
        }
    });

    // Resume auto-hide when mouse leaves
    notification.addEventListener('mouseleave', () => {
        const remainingTime = calculateRemainingTime(notification, duration);
        timeoutId = setTimeout(() => {
            hideNotification(notification);
        }, remainingTime);
        const progressBar = notification.querySelector('.notification-progress');
        if (progressBar) {
            progressBar.style.animationPlayState = 'running';
        }
    });

    // Store timeout ID for cleanup
    notification._timeoutId = timeoutId;
}

function hideNotification(notification) {
    if (!notification.parentNode) return;
    
    notification.classList.remove('show');
    notification.classList.add('hiding');
    
    // Remove from DOM after animation
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 400); // Match CSS transition time
}

function calculateRemainingTime(notification, originalDuration) {
    const progress = notification.querySelector('.notification-progress');
    if (!progress) return originalDuration;
    
    const computedStyle = window.getComputedStyle(progress);
    const transform = computedStyle.transform;
    
    if (transform && transform !== 'none') {
        const matrix = new DOMMatrixReadOnly(transform);
        const scaleX = matrix.m11;
        return Math.max(scaleX * originalDuration, 1000); // Minimum 1 second
    }
    
    return 3000; // Default fallback
}

// Make functions globally available
window.addToCartAPI = addToCartAPI;
window.showNotification = showNotification;
window.openCart = openCart;
window.removeFromCart = removeFromCart;
window.showProductDetails = showProductDetails;
window.loadFeaturedProducts = loadFeaturedProducts;

console.log('🎯 All store functionalities loaded successfully!');