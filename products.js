// products.js - FIXED PRICE FILTER FUNCTIONALITY
const API_BASE_URL = 'http://localhost:5001';

// Global variables
let allProducts = [];
let filteredProducts = [];

document.addEventListener('DOMContentLoaded', function() {
    console.log('🛍️ Products page loaded');
    
    // Initialize all functionalities
    initNotificationSystem();
    initFilterEventListeners();
    initSortFunctionality();
    initModalFunctionality();
    
    // Load products from backend
    loadProductsFromBackend();
    
    // Initialize cart and wishlist counts
    updateCartCount();
    updateWishlistCount();
    
    // Initialize search functionality
    initSearchFunctionality();
});

// ========== COMPATIBLE HELPER FUNCTIONS ==========

/**
 * Add to cart (backend API) - ALREADY PERFECT ✅
 */
async function addToCart(productId, productName) {
    try {
        console.log(`🛒 Attempting to add to cart:`, {
            productId: productId,
            productName: productName,
            timestamp: new Date().toISOString()
        });

        const product = allProducts.find(p => p.id == productId);
        if (!product) {
            console.error('❌ Product not found in allProducts array');
            showNotification('Product not found', 'error');
            return false;
        }

        console.log('📦 Product found:', product);

        // Show immediate feedback
        showNotification('Adding to cart...', 'info');

        const response = await fetch(`${API_BASE_URL}/api/cart/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
                product_id: parseInt(productId),
                quantity: 1
            })
        });

        console.log('📨 Add to cart response:', {
            status: response.status,
            statusText: response.statusText,
            ok: response.ok
        });

        const result = await response.json();
        console.log('📦 Response data:', result);

        if (response.ok) {
            console.log('✅ Successfully added to cart');
            
            // Update cart count globally
            await updateCartCountGlobal();
            
            // Show success notification
            showNotification(`✅ ${productName} added to cart!`, 'success');
            
            return true;
        } else {
            console.error('❌ Add to cart failed:', result);
            showNotification(`❌ ${result.error || 'Failed to add to cart'}`, 'error');
            return false;
        }
        
    } catch (error) {
        console.error('❌ Network error adding to cart:', error);
        showNotification('❌ Network error. Please check if backend is running.', 'error');
        return false;
    }
}

// Debug function to check cart status
async function debugCartStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/cart`);
        const cartData = await response.json();
        console.log('🛒 Current Cart Status:', cartData);
        return cartData;
    } catch (error) {
        console.error('❌ Error checking cart status:', error);
    }
}

// Enhanced cart count update with debugging
async function updateCartCountGlobal() {
    try {
        console.log('🔄 Updating global cart count...');
        const response = await fetch(`${API_BASE_URL}/api/cart`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const cartData = await response.json();
            const totalItems = cartData.item_count || 0;
            
            console.log('📊 Cart count update:', {
                totalItems: totalItems,
                cartData: cartData
            });
            
            // Update all cart count elements across the site
            document.querySelectorAll('.cart-count').forEach(element => {
                element.textContent = totalItems;
            });
        }
    } catch (error) {
        console.error('Error updating global cart count:', error);
    }
}

/**
 * Add to wishlist (localStorage) - UPDATED FOR COMPATIBILITY ✅
 */
function addToWishlist(product) {
    // Get existing wishlist (try multiple key names for compatibility)
    let wishlist = [];
    const keys = ['wishlist', 'whlist', 'whitlist'];
    for (const key of keys) {
        try {
            const stored = JSON.parse(localStorage.getItem(key) || '[]');
            if (Array.isArray(stored) && stored.length > 0) {
                wishlist = stored;
                break;
            }
        } catch (e) {}
    }

    // Check if product already in wishlist
    if (wishlist.find(item => item.id == product.id)) {
        showNotification("❤️ Product already in wishlist", "info");
        return;
    }

    // Add product to wishlist with wishlist.html compatible structure
    const wishlistItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image_url,
        category: product.category_slug,
        dateAdded: new Date().toISOString()
    };

    wishlist.push(wishlistItem);

    // Save to all possible localStorage keys for full compatibility
    const json = JSON.stringify(wishlist);
    for (const key of keys) {
        localStorage.setItem(key, json);
    }

    // Update count + notify
    updateWishlistCount();
    showNotification(`❤️ ${product.name} added to wishlist`, "success");
}

/**
 * Open product modal for detailed view
 */
