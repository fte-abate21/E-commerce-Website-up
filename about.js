// about.js - About page specific functionality

document.addEventListener('DOMContentLoaded', function() {
    // Initialize team member hover effects
    initTeamHoverEffects();
    
    // Initialize stats animation
    initStatsAnimation();
    
    // Initialize social media functionality
    initSocialMediaLinks();
});

/**
 * Initializes hover effects for team member cards.
 * Controls the visibility and transformation of social links on hover.
 */
function initTeamHoverEffects() {
    const teamMembers = document.querySelectorAll('.team-member');
    
    teamMembers.forEach(member => {
        member.addEventListener('mouseenter', function() {
            const socialLinks = this.querySelector('.team-social');
            if (socialLinks) {
                // Apply styles directly or toggle a class that has these styles defined in CSS
                socialLinks.style.opacity = '1';
                socialLinks.style.transform = 'translateY(0)';
            }
        });
        
        member.addEventListener('mouseleave', function() {
            const socialLinks = this.querySelector('.team-social');
            if (socialLinks) {
                // Apply styles directly or toggle a class that has these styles defined in CSS
                socialLinks.style.opacity = '0';
                socialLinks.style.transform = 'translateY(10px)';
            }
        });
    });
}

/**
 * Initializes the animation for numerical statistics.
 * The animation triggers when the stats section scrolls into view.
 */
function initStatsAnimation() {
    const statValues = document.querySelectorAll('.stat-value');
    const statsSection = document.querySelector('.stats-section');
    
    if (statValues.length > 0 && statsSection) {
        let animated = false; // Flag to ensure animation runs only once
        
        /**
         * Checks if an element is currently within the viewport.
         * @param {HTMLElement} element - The DOM element to check.
         * @returns {boolean} - True if the element is in viewport, false otherwise.
         */
        function isInViewport(element) {
            const rect = element.getBoundingClientRect();
            // Check if any part of the element is visible
            return (
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
                rect.right <= (window.innerWidth || document.documentElement.clientWidth)
            );
        }
        
        /**
         * Animates the numerical values of the statistics.
         * Counts up from 0 to the target value.
         */
        function animateStats() {
            if (!animated && isInViewport(statsSection)) {
                animated = true; // Set flag to true to prevent re-animation
                
                statValues.forEach(stat => {
                    // Extract the target number from the text content (e.g., "500K+" becomes 500000)
                    const textContent = stat.textContent;
                    let target = 0;
                    if (textContent.includes('K+')) {
                        target = parseInt(textContent.replace('K+', '')) * 1000;
                    } else if (textContent.includes('+')) {
                        target = parseInt(textContent.replace('+', ''));
                    } else {
                        target = parseInt(textContent);
                    }
                    
                    let current = 0;
                    const duration = 2000; // 2 seconds animation duration
                    const frameRate = 60; // frames per second
                    const totalFrames = (duration / 1000) * frameRate;
                    const increment = target / totalFrames; // Value to add per frame
                    
                    let frame = 0;
                    const timer = setInterval(() => {
                        current += increment;
                        frame++;

                        if (frame >= totalFrames) {
                            stat.textContent = textContent; // Set final text to original (e.g., "500K+")
                            clearInterval(timer);
                        } else {
                            // Display the animated number, adding 'K+' back if it was present
                            let displayValue = Math.floor(current);
                            if (textContent.includes('K+')) {
                                stat.textContent = `${Math.floor(displayValue / 1000)}K+`;
                            } else if (textContent.includes('+')) {
                                stat.textContent = `${displayValue}+`;
                            } else {
                                stat.textContent = displayValue.toString();
                            }
                        }
                    }, 1000 / frameRate); // Interval based on frame rate
                });
            }
        }
        
        // Trigger animation on load and scroll
        animateStats();
        window.addEventListener('scroll', animateStats);
    }
}

/**
 * Initializes enhanced social media functionality for team members.
 * Adds click tracking, hover effects, and user feedback.
 */
function initSocialMediaLinks() {
    const socialLinks = document.querySelectorAll('.team-social a');
    
    socialLinks.forEach(link => {
        // Add click tracking and feedback
        link.addEventListener('click', function(e) {
            const platform = this.querySelector('i').className;
            const teamMember = this.closest('.team-member').querySelector('h3').textContent;
            
            // Track which social platform was clicked
            console.log(`${teamMember} - ${platform} clicked`);
            
            // Add visual feedback
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
            
            // Show notification for email links
            if (platform.includes('envelope')) {
                e.preventDefault();
                showSocialNotification(`Opening email client to contact ${teamMember}...`, 'info');
                
                // Open email client after a short delay
                setTimeout(() => {
                    window.location.href = this.href;
                }, 1000);
            } else {
                // Show notification for social media links
                const platformName = platform.includes('linkedin') ? 'LinkedIn' : 'Twitter';
                showSocialNotification(`Opening ${platformName} profile for ${teamMember}...`, 'info');
            }
        });
        
        // Enhanced hover effects
        link.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1)';
            this.style.transition = 'all 0.3s ease';
            
            // Add glow effect
            const platform = this.querySelector('i').className;
            if (platform.includes('linkedin')) {
                this.style.boxShadow = '0 0 15px rgba(0, 119, 181, 0.5)';
            } else if (platform.includes('twitter')) {
                this.style.boxShadow = '0 0 15px rgba(29, 161, 242, 0.5)';
            } else if (platform.includes('envelope')) {
                this.style.boxShadow = '0 0 15px rgba(52, 152, 219, 0.5)';
            }
        });
        
        link.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
            this.style.boxShadow = 'none';
        });
    });
}

/**
 * Shows a notification for social media interactions.
 * @param {string} message - The notification message.
 * @param {string} type - The notification type (success, error, info, warning).
 */
function showSocialNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `social-notification social-notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-info-circle"></i>
            <span>${message}</span>
        </div>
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
        max-width: 400px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        transform: translateX(400px);
        transition: transform 0.3s ease-out;
        font-weight: 500;
        font-family: 'Inter', sans-serif;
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
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
}
