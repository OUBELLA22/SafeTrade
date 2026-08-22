/**
 * SafeTrade Application Logic
 * Handles all interactive behavior, form submissions, and data loading
 */

// ============================
// INITIALIZATION
// ============================
document.addEventListener('DOMContentLoaded', () => {
    // Update navbar based on auth state
    updateNavbar();

    // Navigate to home page
    navigate('home');

    // Set up periodic notification check
    if (api.isAuthenticated()) {
        setInterval(updateNotificationBadge, 60000); // Check every minute
    }
});

// ============================
// AUTHENTICATION HANDLERS
// ============================

/**
 * Handle login form submission
 */
async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const btn = document.getElementById('loginBtn');

    btn.disabled = true;
    btn.textContent = 'Signing in...';

    try {
        await api.login(email, password);
        updateNavbar();
        showToast('Welcome back! You are now logged in.', 'success');
        navigate('dashboard');
    } catch (error) {
        showToast(error.message || 'Login failed. Please check your credentials.', 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Sign In';
    }
}

/**
 * Handle registration form submission
 */
async function handleRegister(event) {
    event.preventDefault();

    const fullName = document.getElementById('regFullName').value.trim();
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const phone = document.getElementById('regPhone').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;

    // Validate passwords match
    if (password !== confirmPassword) {
        showToast('Passwords do not match.', 'error');
        return;
    }

    const btn = document.getElementById('registerBtn');
    btn.disabled = true;
    btn.textContent = 'Creating account...';

    try {
        await api.register({ fullName, username, email, phone, password });
        updateNavbar();
        showToast('Account created successfully! Welcome to SafeTrade.', 'success');
        navigate('dashboard');
    } catch (error) {
        showToast(error.message || 'Registration failed. Please try again.', 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Create Account';
    }
}

// ============================
// KYC HANDLERS
// ============================

/**
 * Load KYC status
 */
async function loadKYCStatus() {
    try {
        const data = await api.getKYCStatus();
        const section = document.getElementById('kycStatusSection');
        const formSection = document.getElementById('kycFormSection');

        const status = data.status || data.kycLevel || 'none';
        const statusInfo = {
            'none': { badge: 'badge-neutral', icon: '', text: 'Not Verified', showForm: true },
            'pending': { badge: 'badge-pending', icon: '', text: 'Pending Review', showForm: false },
            'basic': { badge: 'badge-active', icon: '', text: 'Basic Verified', showForm: true },
            'verified': { badge: 'badge-completed', icon: '', text: 'Fully Verified', showForm: false },
            'trusted': { badge: 'badge-completed', icon: '', text: 'Trusted', showForm: false },
            'rejected': { badge: 'badge-disputed', icon: '', text: 'Rejected', showForm: true },
        };

        const info = statusInfo[status] || statusInfo['none'];

        section.innerHTML = `
            <div class="card">
                <div class="card-body">
                    <div class="flex items-center gap-2 mb-2">
                        <span style="font-size: 2rem;">${info.icon}</span>
                        <div>
                            <h3>Current Status: <span class="badge ${info.badge}">${info.text}</span></h3>
                            <p class="text-muted">KYC Level: ${getKYCLevelName(status)}</p>
                        </div>
                    </div>
                    ${data.rejectionReason ? `
                        <div class="alert alert-danger">
                            <span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span>
                            <div><strong>Rejection Reason:</strong> ${escapeHtml(data.rejectionReason)}</div>
                        </div>
                    ` : ''}
                    ${status === 'pending' ? `
                        <div class="alert alert-warning">
                            <span class="alert-icon"></span>
                            <div>Your KYC application is currently being reviewed. This typically takes 24-48 hours.</div>
                        </div>
                    ` : ''}
                    <div class="mt-2">
                        <h4>Verification Levels</h4>
                        <div class="trust-bar mt-1" style="height: 8px;">
                            <div class="trust-bar-fill trust-high" style="width: ${status === 'trusted' ? '100' : status === 'verified' ? '75' : status === 'basic' ? '50' : '25'}%"></div>
                        </div>
                        <div class="flex justify-between mt-1 fs-sm text-muted">
                            <span>None</span>
                            <span>Basic</span>
                            <span>Verified</span>
                            <span>Trusted</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        if (info.showForm) {
            formSection.classList.remove('hidden');
        } else {
            formSection.classList.add('hidden');
        }
    } catch (error) {
        document.getElementById('kycStatusSection').innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span>
                <div>Failed to load KYC status. ${escapeHtml(error.message)}</div>
            </div>
        `;
        document.getElementById('kycFormSection').classList.remove('hidden');
    }
}

/**
 * Handle KYC form submission
 */
async function handleKYCSubmit(event) {
    event.preventDefault();

    const btn = document.getElementById('kycSubmitBtn');
    btn.disabled = true;
    btn.textContent = 'Submitting...';

    try {
        const frontFile = document.getElementById('kycFrontPhoto').files[0];
        const backFile = document.getElementById('kycBackPhoto').files[0];
        const selfieFile = document.getElementById('kycSelfie').files[0];

        const kycData = {
            idType: document.getElementById('kycIdType').value,
            idNumber: document.getElementById('kycIdNumber').value.trim(),
            fullName: document.getElementById('kycFullName').value.trim(),
            dateOfBirth: document.getElementById('kycDOB').value,
            nationality: document.getElementById('kycNationality').value,
            address: document.getElementById('kycAddress').value.trim(),
            frontPhoto: frontFile ? await fileToBase64(frontFile) : null,
            backPhoto: backFile ? await fileToBase64(backFile) : null,
            selfie: selfieFile ? await fileToBase64(selfieFile) : null,
            consent: document.getElementById('kycConsent').checked,
        };

        await api.submitKYC(kycData);
        showToast('KYC documents submitted successfully! Review typically takes 24-48 hours.', 'success');
        loadKYCStatus();
    } catch (error) {
        showToast(error.message || 'Failed to submit KYC. Please try again.', 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Submit Verification';
    }
}

// ============================
// PRODUCTS HANDLERS
// ============================

let searchTimeout = null;

/**
 * Debounced search
 */
function debounceSearch() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        loadProducts();
    }, 400);
}