function openProductModal(product) {
    // Create modal HTML
    const modalHTML = `
        <div class="product-modal-overlay" id="productModal" style="
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        ">
            <div style="
                background: #fff;
                padding: 30px;
                border-radius: 12px;
                width: 500px;
                max-width: 90%;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            ">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3 style="margin: 0; color: #1f2937;">Product Details</h3>
                    <button id="modalClose" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #6b7280;">&times;</button>
                </div>
                
                <img src="${product.image_url}" alt="${product.name}" 
                     style="width: 100%; height: 250px; object-fit: contain; background: #f8fafc; border-radius: 8px; margin-bottom: 20px;"
                     onerror="this.onerror=null;this.src='https://placehold.co/500x300/E0E7FF/1D4ED8?text=Product+Image';">
                
                <h4 style="margin: 0 0 10px 0; color: #1f2937;">${product.name}</h4>
                <p style="color: #1d4ed8; font-size: 20px; font-weight: bold; margin: 0 0 15px 0;">$${product.price.toFixed(2)}</p>
                
                <div style="margin-bottom: 15px;">
                    <strong>Brand:</strong> ${product.brand || 'Electronoid'}<br>
                    <strong>Category:</strong> ${product.category_slug || 'Electronics'}
                </div>
                
                <p style="color: #6b7280; line-height: 1.5; margin-bottom: 25px;">${product.description || 'No description available.'}</p>
                
                <div style="display: flex; gap: 10px;">
                    <button id="modalWishlistBtn" style="
                        flex: 1;
                        padding: 12px;
                        background: #ef4444;
                        color: white;
                        border: none;
                        border-radius: 8px;
                        font-weight: 600;
                        cursor: pointer;
                    ">
                        <i class="fas fa-heart"></i> Add to Wishlist
                    </button>
                    <button id="modalCartBtn" style="
                        flex: 1;
                        padding: 12px;
                        background: #3b82f6;
                        color: white;
                        border: none;
                        border-radius: 8px;
                        font-weight: 600;
                        cursor: pointer;
                    ">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if any
    const existingModal = document.getElementById('productModal');
    if (existingModal) existingModal.remove();
    
    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add event listeners to modal buttons
    document.getElementById('modalWishlistBtn').addEventListener('click', () => {
        addToWishlist(product);
        closeProductModal();
    });
    
    document.getElementById('modalCartBtn').addEventListener('click', () => {
        addToCart(product.id, product.name);
        closeProductModal();
    });
    
    document.getElementById('modalClose').addEventListener('click', closeProductModal);
    
    // Close modal when clicking outside
    document.querySelector('.product-modal-overlay').addEventListener('click', (e) => {
        if (e.target.classList.contains('product-modal-overlay')) {
            closeProductModal();
        }
    });
}

/**
 * Close product modal
 */
function closeProductModal() {
    const modal = document.getElementById('productModal');
    if (modal) modal.remove();
}

/**
 * Initialize modal functionality
 */
function initModalFunctionality() {
    // Modal functionality is now handled in openProductModal
}

// ========== UPDATED WISHLIST COUNT FUNCTION ==========

/**
 * Update wishlist count from localStorage - COMPATIBLE WITH ALL KEYS ✅
 */
function updateWishlistCount() {
    let wishlist = [];
    const keys = ['wishlist', 'whlist', 'whitlist'];
    
    // Try all possible keys
    for (const key of keys) {
        try {
            const stored = JSON.parse(localStorage.getItem(key) || '[]');
            if (Array.isArray(stored) && stored.length > 0) {
                wishlist = stored;
                break;
            }
        } catch (e) {}
    }
    
    const count = wishlist.length;
    
    // Update all wishlist count elements
    document.querySelectorAll('.wishlist-count').forEach(element => {
        element.textContent = count;
    });
}

// ========== EXISTING FUNCTIONS (UPDATED) ==========

/**
 * Load products from backend API
 */
async function loadProductsFromBackend() {
    try {
        console.log("📦 Fetching ALL products from backend...");
        showLoadingState();
        
        const response = await fetch(`${API_BASE_URL}/api/products?limit=72`);
        
        if (!response.ok) throw new Error("Failed to fetch products");
        
        const data = await response.json();
        allProducts = data.products || [];
        
        // Add brand detection to products if they don't have it
        allProducts = allProducts.map(product => {
            if (!product.brand) {
                // Extract brand from product name or set default
                const brand = extractBrandFromName(product.name);
                return { ...product, brand: brand };
            }
            return product;
        });
        
        filteredProducts = [...allProducts];
        
        console.log(`✅ Loaded ${allProducts.length} products from backend`);
        console.log('📊 Sample products:', allProducts.slice(0, 3));
        
        // Render products to the page
        renderProducts();
        
    } catch (error) {
        console.error("❌ Error loading products:", error);
        showNotification("⚠️ Could not load products. Backend might be offline.", "error");
        showErrorState();
    }
}

/**
 * Extract brand from product name
 */
function extractBrandFromName(productName) {
    const brandKeywords = {
        'apple': ['apple', 'iphone', 'ipad', 'macbook', 'mac'],
        'samsung': ['samsung', 'galaxy'],
        'sony': ['sony', 'playstation'],
        'lg': ['lg'],
        'google': ['google', 'pixel'],
        'microsoft': ['microsoft', 'surface', 'xbox'],
        'dell': ['dell'],
        'bose': ['bose'],
        'fitbit': ['fitbit'],
        'canon': ['canon'],
        'nintendo': ['nintendo', 'switch']
    };
    
    const nameLower = productName.toLowerCase();
    
    for (const [brand, keywords] of Object.entries(brandKeywords)) {
        for (const keyword of keywords) {
            if (nameLower.includes(keyword)) {
                return brand;
            }
        }
    }
    
    return 'other';
}

/**
 * Render products to the grid - UPDATED WITH BUTTON LISTENERS
 */
function renderProducts() {
    const productsGrid = document.getElementById('products-container');
    if (!productsGrid) {
        console.error('❌ Products grid container not found');
        return;
    }

    // Clear loading state
    productsGrid.innerHTML = '';

    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `
            <div class="no-products" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                <i class="fas fa-search" style="font-size: 48px; color: #6b7280; margin-bottom: 16px;"></i>
                <h3 style="color: #374151; margin-bottom: 8px;">No products found</h3>
                <p style="color: #6b7280;">Try adjusting your filters or search terms</p>
                <button onclick="resetAllFilters()" class="btn btn-primary" style="margin-top: 15px;">
                    Reset All Filters
                </button>
            </div>
        `;
        updateProductCount(0);
        return;
    }

    // Create product cards
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });

    // Update product count
    updateProductCount(filteredProducts.length);
    
    // Re-attach event listeners to the new buttons
    attachProductButtonListeners();
}

/**
 * Create individual product card - UPDATED WITH DATA ATTRIBUTES
 */
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.dataset.productId = product.id;
    card.dataset.category = product.category_slug || '';
    card.dataset.price = product.price;
    card.dataset.rating = product.average_rating || 0;
    card.dataset.brand = product.brand || 'other';

    // Generate star rating
    const starRating = generateStarRating(product.average_rating);
    
    // Check if product is on deal
    const badge = product.is_on_deal ? '<div class="product-badge">Sale</div>' : '';
    
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image_url}" alt="${product.name}" 
                 onerror="this.onerror=null;this.src='https://placehold.co/500x500/E0E7FF/1D4ED8?text=Product+Image';">
            ${badge}
            <div class="product-actions">
                <button class="action-btn action-wishlist" title="Add to Wishlist" data-product-id="${product.id}">
                    <i class="fas fa-heart"></i>
                </button>
                <button class="action-btn action-view" title="Quick View" data-product-id="${product.id}">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn action-cart" title="Add to Cart" data-product-id="${product.id}">
                    <i class="fas fa-shopping-cart"></i>
                </button>
            </div>
        </div>
        <div class="product-info">
            <h3>${product.name}</h3>
            <p class="product-description">${product.description || 'Premium quality product with excellent features.'}</p>
            <div class="product-rating">
                ${starRating}
                <span>(${product.review_count || '0'})</span>
            </div>
            <div class="product-price">
                <span class="current-price">$${product.price.toFixed(2)}</span>
            </div>
            <button class="btn btn-primary add-to-cart-btn" data-product-id="${product.id}">
                <i class="fas fa-shopping-cart"></i> Add to Cart
            </button>
        </div>
    `;

    return card;
}

