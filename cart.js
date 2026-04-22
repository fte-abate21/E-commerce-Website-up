// cart.js - COMPLETELY REWRITTEN WITH FULL URLS - Database Connected Cart System
const API_BASE_URL = 'http://localhost:5001';

document.addEventListener('DOMContentLoaded', function() {
    console.log('🛒 Cart page loaded - Enhanced version with address & payment');
    
    // Initialize cart from database
    loadCartFromDatabase();
    
    // Set up event listeners
    setupEventListeners();
});

function setupEventListeners() {
    // Event delegation for dynamic cart items
    document.getElementById('cart-items').addEventListener('click', function(e) {
        const target = e.target;
        const cartItem = target.closest('.cart-item');
        
        if (!cartItem) return;
        
        const productId = cartItem.dataset.productId;
        
        // Handle quantity increase
        if (target.classList.contains('plus-btn')) {
            e.preventDefault();
            updateQuantityInDatabase(productId, 1); // +1
        }
        
        // Handle quantity decrease
        else if (target.classList.contains('minus-btn')) {
            e.preventDefault();
            updateQuantityInDatabase(productId, -1); // -1
        }
        
        // Handle remove item
        else if (target.classList.contains('remove-btn') || target.closest('.remove-btn')) {
            e.preventDefault();
            removeItemFromDatabase(productId);
        }
    });
    
    // Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            proceedToCheckout();
        });
    }
    
    // Continue shopping button
    const continueBtn = document.querySelector('.continue-shopping');
    if (continueBtn) {
        continueBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'products.html';
        });
    }
}

