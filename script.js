/**
 * Portfolio Website JavaScript
 * Advanced interactive functionality for Pooja Vinod Gupta's portfolio
 * Author: Pooja Vinod Gupta
 * Created: 2025
 */

// ===== GLOBAL CONFIGURATION =====
const CONFIG = {
    // Animation timings - OPTIMIZED FOR FASTER TYPING
    LOADING_DURATION: 1000,      // Reduced from 1000 to 800ms
    TYPING_SPEED: 80,           // Reduced from 80 to 40ms (faster typing)
    TYPING_DELETE_SPEED: 50,    // Reduced from 50 to 25ms (faster deleting)
    TYPING_PAUSE: 300,          // Reduced from 500 to 300ms (shorter pause)
    SCROLL_THRESHOLD: 100,
    
    // Theme settings
    THEME_KEY: 'portfolio-theme',
    COLOR_SCHEME_KEY: 'portfolio-color-scheme',
    
    // Available color schemes
    COLOR_SCHEMES: ['default', 'purple', 'green', 'red'],
    
    // Typing animation texts
    TYPING_TEXTS: [
        'Java Full Stack Developer',
        'Problem Solver',
        'Creative Thinker',
        'Technology Enthusiast',
        'Quick Learner'
    ]
};

// Global state management
const AppState = {
    currentSection: 'home',
    isLoading: true,
    isMobileMenuOpen: false,
    currentTypingIndex: 0,
    currentColorScheme: 0,
    intersectionObserver: null,
    skillsAnimated: false,
    progressBarsAnimated: false,
    typingTimeout: null,
    currentProjectModal: null,
    isTyping: false
};

// ===== UTILITY FUNCTIONS =====

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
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
 * Throttle function to limit function calls
 * @param {Function} func - Function to throttle  
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

/**
 * Get stored value from localStorage with fallback
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if not found
 * @returns {*} Stored value or default
 */
function getStoredValue(key, defaultValue) {
    try {
        const stored = localStorage.getItem(key);
        return stored !== null ? stored : defaultValue;
    } catch (error) {
        console.warn('localStorage not available:', error);
        return defaultValue;
    }
}

/**
 * Set value in localStorage with error handling
 * @param {string} key - Storage key
 * @param {*} value - Value to store
 */
function setStoredValue(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.warn('Cannot save to localStorage:', error);
    }
}

/**
 * Smooth scroll to element or section
 * @param {string} target - Target selector or section name
 */
function scrollToSection(target) {
    let targetElement;
    
    if (target.startsWith('#')) {
        targetElement = document.querySelector(target);
    } else {
        targetElement = document.getElementById(target);
    }
    
    if (targetElement) {
        const offsetTop = targetElement.offsetTop - 80; // Account for header
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

/**
 * Add event listener with error handling
 * @param {Element} element - Target element
 * @param {string} event - Event type
 * @param {Function} handler - Event handler
 * @param {Object} options - Event options
 */
function addEventListenerSafe(element, event, handler, options = {}) {
    if (element && typeof handler === 'function') {
        try {
            element.addEventListener(event, handler, options);
        } catch (error) {
            console.warn('Failed to add event listener:', error);
        }
    }
}

/**
 * Create and show notification
 * @param {string} message - Notification message
 * @param {string} type - Notification type (success, error, info)
 */
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : 'var(--primary-color)'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 9999;
        font-weight: 500;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    requestAnimationFrame(() => {
        notification.style.transform = 'translateX(0)';
    });
    
    // Remove after delay
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// ===== INITIALIZATION =====

/**
 * Initialize the portfolio application
 */
function initPortfolio() {
    console.log('🚀 Initializing Portfolio...');
    
    try {
        // Initialize all components in sequence
        initLoadingScreen();
        initThemeSystem();
        initNavigation();
        initScrollAnimations();
        initSkillsAnimations();
        initProjectsFilter();
        initContactForm();
        initIntersectionObserver();
        initPerformanceOptimizations();
        initErrorHandling();
        
        // Initialize event listeners
        addEventListenerSafe(window, 'resize', debounce(handleWindowResize, 250));
        addEventListenerSafe(document, 'visibilitychange', handleVisibilityChange);
        
        console.log('✅ Portfolio initialized successfully');
    } catch (error) {
        console.error('❌ Portfolio initialization failed:', error);
        showNotification('Failed to initialize portfolio. Please refresh the page.', 'error');
    }
}

// ===== LOADING SCREEN =====

/**
 * Initialize and handle loading screen
 */
function initLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    
    if (loadingScreen) {
        // Hide loading screen after delay
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            AppState.isLoading = false;
            
            // Start typing animation immediately after loading
            const typingElement = document.getElementById('typingText');
            if (typingElement) {
                setTimeout(() => {
                    startTypingAnimation(typingElement);
                }, 100); // Very small delay to ensure DOM is ready
            }
            
            // Initialize other animations
            setTimeout(() => {
                initSectionAnimations();
                showNotification('Welcome to my portfolio! 👋', 'success');
            }, 300);
        }, CONFIG.LOADING_DURATION);
    } else {
        // If no loading screen, initialize immediately
        AppState.isLoading = false;
        const typingElement = document.getElementById('typingText');
        if (typingElement) {
            startTypingAnimation(typingElement);
        }
        setTimeout(initSectionAnimations, 100);
    }
}

// ===== THEME SYSTEM =====

/**
 * Initialize theme system with dark/light mode and color schemes
 */
