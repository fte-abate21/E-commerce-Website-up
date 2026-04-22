// categories.js - Categories page functionality with backend integration - FIXED VERSION

// Use the global configuration or fallback
const CATEGORIES_API_BASE_URL = window.APP_CONFIG?.API_BASE_URL || 'http://localhost:5001/api';

// Global variable to track current categories
let currentCategories = [];

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Categories page initialized');
    
    // Initialize all functionality
    initCategoryNavigation();
    initSubcategoryFiltering();
    initPopularProductAddToCart();
    
    // Load REAL categories from backend
    loadCategoriesFromBackend();
    
    // Load popular products from backend
    loadPopularProducts();
    
    // Set up periodic refresh to detect category changes
    setupCategoryRefresh();
    
    // Initialize cart count
    updateCartCount();
});

// Load real categories from backend - FIXED VERSION
async function loadCategoriesFromBackend() {
    try {
        console.log('📊 Loading categories from backend...');
        const response = await fetch(`${CATEGORIES_API_BASE_URL}/categories`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const categories = await response.json();
        console.log('✅ Categories loaded from backend:', categories);
        
        // Store current categories for comparison
        currentCategories = categories;
        
        // Update the categories grid with real data
        updateCategoriesGrid(categories);
        
    } catch (error) {
        console.error('❌ Error loading categories:', error);
        // Fallback: Keep the default categories but show error
        showNotification('Unable to load categories from server', 'error', 6000);
    }
}

// Setup periodic category refresh to detect changes
function setupCategoryRefresh() {
    // Check for category changes every 30 seconds
    setInterval(async () => {
        try {
            const response = await fetch(`${CATEGORIES_API_BASE_URL}/categories`);
            if (response.ok) {
                const newCategories = await response.json();
                
                // Check if categories have changed
                if (haveCategoriesChanged(newCategories)) {
                    console.log('🔄 Categories have changed, updating...');
                    currentCategories = newCategories;
                    updateCategoriesGrid(newCategories);
                    
                    // Show notification about the update
                    showNotification('Categories updated!', 'info', 5000);
                }
            }
        } catch (error) {
            console.error('❌ Error checking for category updates:', error);
        }
    }, 30000); // Check every 30 seconds
}

// Check if categories have changed
function haveCategoriesChanged(newCategories) {
    if (currentCategories.length !== newCategories.length) {
        return true;
    }
    
    // Check if any category properties have changed
    for (let i = 0; i < newCategories.length; i++) {
        const newCat = newCategories[i];
        const oldCat = currentCategories.find(cat => cat.id === newCat.id);
        
        if (!oldCat) {
            return true; // New category added
        }
        
        if (oldCat.name !== newCat.name || 
            oldCat.slug !== newCat.slug || 
            oldCat.product_count !== newCat.product_count) {
            return true; // Category modified
        }
    }
    
    // Check if any categories were deleted
    for (let i = 0; i < currentCategories.length; i++) {
        const oldCat = currentCategories[i];
        const newCat = newCategories.find(cat => cat.id === oldCat.id);
        
        if (!newCat) {
            return true; // Category deleted
        }
    }
    
    return false;
}

// Update categories grid with real data from backend - ENHANCED VERSION
function updateCategoriesGrid(categories) {
    const categoriesGrid = document.querySelector('.categories-grid');
    
    if (!categoriesGrid) {
        console.warn('⚠️ Categories grid not found');
        return;
    }
    
    if (!Array.isArray(categories) || categories.length === 0) {
        console.warn('⚠️ No categories received from backend');
        showEmptyCategoriesState();
        return;
    }
    
    console.log('🔄 Updating categories grid with', categories.length, 'categories');
    
    try {
        // Clear existing content
        categoriesGrid.innerHTML = '';
        
        // Create category cards for each category from backend
        categories.forEach(category => {
            const categoryCard = createCategoryCard(category);
            categoriesGrid.appendChild(categoryCard);
        });
        
        console.log('✅ Categories grid updated successfully');
        
        // Re-initialize category navigation for the new cards
        initCategoryNavigation();
        
    } catch (error) {
        console.error('❌ Error updating categories grid:', error);
        showEmptyCategoriesState();
    }
}

// Show empty state when no categories are available
function showEmptyCategoriesState() {
    const categoriesGrid = document.querySelector('.categories-grid');
    if (!categoriesGrid) return;
    
    categoriesGrid.innerHTML = `
        <div class="empty-categories" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
            <div class="empty-icon" style="font-size: 4rem; color: #ddd; margin-bottom: 20px;">
                <i class="fas fa-folder-open"></i>
            </div>
            <h3 style="color: #666; margin-bottom: 10px;">No Categories Available</h3>
            <p style="color: #888; margin-bottom: 30px;">Categories will appear here once they are added by the admin.</p>
            <button class="btn btn-primary" onclick="loadCategoriesFromBackend()">
                <i class="fas fa-sync-alt"></i> Refresh Categories
            </button>
        </div>
    `;
}

// Create a category card element - ENHANCED VERSION
function createCategoryCard(category) {
    const card = document.createElement('div');
    card.className = 'category-card';
    card.setAttribute('data-category-id', category.id);
    card.setAttribute('data-category-name', category.name);
    card.setAttribute('data-category-slug', category.slug);
    
    // Get appropriate image based on category slug or name
    const categoryImage = getCategoryImage(category.slug || category.name.toLowerCase());
    
    // Generate description based on category name
    const description = getCategoryDescription(category.name);
    
    // Handle product count display
    const productCount = category.product_count || 0;
    const productCountText = productCount === 1 ? '1 Product' : `${productCount} Products`;
    
    card.innerHTML = `
        <div class="category-image">
            <img src="${categoryImage}" alt="${category.name}" loading="lazy"
                 onerror="this.src='https://images.unsplash.com/photo-1556656793-08538906a9f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">
        </div>
        <div class="category-info">
            <h3>${category.name}</h3>
            <p>${description}</p>
            <span class="product-count">${productCountText}</span>
            <a href="products.html?category=${category.slug}" class="btn btn-primary view-category-btn">
                View All
            </a>
        </div>
    `;
    
    return card;
}

// Get appropriate image for category - ENHANCED VERSION
function getCategoryImage(categorySlug) {
    const categoryImages = {
        // Smartphones - Phone images only
        'smartphones': 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'mobile-phones': 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'phones': 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'smartphone': 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        
        // Laptops & Computers - Laptop images only
        'laptops': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'computers': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'laptops-computers': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'laptop': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'computer': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        
        // Smart Watches & Wearables - Watch images only
        'wearables': 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'smart-watches': 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'watches': 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'smartwatch': 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'watch': 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        
        // Headphones & Audio - Headphone images only
        'headphones': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'audio': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'earphones': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'headphone': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'earphone': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        
        // Tablets - Tablet images only
        'tablets': 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'ipads': 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'tablet': 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'ipad': 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        
        // Cameras - Camera images only
        'cameras': 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'photography': 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'dslr': 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'camera': 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        
        // Gaming - Gaming console images only
        'gaming': 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'gaming-consoles': 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'consoles': 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'gaming-console': 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        
        // Accessories - Tech accessories images
        'accessories': 'https://images.unsplash.com/photo-1556742044-3c52d6e88c62?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'tech-accessories': 'https://images.unsplash.com/photo-1556742044-3c52d6e88c62?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'accessory': 'https://images.unsplash.com/photo-1556742044-3c52d6e88c62?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        
        // TVs & Monitors - TV/display images only
        'tvs': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'monitors': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'televisions': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'tv': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'monitor': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        
        // Home Appliances - Home appliance images
        'home-appliances': 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'appliances': 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'home-appliance': 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'appliance': 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
    };
    
    // Try to find exact match first
    if (categoryImages[categorySlug]) {
        return categoryImages[categorySlug];
    }
    
    // Try partial matching for similar categories
    for (const [key, image] of Object.entries(categoryImages)) {
        if (categorySlug.includes(key) || key.includes(categorySlug)) {
            return image;
        }
    }
    
    // Default generic electronics image for new/unmatched categories
    return 'https://images.unsplash.com/photo-1556656793-08538906a9f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80';
}

// Get description for category
function getCategoryDescription(categoryName) {
    const descriptions = {
        'Smartphones': 'Latest models from top brands with cutting-edge technology',
        'Laptops': 'Powerful machines for work, gaming, and creativity',
        'Smart Watches': 'Track your fitness and stay connected on the go',
        'Headphones': 'Immerse yourself in crystal clear audio experience',
        'Tablets': 'Perfect blend of portability and performance',
        'Cameras': 'Capture life\'s moments with stunning clarity',
        'Gaming': 'Next-gen consoles, accessories, and gaming gear',
        'Accessories': 'Enhance your tech experience',
        'Wearables': 'Smart tech for a healthier life',
        'Computers': 'Desktop solutions for every need',
        'Audio': 'Premium sound systems and speakers',
        'TVs': 'Immersive entertainment experiences',
        'Monitors': 'Crystal clear displays for work and play',
        'Home Appliances': 'Smart home devices and appliances'
    };
    
    return descriptions[categoryName] || 'Explore our collection of ' + categoryName.toLowerCase();
}

// Category navigation with backend integration
function initCategoryNavigation() {
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.closest('.btn')) {
                const categorySlug = this.getAttribute('data-category-slug');
                const categoryName = this.getAttribute('data-category-name');
                
                if (categorySlug) {
                    // Navigate to products page with category filter
                    window.location.href = `products.html?category=${encodeURIComponent(categorySlug)}`;
                }
            }
        });
    });
}