/**
 * Attach event listeners to all product buttons
 */
function attachProductButtonListeners() {
    // Wishlist buttons (action buttons)
    document.querySelectorAll('.action-wishlist').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const productId = this.dataset.productId;
            const product = allProducts.find(p => p.id == productId);
            if (product) addToWishlist(product);
        });
    });

    // View buttons (action buttons)
    document.querySelectorAll('.action-view').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const productId = this.dataset.productId;
            const product = allProducts.find(p => p.id == productId);
            if (product) openProductModal(product);
        });
    });

    // Cart buttons (action buttons)
    document.querySelectorAll('.action-cart').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const productId = this.dataset.productId;
            const product = allProducts.find(p => p.id == productId);
            if (product) addToCart(productId, product.name);
        });
    });

    // Add to Cart buttons (main buttons)
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const productId = this.dataset.productId;
            const product = allProducts.find(p => p.id == productId);
            if (product) addToCart(productId, product.name);
        });
    });
}

// ========== EXISTING FUNCTIONS (UNCHANGED) ==========

/**
 * Generate star rating HTML
 */
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let stars = '';
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    if (hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    return stars;
}

/**
 * Update product count display
 */
function updateProductCount(count) {
    const countElement = document.getElementById('product-count-display');
    if (countElement) {
        countElement.textContent = count;
    }
}

