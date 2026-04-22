// contact.js - Contact page specific functionality - FIXED DUPLICATE SUBMISSION

document.addEventListener('DOMContentLoaded', function() {
    console.log('📞 Contact page initialized');
    
    // Initialize FAQ accordion functionality
    initFaqAccordion();

    // Initialize contact form submission
    initContactForm();
});

/**
 * Initializes FAQ accordion functionality.
 * Toggles the 'active' class on FAQ items to show/hide answers.
 */
function initFaqAccordion() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const faqItem = question.parentElement;
            const isActive = faqItem.classList.contains('active');
            
            // Close all other FAQ items
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // Toggle current item
            if (!isActive) {
                faqItem.classList.add('active');
            }
        });
    });
    
    console.log(`✅ FAQ accordion initialized with ${faqQuestions.length} questions`);
}

// API configuration
const CONTACT_API_BASE_URL = 'http://localhost:5001/api';

/**
 * Helper function to submit contact form data to backend
 */
async function submitContactForm(formData) {
    try {
        console.log('📨 Submitting contact form data:', formData);
        
        const response = await fetch(`${CONTACT_API_BASE_URL}/contact`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify(formData)
        });

        console.log('📨 API Response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('✅ Contact form submitted successfully:', result);
        return result;

    } catch (error) {
        console.error('❌ Contact form submission error:', error);
        throw error;
    }
}

/**
 * Validates contact form inputs
 */
function validateContactForm(name, email, message) {
    const errors = [];

    if (!name || name.trim().length < 2) {
        errors.push('Name must be at least 2 characters long');
    }

    if (!email) {
        errors.push('Email is required');
    } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            errors.push('Please enter a valid email address');
        }
    }

    if (!message || message.trim().length < 10) {
        errors.push('Message must be at least 10 characters long');
    }

    return errors;
}

/**
 * Shows form validation errors
 */
function showFormErrors(errors) {
    // Clear previous errors
    const existingErrors = document.querySelectorAll('.form-error');
    existingErrors.forEach(error => error.remove());

    // Add new errors
    errors.forEach(error => {
        const errorElement = document.createElement('div');
        errorElement.className = 'form-error';
        errorElement.style.cssText = `
            color: #dc2626;
            font-size: 14px;
            margin-top: 5px;
            padding: 8px 12px;
            background: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 4px;
        `;
        errorElement.textContent = error;
        
        // Insert after the form
        const contactForm = document.getElementById('contactForm');
        contactForm.parentNode.insertBefore(errorElement, contactForm.nextSibling);
    });
}

/**
 * Updates form UI during submission
 */
function setFormSubmitting(isSubmitting) {
    const submitButton = document.querySelector('#contactForm button[type="submit"]');
    const originalText = submitButton.innerHTML;
    
    if (isSubmitting) {
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitButton.disabled = true;
        submitButton.style.opacity = '0.7';
        submitButton.style.cursor = 'not-allowed';
    } else {
        submitButton.innerHTML = originalText.replace('<i class="fas fa-spinner fa-spin"></i> Sending...', 'Send Message');
        submitButton.disabled = false;
        submitButton.style.opacity = '1';
        submitButton.style.cursor = 'pointer';
    }
}

/**
 * Shows success message in form
 */
function showFormSuccess() {
    const successElement = document.getElementById('formSuccess');
    if (successElement) {
        successElement.style.display = 'block';
        successElement.setAttribute('aria-hidden', 'false');
        
        // Add some styles if not already present
        successElement.style.cssText = `
            display: block;
            color: #059669;
            background: #ecfdf5;
            border: 1px solid #a7f3d0;
            padding: 12px 16px;
            border-radius: 8px;
            margin-top: 16px;
            font-weight: 500;
        `;
        
        setTimeout(() => {
            successElement.style.display = 'none';
            successElement.setAttribute('aria-hidden', 'true');
        }, 5000);
    }
}

// Track submission state to prevent duplicates
let isCurrentlySubmitting = false;