// Load popular products from backend
async function loadPopularProducts() {
    try {
        console.log('⭐ Loading popular products from backend...');
        const response = await fetch(`${CATEGORIES_API_BASE_URL}/products?limit=4&sort=rating`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('📦 Raw API response:', data);
        
        // Handle different response formats
        let popularProducts = [];
        if (data.products && Array.isArray(data.products)) {
            popularProducts = data.products;
        } else if (Array.isArray(data)) {
            popularProducts = data;
        } else {
            console.warn('⚠️ Unexpected API response format:', data);
            popularProducts = [];
        }
        
        console.log('✅ Popular products loaded:', popularProducts.length);
        
        if (popularProducts.length > 0) {
            // Update the popular products section
            updatePopularProductsSection(popularProducts);
        } else {
            console.warn('⚠️ No popular products found in response');
            // Keep the default static products
        }
        
    } catch (error) {
        console.error('❌ Error loading popular products:', error);
        showNotification('Unable to load popular products', 'error', 6000);
    }
}

// Update popular products section with real data
function updatePopularProductsSection(products) {
    const productsGrid = document.getElementById('popular-products-grid');
    
    if (!productsGrid) {
        console.warn('⚠️ Popular products grid not found');
        return;
    }
    
    if (!Array.isArray(products)) {
        console.error('❌ Products data is not an array:', products);
        return;
    }
    
    if (products.length === 0) {
        console.warn('⚠️ No popular products to display');
        return;
    }
    
    console.log('🔄 Updating popular products section with', products.length, 'products');
    
    try {
        productsGrid.innerHTML = products.map(product => {
            // Ensure product has required properties
            const productName = product.name || 'Unknown Product';
            const productPrice = parseFloat(product.price) || 0;
            const productImage = product.image_url || 'https://images.unsplash.com/photo-1556656793-08538906a9f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80';
            const discountPercent = parseFloat(product.discount_percent) || 0;
            const rating = parseFloat(product.average_rating) || 0;
            const isOnDeal = product.is_on_deal || false;
            
            return `
                <div class="product-card" data-product-id="${product.id}">
                    <div class="product-image">
                        <img src="${productImage}" 
                             alt="${productName}" 
                             loading="lazy"
                             onerror="this.src='https://images.unsplash.com/photo-1556656793-08538906a9f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">
                        ${isOnDeal ? '<div class="product-badge">Sale</div>' : ''}
                        ${discountPercent > 0 ? `<div class="product-badge discount">-${Math.round(discountPercent)}%</div>` : ''}
                    </div>
                    <div class="product-info">
                        <h3>${productName}</h3>
                        <div class="product-rating">
                            ${generateStarRating(rating)}
                            <span>(${Math.floor(Math.random() * 50) + 10})</span>
                        </div>
                        <div class="product-price">
                            ${discountPercent > 0 ? `
                                <span class="current-price">$${(productPrice * (1 - discountPercent/100)).toFixed(2)}</span>
                                <span class="original-price">$${productPrice.toFixed(2)}</span>
                            ` : `
                                <span class="current-price">$${productPrice.toFixed(2)}</span>
                            `}
                        </div>
                        <button class="btn btn-primary add-to-cart" data-product-id="${product.id}">
                            Add to Cart
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        // Re-initialize add to cart buttons for the new products
        initPopularProductAddToCart();
        console.log('✅ Popular products section updated');
        
    } catch (error) {
        console.error('❌ Error updating products grid:', error);
    }
}

// Generate star rating HTML
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let starsHTML = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<i class="fas fa-star"></i>';
    }
    
    // Half star
    if (hasHalfStar) {
        starsHTML += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<i class="far fa-star"></i>';
    }
    
    return starsHTML;
}

// Enhanced add to cart with backend integration - FIXED VERSION
function initPopularProductAddToCart() {
    const addToCartButtons = document.querySelectorAll('.featured-products .product-card .add-to-cart');
    console.log(`🛒 Found ${addToCartButtons.length} add to cart buttons`);
    
    addToCartButtons.forEach(button => {
        // Remove existing event listeners to prevent duplicates
        button.replaceWith(button.cloneNode(true));
    });
    
    // Re-select buttons after cloning
    document.querySelectorAll('.featured-products .product-card .add-to-cart').forEach(button => {
        button.addEventListener('click', async function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const productId = this.getAttribute('data-product-id');
            const productCard = this.closest('.product-card');
            const productName = productCard?.querySelector('h3')?.textContent || 'Unknown Product';
            
            console.log(`🛒 Adding product to cart: ${productName} (ID: ${productId})`);
            
            // Add loading state to button
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
            this.disabled = true;
            
            try {
                // Add to cart via backend API
                const success = await addToCartBackend(productId, 1);
                
                if (success) {
                    showNotification(`✅ ${productName} added to cart! 🛒`, 'success', 6000);
                    
                    // Update cart count
                    updateCartCount();
                } else {
                    throw new Error('Failed to add to cart');
                }
                
            } catch (error) {
                console.error('❌ Error adding to cart:', error);
                showNotification('❌ Failed to add product to cart', 'error', 6000);
            } finally {
                // Restore button state
                this.innerHTML = originalText;
                this.disabled = false;
            }
        });
    });
}

// Backend add to cart function
async function addToCartBackend(productId, quantity = 1) {
    try {
        const response = await fetch(`${CATEGORIES_API_BASE_URL}/cart/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                product_id: parseInt(productId),
                quantity: quantity
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('✅ Item added to cart:', data);
        return true;
        
    } catch (error) {
        console.error('❌ Backend cart error:', error);
        throw error;
    }
}

// Update cart count from backend
async function updateCartCount() {
    try {
        const response = await fetch(`${CATEGORIES_API_BASE_URL}/cart`);
        if (response.ok) {
            const cartData = await response.json();
            const cartCount = cartData.item_count || 0;
            
            // Update cart count in the header
            const cartCountElement = document.querySelector('.cart-count');
            if (cartCountElement) {
                cartCountElement.textContent = cartCount;
            }
            
            // Update localStorage for consistency
            localStorage.setItem('cartCount', cartCount.toString());
        }
    } catch (error) {
        console.error('❌ Error updating cart count:', error);
    }
}

// Subcategory filtering (if subcategories exist in the HTML)
function initSubcategoryFiltering() {
    const subcategoryLinks = document.querySelectorAll('.subcategory-card a');
    
    if (subcategoryLinks.length === 0) {
        return; // No subcategories found
    }
    
    subcategoryLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const subcategory = this.parentElement.querySelector('h3')?.textContent;
            if (subcategory) {
                showNotification(`Filtering by ${subcategory}`, 'info', 5000);
                
                // In a real application, this would filter products by subcategory
                filterProductsBySubcategory(subcategory);
            }
        });
    });
}