function initThemeSystem() {
    const themeToggle = document.getElementById('themeToggle');
    const colorSchemeToggle = document.getElementById('colorSchemeToggle');
    
    // Load saved theme preferences
    const savedTheme = getStoredValue(CONFIG.THEME_KEY, 'light');
    const savedColorScheme = getStoredValue(CONFIG.COLOR_SCHEME_KEY, 'default');
    
    // Apply saved theme
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.documentElement.setAttribute('data-color-scheme', savedColorScheme);
    
    // Set color scheme index
    AppState.currentColorScheme = CONFIG.COLOR_SCHEMES.indexOf(savedColorScheme);
    if (AppState.currentColorScheme === -1) AppState.currentColorScheme = 0;
    
    // Theme toggle functionality
    if (themeToggle) {
        addEventListenerSafe(themeToggle, 'click', toggleTheme);
    }
    
    // Color scheme toggle functionality
    if (colorSchemeToggle) {
        addEventListenerSafe(colorSchemeToggle, 'click', toggleColorScheme);
    }
    
    // Apply theme-specific styles
    updateThemeStyles();
}

/**
 * Toggle between light and dark themes
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    setStoredValue(CONFIG.THEME_KEY, newTheme);
    
    // Add transition effect
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    setTimeout(() => {
        document.body.style.transition = '';
    }, 300);
    
    // Update theme-specific styles
    updateThemeStyles();
    
    showNotification(`Switched to ${newTheme} theme`, 'success');
}

/**
 * Cycle through available color schemes
 */
function toggleColorScheme() {
    AppState.currentColorScheme = (AppState.currentColorScheme + 1) % CONFIG.COLOR_SCHEMES.length;
    const newScheme = CONFIG.COLOR_SCHEMES[AppState.currentColorScheme];
    
    document.documentElement.setAttribute('data-color-scheme', newScheme);
    setStoredValue(CONFIG.COLOR_SCHEME_KEY, newScheme);
    
    showNotification(`Color scheme: ${newScheme.charAt(0).toUpperCase() + newScheme.slice(1)}`, 'info');
}

/**
 * Update theme-specific styles
 */
function updateThemeStyles() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const header = document.querySelector('.nav-header');
    
    if (header) {
        if (isDark) {
            header.style.background = 'rgba(17, 24, 39, 0.95)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
        }
    }
}

// ===== NAVIGATION =====

/**
 * Initialize navigation functionality
 */
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');
    
    // Navigation link clicks
    navLinks.forEach(link => {
        addEventListenerSafe(link, 'click', handleNavClick);
    });
    
    // Mobile menu toggle
    if (mobileMenuToggle && navMenu) {
        addEventListenerSafe(mobileMenuToggle, 'click', toggleMobileMenu);
    }
    
    // Close mobile menu when clicking outside
    addEventListenerSafe(document, 'click', handleOutsideClick);
    
    // Update active nav link on scroll
    addEventListenerSafe(window, 'scroll', throttle(updateActiveNavLink, 100));
    
    // Smooth scroll for hero buttons
    const heroButtons = document.querySelectorAll('.btn[onclick]');
    heroButtons.forEach(button => {
        const onclick = button.getAttribute('onclick');
        if (onclick && onclick.includes('scrollToSection')) {
            button.removeAttribute('onclick');
            const targetSection = onclick.match(/'([^']+)'/)[1];
            addEventListenerSafe(button, 'click', () => scrollToSection(targetSection));
        }
    });
}

/**
 * Handle navigation link clicks
 * @param {Event} e - Click event
 */
function handleNavClick(e) {
    e.preventDefault();
    const targetSection = e.currentTarget.getAttribute('data-section');
    
    if (targetSection) {
        scrollToSection(targetSection);
        setActiveNavLink(e.currentTarget);
        
        // Close mobile menu if open
        if (AppState.isMobileMenuOpen) {
            toggleMobileMenu();
        }
        
        // Analytics tracking
        trackNavigation(targetSection);
    }
}

/**
 * Toggle mobile menu open/closed
 */
function toggleMobileMenu() {
    const navMenu = document.getElementById('navMenu');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    
    if (navMenu && mobileMenuToggle) {
        AppState.isMobileMenuOpen = !AppState.isMobileMenuOpen;
        
        navMenu.classList.toggle('open', AppState.isMobileMenuOpen);
        mobileMenuToggle.classList.toggle('open', AppState.isMobileMenuOpen);
        
        // Prevent body scroll when menu is open
        document.body.style.overflow = AppState.isMobileMenuOpen ? 'hidden' : '';
        
        // Accessibility
        navMenu.setAttribute('aria-expanded', AppState.isMobileMenuOpen);
        mobileMenuToggle.setAttribute('aria-expanded', AppState.isMobileMenuOpen);
    }
}

/**
 * Handle clicks outside mobile menu
 * @param {Event} e - Click event
 */
function handleOutsideClick(e) {
    const navMenu = document.getElementById('navMenu');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    
    if (AppState.isMobileMenuOpen && navMenu && mobileMenuToggle) {
        if (!navMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            toggleMobileMenu();
        }
    }
}

/**
 * Set active navigation link
 * @param {Element} activeLink - Link element to set as active
 */
function setActiveNavLink(activeLink) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        link.setAttribute('aria-current', 'false');
    });
    
    if (activeLink) {
        activeLink.classList.add('active');
        activeLink.setAttribute('aria-current', 'page');
    }
}

/**
 * Update active navigation link based on scroll position
 */
function updateActiveNavLink() {
    const sections = document.querySelectorAll('.section');
    const scrollPos = window.scrollY + 150;
    
    let currentSection = 'home';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        
        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
            currentSection = section.id;
        }
    });
    
    if (currentSection !== AppState.currentSection) {
        AppState.currentSection = currentSection;
        const activeLink = document.querySelector(`[data-section="${currentSection}"]`);
        setActiveNavLink(activeLink);
    }
}