// Load cart from database
async function loadCartFromDatabase() {
    try {
        console.log('📡 Loading cart from database...');
        const response = await fetch(`${API_BASE_URL}/api/cart`, {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const cartData = await response.json();
        console.log('✅ Cart data loaded:', cartData);
        
        displayCartItems(cartData);
        updateCartSummary(cartData);
        updateCartCount(cartData);
        
    } catch (error) {
        console.error('❌ Failed to load cart from database:', error);
        showEmptyCart();
        showNotification('Could not load cart from server', 'error');
    }
}

// Display cart items from database
function displayCartItems(cartData) {
    const cartItemsContainer = document.getElementById('cart-items');
    
    if (!cartData.items || cartData.items.length === 0) {
        showEmptyCart();
        return;
    }
    
    cartItemsContainer.innerHTML = '';
    
    cartData.items.forEach(item => {
        const cartItemElement = createCartItemElement(item);
        cartItemsContainer.appendChild(cartItemElement);
    });
}

// Create cart item element from database data - FIXED VERSION
function createCartItemElement(item) {
    const div = document.createElement('div');
    div.className = 'cart-item';
    
    // FIX: Handle both nested product object and flat structure
    const product = item.product || item;
    const productId = product.id || item.product_id;
    const productName = product.name || 'Unknown Product';
    const productPrice = product.price || 0;
    const productImage = product.image_url || 'https://via.placeholder.com/100x100?text=No+Image';
    const quantity = item.quantity || 1;
    
    div.dataset.productId = productId;
    
    div.innerHTML = `
        <div class="item-image-container">
            <img src="${productImage}" 
                 alt="${productName}" 
                 class="item-image"
                 onerror="this.src='https://via.placeholder.com/100x100?text=No+Image'">
        </div>
        <div class="item-details">
            <h3 class="item-name">${productName}</h3>
            <p class="item-price">$${parseFloat(productPrice).toFixed(2)}</p>
            <div class="quantity-controls">
                <button class="quantity-btn minus-btn" data-id="${productId}">
                    <i class="fas fa-minus"></i>
                </button>
                <span class="quantity">${quantity}</span>
                <button class="quantity-btn plus-btn" data-id="${productId}">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
            <button class="remove-btn" data-id="${productId}">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
    `;
    
    return div;
}

// Update quantity in database - FIXED VERSION
async function updateQuantityInDatabase(productId, change) {
    try {
        // First get current cart to find current quantity
        const cartResponse = await fetch(`${API_BASE_URL}/api/cart`, {
            credentials: 'include'
        });
        
        if (!cartResponse.ok) {
            throw new Error('Failed to fetch cart');
        }
        
        const cartData = await cartResponse.json();
        const currentItem = cartData.items.find(item => {
            const product = item.product || item;
            return (product.id || item.product_id) == productId;
        });
        
        if (!currentItem) {
            showNotification('Item not found in cart', 'error');
            return;
        }
        
        const currentQuantity = currentItem.quantity || 1;
        const newQuantity = currentQuantity + change;
        
        if (newQuantity <= 0) {
            // Remove item if quantity becomes 0 or less
            await removeItemFromDatabase(productId);
            return;
        }
        
        console.log(`🔄 Updating quantity: ${currentQuantity} → ${newQuantity}`);
        
        // Send ABSOLUTE quantity (not change)
        const response = await fetch(`${API_BASE_URL}/api/cart/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
                product_id: parseInt(productId),
                quantity: newQuantity  // ABSOLUTE quantity, not change
            })
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('✅ Quantity updated:', result);
            
            // Reload cart to get updated data
            await loadCartFromDatabase();
            showNotification(`Quantity updated to ${newQuantity}`, 'success');
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to update quantity', 'error');
        }
    } catch (error) {
        console.error('❌ Error updating quantity:', error);
        showNotification('Failed to update quantity', 'error');
    }
}

// Remove item from database
async function removeItemFromDatabase(productId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/cart/items/${productId}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('✅ Item removed:', result);
            
            // Remove from UI with animation
            const cartItem = document.querySelector(`[data-product-id="${productId}"]`);
            if (cartItem) {
                cartItem.style.animation = 'fadeOut 0.3s ease';
                setTimeout(async () => {
                    await loadCartFromDatabase(); // Reload to check if cart is empty
                }, 300);
            }
            
            showNotification('Item removed from cart', 'info');
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to remove item', 'error');
        }
    } catch (error) {
        console.error('❌ Error removing item:', error);
        showNotification('Failed to remove item', 'error');
    }
}

// Update cart summary from database data - FIXED VERSION
function updateCartSummary(cartData) {
    if (!cartData.items || cartData.items.length === 0) {
        document.getElementById('subtotal').textContent = '$0.00';
        document.getElementById('total-items').textContent = '0';
        document.getElementById('shipping').textContent = '$0.00';
        document.getElementById('tax').textContent = '$0.00';
        document.getElementById('total').textContent = '$0.00';
        return;
    }
    
    // FIX: Use cartData.total if available, otherwise calculate
    const subtotal = cartData.total || calculateSubtotal(cartData.items);
    const totalItems = cartData.item_count || calculateTotalItems(cartData.items);
    
    // Calculate shipping (free over $50)
    const shipping = subtotal >= 50 ? 0 : 19.99;
    
    // Calculate tax (8%)
    const tax = subtotal * 0.08;
    
    // Calculate total
    const total = subtotal + shipping + tax;
    
    // Update UI
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('total-items').textContent = totalItems;
    document.getElementById('shipping').textContent = `$${shipping.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
    
    // Update shipping message
    const shippingElement = document.getElementById('shipping');
    if (subtotal >= 50) {
        shippingElement.textContent = 'FREE';
        shippingElement.style.color = '#10b981';
        shippingElement.style.fontWeight = 'bold';
    } else {
        shippingElement.textContent = `$${shipping.toFixed(2)}`;
        shippingElement.style.color = '';
        shippingElement.style.fontWeight = '';
    }
}

// Helper function to calculate subtotal if not provided
function calculateSubtotal(items) {
    return items.reduce((total, item) => {
        const product = item.product || item;
        const price = product.price || 0;
        const quantity = item.quantity || 1;
        return total + (price * quantity);
    }, 0);
}

// Helper function to calculate total items if not provided
function calculateTotalItems(items) {
    return items.reduce((total, item) => {
        return total + (item.quantity || 1);
    }, 0);
}

// Update cart count from database data
function updateCartCount(cartData) {
    const totalItems = cartData.item_count || calculateTotalItems(cartData.items || []);
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

function showEmptyCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    cartItemsContainer.innerHTML = `
        <div class="empty-cart">
            <div class="empty-cart-icon">
                <i class="fas fa-shopping-cart"></i>
            </div>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added any items to your cart yet.</p>
            <a href="products.html" class="btn btn-primary">Start Shopping</a>
        </div>
    `;
    
    // Hide summary when cart is empty
    const cartSummary = document.querySelector('.cart-summary');
    if (cartSummary) {
        cartSummary.style.display = 'none';
    }
}

// ENHANCED CHECKOUT FUNCTION WITH AUTHENTICATION CHECK
async function proceedToCheckout() {
    try {
        console.log('🛒 Starting enhanced checkout process...');
        
        // First get current cart from database
        const cartResponse = await fetch(`${API_BASE_URL}/api/cart`, {
            credentials: 'include'
        });
        
        if (!cartResponse.ok) {
            throw new Error('Failed to load cart');
        }
        
        const cartData = await cartResponse.json();
        console.log('📦 Cart data:', cartData);
        
        if (!cartData.items || cartData.items.length === 0) {
            showNotification('Your cart is empty!', 'error');
            return;
        }

        // Show enhanced checkout modal with authentication check
        await showEnhancedCheckoutModal(cartData);
        
    } catch (error) {
        console.error('❌ Checkout error:', error);
        showNotification('Failed to load cart', 'error');
    }
}

// ENHANCED CHECKOUT MODAL WITH AUTHENTICATION CHECK
async function showEnhancedCheckoutModal(cartData) {
    try {
        // First check if user is already authenticated
        const authResponse = await fetch(`${API_BASE_URL}/api/auth/check`, {
            credentials: 'include'
        });
        
        let isAuthenticated = false;
        let userEmail = '';
        
        if (authResponse.ok) {
            const authData = await authResponse.json();
            isAuthenticated = authData.authenticated;
            if (isAuthenticated) {
                userEmail = authData.user.email;
                console.log('✅ User is already authenticated:', userEmail);
            }
        }
        
        // Generate modal HTML based on authentication status
        const modalHTML = generateCheckoutModalHTML(cartData, isAuthenticated, userEmail);
        
        // Remove existing modal if any
        const existingModal = document.getElementById('checkoutModal');
        if (existingModal) existingModal.remove();
        
        // Add modal to page
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Setup event listeners
        setupCheckoutModalEvents(isAuthenticated);
        
    } catch (error) {
        console.error('❌ Error checking authentication:', error);
        // Fallback: show modal with authentication required
        const modalHTML = generateCheckoutModalHTML(cartData, false, '');
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        setupCheckoutModalEvents(false);
    }
}

// GENERATE MODAL HTML BASED ON AUTHENTICATION STATUS - WITH CORRECTED FIELD ORDER
function generateCheckoutModalHTML(cartData, isAuthenticated, userEmail) {
    const authSection = isAuthenticated ? `
        <!-- User is already authenticated -->
        <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; margin-bottom: 20px; border: 1px solid #bbf7d0;">
            <div style="display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-check-circle" style="color: #16a34a;"></i>
                <div>
                    <strong style="color: #16a34a;">You're signed in!</strong>
                    <div style="font-size: 14px; color: #15803d;">${userEmail}</div>
                </div>
            </div>
        </div>
    ` : `
        <!-- Authentication Section for new users -->
        <div style="margin-bottom: 20px;">
            <h4 style="margin-bottom: 15px; color: #374151;">Account Information</h4>
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #374151;">Email Address *</label>
                <input type="email" id="checkoutEmail" placeholder="" autocomplete="off" style="
                    width: 100%;
                    padding: 12px;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    font-size: 16px;
                " required>
            </div>
            
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #374151;">Password *</label>
                <input type="password" id="checkoutPassword" placeholder="" autocomplete="new-password" style="
                    width: 100%;
                    padding: 12px;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    font-size: 16px;
                " required>
                <p style="font-size: 14px; color: #6b7280; margin-top: 8px;">
                    🔒 New user? We'll create an account for you automatically.
                </p>
            </div>
        </div>
    `;

    return `
        <div class="checkout-modal-overlay" id="checkoutModal" style="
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
            overflow-y: auto;
            padding: 20px 0;
        ">
            <div style="
                background: #fff;
                padding: 30px;
                border-radius: 12px;
                width: 500px;
                max-width: 95%;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            ">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3 style="margin: 0; color: #1f2937;">Complete Your Order</h3>
                    <button id="closeCheckoutModal" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #6b7280;">&times;</button>
                </div>
                
                <!-- Order Summary -->
                <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                    <h4 style="margin: 0 0 10px 0; color: #374151;">Order Summary</h4>
                    <div style="font-size: 14px; color: #6b7280;">
                        ${cartData.items.map(item => {
                            const product = item.product || item;
                            return `
                                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                                    <span>${product.name} x${item.quantity}</span>
                                    <span>$${(product.price * item.quantity).toFixed(2)}</span>
                                </div>
                            `;
                        }).join('')}
                        <hr style="margin: 10px 0; border: none; border-top: 1px solid #e5e7eb;">
                        <div style="display: flex; justify-content: space-between; font-weight: 600;">
                            <span>Total:</span>
                            <span>$${cartData.total?.toFixed(2) || '0.00'}</span>
                        </div>
                    </div>
                </div>
                
                ${authSection}
                
                <!-- Shipping Address Section - CORRECTED ORDER -->
                <div style="margin-bottom: 20px;">
                    <h4 style="margin-bottom: 15px; color: #374151;">Shipping Address</h4>
                    
                    <!-- First Name / Last Name -->
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                        <div>
                            <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #374151;">First Name *</label>
                            <input type="text" id="shippingFirstName" placeholder="" autocomplete="off" style="
                                width: 100%;
                                padding: 12px;
                                border: 2px solid #e5e7eb;
                                border-radius: 8px;
                                font-size: 16px;
                            " required>
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #374151;">Last Name *</label>
                            <input type="text" id="shippingLastName" placeholder="" autocomplete="off" style="
                                width: 100%;
                                padding: 12px;
                                border: 2px solid #e5e7eb;
                                border-radius: 8px;
                                font-size: 16px;
                            " required>
                        </div>
                    </div>
                    
                    <!-- Country (fixed for Ethiopia only) -->
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #374151;">Country *</label>
                        <input type="text" id="shippingCountry" value="Ethiopia" readonly style="
                            width: 100%;
                            padding: 12px;
                            border: 2px solid #e5e7eb;
                            border-radius: 8px;
                            font-size: 16px;
                            background: #f1f5f9;
                            color: #475569;
                        ">
                    </div>
                    
                    <!-- State/Region -->
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #374151;">State/Region *</label>
                        <input type="text" id="shippingState" placeholder="" autocomplete="off" style="
                            width: 100%;
                            padding: 12px;
                            border: 2px solid #e5e7eb;
                            border-radius: 8px;
                            font-size: 16px;
                        " required>
                    </div>
                    
                    <!-- City -->
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #374151;">City *</label>
                        <input type="text" id="shippingCity" placeholder="" autocomplete="off" style="
                            width: 100%;
                            padding: 12px;
                            border: 2px solid #e5e7eb;
                            border-radius: 8px;
                            font-size: 16px;
                        " required>
                    </div>
                    
                    <!-- Address -->
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #374151;">Address *</label>
                        <input type="text" id="shippingAddress" placeholder="" autocomplete="off" style="
                            width: 100%;
                            padding: 12px;
                            border: 2px solid #e5e7eb;
                            border-radius: 8px;
                            font-size: 16px;
                        " required>
                    </div>
                    
                    <!-- Phone Number -->
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #374151;">Phone Number</label>
                        <input type="tel" id="shippingPhone" placeholder="" autocomplete="off" style="
                            width: 100%;
                            padding: 12px;
                            border: 2px solid #e5e7eb;
                            border-radius: 8px;
                            font-size: 16px;
                        ">
                    </div>
                </div>
                
                <!-- Chapa Payment Section -->
                <div style="margin-bottom: 25px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px;">
                    <h4 style="margin-bottom: 8px; color: #374151;">Payment Method</h4>
                    <div style="font-size: 14px; color: #475569; margin-bottom: 10px;">Secure online payment via Chapa.</div>
                    <label style="display:block; font-size: 13px; color:#334155; margin-bottom:6px;">Select payment method</label>
                    <select id="chapaChannel" style="width: 100%; padding: 10px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                        <option value="telebirr">Telebirr</option>
                        <option value="bank_transfer">Bank Transfer</option>
                    </select>
                    <div id="channelDetails" style="margin-top: 10px;">
                        <div id="telebirrFields">
                            <label style="display:block; font-size: 13px; color:#334155; margin-bottom:6px;">Telebirr phone number</label>
                            <input type="tel" id="telebirrPhone" placeholder="Enter phone number" style="width: 100%; padding: 10px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                            <small id="telebirrValidationState" style="display:block; margin-top:6px; color:#64748b;"></small>
                        </div>
                        <div id="bankTransferFields" style="display:none;">
                            <label style="display:block; font-size: 13px; color:#334155; margin-bottom:6px;">Select bank</label>
                            <select id="bankName" style="width: 100%; padding: 10px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; margin-bottom: 8px;">
                                <option value="">Choose bank</option>
                                <option value="awash_bank">Awash Bank</option>
                                <option value="abay_bank">Abay Bank</option>
                                <option value="abyssinia_bank">Bank of Abyssinia</option>
                                <option value="buna_bank">Buna Bank</option>
                                <option value="dashen_bank">Dashen Bank</option>
                                <option value="wegagen_bank">Wegagen Bank</option>
                                <option value="hibret_bank">Hibret Bank</option>
                                <option value="cooperative_bank">Cooperative Bank of Oromia</option>
                                <option value="commercial_bank_of_ethiopia">Commercial Bank of Ethiopia</option>
                            </select>
                            <label style="display:block; font-size: 13px; color:#334155; margin-bottom:6px;">Sample account number</label>
                            <input type="text" id="bankAccountNumber" placeholder="Enter account number" style="width: 100%; padding: 10px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                            <small id="bankValidationState" style="display:block; margin-top:6px; color:#64748b;"></small>
                        </div>
                    </div>
                </div>
                
                <div id="checkoutMessage" style="margin-bottom: 20px; color: #ef4444; font-size: 14px; display: none;"></div>
                
                <button id="confirmCheckout" style="
                    width: 100%;
                    padding: 14px;
                    background: #3b82f6;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: background 0.3s;
                ">
                    <i class="fas fa-wallet"></i> Pay through Chapa
                </button>
                
                <button id="cancelCheckout" style="
                    width: 100%;
                    padding: 10px;
                    background: #f3f4f6;
                    color: #374151;
                    border: none;
                    border-radius: 8px;
                    font-size: 14px;
                    margin-top: 10px;
                    cursor: pointer;
                ">
                    Cancel Order
                </button>
            </div>
        </div>
    `;
}

// SETUP CHECKOUT MODAL EVENTS
function setupCheckoutModalEvents(isAuthenticated) {
    const channelSelect = document.getElementById('chapaChannel');
    if (channelSelect) {
        const syncChannelFields = () => {
            const channel = channelSelect.value;
            const telebirrFields = document.getElementById('telebirrFields');
            const bankFields = document.getElementById('bankTransferFields');
            if (telebirrFields) telebirrFields.style.display = channel === 'telebirr' ? 'block' : 'none';
            if (bankFields) bankFields.style.display = channel === 'bank_transfer' ? 'block' : 'none';
        };
        channelSelect.addEventListener('change', syncChannelFields);
        syncChannelFields();
    }
    const bankNameSelect = document.getElementById('bankName');
    const bankAccountInput = document.getElementById('bankAccountNumber');
    const bankValidationState = document.getElementById('bankValidationState');
    if (bankNameSelect && bankAccountInput && bankValidationState) {
        const updateBankValidationUI = () => {
            const selectedBank = (bankNameSelect.value || '').trim();
            const raw = (bankAccountInput.value || '').trim();
            const rules = getBankAccountRules();
            const selectedRule = rules[selectedBank];

            if (!selectedBank || !raw) {
                bankAccountInput.style.borderColor = '#e5e7eb';
                bankValidationState.textContent = '';
                return;
            }

            const normalized = raw.replace(/\s+/g, '');
            const ok = !!(selectedRule && selectedRule.pattern.test(normalized));
            if (ok) {
                bankAccountInput.style.borderColor = '#16a34a';
                bankValidationState.style.color = '#16a34a';
                bankValidationState.textContent = 'Valid account number';
            } else {
                bankAccountInput.style.borderColor = '#dc2626';
                bankValidationState.style.color = '#dc2626';
                bankValidationState.textContent = selectedRule ? selectedRule.error : 'Select a valid bank';
            }
        };
        bankNameSelect.addEventListener('change', updateBankValidationUI);
        bankAccountInput.addEventListener('input', updateBankValidationUI);
        updateBankValidationUI();
    }
    const telebirrPhoneInput = document.getElementById('telebirrPhone');
    const telebirrValidationState = document.getElementById('telebirrValidationState');
    if (telebirrPhoneInput && telebirrValidationState) {
        const updateTelebirrValidationUI = () => {
            const channel = (document.getElementById('chapaChannel')?.value || '').trim();
            const raw = (telebirrPhoneInput.value || '').trim();
            if (channel !== 'telebirr' || !raw) {
                telebirrPhoneInput.style.borderColor = '#e5e7eb';
                telebirrValidationState.textContent = '';
                return;
            }
            const normalized = raw.replace(/\s+/g, '');
            const ok = /^09\d{8}$/.test(normalized);
            if (ok) {
                telebirrPhoneInput.style.borderColor = '#16a34a';
                telebirrValidationState.style.color = '#16a34a';
                telebirrValidationState.textContent = 'Valid phone number';
            } else {
                telebirrPhoneInput.style.borderColor = '#dc2626';
                telebirrValidationState.style.color = '#dc2626';
                telebirrValidationState.textContent = 'Invalid Telebirr phone number';
            }
        };
        document.getElementById('chapaChannel')?.addEventListener('change', updateTelebirrValidationUI);
        telebirrPhoneInput.addEventListener('input', updateTelebirrValidationUI);
        updateTelebirrValidationUI();
    }

    document.getElementById('confirmCheckout').addEventListener('click', () => processEnhancedOrder(isAuthenticated));
    document.getElementById('cancelCheckout').addEventListener('click', closeCheckoutModal);
    document.getElementById('closeCheckoutModal').addEventListener('click', closeCheckoutModal);
    
    // Close modal when clicking outside
    document.querySelector('.checkout-modal-overlay').addEventListener('click', (e) => {
        if (e.target.classList.contains('checkout-modal-overlay')) {
            closeCheckoutModal();
        }
    });
    
    // Allow Enter key to submit (only if authentication is required)
    if (!isAuthenticated) {
        const passwordInput = document.getElementById('checkoutPassword');
        if (passwordInput) {
            passwordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    processEnhancedOrder(isAuthenticated);
                }
            });
        }
    }
    
    // Focus on first input
    if (!isAuthenticated) {
        document.getElementById('checkoutEmail').focus();
    } else {
        document.getElementById('shippingFirstName').focus();
    }
}

// PROCESS ENHANCED ORDER - HANDLES BOTH AUTHENTICATED AND NEW USERS
async function processEnhancedOrder(isAuthenticated) {
    let email, password;
    
    if (!isAuthenticated) {
        // Collect credentials for new users
        email = document.getElementById('checkoutEmail').value.trim();
        password = document.getElementById('checkoutPassword').value;
        
        if (!email || !password) {
            showCheckoutMessage('Please enter both email and password');
            return;
        }
        if (!isValidEmail(email)) {
            showCheckoutMessage('Please enter a valid email address');
            return;
        }
        
        if (password.length < 3) {
            showCheckoutMessage('Password must be at least 3 characters');
            return;
        }
    }
    
    // Collect shipping address (required for all users)
    const shippingAddress = {
        firstName: document.getElementById('shippingFirstName').value.trim(),
        lastName: document.getElementById('shippingLastName').value.trim(),
        country: document.getElementById('shippingCountry').value,
        state: document.getElementById('shippingState').value.trim(),
        city: document.getElementById('shippingCity').value.trim(),
        address: document.getElementById('shippingAddress').value.trim(),
        phone: document.getElementById('shippingPhone').value.trim()
    };
    const paymentChannel = (document.getElementById('chapaChannel')?.value || 'telebirr').trim();
    const channelDetails = {
        telebirr_phone: (document.getElementById('telebirrPhone')?.value || '').trim(),
        bank_name: (document.getElementById('bankName')?.value || '').trim(),
        account_number: (document.getElementById('bankAccountNumber')?.value || '').trim()
    };
    
    // Validate shipping address
    const addressErrors = validateShippingAddress(shippingAddress);
    if (addressErrors.length > 0) {
        showCheckoutMessage(addressErrors[0]);
        return;
    }
    const channelErrors = validatePaymentChannelDetails(paymentChannel, channelDetails);
    if (channelErrors.length > 0) {
        showCheckoutMessage(channelErrors[0]);
        return;
    }
    
    // Show loading state
    const confirmBtn = document.getElementById('confirmCheckout');
    const originalText = confirmBtn.innerHTML;
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Initializing Chapa...';
    confirmBtn.disabled = true;
    hideCheckoutMessage();
    
    try {
        console.log('📦 Processing enhanced order. Authenticated:', isAuthenticated);
        
        // Prepare request data
        const requestData = {
            shippingAddress: shippingAddress,
            paymentChannel: paymentChannel,
            paymentChannelDetails: channelDetails
        };
        
        // Add credentials for guest users
        if (!isAuthenticated) {
            requestData.email = email;
            requestData.password = password;
        }
        
        const response = await fetch(`${API_BASE_URL}/api/enhanced-order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify(requestData)
        });
        
        const result = await response.json();
        console.log('📦 Enhanced order response:', result);
        
        if (response.ok) {
            if (result.checkout_url) {
                showNotification(`Redirecting to Chapa (${paymentChannel})...`, 'success');
                window.location.href = result.checkout_url;
                return;
            }
            throw new Error('Chapa checkout URL missing from server response.');
            
        } else {
            // Order failed - provide detailed error message
            let errorMessage = result.error || 'Order failed. Please try again.';
            
            // Check for specific error types and provide helpful guidance
            if (errorMessage.includes('verify your email')) {
                errorMessage = '📧 ' + errorMessage + '\n\nCheck your inbox and spam folder for the verification email.';
            } else if (errorMessage.includes('Cart is empty')) {
                errorMessage = '🛒 Your cart is empty. Please add items before checking out.';
            } else if (errorMessage.includes('Invalid email')) {
                errorMessage = '✉️ ' + errorMessage;
            } else if (errorMessage.includes('already has an account')) {
                errorMessage = '🔒 ' + errorMessage + '\n\nTip: open login.html, sign in, then checkout again.';
            } else if (errorMessage.includes('password')) {
                errorMessage = '🔒 ' + errorMessage;
            }
            
            throw new Error(errorMessage);
        }
        
    } catch (error) {
        console.error('❌ Enhanced order error:', error);
        
        // Show detailed error message
        let displayMessage = error.message || 'Failed to process order. Please try again.';
        
        // Add troubleshooting tips for common errors
        if (displayMessage.includes('fetch')) {
            displayMessage = '🔌 Cannot connect to server. Please ensure the backend is running:\ncd backend && python app.py';
        } else if (displayMessage.includes('Network')) {
            displayMessage = '🌐 Network error. Please check your internet connection and try again.';
        }
        
        showCheckoutMessage(displayMessage);
        
        // Also show as notification for visibility
        showNotification(displayMessage.split('\n')[0], 'error');
        
        // Reset button
        confirmBtn.innerHTML = originalText;
        confirmBtn.disabled = false;
    }
}

// VALIDATE SHIPPING ADDRESS
function validateShippingAddress(address) {
    const errors = [];
    
    if (!address.firstName) errors.push('First name is required');
    if (!address.lastName) errors.push('Last name is required');
    if (!address.country) errors.push('Country is required');
    if (!address.state) errors.push('State/Region is required');
    if (!address.city) errors.push('City is required');
    if (!address.address) errors.push('Address is required');
    
    return errors;
}

function validatePaymentChannelDetails(channel, details) {
    const errors = [];
    if (channel === 'telebirr') {
        const p = (details.telebirr_phone || '').replace(/\s+/g, '');
        if (!p) errors.push('Telebirr phone number is required');
        else if (!/^09\d{8}$/.test(p)) errors.push('Enter a valid Telebirr phone number');
    }
    if (channel === 'bank_transfer') {
        if (!details.bank_name) errors.push('Please choose a bank for bank transfer');
        if (!details.account_number) {
            errors.push('Account number is required for bank transfer');
        } else {
            const rules = getBankAccountRules();
            const selectedRule = rules[details.bank_name];
            const normalized = String(details.account_number).replace(/\s+/g, '');
            if (!selectedRule) {
                errors.push('Invalid bank selected');
            } else if (!selectedRule.pattern.test(normalized)) {
                errors.push(selectedRule.error);
            }
        }
    }
    return errors;
}

function getBankAccountRules() {
    return {
        awash_bank: {
            pattern: /^\d{13}$/,
            hint: 'Awash Bank: 13 digits',
            error: 'Awash Bank account number must be exactly 13 digits.'
        },
        abay_bank: {
            pattern: /^\d{14}$/,
            hint: 'Abay Bank: 14 digits',
            error: 'Abay Bank account number must be exactly 14 digits.'
        },
        abyssinia_bank: {
            pattern: /^\d{9}$/,
            hint: 'Bank of Abyssinia: 9 digits',
            error: 'Bank of Abyssinia account number must be exactly 9 digits.'
        },
        buna_bank: {
            pattern: /^\d{13}$/,
            hint: 'Buna Bank: 13 digits',
            error: 'Buna Bank account number must be exactly 13 digits.'
        },
        dashen_bank: {
            pattern: /^\d{13}$/,
            hint: 'Dashen Bank: 13 digits',
            error: 'Dashen Bank account number must be exactly 13 digits.'
        },
        wegagen_bank: {
            pattern: /^\d{13}$/,
            hint: 'Wegagen Bank: 13 digits',
            error: 'Wegagen Bank account number must be exactly 13 digits.'
        },
        hibret_bank: {
            pattern: /^\d{13}$/,
            hint: 'Hibret Bank: 13 digits',
            error: 'Hibret Bank account number must be exactly 13 digits.'
        },
        cooperative_bank: {
            pattern: /^\d{13}$/,
            hint: 'Cooperative Bank of Oromia: 13 digits',
            error: 'Cooperative Bank account number must be exactly 13 digits.'
        },
        commercial_bank_of_ethiopia: {
            pattern: /^(1000\d{9}|10000\d{8})$/,
            error: 'Commercial Bank of Ethiopia account number must be 13 digits and start with 1000 or 10000.'
        }
    };
}

// HELPER FUNCTIONS FOR CHECKOUT MESSAGES
function showCheckoutMessage(message) {
    const messageElement = document.getElementById('checkoutMessage');
    messageElement.textContent = message;
    messageElement.style.display = 'block';
}

function hideCheckoutMessage() {
    const messageElement = document.getElementById('checkoutMessage');
    messageElement.style.display = 'none';
}

// Helper function to validate email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Close checkout modal
function closeCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    if (modal) modal.remove();
}

// Clear cart display after successful order
function clearCartDisplay() {
    const cartItemsContainer = document.getElementById('cart-items');
    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">
                    <i class="fas fa-check-circle" style="color: #10b981; font-size: 4rem;"></i>
                </div>
                <h3 style="color: #10b981;">Order Placed Successfully!</h3>
                <p>Your order has been confirmed and will be shipped soon.</p>
                <p style="font-weight: 600; margin: 10px 0;">Thank you for your purchase! 🎉</p>
                <a href="products.html" class="btn btn-primary">Continue Shopping</a>
            </div>
        `;
    }
    
    // Update cart count to 0
    document.querySelectorAll('.cart-count').forEach(element => {
        element.textContent = '0';
    });
    
    // Hide summary or update it
    const cartSummary = document.querySelector('.cart-summary');
    if (cartSummary) {
        cartSummary.innerHTML = `
            <h3 class="summary-title">Order Complete</h3>
            <div class="summary-row">
                <span>Status:</span>
                <span style="color: #10b981; font-weight: 600;">Confirmed ✓</span>
            </div>
            <div class="summary-row">
                <span>You will receive:</span>
                <span style="color: #1d4ed8; font-weight: 600;">Order confirmation email</span>
            </div>
        `;
    }
}

// ADD TO CART FUNCTION - For products page
async function addToCart(productId, productName, price, quantity = 1) {
    try {
        console.log(`🛒 Adding to cart from products page: ${productName} (ID: ${productId})`);
        
        const response = await fetch(`${API_BASE_URL}/api/cart/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
                product_id: parseInt(productId),
                quantity: parseInt(quantity)
            })
        });

        console.log('📨 Add to cart response status:', response.status);
        
        const result = await response.json();
        console.log('📨 Add to cart response data:', result);

        if (response.ok) {
            console.log('✅ Successfully added to cart from products page');
            
            // Update cart count on all pages
            await updateCartCountGlobal();
            
            showNotification(`✅ ${productName} added to cart!`, 'success');
            return true;
        } else {
            console.error('❌ Add to cart error response:', result);
            showNotification(`❌ ${result.error || 'Failed to add to cart'}`, 'error');
            return false;
        }
        
    } catch (error) {
        console.error('❌ Network error adding to cart:', error);
        showNotification('❌ Network error. Please check if backend is running.', 'error');
        return false;
    }
}

// Global cart count update for all pages
async function updateCartCountGlobal() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/cart`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const cartData = await response.json();
            const totalItems = cartData.item_count || calculateTotalItems(cartData.items || []);
            
            // Update all cart count elements across the site
            document.querySelectorAll('.cart-count').forEach(element => {
                element.textContent = totalItems;
            });
        }
    } catch (error) {
        console.error('Error updating global cart count:', error);
    }
}

// Notification system
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    // Add styles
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
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        transform: translateX(400px);
        transition: transform 0.3s ease-out;
        font-weight: 500;
    `;
    
    // Set background color based on type
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        info: '#3b82f6',
        warning: '#f59e0b'
    };
    notification.style.backgroundColor = colors[type] || colors.info;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Close button functionality
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Auto remove after 7 seconds (longer for order success visibility)
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => notification.remove(), 300);
        }
    }, 7000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { 
            opacity: 1; 
            transform: translateX(0);
        }
        to { 
            opacity: 0; 
            transform: translateX(-20px);
        }
    }
    
    @keyframes slideIn {
        from { 
            opacity: 0; 
            transform: translateY(-20px);
        }
        to { 
            opacity: 1; 
            transform: translateY(0);
        }
    }
    
    .cart-item {
        animation: slideIn 0.3s ease;
    }
    
    .empty-cart {
        text-align: center;
        padding: 60px 20px;
        color: #666;
    }
    
    .empty-cart-icon {
        font-size: 4rem;
        color: #ddd;
        margin-bottom: 20px;
    }
    
    .empty-cart h3 {
        margin-bottom: 10px;
        color: #333;
    }
    
    .empty-cart p {
        margin-bottom: 30px;
        color: #666;
    }
    
    /* Enhanced Modal Styles */
    .checkout-modal-overlay {
        backdrop-filter: blur(5px);
    }
    
    .checkout-modal-overlay input:focus {
        outline: none;
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
    
    .checkout-modal-overlay button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
    
    /* Success state for empty cart */
    .empty-cart .fa-check-circle {
        color: #10b981;
        font-size: 4rem;
    }
    
    .empty-cart h3 {
        color: #10b981;
    }
`;
document.head.appendChild(style);

// Make addToCart function available globally for products page
window.addToCart = addToCart;
window.updateCartCountGlobal = updateCartCountGlobal;

console.log('🛒 cart.js loaded successfully - Enhanced version with authentication-aware checkout');