/**
 * Initializes contact form submission handling with duplicate prevention
 */
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (!contactForm) {
        console.warn('⚠️ Contact form not found');
        return;
    }

    console.log('✅ Initializing contact form...');

    // Remove any existing event listeners to prevent duplicates
    const newForm = contactForm.cloneNode(true);
    contactForm.parentNode.replaceChild(newForm, contactForm);

    // Get the fresh form element
    const freshForm = document.getElementById('contactForm');

    freshForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        e.stopPropagation();

        console.log('🔄 Form submit event triggered');

        // Prevent multiple simultaneous submissions
        if (isCurrentlySubmitting) {
            console.log('⚠️ Form submission already in progress, ignoring duplicate');
            return;
        }

        isCurrentlySubmitting = true;

        // Get form values
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const message = document.getElementById('message').value.trim();

        console.log('📝 Form data:', { name, email, subject, message });

        // Clear previous errors
        const existingErrors = document.querySelectorAll('.form-error');
        existingErrors.forEach(error => error.remove());

        // Validate form
        const validationErrors = validateContactForm(name, email, message);
        if (validationErrors.length > 0) {
            console.warn('❌ Form validation errors:', validationErrors);
            showFormErrors(validationErrors);
            isCurrentlySubmitting = false;
            return;
        }

        try {
            // Update UI to show submission in progress
            setFormSubmitting(true);

            if (typeof showNotification === 'function') {
                showNotification('Sending your message...', 'info');
            }

            // Submit to backend
            await submitContactForm({ 
                name, 
                email, 
                subject: subject || 'General Inquiry', 
                message 
            });

            // Success handling
            console.log('✅ Contact form submitted successfully');
            
            if (typeof showNotification === 'function') {
                showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
            }

            // Show success message in form
            showFormSuccess();

            // Reset form
            freshForm.reset();

            // Hide success message after delay
            setTimeout(() => {
                const successElement = document.getElementById('formSuccess');
                if (successElement) {
                    successElement.style.display = 'none';
                }
            }, 5000);

        } catch (error) {
            console.error('❌ Form submission failed:', error);
            
            if (typeof showNotification === 'function') {
                showNotification(
                    error.message || 'Failed to send message. Please try again.', 
                    'error'
                );
            }

            // Show specific error in form
            showFormErrors([error.message || 'Failed to send message. Please try again.']);

        } finally {
            // Always reset submission state
            setFormSubmitting(false);
            isCurrentlySubmitting = false;
            console.log('🔄 Form submission state reset');
        }
    });

    console.log('✅ Contact form initialized with duplicate submission prevention');
}

/**
 * Enhanced notification system for contact page
 */
if (typeof showNotification === 'undefined') {
    window.showNotification = function(message, type = 'info') {
        console.log(`📢 ${type.toUpperCase()}: ${message}`);
        
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.contact-notification');
        existingNotifications.forEach(notification => notification.remove());

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `contact-notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 0;
            border-radius: 8px;
            color: white;
            z-index: 10000;
            min-width: 300px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            transform: translateX(400px);
            transition: transform 0.3s ease-out;
            font-weight: 500;
            overflow: hidden;
        `;

        const notificationContent = notification.querySelector('.notification-content');
        notificationContent.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 15px 20px;
        `;

        const closeButton = notification.querySelector('.notification-close');
        closeButton.style.cssText = `
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            padding: 4px;
            margin-left: 10px;
            opacity: 0.8;
            transition: opacity 0.2s;
        `;

        closeButton.addEventListener('mouseenter', () => {
            closeButton.style.opacity = '1';
        });

        closeButton.addEventListener('mouseleave', () => {
            closeButton.style.opacity = '0.8';
        });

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

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.transform = 'translateX(400px)';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }
        }, 5000);
    };
}

/**
 * Additional utility functions for contact page
 */

// Auto-resize textarea
function initAutoResizeTextarea() {
    const textarea = document.getElementById('message');
    if (textarea) {
        textarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
        });
    }
}

// Initialize character counter for message
function initCharacterCounter() {
    const textarea = document.getElementById('message');
    const formGroup = textarea?.closest('.form-group');
    
    if (textarea && formGroup) {
        // Create counter element
        const counter = document.createElement('div');
        counter.className = 'character-counter';
        counter.style.cssText = `
            text-align: right;
            font-size: 12px;
            color: #6b7280;
            margin-top: 4px;
        `;
        
        formGroup.appendChild(counter);
        
        // Update counter on input
        textarea.addEventListener('input', function() {
            const length = this.value.length;
            counter.textContent = `${length} characters`;
            
            if (length < 10) {
                counter.style.color = '#ef4444';
            } else if (length < 50) {
                counter.style.color = '#f59e0b';
            } else {
                counter.style.color = '#10b981';
            }
        });
        
        // Initial update
        textarea.dispatchEvent(new Event('input'));
    }
}

// Initialize additional features when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initAutoResizeTextarea();
    initCharacterCounter();
});

console.log('📞 contact.js loaded successfully with duplicate submission protection');