// ===== TYPING ANIMATION =====

/**
 * Initialize typing animation for hero section
 */
function initTypingAnimation() {
    const typingElement = document.getElementById('typingText');
    
    if (typingElement && !AppState.isLoading) {
        startTypingAnimation(typingElement);
    }
}

/**
 * Start typing animation cycle - OPTIMIZED FOR SPEED
 * @param {Element} element - Target element for typing text
 */
function startTypingAnimation(element) {
    if (AppState.isTyping) return;
    
    AppState.isTyping = true;
    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    
    function typeText() {
        if (!element || AppState.isLoading) {
            AppState.isTyping = false;
            return;
        }
        
        const currentText = CONFIG.TYPING_TEXTS[textIndex];
        
        if (isDeleting) {
            element.textContent = currentText.substring(0, charIndex - 1);
            charIndex--;
            
            if (charIndex === 0) {
                isDeleting = false;
                textIndex = (textIndex + 1) % CONFIG.TYPING_TEXTS.length;
                AppState.typingTimeout = setTimeout(typeText, CONFIG.TYPING_PAUSE);
                return;
            }
        } else {
            element.textContent = currentText.substring(0, charIndex + 1);
            charIndex++;
            
            if (charIndex === currentText.length) {
                isDeleting = true;
                AppState.typingTimeout = setTimeout(typeText, CONFIG.TYPING_PAUSE);
                return;
            }
        }
        
        const speed = isDeleting ? CONFIG.TYPING_DELETE_SPEED : CONFIG.TYPING_SPEED;
        // Removed random delay for consistent fast typing
        AppState.typingTimeout = setTimeout(typeText, speed);
    }
    
    // Start immediately without delay
    typeText();
}

/**
 * Stop typing animation
 */
function stopTypingAnimation() {
    if (AppState.typingTimeout) {
        clearTimeout(AppState.typingTimeout);
        AppState.typingTimeout = null;
    }
    AppState.isTyping = false;
}

// ===== SCROLL ANIMATIONS =====

/**
 * Initialize scroll-based animations
 */
function initScrollAnimations() {
    // Parallax effects
    addEventListenerSafe(window, 'scroll', throttle(handleParallaxEffects, 16));
    
    // Header background on scroll
    addEventListenerSafe(window, 'scroll', throttle(handleHeaderScroll, 10));
    
    // Scroll to top functionality
    initScrollToTop();
    
    // Add scroll progress indicator
    createScrollProgressIndicator();
}

/**
 * Handle parallax effects on scroll
 */
function handleParallaxEffects() {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.floating-shapes');
    
    parallaxElements.forEach(element => {
        const speed = 0.3;
        const yPos = -(scrolled * speed);
        element.style.transform = `translateY(${yPos}px)`;
    });
    
    // Floating shapes individual movement
    const shapes = document.querySelectorAll('.shape');
    shapes.forEach((shape, index) => {
        const speed = 0.1 + (index * 0.05);
        const yPos = scrolled * speed;
        const rotation = scrolled * 0.1;
        shape.style.transform = `translateY(${yPos}px) rotate(${rotation}deg)`;
    });
}

/**
 * Handle header background change on scroll
 */
function handleHeaderScroll() {
    const header = document.querySelector('.nav-header');
    const scrolled = window.pageYOffset;
    
    if (header) {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        
        if (scrolled > 50) {
            header.style.background = isDark ? 
                'rgba(17, 24, 39, 0.98)' : 
                'rgba(255, 255, 255, 0.98)';
            header.style.backdropFilter = 'blur(20px)';
            header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
        } else {
            header.style.background = isDark ? 
                'rgba(17, 24, 39, 0.95)' : 
                'rgba(255, 255, 255, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
            header.style.boxShadow = 'none';
        }
    }
}

/**
 * Create scroll progress indicator
 */
