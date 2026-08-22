/**
 * SafeTrade Page Renderers - Professional Icons (Lucide)
 */

// ============================
// HOME PAGE
// ============================
function renderHomePage() {
    return `
        <div class="hero">
            <h1>Buy & Sell Digital Products Safely</h1>
            <p>SafeTrade protects both buyers and sellers with secure escrow transactions. 
               Your money is safe until you confirm the product works.</p>
            <div class="hero-actions">
                <button class="btn btn-primary btn-lg" onclick="navigate('marketplace')">Browse Marketplace</button>
                <button class="btn btn-outline btn-lg" onclick="navigate('how-it-works')">How It Works</button>
            </div>
            <div class="hero-stats">
                <div class="hero-stat">
                    <div class="hero-stat-num"><i class="lucide-shield-check" style="font-size:2rem;"></i></div>
                    <div class="hero-stat-label">Escrow Protected</div>
                </div>
                <div class="hero-stat">
                    <div class="hero-stat-num"><i class="lucide-zap" style="font-size:2rem;"></i></div>
                    <div class="hero-stat-label">Instant Delivery</div>
                </div>
                <div class="hero-stat">
                    <div class="hero-stat-num"><i class="lucide-badge-check" style="font-size:2rem;"></i></div>
                    <div class="hero-stat-label">Verified Sellers</div>
                </div>
            </div>
        </div>

        <section class="section">
            <h2 class="section-title">Why Choose SafeTrade?</h2>
            <p class="section-subtitle">The most secure way to buy and sell digital products in Morocco</p>
            <div class="features-grid">
                <div class="feature-card">
                    <div class="feature-icon"><i class="lucide-lock"></i></div>
                    <h3>Escrow Protection</h3>
                    <p>Funds are held securely until the buyer confirms the product works as described.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon"><i class="lucide-shield-check"></i></div>
                    <h3>KYC Verified Sellers</h3>
                    <p>All sellers are identity-verified with multi-level KYC to ensure accountability.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon"><i class="lucide-clipboard-check"></i></div>
                    <h3>Verification Questions</h3>
                    <p>Buyers can ask verification questions before purchasing to confirm product authenticity.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon"><i class="lucide-scale"></i></div>
                    <h3>Fair Dispute Resolution</h3>
                    <p>Independent mediation for disputes with transparent evidence-based decisions.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon"><i class="lucide-clock"></i></div>
                    <h3>Testing Period</h3>
                    <p>48-hour testing window for buyers to verify digital products before releasing funds.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon"><i class="lucide-landmark"></i></div>
                    <h3>Legal Compliance</h3>
                    <p>Fully compliant with Moroccan consumer protection and e-commerce laws.</p>
                </div>
            </div>
        </section>

        <section class="section">
            <h2 class="section-title">How It Works</h2>
            <p class="section-subtitle">Simple, secure transactions in 4 steps</p>
            <div class="flow">
                <div class="flow-step">
                    <div class="flow-step-num">1</div>
                    <h4>Browse & Buy</h4>
                    <p>Find the digital product you need and place an order</p>
                </div>
                <div class="flow-arrow">&rarr;</div>
                <div class="flow-step">
                    <div class="flow-step-num">2</div>
                    <h4>Escrow Payment</h4>
                    <p>Your payment is held safely in escrow</p>
                </div>
                <div class="flow-arrow">&rarr;</div>
                <div class="flow-step">
                    <div class="flow-step-num">3</div>
                    <h4>Receive & Test</h4>
                    <p>Seller delivers the product, you get 48h to test</p>
                </div>
                <div class="flow-arrow">&rarr;</div>
                <div class="flow-step">
                    <div class="flow-step-num">4</div>
                    <h4>Confirm & Release</h4>
                    <p>Confirm it works, funds are released to seller</p>
                </div>
            </div>
        </section>

        <section class="section">
            <h2 class="section-title">Browse Categories</h2>
            <p class="section-subtitle">Find exactly what you're looking for</p>
            <div class="categories-grid">
                <div class="category-card" onclick="navigate('marketplace', {category: 'software'})">
                    <div class="category-icon"><i class="lucide-monitor"></i></div>
                    <h4>Software</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'ebooks'})">
                    <div class="category-icon"><i class="lucide-book-open"></i></div>
                    <h4>E-Books</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'courses'})">
                    <div class="category-icon"><i class="lucide-graduation-cap"></i></div>
                    <h4>Courses</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'templates'})">
                    <div class="category-icon"><i class="lucide-palette"></i></div>
                    <h4>Templates</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'graphics'})">
                    <div class="category-icon"><i class="lucide-image"></i></div>
                    <h4>Graphics</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'plugins'})">
                    <div class="category-icon"><i class="lucide-plug"></i></div>
                    <h4>Plugins</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'scripts'})">
                    <div class="category-icon"><i class="lucide-file-code"></i></div>
                    <h4>Scripts</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'services'})">
                    <div class="category-icon"><i class="lucide-zap"></i></div>
                    <h4>Services</h4>
                </div>
            </div>
        </section>
    `;
}

