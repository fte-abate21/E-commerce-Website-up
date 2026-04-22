/**
 * COMPLETE backend_bridge.js - Full E-commerce with Shopping Functions
 */

const API_BASE = 'http://localhost:5001/api';

class BackendBridge {
    constructor() {
        this.baseURL = API_BASE;
        this.currentUser = null;
        this.init();
    }

    async init() {
        await this.checkConnection();
        await this.loadUserSession();
    }

    async checkConnection() {
        try {
            await this.healthCheck();
            console.log('✅ Backend connected successfully');
            return true;
        } catch (error) {
            console.error('❌ Backend connection failed:', error);
            return false;
        }
    }

    async loadUserSession() {
        try {
            this.currentUser = await this.getCurrentUser();
        } catch (error) {
            this.currentUser = null;
        }
    }

    async apiFetch(path, options = {}) {
        const url = `${this.baseURL}${path}`;
        
        const config = {
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        if (options.body && typeof options.body === 'object') {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                let errorMessage = `HTTP ${response.status}`;
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.error || errorMessage;
                } catch (e) {
                    errorMessage = response.statusText || errorMessage;
                }
                throw new Error(errorMessage);
            }

            const contentType = response.headers.get('content-type');
            return contentType && contentType.includes('application/json') 
                ? await response.json() 
                : await response.text();

        } catch (error) {
            console.error(`API Error [${path}]:`, error);
            
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('Cannot connect to server. Please make sure backend is running: cd backend && python app.py');
            }
            