/**
 * Show loading state
 */
function showLoadingState() {
    const productsGrid = document.getElementById('products-container');
    if (productsGrid) {
        productsGrid.innerHTML = `
            <div class="loading-spinner" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                <i class="fas fa-spinner fa-spin" style="font-size: 48px; color: #3b82f6; margin-bottom: 16px;"></i>
                <h3 style="color: #374151;">Loading products...</h3>
            </div>
        `;
    }
}

/**
 * Show error state
 */
function showErrorState() {
    const productsGrid = document.getElementById('products-container');
    if (productsGrid) {
        productsGrid.innerHTML = `
            <div class="error-state" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ef4444; margin-bottom: 16px;"></i>
                <h3 style="color: #374151; margin-bottom: 8px;">Failed to load products</h3>
                <p style="color: #6b7280; margin-bottom: 20px;">Please check if the backend server is running</p>
                <button onclick="loadProductsFromBackend()" class="btn btn-primary">
                    <i class="fas fa-redo"></i> Try Again
                </button>
            </div>
        `;
    }
}

/**
 * Initialize search functionality
 */
function initSearchFunctionality() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');

    if (searchInput) {
        searchInput.addEventListener('input', debounce(() => {
            applyFiltersAndSort();
        }, 300));
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            applyFiltersAndSort();
        });
    }
}

/**
 * Debounce function for search
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Apply filters and sort - FIXED PRICE FILTER
 */
function applyFiltersAndSort() {
    if (allProducts.length === 0) return;

    let filtered = [...allProducts];

    // Search filter
    const searchTerm = document.getElementById('search-input')?.value.toLowerCase() || '';
    if (searchTerm) {
        filtered = filtered.filter(product => 
            product.name.toLowerCase().includes(searchTerm) ||
            (product.description && product.description.toLowerCase().includes(searchTerm)) ||
            (product.category_slug && product.category_slug.toLowerCase().includes(searchTerm)) ||
            (product.brand && product.brand.toLowerCase().includes(searchTerm))
        );
    }

    // Category filter
    const activeCategoryCheckboxes = document.querySelectorAll('.filter-widget[data-filter-type="category"] input[type="checkbox"]:checked');
    if (activeCategoryCheckboxes.length > 0) {
        const selectedCategories = Array.from(activeCategoryCheckboxes).map(cb => cb.dataset.category);
        filtered = filtered.filter(product => selectedCategories.includes(product.category_slug));
    }

    // Price filter - FIXED: Now properly reads min and max price values
    const minPriceInput = document.getElementById('min-price');
    const maxPriceInput = document.getElementById('max-price');
    
    const minPrice = minPriceInput ? parseFloat(minPriceInput.value) || 0 : 0;
    const maxPrice = maxPriceInput ? parseFloat(maxPriceInput.value) || Infinity : Infinity;
    
    console.log(`💰 Price filter: $${minPrice} - $${maxPrice}`);
    filtered = filtered.filter(product => {
        const price = product.price || 0;
        return price >= minPrice && price <= maxPrice;
    });

    // Brand filter
    const activeBrandCheckboxes = document.querySelectorAll('.filter-widget[data-filter-type="brand"] input[type="checkbox"]:checked');
    if (activeBrandCheckboxes.length > 0) {
        const selectedBrands = Array.from(activeBrandCheckboxes).map(cb => cb.dataset.brand);
        filtered = filtered.filter(product => selectedBrands.includes(product.brand));
    }

    // Rating filter
    const selectedRatingRadio = document.querySelector('.filter-widget[data-filter-type="rating"] input[type="radio"]:checked');
    if (selectedRatingRadio) {
        const minRating = parseFloat(selectedRatingRadio.dataset.rating);
        if (minRating > 0) {
            filtered = filtered.filter(product => (product.average_rating || 0) >= minRating);
        }
    }

    // Sorting
    const sortValue = document.getElementById('sort')?.value || 'popularity';
    filtered.sort((a, b) => {
        switch (sortValue) {
            case 'price-low': return a.price - b.price;
            case 'price-high': return b.price - a.price;
            case 'rating': return (b.average_rating || 0) - (a.average_rating || 0);
            case 'newest': return new Date(b.created_at || 0) - new Date(a.created_at || 0);
            default: return 0; // popularity - no sort
        }
    });

    filteredProducts = filtered;
    renderProducts();
}

