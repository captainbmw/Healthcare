/**
 * home.js - Interactive functionality for MediCare+ Healthcare Homepage
 * Provides smooth scrolling, mobile menu, dynamic stats counter, and UI interactions.
 */

// ========================
// Wait for DOM to be fully loaded
// ========================
document.addEventListener('DOMContentLoaded', function() {
    'use strict';

    // ========================
    // Mobile Navigation Toggle
    // ========================
    const createMobileMenu = () => {
        const navbar = document.querySelector('.navbar');
        const navLinks = document.querySelector('.nav-links');
        
        // Only add mobile button if it doesn't already exist
        if (document.querySelector('.mobile-menu-btn')) return;
        
        // Create mobile menu button
        const mobileBtn = document.createElement('button');
        mobileBtn.className = 'mobile-menu-btn';
        mobileBtn.setAttribute('aria-label', 'Toggle navigation menu');
        mobileBtn.setAttribute('aria-expanded', 'false');
        mobileBtn.innerHTML = '<i class="fas fa-bars"></i>';
        
        // Insert button at the end of navbar (before nav-links)
        navbar.insertBefore(mobileBtn, navLinks);
        
        // Add CSS for mobile menu dynamically
        const style = document.createElement('style');
        style.textContent = `
            .mobile-menu-btn {
                display: none;
                background: transparent;
                border: 2px solid var(--primary-light);
                color: var(--primary);
                font-size: 1.8rem;
                padding: 8px 16px;
                border-radius: 40px;
                cursor: pointer;
                transition: all 0.2s;
                margin-left: auto;
            }
            .mobile-menu-btn:hover {
                background: var(--primary-light);
            }
            @media (max-width: 800px) {
                .mobile-menu-btn {
                    display: block;
                }
                .nav-links {
                    display: none;
                    width: 100%;
                    flex-direction: column;
                    gap: 16px;
                    padding: 20px 0;
                    border-top: 2px solid var(--primary-light);
                    margin-top: 16px;
                }
                .nav-links.show {
                    display: flex;
                }
                .navbar {
                    flex-wrap: wrap;
                }
            }
        `;
        document.head.appendChild(style);
        
        // Toggle menu on button click
        mobileBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            const expanded = this.getAttribute('aria-expanded') === 'true' ? false : true;
            this.setAttribute('aria-expanded', expanded);
            navLinks.classList.toggle('show');
            
            // Change icon based on state
            const icon = this.querySelector('i');
            if (icon) {
                icon.className = expanded ? 'fas fa-times' : 'fas fa-bars';
            }
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(event) {
            if (!navbar.contains(event.target) && navLinks.classList.contains('show')) {
                navLinks.classList.remove('show');
                mobileBtn.setAttribute('aria-expanded', 'false');
                mobileBtn.querySelector('i').className = 'fas fa-bars';
            }
        });
        
        // Close menu when window resizes beyond mobile breakpoint
        window.addEventListener('resize', function() {
            if (window.innerWidth > 800 && navLinks.classList.contains('show')) {
                navLinks.classList.remove('show');
                mobileBtn.setAttribute('aria-expanded', 'false');
                if (mobileBtn.querySelector('i')) {
                    mobileBtn.querySelector('i').className = 'fas fa-bars';
                }
            }
        });
    };

    // ========================
    // Smooth Scrolling for Anchor Links
    // ========================
    const setupSmoothScroll = () => {
        const links = document.querySelectorAll('a[href^="#"]:not([href="#"])');
        
        links.forEach(link => {
            link.addEventListener('click', function(e) {
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    
                    // Close mobile menu if open
                    const mobileBtn = document.querySelector('.mobile-menu-btn');
                    const navLinks = document.querySelector('.nav-links');
                    if (mobileBtn && navLinks.classList.contains('show')) {
                        navLinks.classList.remove('show');
                        mobileBtn.setAttribute('aria-expanded', 'false');
                        mobileBtn.querySelector('i').className = 'fas fa-bars';
                    }
                    
                    // Smooth scroll to element
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    
                    // Update URL without jumping
                    history.pushState(null, null, targetId);
                }
            });
        });
    };

    // ========================
    // Dynamic Stat Counter Animation
    // ========================
    const animateStats = () => {
        const statNumbers = document.querySelectorAll('.stat-number');
        if (!statNumbers.length) return;
        
        // Store original values and parsed numbers
        const stats = [];
        statNumbers.forEach(stat => {
            const text = stat.innerText;
            // Extract numeric value (remove +, K, etc)
            const num = parseFloat(text.replace(/[^0-9.]/g, ''));
            if (!isNaN(num)) {
                stats.push({
                    element: stat,
                    original: text,
                    target: num,
                    suffix: text.includes('+') ? '+' : text.includes('K') ? 'K' : '',
                    current: 0,
                    animated: false
                });
            }
        });
        
        if (!stats.length) return;
        
        // Intersection Observer to trigger animation when stats come into view
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const statItem = stats.find(s => s.element === entry.target);
                    if (statItem && !statItem.animated) {
                        statItem.animated = true;
                        animateStatValue(statItem);
                    }
                }
            });
        }, { threshold: 0.5 });
        
        stats.forEach(stat => observer.observe(stat.element));
        
        // Animation function
        function animateStatValue(stat) {
            const duration = 1500; // ms
            const startTime = performance.now();
            const startValue = 0;
            
            function update(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Easing function for smooth deceleration
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const currentValue = Math.floor(startValue + (stat.target - startValue) * easeOut);
                
                // Format display with suffix
                let displayValue;
                if (stat.suffix === 'K' && currentValue >= 1000) {
                    displayValue = (currentValue / 1000).toFixed(1) + 'K';
                } else {
                    displayValue = currentValue + (stat.suffix === '+' ? '+' : '');
                }
                
                stat.element.innerText = displayValue;
                
                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    // Ensure final value is exactly the target
                    stat.element.innerText = stat.original;
                }
            }
            
            requestAnimationFrame(update);
        }
    };

    // ========================
    // Active Navigation Link Highlight
    // ========================
    const setActiveNavLink = () => {
        const sections = document.querySelectorAll('div[id], section[id]');
        const navItems = document.querySelectorAll('.nav-links a');
        
        if (!sections.length || !navItems.length) return;
        
        window.addEventListener('scroll', () => {
            let current = '';
            const scrollPosition = window.scrollY + 120; // Offset for header
            
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionBottom = sectionTop + section.offsetHeight;
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                    current = section.getAttribute('id');
                }
            });
            
            navItems.forEach(item => {
                item.classList.remove('active');
                const href = item.getAttribute('href');
                if (href && href === `#${current}`) {
                    item.classList.add('active');
                }
            });
        });
        
        // Add active styles
        const style = document.createElement('style');
        style.textContent = `
            .nav-links a.active {
                color: var(--primary);
                font-weight: 700;
                border-bottom: 2px solid var(--primary);
            }
        `;
        document.head.appendChild(style);
    };

    // ========================
    // Service Card Hover Effects
    // ========================
    const enhanceServiceCards = () => {
        const cards = document.querySelectorAll('.service-card');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                // Additional effect if desired
                const icon = card.querySelector('.service-icon i');
                if (icon) {
                    icon.style.transform = 'scale(1.1)';
                    icon.style.transition = 'transform 0.2s';
                }
            });
            
            card.addEventListener('mouseleave', () => {
                const icon = card.querySelector('.service-icon i');
                if (icon) {
                    icon.style.transform = 'scale(1)';
                }
            });
        });
    };

    // ========================
    // Back to Top Button
    // ========================
    const createBackToTop = () => {
        // Create button if it doesn't exist
        if (document.querySelector('.back-to-top')) return;
        
        const btn = document.createElement('button');
        btn.className = 'back-to-top';
        btn.setAttribute('aria-label', 'Back to top');
        btn.innerHTML = '<i class="fas fa-arrow-up"></i>';
        
        // Style for the button
        const style = document.createElement('style');
        style.textContent = `
            .back-to-top {
                position: fixed;
                bottom: 30px;
                right: 30px;
                width: 50px;
                height: 50px;
                border-radius: 50%;
                background: var(--primary);
                color: white;
                border: none;
                box-shadow: 0 4px 12px rgba(42,127,141,0.4);
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.2rem;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s;
                z-index: 99;
            }
            .back-to-top.show {
                opacity: 1;
                visibility: visible;
            }
            .back-to-top:hover {
                background: #1e6672;
                transform: translateY(-4px);
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(btn);
        
        // Show/hide based on scroll
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                btn.classList.add('show');
            } else {
                btn.classList.remove('show');
            }
        });
        
        // Scroll to top on click
        btn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    };

    // ========================
    // Appointment Booking Simulation
    // ========================
    const setupBookingButtons = () => {
        const bookButtons = document.querySelectorAll('.btn-primary, .btn-white');
        
        bookButtons.forEach(btn => {
            btn.addEventListener('click', function(e) {
                // Prevent default if it's a link/button simulation
                e.preventDefault();
                
                // Create a simple toast notification
                showToast('📅 This is a demo — in the real app, booking flow would open.');
            });
        });
    };

    // Toast notification helper
    const showToast = (message) => {
        // Remove existing toast
        const existingToast = document.querySelector('.demo-toast');
        if (existingToast) existingToast.remove();
        
        const toast = document.createElement('div');
        toast.className = 'demo-toast';
        toast.innerText = message;
        
        const style = document.createElement('style');
        style.textContent = `
            .demo-toast {
                position: fixed;
                bottom: 100px;
                left: 50%;
                transform: translateX(-50%);
                background: var(--text-dark);
                color: white;
                padding: 14px 28px;
                border-radius: 60px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                z-index: 1000;
                font-weight: 500;
                animation: slideUp 0.3s, fadeOut 0.3s 2.7s forwards;
                white-space: nowrap;
                max-width: 90%;
                white-space: normal;
                text-align: center;
            }
            @keyframes slideUp {
                from { opacity: 0; transform: translate(-50%, 20px); }
                to { opacity: 1; transform: translate(-50%, 0); }
            }
            @keyframes fadeOut {
                to { opacity: 0; transform: translate(-50%, -10px); }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentNode) toast.remove();
        }, 3000);
    };

    // ========================
    // Initialize all functions
    // ========================
    createMobileMenu();
    setupSmoothScroll();
    animateStats();
    setActiveNavLink();
    enhanceServiceCards();
    createBackToTop();
    setupBookingButtons();

    // Add IDs to sections for smooth scroll (if missing)
    const sections = {
        'services': '.services-grid',
        'about': '.about-preview',
        'testimonials': '.testimonials',
        'contact': 'footer'
    };
    
    Object.entries(sections).forEach(([id, selector]) => {
        const element = document.querySelector(selector);
        if (element && !element.id) {
            element.id = id;
        }
    });

    console.log('✅ MediCare+ homepage JS initialized (demo mode)');
});