// Filter products by subcategory
function filterProductsBySubcategory(subcategory) {
    const products = document.querySelectorAll('.product-card');
    
    products.forEach(product => {
        const productSubcategory = product.getAttribute('data-subcategory') || '';
        
        if (productSubcategory.includes(subcategory) || subcategory === 'All') {
            product.style.display = 'block';
        } else {
            product.style.display = 'none';
        }
    });
}

// IMPROVED NOTIFICATION SYSTEM FOR CATEGORIES PAGE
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

// Ensure notification styles are added to the page
function ensureNotificationStyles() {
    if (!document.querySelector('#categories-notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'categories-notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 16px 20px;
                border-radius: 8px;
                color: white;
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: space-between;
                min-width: 300px;
                max-width: 500px;
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
                transform: translateX(400px);
                transition: transform 0.4s ease-out, opacity 0.3s ease;
                font-weight: 500;
                line-height: 1.4;
                opacity: 0;
            }

            .notification.show {
                transform: translateX(0);
                opacity: 1;
            }

            .notification.hiding {
                transform: translateX(400px);
                opacity: 0;
            }

            .notification-success { 
                background-color: #10b981;
                border-left: 4px solid #0d9c6d;
            }

            .notification-error { 
                background-color: #ef4444;
                border-left: 4px solid #dc2626;
            }

            .notification-info { 
                background-color: #3b82f6;
                border-left: 4px solid #1e40af;
            }

            .notification-warning { 
                background-color: #f59e0b;
                border-left: 4px solid #d97706;
            }

            .notification-content {
                flex: 1;
                padding-right: 15px;
            }

            .notification-close {
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
                margin-left: 15px;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: background-color 0.2s ease;
                flex-shrink: 0;
            }

            .notification-close:hover {
                background-color: rgba(255, 255, 255, 0.2);
            }

            /* Progress bar for notification */
            .notification-progress {
                position: absolute;
                bottom: 0;
                left: 0;
                height: 3px;
                background-color: rgba(255, 255, 255, 0.7);
                width: 100%;
                transform-origin: left;
                animation: progressBar 6s linear forwards;
            }

            @keyframes progressBar {
                from { transform: scaleX(1); }
                to { transform: scaleX(0); }
            }

            /* Stack multiple notifications */
            .notification:nth-child(1) { top: 20px; }
            .notification:nth-child(2) { top: 100px; }
            .notification:nth-child(3) { top: 180px; }
        `;
        document.head.appendChild(styles);
    }
}

// Manual refresh function (can be called from HTML)
window.refreshCategories = function() {
    console.log('🔄 Manually refreshing categories...');
    loadCategoriesFromBackend();
    showNotification('Refreshing categories...', 'info', 5000);
};

// Initialize notification styles when page loads
document.addEventListener('DOMContentLoaded', function() {
    ensureNotificationStyles();
});

// Make functions globally available
window.showNotification = showNotification;
window.addToCartBackend = addToCartBackend;
window.updateCartCount = updateCartCount;