function createScrollProgressIndicator() {
    const progressBar = document.createElement('div');
    progressBar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 0%;
        height: 3px;
        background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
        z-index: 10000;
        transition: width 0.1s ease;
    `;
    
    document.body.appendChild(progressBar);
    
    addEventListenerSafe(window, 'scroll', throttle(() => {
        const scrolled = window.pageYOffset;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrolled / maxScroll) * 100;
        progressBar.style.width = `${Math.min(progress, 100)}%`;
    }, 10));
}

/**
 * Initialize scroll to top functionality
 */
function initScrollToTop() {
    const scrollIndicator = document.querySelector('.scroll-indicator');
    
    if (scrollIndicator) {
        addEventListenerSafe(scrollIndicator, 'click', () => {
            scrollToSection('about');
        });
    }
    
    // Add back to top button
    createBackToTopButton();
}

/**
 * Create back to top button
 */
function createBackToTopButton() {
    const backToTop = document.createElement('button');
    backToTop.innerHTML = '↑';
    backToTop.className = 'back-to-top';
    backToTop.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: var(--primary-color);
        color: white;
        border: none;
        font-size: 20px;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        z-index: 1000;
        box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
    `;
    
    document.body.appendChild(backToTop);
    
    // Show/hide based on scroll position
    addEventListenerSafe(window, 'scroll', throttle(() => {
        if (window.pageYOffset > 300) {
            backToTop.style.opacity = '1';
            backToTop.style.visibility = 'visible';
        } else {
            backToTop.style.opacity = '0';
            backToTop.style.visibility = 'hidden';
        }
    }, 100));
    
    // Scroll to top functionality
    addEventListenerSafe(backToTop, 'click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== SECTION ANIMATIONS =====

/**
 * Initialize section reveal animations
 */
function initSectionAnimations() {
    // Show home section immediately
    const homeSection = document.getElementById('home');
    if (homeSection) {
        homeSection.classList.add('active');
    }
    
    // Add staggered animations to elements
    const animatedElements = document.querySelectorAll('.hero-text, .hero-image, .about-content > *');
    animatedElements.forEach((element, index) => {
        element.style.animationDelay = `${index * 0.1}s`;
    });
}

// ===== INTERSECTION OBSERVER =====

/**
 * Initialize intersection observer for section animations
 */
function initIntersectionObserver() {
    if (!window.IntersectionObserver) {
        console.warn('IntersectionObserver not supported');
        return;
    }
    
    const options = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    AppState.intersectionObserver = new IntersectionObserver(handleIntersection, options);
    
    // Observe all sections except home
    document.querySelectorAll('.section:not(#home)').forEach(section => {
        AppState.intersectionObserver.observe(section);
    });
    
    // Observe skill bars for animation
    document.querySelectorAll('.skill-progress').forEach(bar => {
        AppState.intersectionObserver.observe(bar);
    });
    
    // Observe progress bars
    document.querySelectorAll('.progress-bar').forEach(bar => {
        AppState.intersectionObserver.observe(bar);
    });
    
    // Observe other animated elements
    document.querySelectorAll('.timeline-item, .certification-card, .project-card').forEach(element => {
        AppState.intersectionObserver.observe(element);
    });
}

/**
 * Handle intersection observer callbacks
 * @param {IntersectionObserverEntry[]} entries - Observer entries
 */
function handleIntersection(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const element = entry.target;
            
            // Section animations
            if (element.classList.contains('section')) {
                element.classList.add('active');
                trackSectionView(element.id);
            }
            
            // Skill bar animations
            if (element.classList.contains('skill-progress')) {
                animateSkillBar(element);
            }
            
            // Progress bar animations
            if (element.classList.contains('progress-bar')) {
                animateProgressBar(element);
            }
            
            // Timeline animations
            if (element.classList.contains('timeline-item')) {
                element.style.animation = 'slideInLeft 0.6s ease forwards';
            }
            
            // Card animations
            if (element.classList.contains('certification-card') || element.classList.contains('project-card')) {
                element.style.animation = 'fadeInUp 0.6s ease forwards';
            }
            
            // Stop observing after animation
            AppState.intersectionObserver.unobserve(element);
        }
    });
}

// ===== SKILLS ANIMATIONS =====

/**
 * Initialize skills section animations
 */
