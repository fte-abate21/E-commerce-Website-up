console.log('🚀 Deals JavaScript is starting...');

const API_BASE_URL = 'http://localhost:5001';

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM loaded - starting initialization');
    
    // Start timers
    initCountdownTimers();
    initFlashSaleTimer();
    
    // Load deals from database
    loadDealsFromDatabase();
    
    // Initialize add to cart buttons
    initAddToCartButtons();
    
    // Initialize mobile menu
    initMobileMenu();
    
    console.log('✅ Initialization complete');
});

async function loadDealsFromDatabase() {
    console.log('🔄 Loading deals from database...');
    
    const flashProducts = document.getElementById('flash-products');
    const dealsGrid = document.getElementById('deals-grid');
    
    // Show loading state
    if (flashProducts) {
        flashProducts.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading flash deals...</p>
            </div>
        `;
    }
    
    if (dealsGrid) {
        dealsGrid.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading featured deals...</p>
            </div>
        `;
    }
    
    try {
        console.log('📡 Fetching from:', `${API_BASE_URL}/api/deals`);
        
        const response = await fetch(`${API_BASE_URL}/api/deals`);
        console.log('📡 API Response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const allDeals = await response.json();
        console.log('✅ Received deals data:', allDeals);
        console.log('✅ Number of deals received:', allDeals.length);
        
        if (!allDeals || allDeals.length === 0) {
            console.log('📭 No deals found in database');
            showNoDealsMessage();
            return;
        }

        // Show ALL deals
        console.log('📊 Rendering deals:', allDeals.length);
        renderDeals(allDeals);

    } catch (error) {
        console.error('❌ Error loading deals:', error);
        showErrorMessage('Failed to load deals. Please check if the backend server is running on port 5001. Error: ' + error.message);
    }
}

function renderDeals(allDeals) {
    console.log('🎨 Rendering deals to page...');
    
    const flashProducts = document.getElementById('flash-products');
    const dealsGrid = document.getElementById('deals-grid');
    
    if (!allDeals || allDeals.length === 0) {
        showNoDealsMessage();
        return;
    }

    console.log('📊 Total deals to render:', allDeals.length);

    // Simple categorization: first 4 as flash, rest as featured
    const flashDeals = allDeals.slice(0, 4);
    const featuredDeals = allDeals.slice(4);

    console.log('📊 Categorized deals:', {
        flash: flashDeals.length,
        featured: featuredDeals.length
    });

    // Render flash deals
    if (flashProducts) {
        if (flashDeals.length > 0) {
            flashProducts.innerHTML = '';
            flashDeals.forEach(deal => {
                const element = createFlashSaleElement(deal);
                flashProducts.appendChild(element);
            });
        } else {
            flashProducts.innerHTML = `
                <div class="no-deals-message">
                    <i class="fas fa-bolt" style="font-size: 3rem; color: #ddd; margin-bottom: 15px;"></i>
                    <h3 style="color: #666; margin-bottom: 10px;">No Flash Deals Available</h3>
                    <p style="color: #888;">Check back later for exciting flash sales!</p>
                </div>
            `;
        }
    }
    
    // Render featured deals
    if (dealsGrid) {
        if (featuredDeals.length > 0) {
            dealsGrid.innerHTML = '';
            featuredDeals.forEach(deal => {
                const element = createDealCardElement(deal);
                dealsGrid.appendChild(element);
            });
        } else {
            dealsGrid.innerHTML = `
                <div class="no-deals-message">
                    <i class="fas fa-tag" style="font-size: 4rem; color: #ddd; margin-bottom: 20px;"></i>
                    <h3 style="color: #666; margin-bottom: 10px;">No Featured Deals Available</h3>
                    <p style="color: #888; margin-bottom: 30px;">We're preparing some amazing deals for you!</p>
                </div>
            `;
        }
    }
    
    // Re-initialize add to cart buttons
    initAddToCartButtons();
    
    console.log('✅ All deals rendered successfully');
}

function createFlashSaleElement(deal) {
    const product = deal.product;
    const endDate = new Date(deal.end_date);
    const now = new Date();
    const hoursLeft = Math.ceil((endDate - now) / (1000 * 60 * 60));
    
    let timeText = 'Hot Deal';
    if (hoursLeft <= 24) {
        timeText = `${hoursLeft}H Left`;
    } else {
        const daysLeft = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
        timeText = `${daysLeft}D Left`;
    }
    
    const div = document.createElement('div');
    div.className = 'flash-product';
    div.innerHTML = `
        <div class="flash-product-image">
            <img src="${product.image_url || 'https://via.placeholder.com/200x200?text=No+Image'}" 
                 alt="${product.name}"
                 onerror="this.src='https://via.placeholder.com/200x200?text=No+Image'">
            <div class="flash-badge">FLASH SALE</div>
            <div class="time-remaining">${timeText}</div>
        </div>
        <div class="flash-product-info">
            <h3>${product.name}</h3>
            <div class="flash-product-price">
                <span class="flash-current-price">$${deal.deal_price.toFixed(2)}</span>
                <span class="flash-original-price">$${deal.original_price.toFixed(2)}</span>
            </div>
            <div class="discount-badge">${Math.round(deal.discount_percentage)}% OFF</div>
            <button class="btn btn-primary add-to-cart" 
                    data-product-id="${product.id}"
                    data-product-name="${product.name}"
                    data-product-price="${deal.deal_price}">
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        </div>
    `;
    return div;
}

function createDealCardElement(deal) {
    const product = deal.product;
    const endDate = new Date(deal.end_date);
    const now = new Date();
    const daysLeft = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
    
    const div = document.createElement('div');
    div.className = 'deal-card';
    div.innerHTML = `
        <div class="deal-badge">${Math.round(deal.discount_percentage)}% OFF</div>
        <div class="deal-image">
            <img src="${product.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}" 
                 alt="${product.name}"
                 onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
        </div>
        <div class="deal-content">
            <h3>${product.name}</h3>
            <p class="deal-description">${product.description || 'Premium quality product with excellent features.'}</p>
            <div class="deal-meta">
                <div class="deal-price">
                    <span class="current-price">$${deal.deal_price.toFixed(2)}</span>
                    <span class="original-price">$${deal.original_price.toFixed(2)}</span>
                </div>
                <div class="deal-info">
                    <span class="discount">Save $${(deal.original_price - deal.deal_price).toFixed(2)}</span>
                    <span class="time-left">${daysLeft} days left</span>
                </div>
            </div>
            <button class="btn btn-primary add-to-cart" 
                    data-product-id="${product.id}"
                    data-product-name="${product.name}"
                    data-product-price="${deal.deal_price}">
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        </div>
    `;
    return div;
}

function showNoDealsMessage() {
    const dealsGrid = document.getElementById('deals-grid');
    const flashProducts = document.getElementById('flash-products');
    
    const message = `
        <div class="no-deals-message">
            <i class="fas fa-tag" style="font-size: 4rem; color: #ddd; margin-bottom: 20px;"></i>
            <h3 style="color: #666; margin-bottom: 10px;">No Deals Available</h3>
            <p style="color: #888; margin-bottom: 30px;">We're creating some amazing deals for you!</p>
        </div>
    `;
    
    if (dealsGrid) dealsGrid.innerHTML = message;
    if (flashProducts) flashProducts.innerHTML = message;
}

function showErrorMessage(message) {
    const dealsGrid = document.getElementById('deals-grid');
    const flashProducts = document.getElementById('flash-products');
    
    const errorHTML = `
        <div class="error-message">
            <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: #e74c3c; margin-bottom: 15px;"></i>
            <h3 style="color: #c0392b; margin-bottom: 10px;">Connection Error</h3>
            <p style="color: #e74c3c; margin-bottom: 20px;">${message}</p>
            <div style="margin-bottom: 20px;">
                <p style="color: #666; font-size: 0.9rem;">Make sure your backend server is running:</p>
                <code style="background: #f8f9fa; padding: 10px; border-radius: 5px; display: block; margin: 10px 0;">
                    python app.py
                </code>
            </div>
            <button onclick="loadDealsFromDatabase()" class="btn btn-primary">
                <i class="fas fa-refresh"></i> Try Again
            </button>
        </div>
    `;
    
    if (dealsGrid) dealsGrid.innerHTML = errorHTML;
    if (flashProducts) flashProducts.innerHTML = errorHTML;
}

function initCountdownTimers() {
    console.log('⏰ Starting countdown timers...');
    const mainCountdownContainer = document.querySelector('.deals-hero .countdown-timer');
    
    if (mainCountdownContainer) {
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 3);
        
        const countdownInterval = setInterval(function() {
            const now = new Date().getTime();
            const distance = endDate - now;
            
            if (distance < 0) {
                clearInterval(countdownInterval);
                mainCountdownContainer.innerHTML = '<div class="countdown-ended">Sale ended!</div>';
                return;
            }
            
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            const daysElement = document.getElementById('hero-days');
            const hoursElement = document.getElementById('hero-hours');
            const minutesElement = document.getElementById('hero-minutes');
            const secondsElement = document.getElementById('hero-seconds');

            if (daysElement) daysElement.textContent = days.toString().padStart(2, '0');
            if (hoursElement) hoursElement.textContent = hours.toString().padStart(2, '0');
            if (minutesElement) minutesElement.textContent = minutes.toString().padStart(2, '0');
            if (secondsElement) secondsElement.textContent = seconds.toString().padStart(2, '0');
        }, 1000);
    }
}

