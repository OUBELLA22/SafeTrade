/**
 * SafeTrade Client-Side Router
 * Handles page navigation, toast notifications, and UI helpers
 */

// Current page state
let currentPage = 'home';
let currentParams = {};

/**
 * Navigate to a page
 */
function navigate(page, params = {}) {
    currentPage = page;
    currentParams = params;

    // Close mobile menu if open
    closeMobileMenu();
    closeUserMenu();

    // Scroll to top
    window.scrollTo(0, 0);

    // Render the page
    renderPage(page, params);

    // Update active nav state
    updateNavActive(page);
}

/**
 * Render a page based on route
 */
function renderPage(page, params = {}) {
    const app = document.getElementById('app');

    // Check if auth is required
    const authRequired = [
        'dashboard', 'sell', 'my-products', 'transactions',
        'transaction-detail', 'notifications', 'profile', 'kyc', 'admin'
    ];

    if (authRequired.includes(page) && !requireAuth()) {
        return;
    }

    // Admin check
    if (page === 'admin' && !api.isAdmin()) {
        showToast('Access denied. Admin privileges required.', 'error');
        navigate('home');
        return;
    }

    switch (page) {
        case 'home':
            app.innerHTML = renderHomePage();
            break;
        case 'login':
            if (api.isAuthenticated()) { navigate('dashboard'); return; }
            app.innerHTML = renderLoginPage();
            break;
        case 'register':
            if (api.isAuthenticated()) { navigate('dashboard'); return; }
            app.innerHTML = renderRegisterPage();
            break;
        case 'marketplace':
            app.innerHTML = renderMarketplacePage();
            loadProducts();
            break;
        case 'product-detail':
            app.innerHTML = renderProductDetailPage();
            if (params.id) loadProductDetail(params.id);
            break;
        case 'sell':
            app.innerHTML = renderSellPage();
            break;
        case 'kyc':
            app.innerHTML = renderKYCPage();
            loadKYCStatus();
            break;
        case 'dashboard':
            app.innerHTML = renderDashboardPage();
            loadDashboard();
            break;
        case 'my-products':
            app.innerHTML = renderMyProductsPage();
            loadMyProducts();
            break;
        case 'transactions':
            app.innerHTML = renderTransactionsPage();
            loadTransactions();
            break;
        case 'transaction-detail':
            app.innerHTML = renderTransactionDetailPage();
            if (params.id) loadTransactionDetail(params.id);
            break;
        case 'notifications':
            app.innerHTML = renderNotificationsPage();
            loadNotifications();
            break;
        case 'profile':
            app.innerHTML = renderProfilePage();
            break;
        case 'how-it-works':
            app.innerHTML = renderHowItWorksPage();
            break;
        case 'admin':
            app.innerHTML = renderAdminPage();
            loadAdminData();
            break;
        default:
            app.innerHTML = render404Page();
    }
}

/**
 * Require authentication - redirects to login if not authed
 */
