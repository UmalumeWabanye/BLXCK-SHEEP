/* BLXCK WEBSITE - INTERACTIVE FUNCTIONALITY */

// Global Variables
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let isNotchExpanded = false;
let isFullscreenActive = false;
let isSiriActive = false;
let recognition = null;

// Speech Recognition Setup
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - Initializing BLXCK Website');
    
    initializeSplashScreen();
    initializeNotch();
    initializeVoiceAssistant();
    initializeProducts();
    initializeCart();
    updateTime();
    updateCartBadges();
    
    // Initialize AOS if available
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            once: true,
            offset: 100
        });
    }
    
    console.log('BLXCK Website Initialized Successfully');
});

// SPLASH SCREEN FUNCTIONALITY
function initializeSplashScreen() {
    console.log('Initializing splash screen');
    const splashScreen = document.getElementById('splash-screen');
    const loadingProgress = document.querySelector('.loading-progress');
    
    if (!splashScreen) {
        console.error('Splash screen element not found');
        return;
    }
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            
            console.log('Splash screen complete, hiding...');
            setTimeout(() => {
                splashScreen.style.opacity = '0';
                setTimeout(() => {
                    splashScreen.style.display = 'none';
                    console.log('Splash screen hidden');
                }, 500);
            }, 500);
        }
        
        if (loadingProgress) {
            loadingProgress.style.width = progress + '%';
        }
    }, 100);
}

// DYNAMIC NOTCH FUNCTIONALITY
function initializeNotch() {
    console.log('Initializing notch');
    const notch = document.getElementById('dynamic-notch');
    
    if (!notch) {
        console.error('Notch element not found');
        return;
    }
    
    // Desktop hover behavior (only on non-touch devices)
    if (window.matchMedia('(hover: hover)').matches && window.innerWidth > 768) {
        // Desktop behavior with hover
        notch.addEventListener('mouseenter', expandNotch);
        notch.addEventListener('mouseleave', contractNotch);
    }
    
    // Mobile/Touch behavior - Click only (no hover)
    notch.addEventListener('click', function(e) {
        e.preventDefault();
        
        if (window.innerWidth <= 768) {
            // Mobile: Click toggles fullscreen
            toggleFullscreen();
        } else if (!window.matchMedia('(hover: hover)').matches) {
            // Touch devices: Click expands/contracts
            if (isNotchExpanded) {
                contractNotch();
            } else {
                expandNotch();
            }
        }
    });
    
    // Close fullscreen button
    const closeBtn = document.getElementById('notch-close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            closeFullscreen();
        });
    }
    
    // Initialize navigation items
    initializeNavigation();
}

function expandNotch() {
    if (isFullscreenActive || window.innerWidth <= 768) return;
    
    const notch = document.getElementById('dynamic-notch');
    const compactContent = document.getElementById('notch-compact');
    const expandedContent = document.getElementById('notch-expanded');
    
    if (!notch || !compactContent || !expandedContent) return;
    
    isNotchExpanded = true;
    
    notch.classList.remove('notch-compact');
    notch.classList.add('notch-expanded');
    
    compactContent.style.display = 'none';
    expandedContent.style.display = 'flex';
    
    // Animate nav items in
    setTimeout(() => {
        const navItems = expandedContent.querySelectorAll('.notch-nav-item, .cart-action');
        navItems.forEach((item, index) => {
            setTimeout(() => {
                item.classList.add('slide-visible');
            }, index * 100);
        });
    }, 100);
}

function contractNotch() {
    if (isFullscreenActive || window.innerWidth <= 768) return;
    
    const notch = document.getElementById('dynamic-notch');
    const compactContent = document.getElementById('notch-compact');
    const expandedContent = document.getElementById('notch-expanded');
    
    if (!notch || !compactContent || !expandedContent) return;
    
    isNotchExpanded = false;
    
    // Remove slide-visible class from nav items
    const navItems = expandedContent.querySelectorAll('.notch-nav-item, .cart-action');
    navItems.forEach(item => {
        item.classList.remove('slide-visible');
    });
    
    setTimeout(() => {
        notch.classList.remove('notch-expanded');
        notch.classList.add('notch-compact');
        
        expandedContent.style.display = 'none';
        compactContent.style.display = 'flex';
    }, 200);
}

// FULLSCREEN NAVIGATION
function toggleFullscreen() {
    if (window.innerWidth > 768) return;
    
    if (isFullscreenActive) {
        closeFullscreen();
    } else {
        openFullscreen();
    }
}

function openFullscreen() {
    const fullscreenContent = document.getElementById('notch-fullscreen-content');
    if (!fullscreenContent) return;
    
    isFullscreenActive = true;
    fullscreenContent.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeFullscreen() {
    const fullscreenContent = document.getElementById('notch-fullscreen-content');
    if (!fullscreenContent) return;
    
    isFullscreenActive = false;
    fullscreenContent.classList.remove('active');
    document.body.style.overflow = '';
}

// NAVIGATION FUNCTIONALITY
function initializeNavigation() {
    console.log('Initializing navigation');
    
    // Regular nav items
    const navItems = document.querySelectorAll('.notch-nav-item[data-category]');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.getAttribute('data-category');
            filterProducts(category);
            
            if (isFullscreenActive) {
                closeFullscreen();
            }
        });
    });
    
    // Fullscreen nav items
    const fullscreenNavItems = document.querySelectorAll('.notch-fullscreen-menu-item[data-category]');
    fullscreenNavItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.getAttribute('data-category');
            filterProducts(category);
            closeFullscreen();
        });
    });
    
    // Cart buttons
    const cartButtons = document.querySelectorAll('.cart-action, #fullscreen-cart');
    cartButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            toggleCart();
            
            if (isFullscreenActive) {
                closeFullscreen();
            }
        });
    });
}

