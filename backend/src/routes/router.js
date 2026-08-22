/**
 * SafeTrade Router - Custom HTTP router
 */

import { parseBody, sendError, sendJSON } from '../utils/helpers.js';
import { authenticate, requireAdmin, requireVerifiedSeller } from '../middleware/auth.js';
import { authLimiter, apiLimiter, uploadLimiter } from '../middleware/rateLimit.js';
import db from '../config/database.js';

import * as authCtrl from '../controllers/authController.js';
import * as kycCtrl from '../controllers/kycController.js';
import * as productCtrl from '../controllers/productController.js';
import * as txCtrl from '../controllers/transactionController.js';
import * as disputeCtrl from '../controllers/disputeController.js';
import * as chatCtrl from '../controllers/chatController.js';

function parseQuery(url) {
  const queryString = url.split('?')[1];
  if (!queryString) return {};
  const params = {};
  queryString.split('&').forEach(param => { const [key, value] = param.split('='); params[decodeURIComponent(key)] = decodeURIComponent(value || ''); });
  return params;
}

function matchRoute(pattern, pathname) {
  const patternParts = pattern.split('/');
  const pathParts = pathname.split('/');
  if (patternParts.length !== pathParts.length) return null;
  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) params[patternParts[i].slice(1)] = pathParts[i];
    else if (patternParts[i] !== pathParts[i]) return null;
  }
  return params;
}