function requireAuth() {
    if (!api.isAuthenticated()) {
        showToast('Please login to access this page.', 'warning');
        navigate('login');
        return false;
    }
    return true;
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info', duration = 4000) {
    const container = document.getElementById('toastContainer');
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️',
    };
    const titles = {
        success: 'Success',
        error: 'Error',
        warning: 'Warning',
        info: 'Info',
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || icons.info}</span>
        <div class="toast-content">
            <div class="toast-title">${titles[type] || titles.info}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.classList.add('toast-hide'); setTimeout(() => this.parentElement.remove(), 300)">&times;</button>
    `;

    container.appendChild(toast);

    // Auto-remove after duration
    setTimeout(() => {
        if (toast.parentElement) {
            toast.classList.add('toast-hide');
            setTimeout(() => toast.remove(), 300);
        }
    }, duration);
}

/**
 * Update navbar based on auth state
 */
function updateNavbar() {
    const navAuth = document.getElementById('navAuth');
    const navUser = document.getElementById('navUser');
    const userName = document.getElementById('userName');
    const userAvatar = document.getElementById('userAvatar');
    const adminLink = document.getElementById('adminLink');

    if (api.isAuthenticated()) {
        navAuth.classList.add('hidden');
        navUser.classList.remove('hidden');

        const user = api.getUser();
        if (user) {
            userName.textContent = user.username || user.fullName || 'User';
            userAvatar.textContent = (user.fullName || user.username || 'U').charAt(0).toUpperCase();
        }

        // Show admin link if user is admin
        if (api.isAdmin()) {
            adminLink.classList.remove('hidden');
        } else {
            adminLink.classList.add('hidden');
        }

        // Update notification badge
        updateNotificationBadge();
    } else {
        navAuth.classList.remove('hidden');
        navUser.classList.add('hidden');
    }
}

/**
 * Update notification badge count
 */
async function updateNotificationBadge() {
    try {
        const data = await api.getUnreadCount();
        const badge = document.getElementById('notifBadge');
        const count = data.count || data.unreadCount || 0;
        if (count > 0) {
            badge.textContent = count > 99 ? '99+' : count;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    } catch (e) {
        // Ignore notification errors
    }
}

/**
 * Toggle user dropdown menu
 */
function toggleUserMenu() {
    const dropdown = document.getElementById('userDropdown');
    dropdown.classList.toggle('hidden');
}

function closeUserMenu() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) dropdown.classList.add('hidden');
}

/**
 * Toggle mobile navigation
 */
function toggleMobileMenu() {
    const navLinks = document.getElementById('navLinks');
    const navAuth = document.getElementById('navAuth');
    navLinks.classList.toggle('mobile-open');
    navAuth.classList.toggle('mobile-open');
}

function closeMobileMenu() {
    const navLinks = document.getElementById('navLinks');
    const navAuth = document.getElementById('navAuth');
    if (navLinks) navLinks.classList.remove('mobile-open');
    if (navAuth) navAuth.classList.remove('mobile-open');
}

/**
 * Logout function
 */
async function logout() {
    try {
        await api.logout();
    } catch (e) {
        // Ignore
    }
    updateNavbar();
    showToast('You have been logged out.', 'info');
    navigate('home');
}

/**
 * Open modal
 */
function openModal(title, bodyHtml) {
    const overlay = document.getElementById('modalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');

    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    overlay.classList.remove('hidden');
}

/**
 * Close modal
 */
function closeModal() {
    const overlay = document.getElementById('modalOverlay');
    overlay.classList.add('hidden');
}

/**
 * Update active nav link
 */
function updateNavActive(page) {
    const links = document.querySelectorAll('.nav-links a');
    links.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('onclick') || '';
        if (href.includes(`'${page}'`)) {
            link.classList.add('active');
        }
    });
}

/**
 * Render 404 page
 */
function render404Page() {
    return `
        <div class="empty-state">
            <div class="empty-state-icon">🔍</div>
            <h3>Page Not Found</h3>
            <p>The page you're looking for doesn't exist.</p>
            <button class="btn btn-primary" onclick="navigate('home')">Go Home</button>
        </div>
    `;
}

// ============================
// HELPER FUNCTIONS
// ============================

/**
 * Format price in MAD (Moroccan Dirham)
 */
function formatPrice(amount) {
    if (amount === null || amount === undefined) return 'N/A';
    return new Intl.NumberFormat('fr-MA', {
        style: 'currency',
        currency: 'MAD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);
}

/**
 * Format date
 */
function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

/**
 * Format relative time
 */
function formatRelativeTime(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return formatDate(dateStr);
}

/**
 * Get CSS class for status badge
 */
function getStatusClass(status) {
    const map = {
        'active': 'badge-active',
        'available': 'badge-active',
        'pending': 'badge-pending',
        'pending_payment': 'badge-pending',
        'paid': 'badge-paid',
        'delivered': 'badge-delivered',
        'testing': 'badge-testing',
        'completed': 'badge-completed',
        'disputed': 'badge-disputed',
        'refunded': 'badge-refunded',
        'cancelled': 'badge-refunded',
        'rejected': 'badge-disputed',
        'approved': 'badge-active',
        'resolved': 'badge-completed',
    };
    return map[status] || 'badge-neutral';
}

/**
 * Get human-readable category name
 */
function getCategoryName(category) {
    const categories = {
        'software': 'Software & Tools',
        'ebooks': 'E-Books & Guides',
        'courses': 'Online Courses',
        'templates': 'Templates & Designs',
        'music': 'Music & Audio',
        'graphics': 'Graphics & Images',
        'plugins': 'Plugins & Extensions',
        'scripts': 'Scripts & Code',
        'games': 'Games & Gaming',
        'services': 'Digital Services',
        'accounts': 'Accounts & Subscriptions',
        'data': 'Data & Databases',
        'other': 'Other',
    };
    return categories[category] || category || 'Unknown';
}

/**
 * Get category icon (Lucide icon class)
 */
function getCategoryIcon(category) {
    const icons = {
        'software': '<i class="lucide-monitor"></i>',
        'ebooks': '<i class="lucide-book-open"></i>',
        'courses': '<i class="lucide-graduation-cap"></i>',
        'templates': '<i class="lucide-palette"></i>',
        'music': '<i class="lucide-music"></i>',
        'graphics': '<i class="lucide-image"></i>',
        'plugins': '<i class="lucide-plug"></i>',
        'scripts': '<i class="lucide-file-code"></i>',
        'games': '<i class="lucide-gamepad-2"></i>',
        'services': '<i class="lucide-zap"></i>',
        'accounts': '<i class="lucide-user"></i>',
        'data': '<i class="lucide-database"></i>',
        'other': '<i class="lucide-folder"></i>',
    };
    return icons[category] || '<i class="lucide-package"></i>';
}

/**
 * Get KYC level name
 */
function getKYCLevelName(level) {
    const levels = {
        'none': 'Not Verified',
        'basic': 'Basic Verified',
        'verified': 'Fully Verified',
        'trusted': 'Trusted Seller',
    };
    return levels[level] || level || 'None';
}

/**
 * Get KYC badge class
 */
function getKYCBadgeClass(level) {
    const classes = {
        'none': 'kyc-none',
        'basic': 'kyc-basic',
        'verified': 'kyc-verified',
        'trusted': 'kyc-trusted',
    };
    return classes[level] || 'kyc-none';
}

/**
 * Get trust score class
 */
function getTrustScoreClass(score) {
    if (score >= 70) return 'trust-high';
    if (score >= 40) return 'trust-medium';
    return 'trust-low';
}

/**
 * Get status display text
 */
function getStatusText(status) {
    const texts = {
        'pending_payment': 'Pending Payment',
        'paid': 'Paid - Awaiting Delivery',
        'delivered': 'Delivered - Testing',
        'testing': 'In Testing Period',
        'completed': 'Completed',
        'disputed': 'Disputed',
        'refunded': 'Refunded',
        'cancelled': 'Cancelled',
    };
    return texts[status] || status?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Unknown';
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    const userMenu = document.querySelector('.nav-user-menu');
    if (userMenu && !userMenu.contains(e.target)) {
        closeUserMenu();
    }
});