// VOICE ASSISTANT
function initializeVoiceAssistant() {
    console.log('Initializing voice assistant');
    const siriIcon = document.getElementById('siri-icon');
    const siriIconFullscreen = document.getElementById('siri-icon-fullscreen');
    
    if (siriIcon) {
        siriIcon.addEventListener('click', toggleVoiceAssistant);
    }
    
    if (siriIconFullscreen) {
        siriIconFullscreen.addEventListener('click', toggleVoiceAssistant);
    }
}

function toggleVoiceAssistant() {
    if (!recognition) {
        console.log('Speech recognition not supported');
        return;
    }
    
    if (isSiriActive) {
        recognition.stop();
    } else {
        recognition.start();
    }
}

// PRODUCTS FUNCTIONALITY
function initializeProducts() {
    console.log('Initializing products');
    const productItems = document.querySelectorAll('.product-item');
    
    productItems.forEach(item => {
        item.addEventListener('click', function() {
            addToCart(this);
        });
    });
}

function filterProducts(category) {
    console.log('Filtering products for category:', category);
    const productItems = document.querySelectorAll('.product-item');
    
    productItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        
        if (category === 'all' || itemCategory === category) {
            item.classList.remove('hidden');
            item.classList.add('animate-in');
        } else {
            item.classList.add('hidden');
            item.classList.remove('animate-in');
        }
    });
}

// CART FUNCTIONALITY
function initializeCart() {
    console.log('Initializing cart');
    const closeCartBtn = document.getElementById('close-cart');
    
    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', closeCart);
    }
    
    renderCart();
}

function addToCart(productElement) {
    const productId = productElement.getAttribute('data-product-id');
    const productPrice = parseInt(productElement.getAttribute('data-price'));
    const productName = productElement.querySelector('h3').textContent;
    const productCategory = productElement.getAttribute('data-category');
    
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: productPrice,
            category: productCategory,
            quantity: 1
        });
    }
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update UI
    updateCartBadges();
    renderCart();
    
    // Visual feedback
    productElement.style.transform = 'scale(0.95)';
    setTimeout(() => {
        productElement.style.transform = '';
    }, 150);
    
    console.log('Added ' + productName + ' to cart');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadges();
    renderCart();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            localStorage.setItem('cart', JSON.stringify(cart));
            renderCart();
        }
    }
    updateCartBadges();
}

function renderCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const totalAmountElement = document.getElementById('total-amount');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        if (totalAmountElement) {
            totalAmountElement.textContent = '0';
        }
        return;
    }
    
    let total = 0;
    let cartHTML = '';
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        cartHTML += '<div class="cart-item">';
        cartHTML += '<div class="cart-item-info">';
        cartHTML += '<h4>' + item.name + '</h4>';
        cartHTML += '<p>R ' + (item.price / 100).toFixed(2) + '</p>';
        cartHTML += '<div class="quantity-controls">';
        cartHTML += '<button onclick="updateQuantity(\'' + item.id + '\', -1)">-</button>';
        cartHTML += '<span>' + item.quantity + '</span>';
        cartHTML += '<button onclick="updateQuantity(\'' + item.id + '\', 1)">+</button>';
        cartHTML += '</div>';
        cartHTML += '</div>';
        cartHTML += '<button class="remove-item" onclick="removeFromCart(\'' + item.id + '\')">';
        cartHTML += '<i class="fas fa-trash"></i>';
        cartHTML += '</button>';
        cartHTML += '</div>';
    });
    
    cartItemsContainer.innerHTML = cartHTML;
    
    if (totalAmountElement) {
        totalAmountElement.textContent = (total / 100).toFixed(2);
    }
}

function updateCartBadges() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartBadges = document.querySelectorAll('.cart-badge-expanded, #cart-count-expanded, #cart-count-fullscreen');
    
    cartBadges.forEach(badge => {
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? 'block' : 'none';
    });
}

function toggleCart() {
    const cartSidebar = document.getElementById('cart-sidebar');
    if (!cartSidebar) return;
    
    if (cartSidebar.classList.contains('open')) {
        closeCart();
    } else {
        openCart();
    }
}

function openCart() {
    const cartSidebar = document.getElementById('cart-sidebar');
    if (cartSidebar) {
        cartSidebar.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
}

function closeCart() {
    const cartSidebar = document.getElementById('cart-sidebar');
    if (cartSidebar) {
        cartSidebar.classList.remove('open');
        document.body.style.overflow = '';
    }
}

// TIME UPDATES
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    
    const timeElements = document.querySelectorAll('#notch-time, #notch-time-expanded, #notch-time-fullscreen');
    timeElements.forEach(element => {
        if (element) {
            element.textContent = timeString;
        }
    });
}

// Update time every minute
setInterval(updateTime, 60000);

// RESPONSIVE BEHAVIOR
function handleResize() {
    const isDesktop = window.innerWidth > 768;
    const voiceAssistant = document.querySelector('.voice-assistant');
    
    // Show/hide voice assistant based on screen size
    if (voiceAssistant) {
        voiceAssistant.style.display = isDesktop ? 'block' : 'none';
    }
    
    // Close fullscreen if switching to desktop
    if (isDesktop && isFullscreenActive) {
        closeFullscreen();
    }
}

window.addEventListener('resize', handleResize);
handleResize();

// KEYBOARD SHORTCUTS
document.addEventListener('keydown', function(event) {
    // ESC key closes overlays
    if (event.key === 'Escape') {
        if (isFullscreenActive) {
            closeFullscreen();
        } else if (document.getElementById('cart-sidebar').classList.contains('open')) {
            closeCart();
        }
    }
});

console.log('BLXCK Website Script Loaded Successfully');