// ============================
// LOGIN PAGE
// ============================
function renderLoginPage() {
    return `
        <div class="auth-container">
            <div class="card">
                <div class="card-body">
                    <div class="auth-header">
                        <h1>Welcome Back</h1>
                        <p>Sign in to your SafeTrade account</p>
                    </div>
                    <form id="loginForm" onsubmit="handleLogin(event)">
                        <div class="form-group">
                            <label for="loginEmail">Email Address</label>
                            <input type="email" id="loginEmail" name="email" placeholder="you@example.com" required>
                        </div>
                        <div class="form-group">
                            <label for="loginPassword">Password</label>
                            <input type="password" id="loginPassword" name="password" placeholder="Enter your password" required minlength="6">
                        </div>
                        <button type="submit" class="btn btn-primary btn-block btn-lg" id="loginBtn">Sign In</button>
                    </form>
                    <div class="auth-footer">
                        Don't have an account? <a href="#" onclick="navigate('register'); return false;">Create one</a>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ============================
// REGISTER PAGE
// ============================
function renderRegisterPage() {
    return `
        <div class="auth-container">
            <div class="card">
                <div class="card-body">
                    <div class="auth-header">
                        <h1>Create Account</h1>
                        <p>Join SafeTrade and start trading safely</p>
                    </div>
                    <form id="registerForm" onsubmit="handleRegister(event)">
                        <div class="form-group">
                            <label for="regFullName">Full Name <span class="required">*</span></label>
                            <input type="text" id="regFullName" name="fullName" placeholder="Your full legal name" required>
                        </div>
                        <div class="form-group">
                            <label for="regUsername">Username <span class="required">*</span></label>
                            <input type="text" id="regUsername" name="username" placeholder="Choose a username" required minlength="3">
                        </div>
                        <div class="form-group">
                            <label for="regEmail">Email Address <span class="required">*</span></label>
                            <input type="email" id="regEmail" name="email" placeholder="you@example.com" required>
                        </div>
                        <div class="form-group">
                            <label for="regPhone">Phone Number</label>
                            <input type="tel" id="regPhone" name="phone" placeholder="+212 6XX-XXXXXX">
                            <span class="form-hint">Phone number for higher verification level</span>
                        </div>
                        <div class="form-group">
                            <label for="regPassword">Password <span class="required">*</span></label>
                            <input type="password" id="regPassword" name="password" placeholder="At least 8 characters" required minlength="8">
                        </div>
                        <div class="form-group">
                            <label for="regConfirmPassword">Confirm Password <span class="required">*</span></label>
                            <input type="password" id="regConfirmPassword" name="confirmPassword" placeholder="Re-enter your password" required>
                        </div>
                        <div class="form-group">
                            <div class="checkbox-group">
                                <input type="checkbox" id="regTerms" required>
                                <label for="regTerms">I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a> in accordance with Moroccan Law 09-08.</label>
                            </div>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block btn-lg" id="registerBtn">Create Account</button>
                    </form>
                    <div class="auth-footer">
                        Already have an account? <a href="#" onclick="navigate('login'); return false;">Sign in</a>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ============================
// MARKETPLACE PAGE
// ============================
function renderMarketplacePage() {
    const selectedCategory = currentParams.category || '';
    return `
        <div class="page-header">
            <h1>Marketplace</h1>
            <p>Discover verified digital products with escrow protection</p>
        </div>
        
        <div class="search-bar">
            <input type="search" id="searchInput" placeholder="Search products..." oninput="debounceSearch()" value="">
            <button class="btn btn-primary" onclick="loadProducts()">Search</button>
        </div>

        <div class="marketplace-layout">
            <aside class="filters-sidebar">
                <h3>Filters</h3>
                <div class="filter-group">
                    <label for="filterCategory">Category</label>
                    <select id="filterCategory" onchange="loadProducts()">
                        <option value="">All Categories</option>
                        <option value="software" ${selectedCategory === 'software' ? 'selected' : ''}>Software & Tools</option>
                        <option value="ebooks" ${selectedCategory === 'ebooks' ? 'selected' : ''}>E-Books & Guides</option>
                        <option value="courses" ${selectedCategory === 'courses' ? 'selected' : ''}>Online Courses</option>
                        <option value="templates" ${selectedCategory === 'templates' ? 'selected' : ''}>Templates & Designs</option>
                        <option value="graphics" ${selectedCategory === 'graphics' ? 'selected' : ''}>Graphics & Images</option>
                        <option value="plugins" ${selectedCategory === 'plugins' ? 'selected' : ''}>Plugins & Extensions</option>
                        <option value="scripts" ${selectedCategory === 'scripts' ? 'selected' : ''}>Scripts & Code</option>
                        <option value="services" ${selectedCategory === 'services' ? 'selected' : ''}>Digital Services</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div class="filter-group">
                    <label for="filterPrice">Max Price (MAD)</label>
                    <input type="number" id="filterPrice" placeholder="No limit" min="0" onchange="loadProducts()">
                </div>
                <div class="filter-group">
                    <label for="filterSort">Sort By</label>
                    <select id="filterSort" onchange="loadProducts()">
                        <option value="newest">Newest First</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="popular">Most Popular</option>
                    </select>
                </div>
                <button class="btn btn-secondary btn-block btn-sm" onclick="clearFilters()">Clear Filters</button>
            </aside>
            <div id="productsContainer">
                <div class="loading-spinner">
                    <div class="spinner"></div>
                    <p>Loading products...</p>
                </div>
            </div>
        </div>
    `;
}

// ============================
// KYC PAGE
// ============================
function renderKYCPage() {
    return `
        <div class="page-header">
            <h1>KYC Verification</h1>
            <p>Complete identity verification to unlock full platform features</p>
        </div>

        <div class="alert alert-info">
            <span class="alert-icon"><i class="lucide-info"></i></span>
            <div>
                <strong>Why Verify?</strong> KYC verification builds trust, increases your transaction limits, 
                and is required for selling products. Compliant with Moroccan Law 09-08 (Data Protection).
            </div>
        </div>

        <div id="kycStatusSection">
            <div class="loading-spinner"><div class="spinner"></div><p>Loading KYC status...</p></div>
        </div>

        <div id="kycFormSection" class="hidden">
            <div class="card mt-3">
                <div class="card-header">Submit KYC Documents</div>
                <div class="card-body">
                    <form id="kycForm" onsubmit="handleKYCSubmit(event)">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="kycIdType">ID Document Type <span class="required">*</span></label>
                                <select id="kycIdType" required>
                                    <option value="">Select document type</option>
                                    <option value="cin">CIN (Carte d'Identite Nationale)</option>
                                    <option value="passport">Passport</option>
                                    <option value="drivers_license">Driver's License</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="kycIdNumber">Document Number <span class="required">*</span></label>
                                <input type="text" id="kycIdNumber" placeholder="e.g., AB123456" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="kycFullName">Full Legal Name <span class="required">*</span></label>
                                <input type="text" id="kycFullName" placeholder="As shown on ID document" required>
                            </div>
                            <div class="form-group">
                                <label for="kycDOB">Date of Birth <span class="required">*</span></label>
                                <input type="date" id="kycDOB" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="kycNationality">Nationality <span class="required">*</span></label>
                                <input type="text" id="kycNationality" value="Moroccan" required>
                            </div>
                            <div class="form-group">
                                <label for="kycAddress">Address</label>
                                <input type="text" id="kycAddress" placeholder="Your current address">
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="kycFrontPhoto">ID Document - Front Side <span class="required">*</span></label>
                            <input type="file" id="kycFrontPhoto" accept="image/*" required onchange="previewImage(this, 'frontPreview')">
                            <span class="form-hint">Clear photo of the front of your ID (max 5MB)</span>
                            <div id="frontPreview" class="mt-1"></div>
                        </div>
                        <div class="form-group">
                            <label for="kycBackPhoto">ID Document - Back Side</label>
                            <input type="file" id="kycBackPhoto" accept="image/*" onchange="previewImage(this, 'backPreview')">
                            <div id="backPreview" class="mt-1"></div>
                        </div>
                        <div class="form-group">
                            <label for="kycSelfie">Selfie Holding ID + Date Note <span class="required">*</span></label>
                            <input type="file" id="kycSelfie" accept="image/*" required onchange="previewImage(this, 'selfiePreview')">
                            <span class="form-hint">Photo of you holding your ID next to your face with a note "SafeTrade [date]"</span>
                            <div id="selfiePreview" class="mt-1"></div>
                        </div>
                        <div class="form-group">
                            <div class="checkbox-group">
                                <input type="checkbox" id="kycConsent" required>
                                <label for="kycConsent">I consent to the processing of my personal data for identity verification in accordance with Moroccan Law 09-08 (CNDP). I confirm all submitted information is accurate.</label>
                            </div>
                        </div>
                        <button type="submit" class="btn btn-primary btn-lg" id="kycSubmitBtn">Submit Verification</button>
                    </form>
                </div>
            </div>
        </div>
    `;
}

// ============================
// SELL PAGE
// ============================
function renderSellPage() {
    return `
        <div class="page-header">
            <h1>Sell a Product</h1>
            <p>List your digital product on the marketplace</p>
        </div>

        <div class="alert alert-info">
            <span class="alert-icon"><i class="lucide-info"></i></span>
            <div><strong>Seller Requirements:</strong> You must have KYC verification to list products.</div>
        </div>

        <div class="card">
            <div class="card-body">
                <form id="sellForm" onsubmit="handleCreateProduct(event)">
                    <div class="form-group">
                        <label for="productTitle">Product Title <span class="required">*</span></label>
                        <input type="text" id="productTitle" placeholder="e.g., Premium WordPress Theme" required minlength="5" maxlength="100">
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="productCategory">Category <span class="required">*</span></label>
                            <select id="productCategory" required onchange="showCategoryQuestions()">
                                <option value="">Select a category</option>
                                <option value="software">Software & Tools</option>
                                <option value="ebooks">E-Books & Guides</option>
                                <option value="courses">Online Courses</option>
                                <option value="templates">Templates & Designs</option>
                                <option value="graphics">Graphics & Images</option>
                                <option value="plugins">Plugins & Extensions</option>
                                <option value="scripts">Scripts & Code</option>
                                <option value="services">Digital Services</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="productPrice">Price (MAD) <span class="required">*</span></label>
                            <input type="number" id="productPrice" placeholder="0.00" required min="10" step="0.01">
                            <span class="form-hint">Minimum 10 MAD. Platform fee: 5%</span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="productDescription">Description <span class="required">*</span></label>
                        <textarea id="productDescription" placeholder="Describe your product in detail..." required minlength="20" rows="5"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="productDelivery">Delivery Method <span class="required">*</span></label>
                        <select id="productDelivery" required>
                            <option value="">How will you deliver?</option>
                            <option value="download_link">Download Link</option>
                            <option value="email">Email Delivery</option>
                            <option value="account_credentials">Account Credentials</option>
                            <option value="api_access">API Access</option>
                            <option value="manual">Manual Delivery</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="productTestingInstructions">Testing Instructions</label>
                        <textarea id="productTestingInstructions" placeholder="How can the buyer verify this product works?" rows="3"></textarea>
                    </div>
                    <div id="categoryQuestions" class="hidden mt-2"></div>
                    <div class="form-group">
                        <label for="productTags">Tags</label>
                        <input type="text" id="productTags" placeholder="e.g., wordpress, theme, business (comma separated)">
                    </div>
                    <div class="divider"></div>
                    <div class="form-group">
                        <div class="checkbox-group">
                            <input type="checkbox" id="productTerms" required>
                            <label for="productTerms">I confirm this product is my own or I have the right to sell it.</label>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary btn-lg" id="sellSubmitBtn">List Product</button>
                </form>
            </div>
        </div>
    `;
}

// ============================
// PRODUCT DETAIL PAGE
// ============================
function renderProductDetailPage() {
    return `<div id="productDetailContent"><div class="loading-spinner"><div class="spinner"></div><p>Loading product...</p></div></div>`;
}

// ============================
// DASHBOARD PAGE
// ============================
function renderDashboardPage() {
    return `
        <div class="page-header"><h1>Dashboard</h1><p>Overview of your SafeTrade activity</p></div>
        <div id="dashboardContent"><div class="loading-spinner"><div class="spinner"></div><p>Loading dashboard...</p></div></div>
    `;
}

// ============================
// MY PRODUCTS PAGE
// ============================
function renderMyProductsPage() {
    return `
        <div class="page-header flex justify-between items-center flex-wrap gap-2">
            <div><h1>My Products</h1><p>Manage your listed digital products</p></div>
            <button class="btn btn-primary" onclick="navigate('sell')">+ List New Product</button>
        </div>
        <div id="myProductsContent"><div class="loading-spinner"><div class="spinner"></div><p>Loading...</p></div></div>
    `;
}

// ============================
// TRANSACTIONS PAGE
// ============================
function renderTransactionsPage() {
    return `
        <div class="page-header"><h1>Transactions</h1><p>Track all your purchases and sales</p></div>
        <div class="tabs">
            <button class="tab active" onclick="filterTransactions('all', this)">All</button>
            <button class="tab" onclick="filterTransactions('buyer', this)">As Buyer</button>
            <button class="tab" onclick="filterTransactions('seller', this)">As Seller</button>
        </div>
        <div id="transactionsContent"><div class="loading-spinner"><div class="spinner"></div><p>Loading...</p></div></div>
    `;
}

// ============================
// TRANSACTION DETAIL PAGE
// ============================
function renderTransactionDetailPage() {
    return `<div id="transactionDetailContent"><div class="loading-spinner"><div class="spinner"></div><p>Loading...</p></div></div>`;
}

// ============================
// NOTIFICATIONS PAGE
// ============================
function renderNotificationsPage() {
    return `
        <div class="page-header flex justify-between items-center flex-wrap gap-2">
            <div><h1>Notifications</h1><p>Stay updated on your transactions</p></div>
            <button class="btn btn-secondary btn-sm" onclick="markAllRead()">Mark All Read</button>
        </div>
        <div id="notificationsContent"><div class="loading-spinner"><div class="spinner"></div><p>Loading...</p></div></div>
    `;
}

// ============================
// PROFILE PAGE
// ============================
function renderProfilePage() {
    const user = api.getUser() || {};
    return `
        <div class="page-header"><h1>My Profile</h1><p>Manage your account settings</p></div>
        <div class="grid-2">
            <div class="card">
                <div class="card-header">Account Information</div>
                <div class="card-body">
                    <form id="profileForm" onsubmit="handleUpdateProfile(event)">
                        <div class="form-group">
                            <label for="profileFullName">Full Name</label>
                            <input type="text" id="profileFullName" value="${escapeHtml(user.fullName || '')}" required>
                        </div>
                        <div class="form-group">
                            <label for="profileEmail">Email</label>
                            <input type="email" id="profileEmail" value="${escapeHtml(user.email || '')}" required>
                        </div>
                        <div class="form-group">
                            <label for="profilePhone">Phone</label>
                            <input type="tel" id="profilePhone" value="${escapeHtml(user.phone || '')}">
                        </div>
                        <div class="form-group">
                            <label for="profileBio">Bio</label>
                            <textarea id="profileBio" rows="3">${escapeHtml(user.bio || '')}</textarea>
                        </div>
                        <button type="submit" class="btn btn-primary" id="profileSaveBtn">Save Changes</button>
                    </form>
                </div>
            </div>
            <div>
                <div class="card mb-2">
                    <div class="card-header">Account Stats</div>
                    <div class="card-body">
                        <div class="flex flex-col gap-1">
                            <div class="flex justify-between"><span class="text-muted">Member Since:</span><span class="font-semibold">${formatDate(user.createdAt)}</span></div>
                            <div class="flex justify-between"><span class="text-muted">KYC Level:</span><span class="kyc-badge ${getKYCBadgeClass(user.kycLevel)}">${getKYCLevelName(user.kycLevel)}</span></div>
                            <div class="flex justify-between"><span class="text-muted">Trust Score:</span><span class="trust-score ${getTrustScoreClass(user.trustScore || 0)}">${user.trustScore || 0}/100</span></div>
                        </div>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header">Change Password</div>
                    <div class="card-body">
                        <form id="passwordForm" onsubmit="handleChangePassword(event)">
                            <div class="form-group"><label>Current Password</label><input type="password" id="currentPassword" required></div>
                            <div class="form-group"><label>New Password</label><input type="password" id="newPassword" required minlength="8"></div>
                            <div class="form-group"><label>Confirm New Password</label><input type="password" id="confirmNewPassword" required></div>
                            <button type="submit" class="btn btn-outline">Update Password</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ============================
// HOW IT WORKS PAGE
// ============================
function renderHowItWorksPage() {
    return `
        <div class="page-header text-center"><h1>How SafeTrade Works</h1><p>A complete guide for buyers and sellers</p></div>

        <section class="section">
            <h2>For Buyers</h2>
            <div class="card">
                <div class="card-body">
                    <div class="timeline mt-2">
                        <div class="timeline-item done"><div class="timeline-title">1. Browse the Marketplace</div><p class="text-muted fs-sm">Search for products by category, price range, or keywords.</p></div>
                        <div class="timeline-item done"><div class="timeline-title">2. Ask Verification Questions</div><p class="text-muted fs-sm">Verify the product's authenticity before purchasing.</p></div>
                        <div class="timeline-item"><div class="timeline-title">3. Secure Escrow Payment</div><p class="text-muted fs-sm">Your money is held securely — NOT given to the seller yet.</p></div>
                        <div class="timeline-item"><div class="timeline-title">4. Receive & Test (24-72 hours)</div><p class="text-muted fs-sm">Seller delivers. You get a testing period to verify everything works.</p></div>
                        <div class="timeline-item"><div class="timeline-title">5. Confirm or Dispute</div><p class="text-muted fs-sm">Satisfied? Confirm to release payment. Problem? Open a dispute.</p></div>
                    </div>
                </div>
            </div>
        </section>

        <section class="section">
            <h2>For Sellers</h2>
            <div class="card">
                <div class="card-body">
                    <div class="timeline">
                        <div class="timeline-item done"><div class="timeline-title">1. Complete KYC Verification</div><p class="text-muted fs-sm">Verify your identity (ID + Selfie) to start selling.</p></div>
                        <div class="timeline-item done"><div class="timeline-title">2. List Your Product</div><p class="text-muted fs-sm">Create a detailed listing with description, price, and delivery method.</p></div>
                        <div class="timeline-item"><div class="timeline-title">3. Respond to Questions</div><p class="text-muted fs-sm">Answer buyer questions promptly to build trust.</p></div>
                        <div class="timeline-item"><div class="timeline-title">4. Deliver the Product</div><p class="text-muted fs-sm">Once payment is in escrow, deliver via the agreed method.</p></div>
                        <div class="timeline-item"><div class="timeline-title">5. Get Paid</div><p class="text-muted fs-sm">Funds are released after buyer confirms or testing period expires.</p></div>
                    </div>
                </div>
            </div>
        </section>

        <section class="section">
            <h2>Legal Compliance & Protection</h2>
            <div class="card">
                <div class="card-body">
                    <div class="grid-2">
                        <div><h4>Consumer Protection</h4><ul style="list-style:disc;padding-left:1.5rem;color:var(--text-muted);font-size:0.9rem;"><li>Law 31-08: Consumer Protection</li><li>Right of withdrawal</li><li>No hidden fees</li></ul></div>
                        <div><h4>Data Protection</h4><ul style="list-style:disc;padding-left:1.5rem;color:var(--text-muted);font-size:0.9rem;"><li>Law 09-08: CNDP Compliance</li><li>Encrypted storage</li><li>Consent-based processing</li></ul></div>
                        <div><h4>Electronic Commerce</h4><ul style="list-style:disc;padding-left:1.5rem;color:var(--text-muted);font-size:0.9rem;"><li>Law 53-05: Digital contracts</li><li>Electronic signature valid</li><li>Transaction traceability</li></ul></div>
                        <div><h4>Financial Regulations</h4><ul style="list-style:disc;padding-left:1.5rem;color:var(--text-muted);font-size:0.9rem;"><li>Bank Al-Maghrib compliance</li><li>AML/KYC checks</li><li>Transparent fees</li></ul></div>
                    </div>
                </div>
            </div>
        </section>

        <div class="text-center mt-3">
            <button class="btn btn-primary btn-lg" onclick="navigate('marketplace')">Start Trading Now</button>
        </div>
    `;
}

// ============================
// ADMIN PAGE
// ============================
function renderAdminPage() {
    return `
        <div class="page-header"><h1>Admin Panel</h1><p>Platform administration</p></div>
        <div class="tabs">
            <button class="tab active" onclick="showAdminTab('stats', this)">Statistics</button>
            <button class="tab" onclick="showAdminTab('kyc', this)">KYC Reviews</button>
            <button class="tab" onclick="showAdminTab('disputes', this)">Disputes</button>
        </div>
        <div id="adminTabStats" class="tab-content active"><div class="loading-spinner"><div class="spinner"></div></div></div>
        <div id="adminTabKyc" class="tab-content"><div class="loading-spinner"><div class="spinner"></div></div></div>
        <div id="adminTabDisputes" class="tab-content"><div class="loading-spinner"><div class="spinner"></div></div></div>
    `;
}