            throw error;
        }
    }

    // ===== AUTHENTICATION =====
    async login(email, password) {
        const result = await this.apiFetch('/auth/login', {
            method: 'POST',
            body: { email, password }
        });
        this.currentUser = result.user;
        return result;
    }

    async logout() {
        await this.apiFetch('/auth/logout', { method: 'POST' });
        this.currentUser = null;
    }

    async getCurrentUser() {
        try {
            const user = await this.apiFetch('/auth/me');
            this.currentUser = user;
            return user;
        } catch (error) {
            this.currentUser = null;
            throw error;
        }
    }

    // ===== PRODUCTS & CATEGORIES =====
    async fetchProducts(category = null) {
        const params = category ? `?category=${category}` : '';
        return this.apiFetch(`/products${params}`);
    }

    async fetchProductById(id) {
        return this.apiFetch(`/products/${id}`);
    }

    async fetchDeals() {
        return this.apiFetch('/deals');
    }

    async fetchCategories() {
        return this.apiFetch('/categories');
    }

    // ===== SHOPPING CART =====
    async getCart() {
        return this.apiFetch('/cart');
    }

    async addToCart(productId, quantity = 1) {
        const result = await this.apiFetch('/cart/items', {
            method: 'POST',
            body: {
                product_id: productId,
                quantity: quantity
            }
        });
        await this.refreshCartCount();
        return result;
    }

    async removeFromCart(productId) {
        const result = await this.apiFetch(`/cart/items/${productId}`, {
            method: 'DELETE'
        });
        await this.refreshCartCount();
        return result;
    }

    async updateCartItem(productId, quantity) {
        if (quantity <= 0) {
            return this.removeFromCart(productId);
        }
        
        // Remove and re-add to update quantity
        await this.removeFromCart(productId);
        return this.addToCart(productId, quantity);
    }

    async clearCart() {
        const cart = await this.getCart();
        for (const item of cart.items || []) {
            await this.removeFromCart(item.product.product_id || item.product.id);
        }
    }

    // ===== ORDERS & CHECKOUT =====
    async createOrder(email, shippingAddress = {}) {
        const orderData = { email };
        if (Object.keys(shippingAddress).length > 0) {
            orderData.shipping_address = shippingAddress;
        }

        const result = await this.apiFetch('/checkout', {
            method: 'POST',
            body: orderData
        });

        // Clear cart after successful order
        if (result.status === 'success') {
            await this.clearCart();
        }

        return result;
    }

    // ===== SHOPPING & BUYING FUNCTIONS =====
    async quickPurchase(productId, quantity = 1, customerEmail, shippingInfo = {}) {
        try {
            // 1. Check product availability
            const availability = await this.checkProductAvailability(productId, quantity);
            if (!availability.available) {
                throw new Error(`Product out of stock. Only ${availability.stock} available`);
            }

            // 2. Create direct order (bypass cart)
            const orderData = {
                email: customerEmail,
                items: [{
                    product_id: productId,
                    quantity: quantity,
                    price: availability.product.price
                }],
                total_amount: availability.product.price * quantity,
                shipping_address: shippingInfo
            };

            // Use existing checkout endpoint with modified data
            return this.apiFetch('/checkout', {
                method: 'POST',
                body: orderData
            });

        } catch (error) {
            console.error('Quick purchase error:', error);
            throw error;
        }
    }

    async bulkAddToCart(productIds) {
        // Add multiple products to cart at once
        const results = [];
        for (const productId of productIds) {
            try {
                const result = await this.addToCart(productId);
                results.push({ productId, success: true, result });
            } catch (error) {
                results.push({ productId, success: false, error: error.message });
            }
        }
        return results;
    }

    async getShoppingSession() {
        // Get current shopping session data
        const [cart, user, products] = await Promise.all([
            this.getCart(),
            this.getCurrentUser().catch(() => null),
            this.fetchProducts()
        ]);
        
        return {
            cart,
            user,
            productsCount: products.length,
            sessionId: Date.now().toString()
        };
    }

    // Direct purchase without cart (BUY NOW functionality)
    async buyNow(productData) {
        const { productId, quantity, email, shippingAddress } = productData;
        
        // Validate input
        if (!productId || !quantity || !email) {
            throw new Error('Missing required purchase data');
        }

        if (!this.validateEmail(email)) {
            throw new Error('Invalid email address');
        }

        // Process immediate purchase
        return this.quickPurchase(productId, quantity, email, shippingAddress);
    }

    // Shopping cart recommendations
    async getCartRecommendations() {
        try {
            const cart = await this.getCart();
            const recommendations = [];
            
            // Get recommendations based on cart items
            for (const item of cart.items || []) {
                const related = await this.getRelatedProducts(item.product.id, 2);
                recommendations.push(...related);
            }
            
            // Remove duplicates
            return [...new Map(recommendations.map(item => [item.id, item])).values()];
        } catch (error) {
            console.log('Could not load recommendations');
            return [];
        }
    }

    // ===== NEWSLETTER =====
    async subscribeNewsletter(email) {
        return this.apiFetch('/newsletter', {
            method: 'POST',
            body: { email }
        });
    }

    // ===== CONTACT FORM =====
    async submitContactForm(formData) {
        return this.apiFetch('/contact', {
            method: 'POST',
            body: formData
        });
    }

    // ===== UTILITY FUNCTIONS =====
    async refreshCartCount(selector = '.cart-count') {
        try {
            const cart = await this.getCart();
            const count = cart.item_count || 0;
            
            document.querySelectorAll(selector).forEach(el => {
                el.textContent = count;
                el.style.display = count > 0 ? 'inline' : 'none';
            });
            
            return count;
        } catch (error) {
            console.log('Cart count not available');
            return 0;
        }
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    formatPrice(price) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    }

    // Health check
    async healthCheck() {
        return this.apiFetch('/health');
    }

    // Check product availability
    async checkProductAvailability(productId, quantity = 1) {
        const product = await this.fetchProductById(productId);
        return {
            available: product.stock_quantity >= quantity,
            stock: product.stock_quantity,
            product: product
        };
    }

    // Get featured products
    async getFeaturedProducts(limit = 8) {
        const products = await this.fetchProducts();
        return products.slice(0, limit);
    }

    // Get related products
    async getRelatedProducts(productId, limit = 4) {
        const product = await this.fetchProductById(productId);
        const products = await this.fetchProducts(product.category_slug);
        return products
            .filter(p => p.id !== productId)
            .slice(0, limit);
    }

    // Shopping analytics
    async trackProductView(productId) {
        // Simulate tracking - you can implement actual tracking later
        console.log('Product view tracked:', productId);
        return Promise.resolve();
    }

    async trackAddToCart(productId) {
        // Simulate tracking - you can implement actual tracking later
        console.log('Add to cart tracked:', productId);
        return Promise.resolve();
    }
}

// Create global instance
window.backendAPI = new BackendBridge();

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await window.backendAPI.refreshCartCount();
    } catch (error) {
        // Silent fail - expected on some pages
    }
});