export async function handleRequest(req, res) {
  const url = req.url;
  const method = req.method;
  const pathname = url.split('?')[0];
  const query = parseQuery(url);

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:");
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-Powered-By', '');

  if (method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  try {
    // Health
    if (pathname === '/api/health' && method === 'GET') return sendJSON(res, 200, { status: 'ok', service: 'SafeTrade API', version: '1.0.0', timestamp: new Date().toISOString() });

    // Auth
    if (pathname === '/api/auth/register' && method === 'POST') { if (!authLimiter(req)) return sendError(res, 429, 'Too many requests.'); return authCtrl.register(await parseBody(req), res); }
    if (pathname === '/api/auth/login' && method === 'POST') { if (!authLimiter(req)) return sendError(res, 429, 'Too many requests.'); return authCtrl.login(await parseBody(req), res); }

    // Profile
    if (pathname === '/api/profile' && method === 'GET') { const user = authenticate(req, res); if (!user) return; return authCtrl.getProfile(user, res); }
    if (pathname === '/api/profile' && method === 'PUT') { const user = authenticate(req, res); if (!user) return; return authCtrl.updateProfile(user, await parseBody(req), res); }
    if (pathname === '/api/profile/password' && method === 'PUT') { const user = authenticate(req, res); if (!user) return; return authCtrl.changePassword(user, await parseBody(req), res); }

    // KYC
    if (pathname === '/api/kyc/submit' && method === 'POST') { if (!uploadLimiter(req)) return sendError(res, 429, 'Too many uploads.'); const user = authenticate(req, res); if (!user) return; return kycCtrl.submitKYC(user, await parseBody(req), res); }
    if (pathname === '/api/kyc/status' && method === 'GET') { const user = authenticate(req, res); if (!user) return; return kycCtrl.getKYCStatus(user, res); }
    if (pathname === '/api/admin/kyc/pending' && method === 'GET') { const admin = requireAdmin(req, res); if (!admin) return; return kycCtrl.getPendingKYC(admin, res); }
    if (pathname === '/api/admin/kyc/review' && method === 'POST') { const admin = requireAdmin(req, res); if (!admin) return; return kycCtrl.reviewKYC(admin, await parseBody(req), res); }

    // Products
    if (pathname === '/api/products' && method === 'GET') return productCtrl.getProducts(query, res);
    if (pathname === '/api/products' && method === 'POST') { const user = requireVerifiedSeller(req, res); if (!user) return; return productCtrl.createProduct(user, await parseBody(req), res); }
    if (pathname === '/api/products/mine' && method === 'GET') { const user = authenticate(req, res); if (!user) return; return productCtrl.getMyProducts(user, res); }

    let params = matchRoute('/api/products/:id', pathname);
    if (params && method === 'GET') return productCtrl.getProduct(params.id, res);
    if (params && method === 'PUT') { const user = authenticate(req, res); if (!user) return; return productCtrl.updateProduct(user, params.id, await parseBody(req), res); }

    // Questions
    if (pathname === '/api/questions/ask' && method === 'POST') { const user = authenticate(req, res); if (!user) return; return productCtrl.askQuestion(user, await parseBody(req), res); }
    if (pathname === '/api/questions/answer' && method === 'POST') { const user = authenticate(req, res); if (!user) return; return productCtrl.answerQuestion(user, await parseBody(req), res); }
    params = matchRoute('/api/products/:id/questions', pathname);
    if (params && method === 'GET') { const user = authenticate(req, res); return productCtrl.getProductQuestions(params.id, user, res); }

    // Transactions
    if (pathname === '/api/transactions/buy' && method === 'POST') { const user = authenticate(req, res); if (!user) return; return txCtrl.initiatePurchase(user, await parseBody(req), res); }
    if (pathname === '/api/transactions/pay' && method === 'POST') { const user = authenticate(req, res); if (!user) return; return txCtrl.confirmPayment(user, await parseBody(req), res); }
    if (pathname === '/api/transactions/deliver' && method === 'POST') { const user = authenticate(req, res); if (!user) return; return txCtrl.confirmDelivery(user, await parseBody(req), res); }
    if (pathname === '/api/transactions/confirm' && method === 'POST') { const user = authenticate(req, res); if (!user) return; return txCtrl.confirmReceipt(user, await parseBody(req), res); }
    if (pathname === '/api/transactions' && method === 'GET') { const user = authenticate(req, res); if (!user) return; return txCtrl.getMyTransactions(user, query, res); }
    params = matchRoute('/api/transactions/:id', pathname);
    if (params && method === 'GET') { const user = authenticate(req, res); if (!user) return; return txCtrl.getTransaction(user, params.id, res); }

    // Disputes
    if (pathname === '/api/disputes/open' && method === 'POST') { const user = authenticate(req, res); if (!user) return; return disputeCtrl.openDispute(user, await parseBody(req), res); }
    if (pathname === '/api/disputes/evidence' && method === 'POST') { const user = authenticate(req, res); if (!user) return; return disputeCtrl.submitEvidence(user, await parseBody(req), res); }
    if (pathname === '/api/disputes/respond' && method === 'POST') { const user = authenticate(req, res); if (!user) return; return disputeCtrl.sellerResponse(user, await parseBody(req), res); }
    if (pathname === '/api/admin/disputes' && method === 'GET') { const admin = requireAdmin(req, res); if (!admin) return; return disputeCtrl.getAllDisputes(admin, query, res); }
    if (pathname === '/api/admin/disputes/resolve' && method === 'POST') { const admin = requireAdmin(req, res); if (!admin) return; return disputeCtrl.resolveDispute(admin, await parseBody(req), res); }
    params = matchRoute('/api/disputes/:id', pathname);
    if (params && method === 'GET') { const user = authenticate(req, res); if (!user) return; return disputeCtrl.getDispute(user, params.id, res); }

    // Chat & Notifications
    if (pathname === '/api/messages/send' && method === 'POST') { const user = authenticate(req, res); if (!user) return; return chatCtrl.sendMessage(user, await parseBody(req), res); }
    params = matchRoute('/api/messages/:transactionId', pathname);
    if (params && method === 'GET') { const user = authenticate(req, res); if (!user) return; return chatCtrl.getMessages(user, params.transactionId, res); }
    if (pathname === '/api/notifications' && method === 'GET') { const user = authenticate(req, res); if (!user) return; return chatCtrl.getNotifications(user, res); }
    if (pathname === '/api/notifications/read' && method === 'POST') { const user = authenticate(req, res); if (!user) return; return chatCtrl.markNotificationsRead(user, await parseBody(req), res); }

    // Admin
    if (pathname === '/api/admin/stats' && method === 'GET') { const admin = requireAdmin(req, res); if (!admin) return; return getAdminStats(res); }
    if (pathname === '/api/admin/auto-release' && method === 'POST') { const admin = requireAdmin(req, res); if (!admin) return; return txCtrl.checkAutoRelease(res); }

    return sendError(res, 404, 'Endpoint not found');
  } catch (error) {
    console.error('Server Error:', error);
    return sendError(res, 500, 'Internal server error');
  }
}

function getAdminStats(res) {
  const users = db.findAll('users');
  const products = db.findAll('products');
  const transactions = db.findAll('transactions');
  const disputes = db.findAll('disputes');
  const escrows = db.findAll('escrow');

  sendJSON(res, 200, { success: true, stats: {
    users: { total: users.length, verified: users.filter(u => u.kycLevel >= 2).length, banned: users.filter(u => u.banned).length },
    products: { total: products.length, active: products.filter(p => p.status === 'active').length, sold: products.filter(p => p.status === 'sold').length },
    transactions: { total: transactions.length, completed: transactions.filter(t => t.status === 'completed').length, active: transactions.filter(t => ['payment_held', 'testing_period'].includes(t.status)).length, disputed: transactions.filter(t => t.status === 'disputed').length, refunded: transactions.filter(t => t.status === 'refunded').length },
    disputes: { total: disputes.length, open: disputes.filter(d => d.status === 'open').length, resolvedBuyer: disputes.filter(d => d.status === 'resolved_buyer').length, resolvedSeller: disputes.filter(d => d.status === 'resolved_seller').length },
    financials: { totalEscrowHeld: escrows.filter(e => e.status === 'held').reduce((s, e) => s + e.amount, 0), totalRevenue: escrows.filter(e => e.status === 'released_to_seller').reduce((s, e) => s + (e.platformFeeAmount || 0), 0), currency: 'MAD' }
  }});
}
