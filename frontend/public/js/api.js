/**
 * SafeTrade API Client
 * Handles all communication with the backend API
 */
class SafeTradeAPI {
    constructor() {
        this.baseURL = '/api';
        this.token = localStorage.getItem('safetrade_token');
        this.user = JSON.parse(localStorage.getItem('safetrade_user') || 'null');
    }

    // --- Token Management ---
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('safetrade_token', token);
        } else {
            localStorage.removeItem('safetrade_token');
        }
    }

    setUser(user) {
        this.user = user;
        if (user) {
            localStorage.setItem('safetrade_user', JSON.stringify(user));
        } else {
            localStorage.removeItem('safetrade_user');
        }
    }

    getToken() {
        return this.token;
    }

    getUser() {
        return this.user;
    }

    isAuthenticated() {
        return !!this.token;
    }

    isAdmin() {
        return this.user && this.user.role === 'admin';
    }

    clearAuth() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('safetrade_token');
        localStorage.removeItem('safetrade_user');
    }

    // --- Generic Request Method ---
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            method: options.method || 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
        };

        // Add auth token if available
        if (this.token) {
            config.headers['Authorization'] = `Bearer ${this.token}`;
        }

        // Add body for non-GET requests
        if (options.body && config.method !== 'GET') {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(url, config);

            // Handle 401 - auto logout
            if (response.status === 401) {
                this.clearAuth();
                if (typeof navigate === 'function') {
                    navigate('login');
                }
                if (typeof showToast === 'function') {
                    showToast('Session expired. Please login again.', 'warning');
                }
                throw new Error('Unauthorized - Session expired');
            }

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                const error = new Error(data?.message || data?.error || `Request failed with status ${response.status}`);
                error.status = response.status;
                error.data = data;
                throw error;
            }

            return data;
        } catch (error) {
            if (error.message === 'Unauthorized - Session expired') {
                throw error;
            }
            if (!error.status) {
                error.message = 'Network error. Please check your connection.';
            }
            throw error;
        }
    }

    // --- Multipart Request (for file uploads) ---
    async uploadRequest(endpoint, formData) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            method: 'POST',
            headers: {},
            body: formData,
        };

        if (this.token) {
            config.headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(url, config);

            if (response.status === 401) {
                this.clearAuth();
                if (typeof navigate === 'function') {
                    navigate('login');
                }
                throw new Error('Unauthorized - Session expired');
            }

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                const error = new Error(data?.message || data?.error || 'Upload failed');
                error.status = response.status;
                error.data = data;
                throw error;
            }

            return data;
        } catch (error) {
            if (!error.status) {
                error.message = 'Network error. Please check your connection.';
            }
            throw error;
        }
    }

    // ============================
    // AUTH ENDPOINTS
    // ============================

    async register(userData) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: userData,
        });
        if (data.token) {
            this.setToken(data.token);
            this.setUser(data.user);
        }
        return data;
    }

    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: { email, password },
        });
        if (data.token) {
            this.setToken(data.token);
            this.setUser(data.user);
        }
        return data;
    }

    async logout() {
        try {
            await this.request('/auth/logout', { method: 'POST' });
        } catch (e) {
            // Ignore logout API errors
        }
        this.clearAuth();
    }

    // ============================
    // PROFILE ENDPOINTS
    // ============================

    async getProfile() {
        return this.request('/users/profile');
    }

    async updateProfile(profileData) {
        const data = await this.request('/users/profile', {
            method: 'PUT',
            body: profileData,
        });
        if (data.user) {
            this.setUser(data.user);
        }
        return data;
    }

    async getPublicProfile(userId) {
        return this.request(`/users/${userId}`);
    }

    // ============================
    // KYC ENDPOINTS
    // ============================

    async getKYCStatus() {
        return this.request('/kyc/status');
    }

    async submitKYC(kycData) {
        return this.request('/kyc/submit', {
            method: 'POST',
            body: kycData,
        });
    }

    async uploadKYCDocument(formData) {
        return this.uploadRequest('/kyc/upload', formData);
    }

    // ============================
    // PRODUCTS ENDPOINTS
    // ============================

    async getProducts(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const endpoint = queryString ? `/products?${queryString}` : '/products';
        return this.request(endpoint);
    }

    async getProduct(productId) {
        return this.request(`/products/${productId}`);
    }

    async createProduct(productData) {
        return this.request('/products', {
            method: 'POST',
            body: productData,
        });
    }

    async updateProduct(productId, productData) {
        return this.request(`/products/${productId}`, {
            method: 'PUT',
            body: productData,
        });
    }

    async deleteProduct(productId) {
        return this.request(`/products/${productId}`, {
            method: 'DELETE',
        });
    }

    async searchProducts(query, filters = {}) {
        const params = { search: query, ...filters };
        return this.getProducts(params);
    }

    async getMyProducts() {
        return this.request('/products/my/listings');
    }

    async getCategories() {
        return this.request('/products/categories');
    }

    // ============================
    // PRODUCT QUESTIONS
    // ============================

    async getProductQuestions(productId) {
        return this.request(`/products/${productId}/questions`);
    }

    async askQuestion(productId, question) {
        return this.request(`/products/${productId}/questions`, {
            method: 'POST',
            body: { question },
        });
    }

    async answerQuestion(productId, questionId, answer) {
        return this.request(`/products/${productId}/questions/${questionId}/answer`, {
            method: 'POST',
            body: { answer },
        });
    }

    // ============================
    // TRANSACTIONS ENDPOINTS
    // ============================

    async getTransactions(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const endpoint = queryString ? `/transactions?${queryString}` : '/transactions';
        return this.request(endpoint);
    }

    async getTransaction(transactionId) {
        return this.request(`/transactions/${transactionId}`);
    }

    async buyProduct(productId) {
        return this.request('/transactions/buy', {
            method: 'POST',
            body: { productId },
        });
    }

    async payTransaction(transactionId, paymentData = {}) {
        return this.request(`/transactions/${transactionId}/pay`, {
            method: 'POST',
            body: paymentData,
        });
    }

    async deliverProduct(transactionId, deliveryData) {
        return this.request(`/transactions/${transactionId}/deliver`, {
            method: 'POST',
            body: deliveryData,
        });
    }

    async confirmReceipt(transactionId, confirmData = {}) {
        return this.request(`/transactions/${transactionId}/confirm`, {
            method: 'POST',
            body: confirmData,
        });
    }

    async requestRefund(transactionId, reason) {
        return this.request(`/transactions/${transactionId}/refund`, {
            method: 'POST',
            body: { reason },
        });
    }

    // ============================
    // DISPUTES ENDPOINTS
    // ============================

    async openDispute(transactionId, disputeData) {
        return this.request(`/transactions/${transactionId}/dispute`, {
            method: 'POST',
            body: disputeData,
        });
    }

    async getDisputes() {
        return this.request('/disputes');
    }

    async getDispute(disputeId) {
        return this.request(`/disputes/${disputeId}`);
    }

    async respondToDispute(disputeId, responseData) {
        return this.request(`/disputes/${disputeId}/respond`, {
            method: 'POST',
            body: responseData,
        });
    }

    // ============================
    // MESSAGES ENDPOINTS
    // ============================

    async getTransactionMessages(transactionId) {
        return this.request(`/transactions/${transactionId}/messages`);
    }

    async sendMessage(transactionId, message) {
        return this.request(`/transactions/${transactionId}/messages`, {
            method: 'POST',
            body: { message },
        });
    }

    // ============================
    // NOTIFICATIONS ENDPOINTS
    // ============================

    async getNotifications() {
        return this.request('/notifications');
    }

    async markNotificationRead(notificationId) {
        return this.request(`/notifications/${notificationId}/read`, {
            method: 'PUT',
        });
    }

    async markAllNotificationsRead() {
        return this.request('/notifications/read-all', {
            method: 'PUT',
        });
    }

    async getUnreadCount() {
        return this.request('/notifications/unread-count');
    }

    // ============================
    // ADMIN ENDPOINTS
    // ============================

    async getAdminStats() {
        return this.request('/admin/stats');
    }

    async getAdminUsers(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const endpoint = queryString ? `/admin/users?${queryString}` : '/admin/users';
        return this.request(endpoint);
    }

    async getAdminKYCRequests() {
        return this.request('/admin/kyc/pending');
    }

    async reviewKYC(kycId, decision) {
        return this.request(`/admin/kyc/${kycId}/review`, {
            method: 'POST',
            body: decision,
        });
    }

    async getAdminDisputes() {
        return this.request('/admin/disputes');
    }

    async resolveDispute(disputeId, resolution) {
        return this.request(`/admin/disputes/${disputeId}/resolve`, {
            method: 'POST',
            body: resolution,
        });
    }

    async getAdminTransactions(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const endpoint = queryString ? `/admin/transactions?${queryString}` : '/admin/transactions';
        return this.request(endpoint);
    }

    async banUser(userId, reason) {
        return this.request(`/admin/users/${userId}/ban`, {
            method: 'POST',
            body: { reason },
        });
    }

    async unbanUser(userId) {
        return this.request(`/admin/users/${userId}/unban`, {
            method: 'POST',
        });
    }
}

// Create global API instance
const api = new SafeTradeAPI();