function initFlashSaleTimer() {
    console.log('⚡ Starting flash sale timer...');
    const flashTimer = document.querySelector('.flash-timer .countdown-timer');
    
    if (flashTimer) {
        const endDate = new Date();
        endDate.setHours(endDate.getHours() + 2);
        
        const flashInterval = setInterval(function() {
            const now = new Date().getTime();
            const distance = endDate - now;
            
            if (distance < 0) {
                clearInterval(flashInterval);
                flashTimer.innerHTML = '<div class="countdown-ended">Flash sale ended!</div>';
                return;
            }
            
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            const hoursElement = document.getElementById('flash-hours');
            const minutesElement = document.getElementById('flash-minutes');
            const secondsElement = document.getElementById('flash-seconds');
            
            if (hoursElement) hoursElement.textContent = hours.toString().padStart(2, '0');
            if (minutesElement) minutesElement.textContent = minutes.toString().padStart(2, '0');
            if (secondsElement) secondsElement.textContent = seconds.toString().padStart(2, '0');
        }, 1000);
    }
}

function initAddToCartButtons() {
    console.log('🛒 Initializing add to cart buttons...');
    
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-cart') || e.target.closest('.add-to-cart')) {
            e.preventDefault();
            const button = e.target.classList.contains('add-to-cart') ? e.target : e.target.closest('.add-to-cart');
            
            const productId = button.dataset.productId;
            const productName = button.dataset.productName;
            const productPrice = button.dataset.productPrice;
            
            console.log('🛒 Adding to cart:', productName);
            
            // Add loading state
            const originalText = button.innerHTML;
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
            button.disabled = true;
            
            // Add to cart
            addToCart(productId, productName, productPrice).then(success => {
                button.innerHTML = originalText;
                button.disabled = false;
                
                if (success) {
                    button.style.backgroundColor = '#10b981';
                    setTimeout(() => {
                        button.style.backgroundColor = '';
                    }, 1000);
                }
            });
        }
    });
}