function initSkillsAnimations() {
    // Add CSS animations for skill cards
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @keyframes slideInLeft {
            from {
                opacity: 0;
                transform: translateX(-30px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
    `;
    document.head.appendChild(style);
}

/**
 * Animate individual skill bar
 * @param {Element} skillBar - Skill progress bar element
 */
function animateSkillBar(skillBar) {
    const width = skillBar.getAttribute('data-width');
    if (width && !skillBar.classList.contains('animated')) {
        skillBar.classList.add('animated');
        
        // Animate with a slight delay for staggered effect
        const delay = Array.from(skillBar.parentElement.children).indexOf(skillBar.parentElement) * 100;
        
        setTimeout(() => {
            skillBar.style.width = `${width}%`;
            
            // Add percentage counter animation
            const counter = document.createElement('span');
            counter.style.cssText = `
                position: absolute;
                right: 5px;
                top: 50%;
                transform: translateY(-50%);
                font-size: 0.7rem;
                font-weight: bold;
                color: white;
            `;
            skillBar.style.position = 'relative';
            skillBar.appendChild(counter);
            
            // Animate counter
            let currentWidth = 0;
            const increment = width / 30; // 30 frames
            const counterAnimation = setInterval(() => {
                currentWidth += increment;
                counter.textContent = `${Math.round(currentWidth)}%`;
                if (currentWidth >= width) {
                    counter.textContent = `${width}%`;
                    clearInterval(counterAnimation);
                }
            }, 50);
            
        }, delay);
    }
}

/**
 * Animate progress bar
 * @param {Element} progressBar - Progress bar element
 */
function animateProgressBar(progressBar) {
    const progress = progressBar.getAttribute('data-progress');
    if (progress && !progressBar.classList.contains('animated')) {
        progressBar.classList.add('animated');
        
        setTimeout(() => {
            progressBar.style.width = `${progress}%`;
        }, Math.random() * 300);
    }
}

// ===== PROJECTS FILTER =====

/**
 * Initialize projects filter functionality
 */
function initProjectsFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    
    // Filter button clicks
    filterButtons.forEach(button => {
        addEventListenerSafe(button, 'click', () => {
            const filter = button.getAttribute('data-filter');
            filterProjects(filter);
            setActiveFilter(button);
            trackProjectFilter(filter);
        });
    });
    
    // Project detail buttons
    const detailButtons = document.querySelectorAll('.view-details');
    detailButtons.forEach(button => {
        addEventListenerSafe(button, 'click', (e) => {
            const projectCard = e.target.closest('.project-card');
            const projectId = button.getAttribute('data-project') || getProjectIdFromCard(projectCard);
            openProjectModal(projectId);
        });
    });
    
    // Demo buttons
    const demoButtons = document.querySelectorAll('.view-demo');
    demoButtons.forEach(button => {
        addEventListenerSafe(button, 'click', (e) => {
            e.preventDefault();
            showNotification('Demo links will be available soon!', 'info');
        });
    });
    
    // Initialize project modal
    initProjectModal();
    
    // Add hover effects
    projectCards.forEach(card => {
        addEventListenerSafe(card, 'mouseenter', () => {
            card.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        addEventListenerSafe(card, 'mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });
    });
}

/**
 * Get project ID from card element
 * @param {Element} card - Project card element
 * @returns {string} Project ID
 */
function getProjectIdFromCard(card) {
    if (!card) return 'virtual-remembrance';
    
    const title = card.querySelector('.project-title')?.textContent || '';
    
    if (title.includes('Virtual Remembrance')) return 'virtual-remembrance';
    if (title.includes('Quiz')) return 'quiz-app';
    if (title.includes('Weather')) return 'weather-app';
    if (title.includes('Student')) return 'student-management';
    
    return 'virtual-remembrance';
}

/**
 * Filter projects based on category
 * @param {string} filter - Filter category
 */
function filterProjects(filter) {
    const projectCards = document.querySelectorAll('.project-card');
    let visibleCount = 0;
    
    projectCards.forEach((card, index) => {
        const categories = card.getAttribute('data-category') || '';
        const shouldShow = filter === 'all' || categories.includes(filter);
        
        if (shouldShow) {
            card.classList.remove('hidden');
            card.style.animation = `fadeInUp 0.5s ease ${index * 0.1}s forwards`;
            visibleCount++;
        } else {
            card.classList.add('hidden');
        }
    });
    
    // Update results count
    updateProjectsCount(visibleCount, filter);
}

/**
 * Update projects count display
 * @param {number} count - Number of visible projects
 * @param {string} filter - Current filter
 */
function updateProjectsCount(count, filter) {
    let countElement = document.querySelector('.projects-count');
    
    if (!countElement) {
        countElement = document.createElement('div');
        countElement.className = 'projects-count';
        countElement.style.cssText = `
            text-align: center;
            margin: 20px 0;
            font-size: 0.9rem;
            color: var(--text-secondary);
        `;
        
        const projectsGrid = document.querySelector('.projects-grid');
        if (projectsGrid) {
            projectsGrid.parentNode.insertBefore(countElement, projectsGrid);
        }
    }
    
    const filterText = filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1);
    countElement.textContent = `Showing ${count} ${filterText} project${count !== 1 ? 's' : ''}`;
}

/**
 * Set active filter button
 * @param {Element} activeButton - Active filter button
 */
function setActiveFilter(activeButton) {
    document.querySelectorAll('.filter-btn').forEach(button => {
        button.classList.remove('active');
    });
    
    if (activeButton) {
        activeButton.classList.add('active');
    }
}

// ===== PROJECT MODAL =====

/**
 * Initialize project modal functionality
 */
function initProjectModal() {
    const modal = document.getElementById('projectModal');
    const closeButton = document.getElementById('modalClose');
    
    if (closeButton) {
        addEventListenerSafe(closeButton, 'click', closeProjectModal);
    }
    
    if (modal) {
        addEventListenerSafe(modal, 'click', (e) => {
            if (e.target === modal) {
                closeProjectModal();
            }
        });
    }
    
    // Escape key to close modal
    addEventListenerSafe(document, 'keydown', (e) => {
        if (e.key === 'Escape' && AppState.currentProjectModal) {
            closeProjectModal();
        }
    });
}

/**
 * Open project modal with details
 * @param {string} projectId - Project identifier
 */
function openProjectModal(projectId) {
    const modal = document.getElementById('projectModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalImage = document.getElementById('modalImage');
    const modalTechStack = document.getElementById('modalTechStack');
    const modalFeatures = document.getElementById('modalFeatures');
    const modalChallenges = document.getElementById('modalChallenges');
    
    // Project data
    const projectData = getProjectData(projectId);
    
    if (projectData && modal) {
        // Populate modal content
        if (modalTitle) modalTitle.textContent = projectData.title;
        if (modalDescription) modalDescription.textContent = projectData.description;
        if (modalImage) modalImage.innerHTML = `<div class="project-icon">${projectData.icon}</div>`;
        
        if (modalTechStack) {
            modalTechStack.innerHTML = projectData.techStack.map(tech => 
                `<span class="tech-tag">${tech}</span>`
            ).join('');
        }
        
        if (modalFeatures) {
            modalFeatures.innerHTML = `
                <h4>Key Features</h4>
                <ul>${projectData.features.map(feature => `<li>${feature}</li>`).join('')}</ul>
            `;
        }
        
        if (modalChallenges) {
            modalChallenges.innerHTML = `
                <h4>Technical Challenges</h4>
                <p>${projectData.challenges}</p>
            `;
        }
        
        // Show modal with animation
        modal.classList.add('active');
        AppState.currentProjectModal = projectId;
        document.body.style.overflow = 'hidden';
        
        // Focus management
        const firstFocusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (firstFocusable) firstFocusable.focus();
        
        // Track modal opening
        trackProjectView(projectId);
    }
}

/**
 * Close project modal
 */
function closeProjectModal() {
    const modal = document.getElementById('projectModal');
    
    if (modal) {
        modal.classList.remove('active');
        AppState.currentProjectModal = null;
        document.body.style.overflow = '';
        
        // Return focus to trigger element
        const activeFilter = document.querySelector('.filter-btn.active');
        if (activeFilter) activeFilter.focus();
    }
}

/**
 * Get project data by ID
 * @param {string} projectId - Project identifier
 * @returns {Object} Project data object
 */
function getProjectData(projectId) {
    const projects = {
        'virtual-remembrance': {
            title: 'Virtual Remembrance Platform',
            icon: '🕯️',
            description: 'A compassionate digital memorial platform that allows families and friends to create lasting tributes for their loved ones. The platform features multimedia galleries, interactive guest books, memory sharing capabilities, and a user-friendly interface designed with empathy and care.',
            techStack: ['Java', 'JDBC', 'HTML5', 'CSS3', 'JavaScript', 'MySQL', 'Servlet', 'JSP'],
            features: [
                'Secure user authentication and authorization system',
                'Multimedia memorial creation with photo and video support',
                'Interactive guest book with moderation features',
                'Memory sharing and tribute posting functionality',
                'Responsive design for all devices',
                'Advanced search and filtering capabilities',
                'Privacy controls for memorial visibility',
                'Email notification system for new tributes'
            ],
            challenges: 'The main challenges included designing a sensitive user interface that balances functionality with emotional considerations, implementing secure file upload and storage for multimedia content, creating an efficient database schema for complex relationships between users, memorials, and tributes, and ensuring the platform could handle varying traffic loads during times of loss.'
        },
        'quiz-app': {
            title: 'Interactive Quiz Application',
            icon: '🧠',
            description: 'An engaging web-based quiz platform with multiple categories, real-time scoring, progress tracking, and detailed result analysis. Features smooth animations, responsive design, and an intuitive user interface that makes learning fun and interactive.',
            techStack: ['HTML5', 'CSS3', 'JavaScript', 'Local Storage', 'JSON', 'Web APIs'],
            features: [
                'Multiple quiz categories with diverse topics',
                'Real-time scoring and immediate feedback',
                'Progressive timer with visual indicators',
                'Detailed results analysis and performance metrics',
                'Local storage for progress persistence',
                'Responsive design for mobile and desktop',
                'Smooth animations and transitions',
                'Leaderboard and achievement system'
            ],
            challenges: 'Key challenges involved creating a robust question randomization algorithm, implementing accurate timing mechanisms that work consistently across different browsers, designing an engaging user interface with smooth animations, managing application state effectively using vanilla JavaScript, and ensuring the quiz data remains secure while being accessible.'
        },
        'weather-app': {
            title: 'Dynamic Weather Application',
            icon: '🌤️',
            description: 'A comprehensive weather forecasting application that provides real-time weather information, 7-day forecasts, and location-based weather data. Features beautiful visualizations, weather maps, and an intuitive interface designed for daily use.',
            techStack: ['JavaScript', 'Weather API', 'HTML5', 'CSS3', 'Geolocation API', 'Chart.js', 'Local Storage'],
            features: [
                'Real-time weather data from reliable APIs',
                'Automatic location detection and manual search',
                '7-day detailed weather forecast',
                'Interactive weather charts and graphs',
                'Weather alerts and notifications',
                'Multiple location management',
                'Dark/light theme support',
                'Offline data caching for recent searches'
            ],
            challenges: 'The primary challenges included integrating multiple weather APIs for comprehensive data, handling geolocation permissions and fallbacks, creating responsive data visualizations that work on all devices, implementing efficient caching strategies for API rate limiting, and designing an interface that clearly presents complex weather information.'
        },
        'student-management': {
            title: 'Student Management System',
            icon: '📊',
            description: 'A comprehensive Java-based application for managing student records, grades, attendance, and academic progress. Features database integration, reporting capabilities, and a user-friendly interface for educational institutions.',
            techStack: ['Java', 'Hibernate', 'MySQL', 'Swing GUI', 'JDBC', 'JasperReports', 'Apache POI'],
            features: [
                'Complete CRUD operations for student data',
                'Grade management and GPA calculations',
                'Attendance tracking with analytics',
                'Advanced search and filtering options',
                'Comprehensive report generation',
                'Data export to Excel and PDF formats',
                'Role-based access control',
                'Database backup and restore functionality'
            ],
            challenges: 'Major challenges included designing a scalable database schema for educational data relationships, implementing complex business logic for grade calculations and academic progress tracking, creating an intuitive Swing GUI that handles large datasets efficiently, and ensuring data integrity and security for sensitive student information.'
        }
    };
    
    return projects[projectId] || projects['virtual-remembrance'];
}

// ===== CONTACT FORM =====

/**
 * Initialize contact form functionality
 */
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        addEventListenerSafe(contactForm, 'submit', handleFormSubmit);
        
        // Real-time validation
        const formInputs = contactForm.querySelectorAll('.form-input');
        formInputs.forEach(input => {
            addEventListenerSafe(input, 'blur', () => validateField(input));
            addEventListenerSafe(input, 'input', () => clearFieldError(input));
            addEventListenerSafe(input, 'focus', () => handleFieldFocus(input));
        });
        
        // Character counters for textarea
        const messageField = document.getElementById('message');
        if (messageField) {
            addCharacterCounter(messageField, 500);
        }
    }
}

/**
 * Add character counter to textarea
 * @param {Element} textarea - Textarea element
 * @param {number} maxLength - Maximum character length
 */
function addCharacterCounter(textarea, maxLength) {
    const counter = document.createElement('div');
    counter.className = 'character-counter';
    counter.style.cssText = `
        text-align: right;
        font-size: 0.8rem;
        color: var(--text-tertiary);
        margin-top: 0.25rem;
    `;
    
    textarea.setAttribute('maxlength', maxLength);
    textarea.parentNode.appendChild(counter);
    
    function updateCounter() {
        const remaining = maxLength - textarea.value.length;
        counter.textContent = `${remaining} characters remaining`;
        counter.style.color = remaining < 50 ? '#ef4444' : 'var(--text-tertiary)';
    }
    
    updateCounter();
    addEventListenerSafe(textarea, 'input', updateCounter);
}

/**
 * Handle field focus for better UX
 * @param {Element} field - Input field
 */
function handleFieldFocus(field) {
    const label = field.parentNode.querySelector('.form-label');
    if (label) {
        label.style.color = 'var(--primary-color)';
    }
}

/**
 * Handle contact form submission
 * @param {Event} e - Form submit event
 */
function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const submitBtn = document.getElementById('submitBtn');
    
    // Validate all fields
    if (!validateForm(form)) {
        showNotification('Please correct the errors in the form', 'error');
        return;
    }
    
    // Show loading state
    showSubmitLoading(submitBtn);
    
    // Simulate form submission (replace with actual API call)
    simulateFormSubmission(formData)
        .then(() => {
            hideSubmitLoading(submitBtn);
            showFormSuccess();
            form.reset();
            trackFormSubmission();
            showNotification('Message sent successfully! I\'ll get back to you soon.', 'success');
        })
        .catch((error) => {
            hideSubmitLoading(submitBtn);
            showNotification('Failed to send message. Please try again.', 'error');
            console.error('Form submission error:', error);
        });
}

/**
 * Simulate form submission
 * @param {FormData} formData - Form data
 * @returns {Promise} Promise that resolves after delay
 */
function simulateFormSubmission(formData) {
    return new Promise((resolve, reject) => {
        // Simulate API call delay
        setTimeout(() => {
            // Simulate random success/failure (90% success rate)
            if (Math.random() > 0.1) {
                resolve();
            } else {
                reject(new Error('Simulated network error'));
            }
        }, 2000);
    });
}

/**
 * Validate entire form
 * @param {HTMLFormElement} form - Form element
 * @returns {boolean} Form validity
 */
function validateForm(form) {
    const inputs = form.querySelectorAll('.form-input[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });
    
    return isValid;
}

/**
 * Validate individual form field
 * @param {HTMLInputElement} field - Input field
 * @returns {boolean} Field validity
 */
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name;
    let isValid = true;
    let errorMessage = '';
    
    // Clear previous errors
    clearFieldError(field);
    
    // Required field validation
    if (field.required && !value) {
        errorMessage = `${getFieldLabel(fieldName)} is required`;
        isValid = false;
    }
    // Email validation
    else if (fieldName === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            errorMessage = 'Please enter a valid email address';
            isValid = false;
        }
    }
    // Name validation
    else if (fieldName === 'name' && value) {
        if (value.length < 2) {
            errorMessage = 'Name must be at least 2 characters long';
            isValid = false;
        } else if (!/^[a-zA-Z\s]+$/.test(value)) {
            errorMessage = 'Name should only contain letters and spaces';
            isValid = false;
        }
    }
    // Message validation
    else if (fieldName === 'message' && value) {
        if (value.length < 10) {
            errorMessage = 'Message must be at least 10 characters long';
            isValid = false;
        }
    }
    
    // Show error if invalid
    if (!isValid) {
        showFieldError(field, errorMessage);
    }
    
    return isValid;
}

/**
 * Get user-friendly field label
 * @param {string} fieldName - Field name
 * @returns {string} User-friendly label
 */
function getFieldLabel(fieldName) {
    const labels = {
        name: 'Full Name',
        email: 'Email Address',
        subject: 'Subject',
        message: 'Message'
    };
    
    return labels[fieldName] || fieldName;
}

/**
 * Show field error message
 * @param {HTMLInputElement} field - Input field
 * @param {string} message - Error message
 */
function showFieldError(field, message) {
    const errorElement = document.getElementById(`${field.name}Error`);
    
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('visible');
    }
    
    field.style.borderColor = '#ef4444';
    field.setAttribute('aria-invalid', 'true');
}

/**
 * Clear field error message
 * @param {HTMLInputElement} field - Input field
 */
function clearFieldError(field) {
    const errorElement = document.getElementById(`${field.name}Error`);
    
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.classList.remove('visible');
    }
    
    field.style.borderColor = 'var(--border-color)';
    field.removeAttribute('aria-invalid');
    
    // Reset label color
    const label = field.parentNode.querySelector('.form-label');
    if (label) {
        label.style.color = 'var(--text-primary)';
    }
}

/**
 * Show form submit loading state
 * @param {HTMLButtonElement} button - Submit button
 */
function showSubmitLoading(button) {
    const btnText = button.querySelector('.btn-text');
    const btnLoading = button.querySelector('.btn-loading');
    
    if (btnText && btnLoading) {
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
        button.disabled = true;
        button.style.cursor = 'not-allowed';
    }
}

/**
 * Hide form submit loading state
 * @param {HTMLButtonElement} button - Submit button
 */
function hideSubmitLoading(button) {
    const btnText = button.querySelector('.btn-text');
    const btnLoading = button.querySelector('.btn-loading');
    
    if (btnText && btnLoading) {
        btnText.style.display = 'block';
        btnLoading.style.display = 'none';
        button.disabled = false;
        button.style.cursor = 'pointer';
    }
}

/**
 * Show form success message
 */
function showFormSuccess() {
    const successElement = document.getElementById('formSuccess');
    
    if (successElement) {
        successElement.style.display = 'flex';
        successElement.style.animation = 'fadeInUp 0.5s ease';
        
        setTimeout(() => {
            if (successElement.style.display === 'flex') {
                successElement.style.animation = 'fadeOut 0.5s ease';
                setTimeout(() => {
                    successElement.style.display = 'none';
                }, 500);
            }
        }, 5000);
    }
}

// ===== PERFORMANCE OPTIMIZATIONS =====

/**
 * Initialize performance optimizations
 */
function initPerformanceOptimizations() {
    // Lazy load images
    initLazyLoading();
    
    // Preload critical resources
    preloadResources();
    
    // Add performance monitoring
    initPerformanceMonitoring();
}

/**
 * Lazy load images when they come into view
 */
function initLazyLoading() {
    const lazyImages = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window && lazyImages.length > 0) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    observer.unobserve(img);
                }
            });
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    }
}

/**
 * Preload critical resources
 */
function preloadResources() {
    // Preload critical CSS (already in HTML)
    
    // Preload hero image if exists
    const heroImg = document.querySelector('.hero-image img');
    if (heroImg && heroImg.dataset.src) {
        const preloadImg = new Image();
        preloadImg.src = heroImg.dataset.src;
    }
}

/**
 * Initialize performance monitoring
 */
function initPerformanceMonitoring() {
    if ('performance' in window) {
        // Monitor page load time
        window.addEventListener('load', () => {
            setTimeout(() => {
                const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
                console.log(`Page load time: ${loadTime}ms`);
                
                // Track long load times
                if (loadTime > 3000) {
                    console.warn('Slow page load detected');
                }
            }, 0);
        });
    }
}

// ===== EVENT HANDLERS =====

/**
 * Handle window resize events
 */
function handleWindowResize() {
    // Close mobile menu on desktop
    if (window.innerWidth > 768 && AppState.isMobileMenuOpen) {
        toggleMobileMenu();
    }
    
    // Recalculate animations and positions
    updateActiveNavLink();
    
    // Adjust hero content layout
    adjustHeroLayout();
}

/**
 * Adjust hero layout based on screen size
 */
function adjustHeroLayout() {
    const heroContent = document.querySelector('.home-content');
    const heroText = document.querySelector('.hero-text');
    const heroImage = document.querySelector('.hero-image');
    
    if (heroContent && heroText && heroImage) {
        if (window.innerWidth <= 768) {
            heroContent.style.gridTemplateColumns = '1fr';
            heroImage.style.order = '-1';
        } else {
            heroContent.style.gridTemplateColumns = '1fr 1fr';
            heroImage.style.order = '0';
        }
    }
}

/**
 * Handle page visibility changes
 */
function handleVisibilityChange() {
    if (document.hidden) {
        // Pause animations when page is hidden
        if (AppState.typingTimeout) {
            clearTimeout(AppState.typingTimeout);
        }
        stopTypingAnimation();
    } else {
        // Resume animations when page is visible
        if (!AppState.isLoading) {
            setTimeout(() => {
                const typingElement = document.getElementById('typingText');
                if (typingElement) {
                    startTypingAnimation(typingElement);
                }
            }, 500);
        }
    }
}

// ===== ERROR HANDLING =====

/**
 * Initialize global error handling
 */
function initErrorHandling() {
    // Global error handler
    window.addEventListener('error', (event) => {
        console.error('Global error:', event.error);
        // Don't show error notifications for minor issues
        if (event.error && event.error.name !== 'ResizeObserver loop limit exceeded') {
            showNotification('An unexpected error occurred. Please refresh the page if issues persist.', 'error');
        }
    });
    
    // Unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
        console.error('Unhandled promise rejection:', event.reason);
        event.preventDefault(); // Prevent default browser behavior
    });
}

// ===== ANALYTICS & TRACKING =====

/**
 * Track navigation events
 * @param {string} section - Section name
 */
function trackNavigation(section) {
    console.log(`Navigation: ${section}`);
    // Add analytics tracking here if needed
}

/**
 * Track section views
 * @param {string} section - Section ID
 */
function trackSectionView(section) {
    console.log(`Section viewed: ${section}`);
    // Add analytics tracking here if needed
}

/**
 * Track project filter usage
 * @param {string} filter - Filter used
 */
function trackProjectFilter(filter) {
    console.log(`Project filter: ${filter}`);
    // Add analytics tracking here if needed
}

/**
 * Track project modal views
 * @param {string} projectId - Project ID
 */
function trackProjectView(projectId) {
    console.log(`Project viewed: ${projectId}`);
    // Add analytics tracking here if needed
}

/**
 * Track form submissions
 */
function trackFormSubmission() {
    console.log('Contact form submitted');
    // Add analytics tracking here if needed
}

// ===== INITIALIZATION ON DOM LOAD =====

/**
 * Initialize everything when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌟 Portfolio website loading...');
    
    try {
        initPortfolio();
        
        // Add some initial animations
        setTimeout(() => {
            document.body.classList.add('loaded');
        }, 100);
        
    } catch (error) {
        console.error('❌ Critical error during initialization:', error);
        
        // Fallback initialization
        document.body.classList.add('loaded');
        showNotification('Some features may not work properly. Please refresh the page.', 'error');
    }
});

// ===== BROWSER COMPATIBILITY =====

/**
 * Add polyfills and fallbacks for older browsers
 */
(function addCompatibilitySupport() {
    // IntersectionObserver polyfill check
    if (!window.IntersectionObserver) {
        console.warn('IntersectionObserver not supported - loading polyfill');
        // You would load a polyfill here in production
    }
    
    // RequestAnimationFrame polyfill
    if (!window.requestAnimationFrame) {
        window.requestAnimationFrame = function(callback) {
            return setTimeout(callback, 16);
        };
    }
    
    // CSS custom properties fallback
    if (!window.CSS || !CSS.supports('color', 'var(--fake-var)')) {
        console.warn('CSS custom properties not supported');
        document.body.classList.add('no-css-vars');
    }
})();

// ===== EXPORT FOR TESTING =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CONFIG,
        AppState,
        initPortfolio,
        scrollToSection,
        toggleTheme,
        filterProjects
    };
}

console.log('🚀 Portfolio JavaScript loaded successfully');