/**
 * Initialize filter event listeners - FIXED PRICE FILTER EVENT LISTENER
 */
function initFilterEventListeners() {
    console.log('🔧 Initializing filter event listeners...');
    
    document.querySelectorAll('.reset-filter').forEach(button => {
        button.addEventListener('click', function() {
            const filterType = this.dataset.filterType;
            resetFilter(filterType);
            applyFiltersAndSort();
        });
    });

    // Category filters
    document.querySelectorAll('.filter-widget[data-filter-type="category"] input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            applyFiltersAndSort();
        });
    });

    // PRICE FILTER - FIXED: Proper event listener for Apply Price button
    const applyPriceButton = document.querySelector('.apply-price-filter');
    if (applyPriceButton) {
        console.log('💰 Found Apply Price button, attaching event listener...');
        applyPriceButton.addEventListener('click', function() {
            console.log('💰 Apply Price button clicked!');
            applyFiltersAndSort();
        });
    } else {
        console.error('❌ Apply Price button not found!');
    }

    // Also apply price filter when pressing Enter in price inputs
    document.querySelectorAll('#min-price, #max-price').forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                applyFiltersAndSort();
            }
        });
    });

    // Brand filters
    document.querySelectorAll('.filter-widget[data-filter-type="brand"] input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            applyFiltersAndSort();
        });
    });

    // Rating filters
    document.querySelectorAll('.filter-widget[data-filter-type="rating"] input[type="radio"]').forEach(radio => {
        radio.addEventListener('change', function() {
            applyFiltersAndSort();
        });
    });
}

function resetFilter(filterType) {
    if (filterType === 'category') {
        document.querySelectorAll('.filter-widget[data-filter-type="category"] input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
        });
    } else if (filterType === 'price') {
        document.getElementById('min-price').value = '0';
        document.getElementById('max-price').value = '2000';
    } else if (filterType === 'brand') {
        document.querySelectorAll('.filter-widget[data-filter-type="brand"] input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
        });
    } else if (filterType === 'rating') {
        const defaultRatingRadio = document.getElementById('rating-all');
        if (defaultRatingRadio) defaultRatingRadio.checked = true;
    }
}

/**
 * Reset all filters
 */
function resetAllFilters() {
    resetFilter('category');
    resetFilter('price');
    resetFilter('brand');
    resetFilter('rating');
    
    // Clear search
    const searchInput = document.getElementById('search-input');
    if (searchInput) searchInput.value = '';
    
    applyFiltersAndSort();
}

/**
 * Initialize sort functionality
 */
function initSortFunctionality() {
    const sortSelect = document.getElementById('sort');
    if (sortSelect) {
        sortSelect.addEventListener('change', applyFiltersAndSort);
    }
}

/**
 * Simple notification system
 */
function initNotificationSystem() {
    if (!document.getElementById('notification-container')) {
        const container = document.createElement('div');
        container.id = 'notification-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
        `;
        document.body.appendChild(container);
    }
}

function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container');
    const notification = document.createElement('div');
    
    const colors = {
        success: '#10b981',
        error: '#ef4444', 
        info: '#3b82f6',
        warning: '#f59e0b'
    };
    
    notification.style.cssText = `
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        margin-bottom: 10px;
        background: ${colors[type] || colors.info};
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        animation: slideIn 0.3s ease;
    `;
    
    notification.textContent = message;
    container.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 4000);
}

// Add CSS animation
if (!document.getElementById('notification-animations')) {
    const style = document.createElement('style');
    style.id = 'notification-animations';
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
}

/**
 * Update cart count from backend
 */
async function updateCartCount() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/cart`);
        if (response.ok) {
            const cartData = await response.json();
            const cartCount = cartData.item_count || 0;
            
            document.querySelectorAll('.cart-count').forEach(element => {
                element.textContent = cartCount;
            });
        }
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

// Make functions available globally
window.loadProductsFromBackend = loadProductsFromBackend;
window.applyFiltersAndSort = applyFiltersAndSort;
window.addToCart = addToCart;
window.addToWishlist = addToWishlist;
window.openProductModal = openProductModal;
window.resetAllFilters = resetAllFilters;