async function addToCart(productId, productName, price, quantity = 1) {
    try {
        console.log(`🛒 Adding to cart via API: ${productName}`);
        
        const response = await fetch(`${API_BASE_URL}/api/cart/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                product_id: parseInt(productId),
                quantity: parseInt(quantity)
            })
        });

        const result = await response.json();

        if (response.ok) {
            console.log('✅ Successfully added to cart');
            await updateCartCount();
            showNotification(`✅ ${productName} added to cart!`, 'success');
            return true;
        } else {
            console.error('❌ Add to cart error:', result);
            showNotification(`❌ ${result.error || 'Failed to add to cart'}`, 'error');
            return false;
        }
        
    } catch (error) {
        console.error('❌ Network error:', error);
        showNotification('❌ Network error. Please check if backend is running.', 'error');
        return false;
    }
}

async function updateCartCount() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/cart`);
        
        if (response.ok) {
            const cartData = await response.json();
            const totalItems = cartData.item_count || 0;
            
            document.querySelectorAll('.cart-count').forEach(element => {
                element.textContent = totalItems;
            });
            
            console.log('🛒 Cart count updated:', totalItems);
        }
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

function showNotification(message, type = 'info') {
    // Remove existing notifications
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-width: 300px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        transform: translateX(400px);
        transition: transform 0.3s ease;
        font-weight: 500;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => notification.style.transform = 'translateX(0)', 100);
    
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => notification.remove(), 300);
    });
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => notification.remove(), 300);
        }
    }, 4000);
}

function initMobileMenu() {
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const mainNav = document.querySelector('.main-nav');
    
    if (mobileMenuToggle && mainNav) {
        mobileMenuToggle.addEventListener('click', function() {
            mainNav.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
        });
    }
    
    // Close mobile menu when clicking on a link
    document.querySelectorAll('.main-nav a').forEach(link => {
        link.addEventListener('click', () => {
            mainNav.classList.remove('active');
            mobileMenuToggle.classList.remove('active');
        });
    });
}

// Make functions globally available for HTML onclick events
window.loadDealsFromDatabase = loadDealsFromDatabase;