/**
 * Clear marketplace filters
 */
function clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterPrice').value = '';
    document.getElementById('filterSort').value = 'newest';
    loadProducts();
}

/**
 * Load products into marketplace
 */
async function loadProducts() {
    const container = document.getElementById('productsContainer');
    if (!container) return;

    const search = document.getElementById('searchInput')?.value.trim() || '';
    const category = document.getElementById('filterCategory')?.value || '';
    const maxPrice = document.getElementById('filterPrice')?.value || '';
    const sort = document.getElementById('filterSort')?.value || 'newest';

    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    if (maxPrice) params.maxPrice = maxPrice;
    if (sort) params.sort = sort;

    container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div><p>Loading products...</p></div>';

    try {
        const data = await api.getProducts(params);
        const products = data.products || data || [];

        if (products.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
                    <h3>No Products Found</h3>
                    <p>Try adjusting your filters or search terms.</p>
                    <button class="btn btn-primary" onclick="clearFilters()">Clear Filters</button>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="products-grid">
                ${products.map(product => `
                    <div class="product-card" onclick="navigate('product-detail', {id: '${product._id || product.id}'})">
                        <div class="product-card-image">
                            ${getCategoryIcon(product.category)}
                            <span class="product-card-badge">
                                <span class="badge badge-active">${product.status || 'Active'}</span>
                            </span>
                        </div>
                        <div class="product-card-body">
                            <div class="product-card-category">${getCategoryName(product.category)}</div>
                            <h3 class="product-card-title">${escapeHtml(product.title || '')}</h3>
                            <p class="product-card-desc">${escapeHtml(product.description || '')}</p>
                            <div class="product-card-footer">
                                <span class="product-card-price">${formatPrice(product.price)}</span>
                            </div>
                            <div class="product-card-seller">
                                <span class="product-card-seller-avatar">${(product.seller?.username || product.sellerName || 'S').charAt(0)}</span>
                                <span>${escapeHtml(product.seller?.username || product.sellerName || 'Seller')}</span>
                                ${product.seller?.kycLevel ? `<span class="kyc-badge ${getKYCBadgeClass(product.seller.kycLevel)} ml-1">${getKYCLevelName(product.seller.kycLevel)}</span>` : ''}
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span>
                <div>Failed to load products: ${escapeHtml(error.message)}</div>
            </div>
        `;
    }
}

/**
 * Load product detail
 */
async function loadProductDetail(productId) {
    const container = document.getElementById('productDetailContent');

    try {
        const product = await api.getProduct(productId);
        const user = api.getUser();
        const isSeller = user && (product.seller?._id === user._id || product.seller?.id === user.id || product.sellerId === user._id);

        container.innerHTML = `
            <button class="btn btn-secondary btn-sm mb-2" onclick="navigate('marketplace')">← Back to Marketplace</button>
            
            <div class="detail-layout">
                <div class="detail-main">
                    <div class="detail-image">${getCategoryIcon(product.category)}</div>
                    <div class="flex items-center gap-1 mb-1">
                        <span class="badge ${getStatusClass(product.status || 'active')}">${product.status || 'Active'}</span>
                        <span class="text-muted fs-sm">${getCategoryName(product.category)}</span>
                    </div>
                    <h1>${escapeHtml(product.title || '')}</h1>
                    <div class="detail-price">${formatPrice(product.price)}</div>
                    
                    <div class="divider"></div>
                    
                    <h3>Description</h3>
                    <p class="mt-1">${escapeHtml(product.description || '').replace(/\n/g, '<br>')}</p>
                    
                    ${product.testingInstructions ? `
                        <div class="divider"></div>
                        <h3>Testing Instructions</h3>
                        <p class="mt-1 text-muted">${escapeHtml(product.testingInstructions).replace(/\n/g, '<br>')}</p>
                    ` : ''}
                    
                    ${product.deliveryMethod ? `
                        <div class="divider"></div>
                        <h3>Delivery Method</h3>
                        <p class="mt-1"><span class="badge badge-neutral">${escapeHtml(product.deliveryMethod.replace(/_/g, ' '))}</span></p>
                    ` : ''}
                    
                    <!-- Questions Section -->
                    <div class="divider"></div>
                    <h3>Verification Questions</h3>
                    <div id="questionsSection" class="mt-2">
                        <div class="loading-spinner"><div class="spinner spinner-sm"></div></div>
                    </div>
                    ${!isSeller && api.isAuthenticated() ? `
                        <div class="mt-2">
                            <form onsubmit="askSellerQuestion(event, '${productId}')">
                                <div class="form-group">
                                    <label>Ask the Seller a Question</label>
                                    <div class="flex gap-1">
                                        <input type="text" id="questionInput" placeholder="e.g., Can you provide a demo?" required>
                                        <button type="submit" class="btn btn-outline">Ask</button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    ` : ''}
                </div>
                
                <div class="detail-sidebar">
                    <!-- Buy Box -->
                    ${!isSeller ? `
                        <div class="card mb-2">
                            <div class="card-body text-center">
                                <div class="escrow-box">
                                    <div class="escrow-box-header"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Escrow Protected</div>
                                    <p class="fs-sm text-muted">Your payment is held safely until you confirm the product works</p>
                                </div>
                                ${api.isAuthenticated() ? `
                                    <button class="btn btn-primary btn-lg btn-block" onclick="handleBuy('${productId}')">
                                        Buy Now — ${formatPrice(product.price)}
                                    </button>
                                ` : `
                                    <button class="btn btn-primary btn-lg btn-block" onclick="navigate('login')">
                                        Login to Buy
                                    </button>
                                `}
                                <p class="fs-sm text-muted mt-1">48-hour testing period included</p>
                            </div>
                        </div>
                    ` : `
                        <div class="card mb-2">
                            <div class="card-body">
                                <div class="alert alert-info mb-0">
                                    <span class="alert-icon"></span>
                                    <div>This is your product listing.</div>
                                </div>
                            </div>
                        </div>
                    `}
                    
                    <!-- Seller Info -->
                    <div class="card">
                        <div class="card-header">Seller Information</div>
                        <div class="card-body">
                            <div class="seller-card">
                                <div class="seller-avatar-lg">${(product.seller?.username || 'S').charAt(0)}</div>
                                <div>
                                    <div class="font-bold">${escapeHtml(product.seller?.username || product.sellerName || 'Seller')}</div>
                                    <div class="kyc-badge ${getKYCBadgeClass(product.seller?.kycLevel)}">${getKYCLevelName(product.seller?.kycLevel)}</div>
                                </div>
                            </div>
                            ${product.seller?.trustScore !== undefined ? `
                                <div class="mt-2">
                                    <div class="flex justify-between items-center">
                                        <span class="fs-sm text-muted">Trust Score</span>
                                        <span class="trust-score ${getTrustScoreClass(product.seller.trustScore)}">${product.seller.trustScore}/100</span>
                                    </div>
                                    <div class="trust-bar">
                                        <div class="trust-bar-fill ${getTrustScoreClass(product.seller.trustScore)}" style="width: ${product.seller.trustScore}%"></div>
                                    </div>
                                </div>
                            ` : ''}
                            <div class="mt-2 fs-sm text-muted">
                                ${product.seller?.totalSales ? `<div>Sales: ${product.seller.totalSales}</div>` : ''}
                                <div>Listed: ${formatDate(product.createdAt)}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Load questions
        loadProductQuestions(productId, isSeller);
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span>
                <div>Failed to load product: ${escapeHtml(error.message)}</div>
            </div>
            <button class="btn btn-secondary mt-2" onclick="navigate('marketplace')">← Back to Marketplace</button>
        `;
    }
}

/**
 * Load product questions
 */
async function loadProductQuestions(productId, isSeller) {
    const section = document.getElementById('questionsSection');
    if (!section) return;

    try {
        const data = await api.getProductQuestions(productId);
        const questions = data.questions || data || [];

        if (questions.length === 0) {
            section.innerHTML = '<p class="text-muted fs-sm">No questions asked yet.</p>';
            return;
        }

        section.innerHTML = `
            <div class="verification-list">
                ${questions.map((q, i) => `
                    <div class="verification-item">
                        <div class="verification-question">
                            <span class="verification-q-num">${i + 1}</span>
                            <span>${escapeHtml(q.question)}</span>
                        </div>
                        ${q.answer ? `
                            <div class="verification-answer">${escapeHtml(q.answer)}</div>
                        ` : `
                            <div class="verification-answer pending">Awaiting seller response...</div>
                            ${isSeller ? `
                                <form onsubmit="answerQuestion(event, '${productId}', '${q._id || q.id}')" class="mt-1">
                                    <div class="flex gap-1">
                                        <input type="text" placeholder="Type your answer..." required class="flex-1">
                                        <button type="submit" class="btn btn-primary btn-sm">Answer</button>
                                    </div>
                                </form>
                            ` : ''}
                        `}
                        <div class="fs-sm text-muted mt-1">Asked ${formatRelativeTime(q.createdAt)}</div>
                    </div>
                `).join('')}
            </div>
        `;
    } catch (error) {
        section.innerHTML = '<p class="text-muted fs-sm">Unable to load questions.</p>';
    }
}

/**
 * Handle buying a product
 */
async function handleBuy(productId) {
    if (!confirm('Are you sure you want to buy this product? Your payment will be held in escrow until you confirm receipt.')) {
        return;
    }

    try {
        const data = await api.buyProduct(productId);
        showToast('Order placed! Please complete payment to proceed.', 'success');
        const txId = data.transaction?._id || data.transaction?.id || data.transactionId;
        if (txId) {
            navigate('transaction-detail', { id: txId });
        } else {
            navigate('transactions');
        }
    } catch (error) {
        showToast(error.message || 'Failed to place order. Please try again.', 'error');
    }
}

/**
 * Ask seller a question
 */
async function askSellerQuestion(event, productId) {
    event.preventDefault();
    const input = document.getElementById('questionInput');
    const question = input.value.trim();

    if (!question) return;

    try {
        await api.askQuestion(productId, question);
        showToast('Question sent to seller!', 'success');
        input.value = '';
        loadProductQuestions(productId, false);
    } catch (error) {
        showToast(error.message || 'Failed to send question.', 'error');
    }
}

/**
 * Answer a question (seller)
 */
async function answerQuestion(event, productId, questionId) {
    event.preventDefault();
    const input = event.target.querySelector('input');
    const answer = input.value.trim();

    if (!answer) return;

    try {
        await api.answerQuestion(productId, questionId, answer);
        showToast('Answer submitted!', 'success');
        loadProductQuestions(productId, true);
    } catch (error) {
        showToast(error.message || 'Failed to submit answer.', 'error');
    }
}

/**
 * Handle product creation
 */
async function handleCreateProduct(event) {
    event.preventDefault();

    const btn = document.getElementById('sellSubmitBtn');
    btn.disabled = true;
    btn.textContent = 'Listing product...';

    try {
        const productData = {
            title: document.getElementById('productTitle').value.trim(),
            category: document.getElementById('productCategory').value,
            price: parseFloat(document.getElementById('productPrice').value),
            description: document.getElementById('productDescription').value.trim(),
            deliveryMethod: document.getElementById('productDelivery').value,
            testingInstructions: document.getElementById('productTestingInstructions').value.trim(),
            tags: document.getElementById('productTags').value.split(',').map(t => t.trim()).filter(Boolean),
        };

        await api.createProduct(productData);
        showToast('Product listed successfully!', 'success');
        navigate('my-products');
    } catch (error) {
        showToast(error.message || 'Failed to list product.', 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = 'List Product';
    }
}

/**
 * Show category-specific questions
 */
function showCategoryQuestions() {
    const category = document.getElementById('productCategory').value;
    const container = document.getElementById('categoryQuestions');

    const questions = {
        'software': ['Platform/OS compatibility', 'License type (one-time, subscription)', 'Version number'],
        'ebooks': ['Number of pages', 'File format (PDF, EPUB)', 'Language'],
        'courses': ['Duration (hours)', 'Number of lessons', 'Includes certificate?'],
        'templates': ['Software required', 'File formats included', 'Responsive/Mobile?'],
        'plugins': ['Compatible platform/version', 'Dependencies', 'Documentation included?'],
        'scripts': ['Programming language', 'Dependencies/Libraries', 'Documentation included?'],
    };

    if (questions[category]) {
        container.classList.remove('hidden');
        container.innerHTML = `
            <div class="alert alert-info">
                <span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg></span>
                <div><strong>Category-Specific Details:</strong> Consider including this information in your description for ${getCategoryName(category)} products:</div>
            </div>
            <ul style="list-style: disc; padding-left: 1.5rem; color: var(--text-muted); font-size: 0.9rem;">
                ${questions[category].map(q => `<li>${q}</li>`).join('')}
            </ul>
        `;
    } else {
        container.classList.add('hidden');
        container.innerHTML = '';
    }
}

// ============================
// MY PRODUCTS
// ============================

/**
 * Load user's products
 */
async function loadMyProducts() {
    const container = document.getElementById('myProductsContent');
    if (!container) return;

    try {
        const data = await api.getMyProducts();
        const products = data.products || data || [];

        if (products.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg></div>
                    <h3>No Products Yet</h3>
                    <p>You haven't listed any products. Start selling today!</p>
                    <button class="btn btn-primary" onclick="navigate('sell')">List Your First Product</button>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Status</th>
                            <th>Created</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${products.map(p => `
                            <tr>
                                <td><strong>${escapeHtml(p.title)}</strong></td>
                                <td>${getCategoryName(p.category)}</td>
                                <td>${formatPrice(p.price)}</td>
                                <td><span class="badge ${getStatusClass(p.status)}">${p.status || 'active'}</span></td>
                                <td class="fs-sm text-muted">${formatDate(p.createdAt)}</td>
                                <td>
                                    <button class="btn btn-sm btn-secondary" onclick="navigate('product-detail', {id: '${p._id || p.id}'})">View</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span>
                <div>Failed to load products: ${escapeHtml(error.message)}</div>
            </div>
        `;
    }
}

// ============================
// TRANSACTIONS HANDLERS
// ============================

let allTransactions = [];

/**
 * Load transactions
 */
async function loadTransactions() {
    const container = document.getElementById('transactionsContent');
    if (!container) return;

    try {
        const data = await api.getTransactions();
        allTransactions = data.transactions || data || [];

        renderTransactionsList(allTransactions);
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span>
                <div>Failed to load transactions: ${escapeHtml(error.message)}</div>
            </div>
        `;
    }
}

/**
 * Filter transactions by role
 */
function filterTransactions(filter, tabEl) {
    // Update active tab
    document.querySelectorAll('.tabs .tab').forEach(t => t.classList.remove('active'));
    if (tabEl) tabEl.classList.add('active');

    const user = api.getUser();
    let filtered = allTransactions;

    if (filter === 'buyer') {
        filtered = allTransactions.filter(t => t.buyer?._id === user?._id || t.buyer?.id === user?.id || t.buyerId === user?._id);
    } else if (filter === 'seller') {
        filtered = allTransactions.filter(t => t.seller?._id === user?._id || t.seller?.id === user?.id || t.sellerId === user?._id);
    }

    renderTransactionsList(filtered);
}

/**
 * Render transactions list
 */
function renderTransactionsList(transactions) {
    const container = document.getElementById('transactionsContent');
    if (!container) return;

    if (transactions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon"></div>
                <h3>No Transactions</h3>
                <p>You don't have any transactions yet.</p>
                <button class="btn btn-primary" onclick="navigate('marketplace')">Browse Marketplace</button>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="table-responsive">
            <table>
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Role</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${transactions.map(t => {
                        const user = api.getUser();
                        const isBuyer = t.buyer?._id === user?._id || t.buyer?.id === user?.id || t.buyerId === user?._id;
                        return `
                            <tr>
                                <td><strong>${escapeHtml(t.product?.title || t.productTitle || 'Product')}</strong></td>
                                <td><span class="badge ${isBuyer ? 'badge-paid' : 'badge-active'}">${isBuyer ? 'Buyer' : 'Seller'}</span></td>
                                <td>${formatPrice(t.amount || t.price)}</td>
                                <td><span class="badge ${getStatusClass(t.status)}">${getStatusText(t.status)}</span></td>
                                <td class="fs-sm text-muted">${formatDate(t.createdAt)}</td>
                                <td>
                                    <button class="btn btn-sm btn-secondary" onclick="navigate('transaction-detail', {id: '${t._id || t.id}'})">Details</button>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

/**
 * Load transaction detail
 */
async function loadTransactionDetail(transactionId) {
    const container = document.getElementById('transactionDetailContent');

    try {
        const tx = await api.getTransaction(transactionId);
        const user = api.getUser();
        const isBuyer = tx.buyer?._id === user?._id || tx.buyer?.id === user?.id || tx.buyerId === user?._id;
        const isSeller = tx.seller?._id === user?._id || tx.seller?.id === user?.id || tx.sellerId === user?._id;

        container.innerHTML = `
            <button class="btn btn-secondary btn-sm mb-2" onclick="navigate('transactions')">← Back to Transactions</button>
            
            <div class="grid-2">
                <div>
                    <!-- Escrow Status -->
                    <div class="escrow-box">
                        <div class="escrow-box-header"> Escrow Transaction</div>
                        <div class="escrow-amount">${formatPrice(tx.amount || tx.price)}</div>
                        <div class="escrow-details">
                            <div>
                                <div class="escrow-detail-label">Status</div>
                                <div class="escrow-detail-value"><span class="badge ${getStatusClass(tx.status)}">${getStatusText(tx.status)}</span></div>
                            </div>
                            <div>
                                <div class="escrow-detail-label">Your Role</div>
                                <div class="escrow-detail-value">${isBuyer ? 'Buyer' : ' Seller'}</div>
                            </div>
                            <div>
                                <div class="escrow-detail-label">Created</div>
                                <div class="escrow-detail-value">${formatDate(tx.createdAt)}</div>
                            </div>
                        </div>
                    </div>

                    <!-- Transaction Steps -->
                    <div class="card mb-2">
                        <div class="card-header">Transaction Progress</div>
                        <div class="card-body">
                            <div class="steps">
                                <div class="step ${['paid','delivered','testing','completed'].includes(tx.status) ? 'done' : tx.status === 'pending_payment' ? 'active' : ''}">
                                    <div class="step-circle">1</div>
                                    <div class="step-label">Payment</div>
                                </div>
                                <div class="step ${['delivered','testing','completed'].includes(tx.status) ? 'done' : tx.status === 'paid' ? 'active' : ''}">
                                    <div class="step-circle">2</div>
                                    <div class="step-label">Delivery</div>
                                </div>
                                <div class="step ${['completed'].includes(tx.status) ? 'done' : ['delivered','testing'].includes(tx.status) ? 'active' : ''}">
                                    <div class="step-circle">3</div>
                                    <div class="step-label">Testing</div>
                                </div>
                                <div class="step ${tx.status === 'completed' ? 'done' : ''}">
                                    <div class="step-circle">4</div>
                                    <div class="step-label">Complete</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="card mb-2">
                        <div class="card-body">
                            ${tx.status === 'pending_payment' && isBuyer ? `
                                <button class="btn btn-primary btn-block" onclick="handlePayTransaction('${transactionId}')">Complete Payment</button>
                            ` : ''}
                            ${tx.status === 'paid' && isSeller ? `
                                <button class="btn btn-primary btn-block" onclick="handleDeliver('${transactionId}')">Deliver Product</button>
                            ` : ''}
                            ${(tx.status === 'delivered' || tx.status === 'testing') && isBuyer ? `
                                <div class="flex gap-1">
                                    <button class="btn btn-success flex-1" onclick="handleConfirmReceipt('${transactionId}')">Confirm Receipt</button>
                                    <button class="btn btn-danger flex-1" onclick="handleOpenDispute('${transactionId}')">Open Dispute</button>
                                </div>
                            ` : ''}
                            ${tx.status === 'disputed' ? `
                                <div class="alert alert-warning mb-0">
                                    <span class="alert-icon"></span>
                                    <div>This transaction is under dispute. An admin will review and resolve it.</div>
                                </div>
                            ` : ''}
                            ${tx.status === 'completed' ? `
                                <div class="alert alert-success mb-0">
                                    <span class="alert-icon"></span>
                                    <div>Transaction completed successfully! Funds have been released.</div>
                                </div>
                            ` : ''}
                        </div>
                    </div>

                    <!-- Product Info -->
                    <div class="card">
                        <div class="card-header">Product</div>
                        <div class="card-body">
                            <h4>${escapeHtml(tx.product?.title || tx.productTitle || 'Product')}</h4>
                            <p class="text-muted fs-sm mt-1">${escapeHtml(tx.product?.description || '').substring(0, 200)}</p>
                            ${tx.product ? `<button class="btn btn-secondary btn-sm mt-1" onclick="navigate('product-detail', {id: '${tx.product._id || tx.product.id}'})">View Product</button>` : ''}
                        </div>
                    </div>
                </div>
                
                <div>
                    <!-- Chat -->
                    <div class="chat-container">
                        <div class="chat-header">Transaction Chat</div>
                        <div class="chat-messages" id="chatMessages">
                            <div class="loading-spinner"><div class="spinner spinner-sm"></div></div>
                        </div>
                        <div class="chat-input">
                            <input type="text" id="chatInput" placeholder="Type a message..." onkeypress="if(event.key==='Enter')sendChatMessage('${transactionId}')">
                            <button class="btn btn-primary btn-sm" onclick="sendChatMessage('${transactionId}')">Send</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Load chat messages
        loadChatMessages(transactionId);
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span>
                <div>Failed to load transaction: ${escapeHtml(error.message)}</div>
            </div>
            <button class="btn btn-secondary mt-2" onclick="navigate('transactions')">← Back</button>
        `;
    }
}

/**
 * Handle payment
 */
async function handlePayTransaction(transactionId) {
    if (!confirm('Confirm payment? Funds will be held in escrow until you confirm receipt of the product.')) return;

    try {
        await api.payTransaction(transactionId);
        showToast('Payment successful! Funds are now in escrow.', 'success');
        loadTransactionDetail(transactionId);
    } catch (error) {
        showToast(error.message || 'Payment failed.', 'error');
    }
}

/**
 * Handle product delivery
 */
async function handleDeliver(transactionId) {
    openModal('Deliver Product', `
        <form onsubmit="submitDelivery(event, '${transactionId}')">
            <div class="form-group">
                <label>Delivery Details <span class="required">*</span></label>
                <textarea id="deliveryDetails" placeholder="Provide download link, access credentials, or delivery instructions..." required rows="4"></textarea>
                <span class="form-hint">Include all information the buyer needs to access the product</span>
            </div>
            <div class="form-group">
                <label>Delivery Method</label>
                <select id="deliveryMethod">
                    <option value="download_link">Download Link</option>
                    <option value="email">Email</option>
                    <option value="account_credentials">Account Credentials</option>
                    <option value="manual">Manual / Instructions</option>
                </select>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Confirm Delivery</button>
        </form>
    `);
}

async function submitDelivery(event, transactionId) {
    event.preventDefault();
    const details = document.getElementById('deliveryDetails').value.trim();
    const method = document.getElementById('deliveryMethod').value;

    try {
        await api.deliverProduct(transactionId, { deliveryDetails: details, method });
        closeModal();
        showToast('Product delivered! The buyer now has 48 hours to test.', 'success');
        loadTransactionDetail(transactionId);
    } catch (error) {
        showToast(error.message || 'Delivery failed.', 'error');
    }
}

/**
 * Handle confirm receipt
 */
async function handleConfirmReceipt(transactionId) {
    if (!confirm('Confirm that you received the product and it works as described? This will release the escrow funds to the seller.')) return;

    try {
        await api.confirmReceipt(transactionId, { rating: 5 });
        showToast('Receipt confirmed! Funds released to seller. Transaction complete.', 'success');
        loadTransactionDetail(transactionId);
    } catch (error) {
        showToast(error.message || 'Failed to confirm receipt.', 'error');
    }
}

/**
 * Handle opening a dispute
 */
async function handleOpenDispute(transactionId) {
    openModal('Open Dispute', `
        <div class="alert alert-warning mb-2">
            <span class="alert-icon"></span>
            <div>Only open a dispute if the product does not work as described. False disputes may affect your trust score.</div>
        </div>
        <form onsubmit="submitDispute(event, '${transactionId}')">
            <div class="form-group">
                <label>Reason for Dispute <span class="required">*</span></label>
                <select id="disputeReason" required>
                    <option value="">Select reason</option>
                    <option value="not_as_described">Product not as described</option>
                    <option value="not_working">Product doesn't work</option>
                    <option value="incomplete">Product incomplete or missing parts</option>
                    <option value="unauthorized">Unauthorized/stolen product</option>
                    <option value="other">Other issue</option>
                </select>
            </div>
            <div class="form-group">
                <label>Detailed Description <span class="required">*</span></label>
                <textarea id="disputeDescription" placeholder="Explain the issue in detail. Include what you expected vs what you received..." required rows="4"></textarea>
            </div>
            <button type="submit" class="btn btn-danger btn-block">Submit Dispute</button>
        </form>
    `);
}

async function submitDispute(event, transactionId) {
    event.preventDefault();
    const reason = document.getElementById('disputeReason').value;
    const description = document.getElementById('disputeDescription').value.trim();

    try {
        await api.openDispute(transactionId, { reason, description });
        closeModal();
        showToast('Dispute opened. An admin will review and mediate.', 'warning');
        loadTransactionDetail(transactionId);
    } catch (error) {
        showToast(error.message || 'Failed to open dispute.', 'error');
    }
}

/**
 * Load and display chat messages
 */
async function loadChatMessages(transactionId) {
    const container = document.getElementById('chatMessages');
    if (!container) return;

    try {
        const data = await api.getTransactionMessages(transactionId);
        const messages = data.messages || data || [];
        const user = api.getUser();

        if (messages.length === 0) {
            container.innerHTML = '<div class="empty-state"><p class="text-muted">No messages yet. Start the conversation!</p></div>';
            return;
        }

        container.innerHTML = messages.map(msg => {
            const isMine = msg.sender?._id === user?._id || msg.sender?.id === user?.id || msg.senderId === user?._id;
            return `
                <div class="chat-message ${isMine ? 'sent' : 'received'}">
                    <div class="chat-bubble">${escapeHtml(msg.message || msg.content || '')}</div>
                    <div class="chat-meta">${msg.sender?.username || 'User'} • ${formatRelativeTime(msg.createdAt)}</div>
                </div>
            `;
        }).join('');

        // Scroll to bottom
        container.scrollTop = container.scrollHeight;
    } catch (error) {
        container.innerHTML = '<p class="text-muted text-center fs-sm">Unable to load messages.</p>';
    }
}

/**
 * Send chat message
 */
async function sendChatMessage(transactionId) {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();

    if (!message) return;

    try {
        await api.sendMessage(transactionId, message);
        input.value = '';
        loadChatMessages(transactionId);
    } catch (error) {
        showToast(error.message || 'Failed to send message.', 'error');
    }
}

// ============================
// DASHBOARD
// ============================

/**
 * Load dashboard data
 */
async function loadDashboard() {
    const container = document.getElementById('dashboardContent');
    if (!container) return;

    try {
        const [profileData, transactionsData] = await Promise.allSettled([
            api.getProfile(),
            api.getTransactions(),
        ]);

        const profile = profileData.status === 'fulfilled' ? (profileData.value.user || profileData.value) : api.getUser();
        const transactions = transactionsData.status === 'fulfilled' ? (transactionsData.value.transactions || transactionsData.value || []) : [];

        const user = api.getUser();
        const buyerTx = transactions.filter(t => t.buyer?._id === user?._id || t.buyer?.id === user?.id || t.buyerId === user?._id);
        const sellerTx = transactions.filter(t => t.seller?._id === user?._id || t.seller?.id === user?.id || t.sellerId === user?._id);
        const activeTx = transactions.filter(t => !['completed', 'cancelled', 'refunded'].includes(t.status));

        container.innerHTML = `
            <!-- Stats Grid -->
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon"></div>
                    <div class="stat-info">
                        <div class="stat-value">${transactions.length}</div>
                        <div class="stat-label">Total Transactions</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: var(--success-light);"></div>
                    <div class="stat-info">
                        <div class="stat-value">${buyerTx.length}</div>
                        <div class="stat-label">Purchases</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: var(--warning-light);"></div>
                    <div class="stat-info">
                        <div class="stat-value">${sellerTx.length}</div>
                        <div class="stat-label">Sales</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: var(--info-light);"></div>
                    <div class="stat-info">
                        <div class="stat-value">${activeTx.length}</div>
                        <div class="stat-label">Active Transactions</div>
                    </div>
                </div>
            </div>

            <div class="grid-2">
                <!-- Profile Summary -->
                <div class="card">
                    <div class="card-header">Profile Summary</div>
                    <div class="card-body">
                        <div class="flex items-center gap-2 mb-2">
                            <div class="seller-avatar-lg">${(profile.fullName || profile.username || 'U').charAt(0)}</div>
                            <div>
                                <h4>${escapeHtml(profile.fullName || profile.username || 'User')}</h4>
                                <span class="kyc-badge ${getKYCBadgeClass(profile.kycLevel)}">${getKYCLevelName(profile.kycLevel)}</span>
                            </div>
                        </div>
                        <div class="flex justify-between items-center mt-2">
                            <span class="text-muted">Trust Score:</span>
                            <span class="trust-score ${getTrustScoreClass(profile.trustScore || 0)}">${profile.trustScore || 0}/100</span>
                        </div>
                        <div class="trust-bar mt-1">
                            <div class="trust-bar-fill ${getTrustScoreClass(profile.trustScore || 0)}" style="width: ${profile.trustScore || 0}%"></div>
                        </div>
                        ${profile.kycLevel === 'none' ? `
                            <div class="alert alert-warning mt-2 mb-0">
                                <span class="alert-icon"></span>
                                <div>Complete <a href="#" onclick="navigate('kyc'); return false;">KYC verification</a> to unlock full features.</div>
                            </div>
                        ` : ''}
                    </div>
                </div>

                <!-- Recent Activity -->
                <div class="card">
                    <div class="card-header">Recent Transactions</div>
                    <div class="card-body">
                        ${activeTx.length === 0 ? `
                            <p class="text-muted text-center">No active transactions.</p>
                        ` : `
                            ${activeTx.slice(0, 5).map(t => `
                                <div class="flex justify-between items-center mb-1" style="padding-bottom: 0.5rem; border-bottom: 1px solid var(--border);">
                                    <div>
                                        <div class="font-semibold fs-sm">${escapeHtml(t.product?.title || t.productTitle || 'Product')}</div>
                                        <div class="text-muted fs-sm">${formatRelativeTime(t.createdAt)}</div>
                                    </div>
                                    <span class="badge ${getStatusClass(t.status)}">${getStatusText(t.status)}</span>
                                </div>
                            `).join('')}
                        `}
                        <button class="btn btn-secondary btn-sm btn-block mt-2" onclick="navigate('transactions')">View All Transactions</button>
                    </div>
                </div>
            </div>

            <!-- Quick Actions -->
            <div class="card mt-2">
                <div class="card-header">Quick Actions</div>
                <div class="card-body">
                    <div class="flex gap-1 flex-wrap">
                        <button class="btn btn-primary" onclick="navigate('marketplace')">Browse Marketplace</button>
                        <button class="btn btn-success" onclick="navigate('sell')">+ Sell Product</button>
                        <button class="btn btn-outline" onclick="navigate('my-products')">My Products</button>
                        <button class="btn btn-secondary" onclick="navigate('profile')">Edit Profile</button>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span>
                <div>Failed to load dashboard: ${escapeHtml(error.message)}</div>
            </div>
        `;
    }
}

// ============================
// NOTIFICATIONS
// ============================

/**
 * Load notifications
 */
async function loadNotifications() {
    const container = document.getElementById('notificationsContent');
    if (!container) return;

    try {
        const data = await api.getNotifications();
        const notifications = data.notifications || data || [];

        if (notifications.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon"></div>
                    <h3>No Notifications</h3>
                    <p>You're all caught up! New notifications will appear here.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = notifications.map(n => `
            <div class="card mb-1" style="${!n.read ? 'border-left: 3px solid var(--primary);' : ''}">
                <div class="card-body">
                    <div class="flex justify-between items-center">
                        <div>
                            <div class="font-semibold">${escapeHtml(n.title || n.message || 'Notification')}</div>
                            ${n.message && n.title ? `<p class="text-muted fs-sm mt-1">${escapeHtml(n.message)}</p>` : ''}
                        </div>
                        <span class="text-muted fs-sm">${formatRelativeTime(n.createdAt)}</span>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span>
                <div>Failed to load notifications: ${escapeHtml(error.message)}</div>
            </div>
        `;
    }
}

/**
 * Mark all notifications as read
 */
async function markAllRead() {
    try {
        await api.markAllNotificationsRead();
        showToast('All notifications marked as read.', 'success');
        loadNotifications();
        updateNotificationBadge();
    } catch (error) {
        showToast(error.message || 'Failed to mark notifications.', 'error');
    }
}

// ============================
// PROFILE
// ============================

/**
 * Handle profile update
 */
async function handleUpdateProfile(event) {
    event.preventDefault();

    const btn = document.getElementById('profileSaveBtn');
    btn.disabled = true;
    btn.textContent = 'Saving...';

    try {
        const profileData = {
            fullName: document.getElementById('profileFullName').value.trim(),
            email: document.getElementById('profileEmail').value.trim(),
            phone: document.getElementById('profilePhone').value.trim(),
            bio: document.getElementById('profileBio').value.trim(),
        };

        await api.updateProfile(profileData);
        updateNavbar();
        showToast('Profile updated successfully!', 'success');
    } catch (error) {
        showToast(error.message || 'Failed to update profile.', 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Save Changes';
    }
}

/**
 * Handle password change
 */
async function handleChangePassword(event) {
    event.preventDefault();

    const newPassword = document.getElementById('newPassword').value;
    const confirmNew = document.getElementById('confirmNewPassword').value;

    if (newPassword !== confirmNew) {
        showToast('New passwords do not match.', 'error');
        return;
    }

    try {
        await api.updateProfile({
            currentPassword: document.getElementById('currentPassword').value,
            newPassword: newPassword,
        });
        showToast('Password updated successfully!', 'success');
        event.target.reset();
    } catch (error) {
        showToast(error.message || 'Failed to change password.', 'error');
    }
}

// ============================
// ADMIN
// ============================

/**
 * Load admin data
 */
async function loadAdminData() {
    loadAdminStats();
    loadAdminKYC();
    loadAdminDisputes();
}

/**
 * Show admin tab
 */
function showAdminTab(tab, tabEl) {
    // Update tabs
    document.querySelectorAll('.tabs .tab').forEach(t => t.classList.remove('active'));
    if (tabEl) tabEl.classList.add('active');

    // Toggle content
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    const tabContent = document.getElementById(`adminTab${tab.charAt(0).toUpperCase() + tab.slice(1)}`);
    if (tabContent) tabContent.classList.add('active');
}

/**
 * Load admin stats
 */
async function loadAdminStats() {
    const container = document.getElementById('adminTabStats');
    if (!container) return;

    try {
        const stats = await api.getAdminStats();

        container.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon"></div>
                    <div class="stat-info">
                        <div class="stat-value">${stats.totalUsers || 0}</div>
                        <div class="stat-label">Total Users</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: var(--success-light);"></div>
                    <div class="stat-info">
                        <div class="stat-value">${stats.totalProducts || 0}</div>
                        <div class="stat-label">Products</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: var(--warning-light);"></div>
                    <div class="stat-info">
                        <div class="stat-value">${stats.totalTransactions || 0}</div>
                        <div class="stat-label">Transactions</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: var(--danger-light);"></div>
                    <div class="stat-info">
                        <div class="stat-value">${stats.activeDisputes || 0}</div>
                        <div class="stat-label">Active Disputes</div>
                    </div>
                </div>
            </div>
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon" style="background: var(--info-light);"></div>
                    <div class="stat-info">
                        <div class="stat-value">${stats.pendingKYC || 0}</div>
                        <div class="stat-label">Pending KYC</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: #e0e7ff;"></div>
                    <div class="stat-info">
                        <div class="stat-value">${formatPrice(stats.totalEscrow || 0)}</div>
                        <div class="stat-label">In Escrow</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: var(--success-light);"></div>
                    <div class="stat-info">
                        <div class="stat-value">${formatPrice(stats.totalRevenue || 0)}</div>
                        <div class="stat-label">Platform Revenue</div>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `<div class="alert alert-danger"><span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span><div>Failed to load stats: ${escapeHtml(error.message)}</div></div>`;
    }
}

/**
 * Load admin KYC requests
 */
async function loadAdminKYC() {
    const container = document.getElementById('adminTabKyc');
    if (!container) return;

    try {
        const data = await api.getAdminKYCRequests();
        const requests = data.requests || data || [];

        if (requests.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon"></div><h3>No Pending Reviews</h3><p>All KYC requests have been reviewed.</p></div>';
            return;
        }

        container.innerHTML = `
            <div class="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>ID Type</th>
                            <th>Name on ID</th>
                            <th>Nationality</th>
                            <th>Submitted</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${requests.map(r => `
                            <tr>
                                <td><strong>${escapeHtml(r.user?.username || r.username || 'User')}</strong></td>
                                <td>${escapeHtml(r.idType || '')}</td>
                                <td>${escapeHtml(r.fullName || '')}</td>
                                <td>${escapeHtml(r.nationality || '')}</td>
                                <td class="fs-sm text-muted">${formatDate(r.createdAt || r.submittedAt)}</td>
                                <td>
                                    <div class="flex gap-1">
                                        <button class="btn btn-success btn-sm" onclick="reviewKYC('${r._id || r.id}', 'approve')">Approve</button>
                                        <button class="btn btn-danger btn-sm" onclick="reviewKYC('${r._id || r.id}', 'reject')">Reject</button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `<div class="alert alert-danger"><span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span><div>Failed to load KYC requests: ${escapeHtml(error.message)}</div></div>`;
    }
}

/**
 * Load admin disputes
 */
async function loadAdminDisputes() {
    const container = document.getElementById('adminTabDisputes');
    if (!container) return;

    try {
        const data = await api.getAdminDisputes();
        const disputes = data.disputes || data || [];

        if (disputes.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon"></div><h3>No Active Disputes</h3><p>All disputes have been resolved.</p></div>';
            return;
        }

        container.innerHTML = `
            <div class="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>Transaction</th>
                            <th>Buyer</th>
                            <th>Seller</th>
                            <th>Reason</th>
                            <th>Amount</th>
                            <th>Opened</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${disputes.map(d => `
                            <tr>
                                <td class="fs-sm">${escapeHtml(d.transaction?.product?.title || d.productTitle || 'Product')}</td>
                                <td>${escapeHtml(d.buyer?.username || d.buyerName || '')}</td>
                                <td>${escapeHtml(d.seller?.username || d.sellerName || '')}</td>
                                <td><span class="badge badge-disputed">${escapeHtml(d.reason || 'Dispute')}</span></td>
                                <td>${formatPrice(d.amount || d.transaction?.amount)}</td>
                                <td class="fs-sm text-muted">${formatDate(d.createdAt)}</td>
                                <td>
                                    <button class="btn btn-primary btn-sm" onclick="resolveDispute('${d._id || d.id}')">Resolve</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `<div class="alert alert-danger"><span class="alert-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg></span><div>Failed to load disputes: ${escapeHtml(error.message)}</div></div>`;
    }
}

/**
 * Review KYC request
 */
async function reviewKYC(kycId, decision) {
    let reason = '';
    if (decision === 'reject') {
        reason = prompt('Enter rejection reason:');
        if (!reason) return;
    }

    try {
        await api.reviewKYC(kycId, { decision, reason });
        showToast(`KYC ${decision === 'approve' ? 'approved' : 'rejected'} successfully.`, 'success');
        loadAdminKYC();
    } catch (error) {
        showToast(error.message || `Failed to ${decision} KYC.`, 'error');
    }
}

/**
 * Resolve dispute
 */
async function resolveDispute(disputeId) {
    openModal('Resolve Dispute', `
        <form onsubmit="submitDisputeResolution(event, '${disputeId}')">
            <div class="form-group">
                <label>Resolution <span class="required">*</span></label>
                <select id="resolutionDecision" required>
                    <option value="">Select resolution</option>
                    <option value="refund_buyer">Refund Buyer (full)</option>
                    <option value="partial_refund">Partial Refund</option>
                    <option value="release_seller">Release to Seller</option>
                    <option value="split">Split 50/50</option>
                </select>
            </div>
            <div class="form-group">
                <label>Resolution Notes <span class="required">*</span></label>
                <textarea id="resolutionNotes" placeholder="Explain the resolution decision..." required rows="4"></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Submit Resolution</button>
        </form>
    `);
}

async function submitDisputeResolution(event, disputeId) {
    event.preventDefault();
    const decision = document.getElementById('resolutionDecision').value;
    const notes = document.getElementById('resolutionNotes').value.trim();

    try {
        await api.resolveDispute(disputeId, { decision, notes });
        closeModal();
        showToast('Dispute resolved successfully.', 'success');
        loadAdminDisputes();
    } catch (error) {
        showToast(error.message || 'Failed to resolve dispute.', 'error');
    }
}

// ============================
// UTILITY FUNCTIONS
// ============================

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/**
 * Convert file to base64
 */
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

/**
 * Preview image from file input
 */
function previewImage(input, previewId) {
    const preview = document.getElementById(previewId);
    if (!preview) return;

    if (input.files && input.files[0]) {
        const file = input.files[0];

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showToast('File too large. Maximum size is 5MB.', 'error');
            input.value = '';
            preview.innerHTML = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            preview.innerHTML = `<img src="${e.target.result}" style="max-height: 100px; border-radius: 6px; margin-top: 0.5rem;" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = '';
    }
}
