/**
 * SafeTrade Page Renderers
 * Each function returns HTML string for a page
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
                    <div class="hero-stat-num"><img src="images/logo.svg" alt="" style="height:36px;width:36px;"></div>
                    <div class="hero-stat-label">Escrow Protected</div>
                </div>
                <div class="hero-stat">
                    <div class="hero-stat-num">⚡</div>
                    <div class="hero-stat-label">Instant Delivery</div>
                </div>
                <div class="hero-stat">
                    <div class="hero-stat-num">✅</div>
                    <div class="hero-stat-label">Verified Sellers</div>
                </div>
            </div>
        </div>

        <!-- Features Section -->
        <section class="section">
            <h2 class="section-title">Why Choose SafeTrade?</h2>
            <p class="section-subtitle">The most secure way to buy and sell digital products in Morocco</p>
            <div class="features-grid">
                <div class="feature-card">
                    <div class="feature-icon">🔒</div>
                    <h3>Escrow Protection</h3>
                    <p>Funds are held securely until the buyer confirms the product works as described.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">✅</div>
                    <h3>KYC Verified Sellers</h3>
                    <p>All sellers are identity-verified with multi-level KYC to ensure accountability.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">📋</div>
                    <h3>Verification Questions</h3>
                    <p>Buyers can ask verification questions before purchasing to confirm product authenticity.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">⚖️</div>
                    <h3>Fair Dispute Resolution</h3>
                    <p>Independent mediation for disputes with transparent evidence-based decisions.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">📱</div>
                    <h3>Testing Period</h3>
                    <p>48-hour testing window for buyers to verify digital products before releasing funds.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">🏛️</div>
                    <h3>Legal Compliance</h3>
                    <p>Fully compliant with Moroccan consumer protection and e-commerce laws.</p>
                </div>
            </div>
        </section>

        <!-- How It Works Section -->
        <section class="section">
            <h2 class="section-title">How It Works</h2>
            <p class="section-subtitle">Simple, secure transactions in 4 steps</p>
            <div class="flow">
                <div class="flow-step">
                    <div class="flow-step-num">1</div>
                    <h4>Browse & Buy</h4>
                    <p>Find the digital product you need and place an order</p>
                </div>
                <div class="flow-arrow">→</div>
                <div class="flow-step">
                    <div class="flow-step-num">2</div>
                    <h4>Escrow Payment</h4>
                    <p>Your payment is held safely in escrow</p>
                </div>
                <div class="flow-arrow">→</div>
                <div class="flow-step">
                    <div class="flow-step-num">3</div>
                    <h4>Receive & Test</h4>
                    <p>Seller delivers the product, you get 48h to test</p>
                </div>
                <div class="flow-arrow">→</div>
                <div class="flow-step">
                    <div class="flow-step-num">4</div>
                    <h4>Confirm & Release</h4>
                    <p>Confirm it works, funds are released to seller</p>
                </div>
            </div>
        </section>

        <!-- Categories Section -->
        <section class="section">
            <h2 class="section-title">Browse Categories</h2>
            <p class="section-subtitle">Find exactly what you're looking for</p>
            <div class="categories-grid">
                <div class="category-card" onclick="navigate('marketplace', {category: 'software'})">
                    <div class="category-icon">💻</div>
                    <h4>Software</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'ebooks'})">
                    <div class="category-icon">📚</div>
                    <h4>E-Books</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'courses'})">
                    <div class="category-icon">🎓</div>
                    <h4>Courses</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'templates'})">
                    <div class="category-icon">🎨</div>
                    <h4>Templates</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'graphics'})">
                    <div class="category-icon">🖼️</div>
                    <h4>Graphics</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'plugins'})">
                    <div class="category-icon">🔌</div>
                    <h4>Plugins</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'scripts'})">
                    <div class="category-icon">📜</div>
                    <h4>Scripts</h4>
                </div>
                <div class="category-card" onclick="navigate('marketplace', {category: 'services'})">
                    <div class="category-icon">⚡</div>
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
                            <span class="form-hint">3-20 characters, letters and numbers only</span>
                        </div>
                        <div class="form-group">
                            <label for="regEmail">Email Address <span class="required">*</span></label>
                            <input type="email" id="regEmail" name="email" placeholder="you@example.com" required>
                        </div>
                        <div class="form-group">
                            <label for="regPhone">Phone Number <span class="required">*</span></label>
                            <input type="tel" id="regPhone" name="phone" placeholder="+212 6XX-XXXXXX" required>
                            <span class="form-hint">Moroccan phone number required for verification</span>
                        </div>
                        <div class="form-group">
                            <label for="regPassword">Password <span class="required">*</span></label>
                            <input type="password" id="regPassword" name="password" placeholder="At least 8 characters" required minlength="8">
                            <span class="form-hint">Minimum 8 characters with letters and numbers</span>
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
                        <option value="software" ${selectedCategory === 'software' ? 'selected' : ''}>💻 Software & Tools</option>
                        <option value="ebooks" ${selectedCategory === 'ebooks' ? 'selected' : ''}>📚 E-Books & Guides</option>
                        <option value="courses" ${selectedCategory === 'courses' ? 'selected' : ''}>🎓 Online Courses</option>
                        <option value="templates" ${selectedCategory === 'templates' ? 'selected' : ''}>🎨 Templates & Designs</option>
                        <option value="music" ${selectedCategory === 'music' ? 'selected' : ''}>🎵 Music & Audio</option>
                        <option value="graphics" ${selectedCategory === 'graphics' ? 'selected' : ''}>🖼️ Graphics & Images</option>
                        <option value="plugins" ${selectedCategory === 'plugins' ? 'selected' : ''}>🔌 Plugins & Extensions</option>
                        <option value="scripts" ${selectedCategory === 'scripts' ? 'selected' : ''}>📜 Scripts & Code</option>
                        <option value="games" ${selectedCategory === 'games' ? 'selected' : ''}>🎮 Games</option>
                        <option value="services" ${selectedCategory === 'services' ? 'selected' : ''}>⚡ Digital Services</option>
                        <option value="other">📁 Other</option>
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
            <span class="alert-icon">ℹ️</span>
            <div>
                <strong>Why Verify?</strong> KYC verification builds trust, increases your transaction limits, 
                and is required for selling products. Compliant with Moroccan Law 09-08 (Data Protection).
            </div>
        </div>

        <div id="kycStatusSection">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Loading KYC status...</p>
            </div>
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
                                    <option value="cin">CIN (Carte d'Identité Nationale)</option>
                                    <option value="passport">Passport</option>
                                    <option value="residence">Residence Card</option>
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
                                <select id="kycNationality" required>
                                    <option value="">Select nationality</option>
                                    <option value="MA" selected>Moroccan</option>
                                    <option value="DZ">Algerian</option>
                                    <option value="TN">Tunisian</option>
                                    <option value="FR">French</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="kycAddress">Address</label>
                                <input type="text" id="kycAddress" placeholder="Your current address">
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="kycFrontPhoto">ID Document - Front Side <span class="required">*</span></label>
                            <input type="file" id="kycFrontPhoto" accept="image/*" required onchange="previewImage(this, 'frontPreview')">
                            <span class="form-hint">Clear photo of the front of your ID document (max 5MB)</span>
                            <div id="frontPreview" class="mt-1"></div>
                        </div>
                        <div class="form-group">
                            <label for="kycBackPhoto">ID Document - Back Side</label>
                            <input type="file" id="kycBackPhoto" accept="image/*" onchange="previewImage(this, 'backPreview')">
                            <span class="form-hint">Back side of your ID (required for CIN)</span>
                            <div id="backPreview" class="mt-1"></div>
                        </div>
                        <div class="form-group">
                            <label for="kycSelfie">Selfie with ID <span class="required">*</span></label>
                            <input type="file" id="kycSelfie" accept="image/*" required onchange="previewImage(this, 'selfiePreview')">
                            <span class="form-hint">A photo of you holding your ID document next to your face</span>
                            <div id="selfiePreview" class="mt-1"></div>
                        </div>
                        <div class="form-group">
                            <div class="checkbox-group">
                                <input type="checkbox" id="kycConsent" required>
                                <label for="kycConsent">
                                    I consent to the processing of my personal data for identity verification 
                                    purposes in accordance with Moroccan Law 09-08 on the Protection of Individuals 
                                    with Regard to the Processing of Personal Data. I confirm that all submitted 
                                    information is accurate.
                                </label>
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
            <span class="alert-icon">ℹ️</span>
            <div>
                <strong>Seller Requirements:</strong> You must have at least Basic KYC verification to list products. 
                All products are reviewed to ensure marketplace quality.
            </div>
        </div>

        <div class="card">
            <div class="card-body">
                <form id="sellForm" onsubmit="handleCreateProduct(event)">
                    <div class="form-group">
                        <label for="productTitle">Product Title <span class="required">*</span></label>
                        <input type="text" id="productTitle" placeholder="e.g., Premium WordPress Theme - Business Pro" required minlength="5" maxlength="100">
                        <span class="form-hint">Clear, descriptive title (5-100 characters)</span>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="productCategory">Category <span class="required">*</span></label>
                            <select id="productCategory" required onchange="showCategoryQuestions()">
                                <option value="">Select a category</option>
                                <option value="software">💻 Software & Tools</option>
                                <option value="ebooks">📚 E-Books & Guides</option>
                                <option value="courses">🎓 Online Courses</option>
                                <option value="templates">🎨 Templates & Designs</option>
                                <option value="music">🎵 Music & Audio</option>
                                <option value="graphics">🖼️ Graphics & Images</option>
                                <option value="plugins">🔌 Plugins & Extensions</option>
                                <option value="scripts">📜 Scripts & Code</option>
                                <option value="games">🎮 Games</option>
                                <option value="services">⚡ Digital Services</option>
                                <option value="other">📁 Other</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="productPrice">Price (MAD) <span class="required">*</span></label>
                            <input type="number" id="productPrice" placeholder="0.00" required min="10" step="0.01">
                            <span class="form-hint">Minimum 10 MAD</span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="productDescription">Description <span class="required">*</span></label>
                        <textarea id="productDescription" placeholder="Describe your product in detail. Include features, what's included, requirements, etc." required minlength="20" rows="5"></textarea>
                        <span class="form-hint">Minimum 20 characters. Be thorough - this helps buyers decide.</span>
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
                        <textarea id="productTestingInstructions" placeholder="How can the buyer verify this product works? Provide clear testing steps." rows="3"></textarea>
                        <span class="form-hint">Help buyers verify your product during the testing period</span>
                    </div>

                    <div id="categoryQuestions" class="hidden mt-2">
                        <!-- Dynamic category-specific questions -->
                    </div>

                    <div class="form-group">
                        <label for="productTags">Tags</label>
                        <input type="text" id="productTags" placeholder="e.g., wordpress, theme, business (comma separated)">
                        <span class="form-hint">Comma-separated tags for better discoverability</span>
                    </div>

                    <div class="divider"></div>

                    <div class="form-group">
                        <div class="checkbox-group">
                            <input type="checkbox" id="productTerms" required>
                            <label for="productTerms">
                                I confirm this product is my own or I have the right to sell it. 
                                I agree to SafeTrade's seller terms and Moroccan intellectual property laws.
                            </label>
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
    return `
        <div id="productDetailContent">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Loading product details...</p>
            </div>
        </div>
    `;
}

// ============================
// DASHBOARD PAGE
// ============================
function renderDashboardPage() {
    return `
        <div class="page-header">
            <h1>Dashboard</h1>
            <p>Overview of your SafeTrade activity</p>
        </div>
        <div id="dashboardContent">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        </div>
    `;
}

// ============================
// MY PRODUCTS PAGE
// ============================
function renderMyProductsPage() {
    return `
        <div class="page-header flex justify-between items-center flex-wrap gap-2">
            <div>
                <h1>My Products</h1>
                <p>Manage your listed digital products</p>
            </div>
            <button class="btn btn-primary" onclick="navigate('sell')">➕ List New Product</button>
        </div>
        <div id="myProductsContent">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Loading your products...</p>
            </div>
        </div>
    `;
}

// ============================
// TRANSACTIONS PAGE
// ============================
function renderTransactionsPage() {
    return `
        <div class="page-header">
            <h1>Transactions</h1>
            <p>Track all your purchases and sales</p>
        </div>
        
        <div class="tabs">
            <button class="tab active" onclick="filterTransactions('all', this)">All</button>
            <button class="tab" onclick="filterTransactions('buyer', this)">As Buyer</button>
            <button class="tab" onclick="filterTransactions('seller', this)">As Seller</button>
        </div>

        <div id="transactionsContent">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Loading transactions...</p>
            </div>
        </div>
    `;
}

// ============================
// TRANSACTION DETAIL PAGE
// ============================
function renderTransactionDetailPage() {
    return `
        <div id="transactionDetailContent">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Loading transaction details...</p>
            </div>
        </div>
    `;
}

// ============================
// NOTIFICATIONS PAGE
// ============================
function renderNotificationsPage() {
    return `
        <div class="page-header flex justify-between items-center flex-wrap gap-2">
            <div>
                <h1>Notifications</h1>
                <p>Stay updated on your transactions and account</p>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="markAllRead()">Mark All Read</button>
        </div>
        <div id="notificationsContent">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Loading notifications...</p>
            </div>
        </div>
    `;
}

// ============================
// PROFILE PAGE
// ============================
function renderProfilePage() {
    const user = api.getUser() || {};
    return `
        <div class="page-header">
            <h1>My Profile</h1>
            <p>Manage your account settings</p>
        </div>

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
                            <label for="profileUsername">Username</label>
                            <input type="text" id="profileUsername" value="${escapeHtml(user.username || '')}" disabled>
                            <span class="form-hint">Username cannot be changed</span>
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
                            <textarea id="profileBio" placeholder="Tell others about yourself..." rows="3">${escapeHtml(user.bio || '')}</textarea>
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
                            <div class="flex justify-between">
                                <span class="text-muted">Member Since:</span>
                                <span class="font-semibold">${formatDate(user.createdAt)}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-muted">KYC Level:</span>
                                <span class="kyc-badge ${getKYCBadgeClass(user.kycLevel)}">${getKYCLevelName(user.kycLevel)}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-muted">Trust Score:</span>
                                <span class="trust-score ${getTrustScoreClass(user.trustScore || 0)}">${user.trustScore || 0}/100</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-muted">Role:</span>
                                <span class="font-semibold">${user.role || 'User'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header">Change Password</div>
                    <div class="card-body">
                        <form id="passwordForm" onsubmit="handleChangePassword(event)">
                            <div class="form-group">
                                <label for="currentPassword">Current Password</label>
                                <input type="password" id="currentPassword" required>
                            </div>
                            <div class="form-group">
                                <label for="newPassword">New Password</label>
                                <input type="password" id="newPassword" required minlength="8">
                            </div>
                            <div class="form-group">
                                <label for="confirmNewPassword">Confirm New Password</label>
                                <input type="password" id="confirmNewPassword" required>
                            </div>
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
        <div class="page-header text-center">
            <h1>How SafeTrade Works</h1>
            <p>A complete guide for buyers and sellers</p>
        </div>

        <!-- For Buyers -->
        <section class="section">
            <h2>🛒 For Buyers</h2>
            <div class="card">
                <div class="card-body">
                    <div class="steps">
                        <div class="step done">
                            <div class="step-circle">1</div>
                            <div class="step-label">Browse</div>
                        </div>
                        <div class="step done">
                            <div class="step-circle">2</div>
                            <div class="step-label">Verify</div>
                        </div>
                        <div class="step active">
                            <div class="step-circle">3</div>
                            <div class="step-label">Pay</div>
                        </div>
                        <div class="step">
                            <div class="step-circle">4</div>
                            <div class="step-label">Test</div>
                        </div>
                        <div class="step">
                            <div class="step-circle">5</div>
                            <div class="step-label">Confirm</div>
                        </div>
                    </div>

                    <div class="timeline mt-3">
                        <div class="timeline-item done">
                            <div class="timeline-title">1. Browse the Marketplace</div>
                            <p class="text-muted fs-sm">Search for products by category, price range, or keywords. Review product descriptions, seller trust scores, and KYC verification levels.</p>
                        </div>
                        <div class="timeline-item done">
                            <div class="timeline-title">2. Ask Verification Questions</div>
                            <p class="text-muted fs-sm">Before purchasing, ask the seller specific questions to verify the product's authenticity. Check seller responses and trust score.</p>
                        </div>
                        <div class="timeline-item">
                            <div class="timeline-title">3. Secure Escrow Payment</div>
                            <p class="text-muted fs-sm">Pay using escrow — your money is held securely by SafeTrade and NOT given to the seller yet. The funds are protected throughout the transaction.</p>
                        </div>
                        <div class="timeline-item">
                            <div class="timeline-title">4. Receive & Test (48 hours)</div>
                            <p class="text-muted fs-sm">The seller delivers the product. You have a 48-hour testing period to verify everything works as described.</p>
                        </div>
                        <div class="timeline-item">
                            <div class="timeline-title">5. Confirm or Dispute</div>
                            <p class="text-muted fs-sm">If satisfied, confirm receipt to release payment. If there's an issue, open a dispute for mediation.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- For Sellers -->
        <section class="section">
            <h2>💰 For Sellers</h2>
            <div class="card">
                <div class="card-body">
                    <div class="timeline">
                        <div class="timeline-item done">
                            <div class="timeline-title">1. Complete KYC Verification</div>
                            <p class="text-muted fs-sm">Verify your identity to build trust and unlock selling features. Higher verification = more buyer confidence.</p>
                        </div>
                        <div class="timeline-item done">
                            <div class="timeline-title">2. List Your Product</div>
                            <p class="text-muted fs-sm">Create a detailed listing with clear description, category, price, and delivery method. Good listings sell faster.</p>
                        </div>
                        <div class="timeline-item">
                            <div class="timeline-title">3. Respond to Questions</div>
                            <p class="text-muted fs-sm">Answer buyer verification questions promptly. Quick, detailed answers increase your trust score and conversion rate.</p>
                        </div>
                        <div class="timeline-item">
                            <div class="timeline-title">4. Deliver the Product</div>
                            <p class="text-muted fs-sm">Once payment is confirmed in escrow, deliver the product via the agreed method. Provide clear access instructions.</p>
                        </div>
                        <div class="timeline-item">
                            <div class="timeline-title">5. Get Paid</div>
                            <p class="text-muted fs-sm">Once the buyer confirms receipt (or after the testing period expires without dispute), funds are released to you.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Legal Compliance -->
        <section class="section">
            <h2>🏛️ Legal Compliance & Protection</h2>
            <div class="card">
                <div class="card-body">
                    <div class="alert alert-info mb-2">
                        <span class="alert-icon">⚖️</span>
                        <div>SafeTrade operates in full compliance with Moroccan e-commerce and consumer protection laws.</div>
                    </div>
                    <div class="grid-2">
                        <div>
                            <h4>Consumer Protection</h4>
                            <ul style="list-style: disc; padding-left: 1.5rem; color: var(--text-muted); font-size: 0.9rem;">
                                <li>Law 31-08: Consumer Protection Rights</li>
                                <li>Right of withdrawal within testing period</li>
                                <li>Clear pricing with no hidden fees</li>
                                <li>Mandatory seller identification</li>
                            </ul>
                        </div>
                        <div>
                            <h4>Data Protection</h4>
                            <ul style="list-style: disc; padding-left: 1.5rem; color: var(--text-muted); font-size: 0.9rem;">
                                <li>Law 09-08: Personal Data Protection</li>
                                <li>CNDP registration & compliance</li>
                                <li>Encrypted data storage</li>
                                <li>Consent-based data processing</li>
                            </ul>
                        </div>
                        <div>
                            <h4>Electronic Commerce</h4>
                            <ul style="list-style: disc; padding-left: 1.5rem; color: var(--text-muted); font-size: 0.9rem;">
                                <li>Law 53-05: Electronic Exchange</li>
                                <li>Legally binding digital contracts</li>
                                <li>Electronic signature validity</li>
                                <li>Transaction traceability</li>
                            </ul>
                        </div>
                        <div>
                            <h4>Financial Regulations</h4>
                            <ul style="list-style: disc; padding-left: 1.5rem; color: var(--text-muted); font-size: 0.9rem;">
                                <li>Bank Al-Maghrib compliance</li>
                                <li>Anti-money laundering (AML) checks</li>
                                <li>Escrow fund management standards</li>
                                <li>Transparent fee structure</li>
                            </ul>
                        </div>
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
        <div class="page-header">
            <h1>⚙️ Admin Panel</h1>
            <p>Platform administration and management</p>
        </div>

        <div class="tabs">
            <button class="tab active" onclick="showAdminTab('stats', this)">📊 Statistics</button>
            <button class="tab" onclick="showAdminTab('kyc', this)">✅ KYC Reviews</button>
            <button class="tab" onclick="showAdminTab('disputes', this)">⚖️ Disputes</button>
        </div>

        <div id="adminTabStats" class="tab-content active">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Loading statistics...</p>
            </div>
        </div>

        <div id="adminTabKyc" class="tab-content">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Loading KYC requests...</p>
            </div>
        </div>

        <div id="adminTabDisputes" class="tab-content">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Loading disputes...</p>
            </div>
        </div>
    `;
}
