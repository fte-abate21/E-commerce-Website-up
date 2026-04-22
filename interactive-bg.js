// Interactive Background JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Mouse follower functionality
    const mouseFollower = document.querySelector('.mouse-follower');
    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    // Track mouse movement
    document.addEventListener('mousemove', function(e) {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Smooth mouse follower animation
    function animateFollower() {
        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;
        
        if (mouseFollower) {
            mouseFollower.style.left = followerX + 'px';
            mouseFollower.style.top = followerY + 'px';
        }
        
        requestAnimationFrame(animateFollower);
    }
    animateFollower();

    // Interactive particle system
    function createInteractiveParticles() {
        const hero = document.querySelector('.hero');
        if (!hero) return;

        // Create additional dynamic particles
        for (let i = 0; i < 5; i++) {
            const particle = document.createElement('div');
            particle.className = 'dynamic-particle';
            particle.style.cssText = `
                position: absolute;
                width: 6px;
                height: 6px;
                background: rgba(56, 189, 248, 0.6);
                border-radius: 50%;
                pointer-events: none;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: dynamicFloat ${8 + Math.random() * 4}s infinite ease-in-out;
                animation-delay: ${Math.random() * 2}s;
            `;
            hero.appendChild(particle);
        }
    }

    // Add CSS for dynamic particles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes dynamicFloat {
            0%, 100% { 
                transform: translateY(0) translateX(0) scale(1);
                opacity: 0.6;
            }
            25% { 
                transform: translateY(-20px) translateX(10px) scale(1.2);
                opacity: 0.8;
            }
            50% { 
                transform: translateY(-10px) translateX(-15px) scale(0.8);
                opacity: 0.4;
            }
            75% { 
                transform: translateY(-30px) translateX(5px) scale(1.1);
                opacity: 0.7;
            }
        }
    `;
    document.head.appendChild(style);

    // Initialize interactive elements
    createInteractiveParticles();

    // Parallax scrolling effect
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        const shapes = document.querySelectorAll('.shape');
        const particles = document.querySelectorAll('.particle');

        if (hero) {
            hero.style.transform = `translateY(${scrolled * 0.5}px)`;
        }

        // Parallax effect for shapes
        shapes.forEach((shape, index) => {
            const speed = 0.3 + (index * 0.1);
            shape.style.transform = `translateY(${scrolled * speed}px)`;
        });

        // Parallax effect for particles
        particles.forEach((particle, index) => {
            const speed = 0.2 + (index * 0.05);
            particle.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });

    // Interactive hover effects for floating icons
    const floatingIcons = document.querySelectorAll('.floating-icons i');
    floatingIcons.forEach(icon => {
        icon.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.5) rotate(360deg)';
            this.style.color = '#38bdf8';
            this.style.textShadow = '0 0 20px rgba(56, 189, 248, 0.8)';
        });

        icon.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0deg)';
            this.style.color = 'rgba(255, 255, 255, 0.3)';
            this.style.textShadow = 'none';
        });
    });

    // Dynamic background color changes based on time
    function updateBackgroundByTime() {
        const hero = document.querySelector('.hero');
        if (!hero) return;

        const hour = new Date().getHours();
        let colorScheme;

        if (hour >= 6 && hour < 12) {
            // Morning - warm colors
            colorScheme = 'linear-gradient(-45deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3)';
        } else if (hour >= 12 && hour < 18) {
            // Afternoon - bright colors
            colorScheme = 'linear-gradient(-45deg, #1d4ed8, #0f172a, #2563eb, #1e40af)';
        } else if (hour >= 18 && hour < 22) {
            // Evening - sunset colors
            colorScheme = 'linear-gradient(-45deg, #ff9a56, #ff6b6b, #c44569, #f8b500)';
        } else {
            // Night - cool colors
            colorScheme = 'linear-gradient(-45deg, #2c3e50, #34495e, #3498db, #2980b9)';
        }

        hero.style.background = colorScheme;
    }

    // Update background on page load and every hour
    updateBackgroundByTime();
    setInterval(updateBackgroundByTime, 3600000); // Update every hour

    // Interactive click effects
    document.addEventListener('click', function(e) {
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: fixed;
            width: 20px;
            height: 20px;
            background: rgba(56, 189, 248, 0.6);
            border-radius: 50%;
            pointer-events: none;
            z-index: 10000;
            left: ${e.clientX - 10}px;
            top: ${e.clientY - 10}px;
            animation: rippleEffect 0.6s ease-out forwards;
        `;

        document.body.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    });

    // Add ripple effect CSS
    const rippleStyle = document.createElement('style');
    rippleStyle.textContent = `
        @keyframes rippleEffect {
            0% {
                transform: scale(0);
                opacity: 1;
            }
            100% {
                transform: scale(20);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(rippleStyle);

    // Performance optimization - reduce animations on mobile
    if (window.innerWidth < 768) {
        const particles = document.querySelectorAll('.particle, .dynamic-particle');
        particles.forEach(particle => {
            particle.style.animationDuration = '20s';
        });
    }
});
