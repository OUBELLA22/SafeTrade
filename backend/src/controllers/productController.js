/**
 * Product Controller
 * Handles: Listing products, browsing, search, verification questions
 */

import db from '../config/database.js';
import { CONFIG, VERIFICATION_QUESTIONS } from '../config/constants.js';
import { generateId, sanitizeInput, sendSuccess, sendError } from '../utils/helpers.js';

export function createProduct(user, body, res) {
  const { title, description, category, price, currency, deliveryMethod, whatsIncluded, knownIssues, proofImages, customQuestions } = body;

  if (!title || !description || !category || !price) return sendError(res, 400, 'Missing required fields: title, description, category, price');
  if (!CONFIG.CATEGORIES.includes(category)) return sendError(res, 400, `Invalid category. Must be one of: ${CONFIG.CATEGORIES.join(', ')}`);

  const numPrice = parseFloat(price);
  if (isNaN(numPrice) || numPrice <= 0) return sendError(res, 400, 'Price must be a positive number');

  const limit = CONFIG.TRANSACTION_LIMITS[user.kycLevel];
  if (numPrice > limit) return sendError(res, 403, `Your KYC level allows products up to ${limit} MAD.`);

  const testingPeriod = CONFIG.TESTING_PERIODS[category] || 48;
  const defaultQuestions = VERIFICATION_QUESTIONS[category] || VERIFICATION_QUESTIONS.other;

  const product = {
    id: generateId(), sellerId: user.id, sellerUsername: user.username,
    sellerTrustScore: user.trustScore, sellerKycLevel: user.kycLevel,
    title: sanitizeInput(title), description: sanitizeInput(description), category,
    price: numPrice, currency: currency || 'MAD',
    deliveryMethod: sanitizeInput(deliveryMethod || 'Direct transfer after payment confirmation'),
    whatsIncluded: Array.isArray(whatsIncluded) ? whatsIncluded.map(sanitizeInput) : [],
    knownIssues: sanitizeInput(knownIssues || 'None reported'),
    testingPeriodHours: testingPeriod, verificationQuestions: defaultQuestions,
    customQuestions: Array.isArray(customQuestions) ? customQuestions.map(sanitizeInput) : [],
    status: 'active', views: 0, inquiries: 0,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  };

  db.insert('products', product);

  if (proofImages && Array.isArray(proofImages)) {
    proofImages.forEach((img, index) => {
      db.insert('product_proofs', { id: generateId(), productId: product.id, imageData: img, order: index, createdAt: new Date().toISOString() });
    });
  }

  sendSuccess(res, { product }, 'Product listed successfully!');
}

export function getProducts(query, res) {
  let products = db.findAll('products', { status: 'active' });

  if (query.category && CONFIG.CATEGORIES.includes(query.category)) products = products.filter(p => p.category === query.category);
  if (query.minPrice) products = products.filter(p => p.price >= parseFloat(query.minPrice));
  if (query.maxPrice) products = products.filter(p => p.price <= parseFloat(query.maxPrice));
  if (query.search) { const s = query.search.toLowerCase(); products = products.filter(p => p.title.toLowerCase().includes(s) || p.description.toLowerCase().includes(s)); }

  if (query.sort === 'price_asc') products.sort((a, b) => a.price - b.price);
  else if (query.sort === 'price_desc') products.sort((a, b) => b.price - a.price);
  else if (query.sort === 'trust') products.sort((a, b) => b.sellerTrustScore - a.sellerTrustScore);
  else products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const page = parseInt(query.page) || 1;
  const limit = Math.min(parseInt(query.limit) || 20, 50);
  const total = products.length;
  const paginatedProducts = products.slice((page - 1) * limit, page * limit);

  sendSuccess(res, { products: paginatedProducts, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}

export function getProduct(productId, res) {
  const product = db.findById('products', productId);
  if (!product) return sendError(res, 404, 'Product not found');

  db.update('products', productId, { views: (product.views || 0) + 1 });
  const proofs = db.findAll('product_proofs', { productId });
  const seller = db.findById('users', product.sellerId);
  const sellerInfo = seller ? { username: seller.username, trustScore: seller.trustScore, totalTrades: seller.totalTrades, successfulTrades: seller.successfulTrades, kycLevel: seller.kycLevel, memberSince: seller.createdAt } : null;
  const sellerReviews = db.findAll('reviews', { sellerId: product.sellerId });
  const avgRating = sellerReviews.length > 0 ? (sellerReviews.reduce((sum, r) => sum + r.rating, 0) / sellerReviews.length).toFixed(1) : 0;

  sendSuccess(res, {
    product: { ...product, proofImages: proofs.map(p => ({ id: p.id, order: p.order })), allVerificationQuestions: [...product.verificationQuestions, ...product.customQuestions] },
    seller: sellerInfo, sellerRating: { average: parseFloat(avgRating), totalReviews: sellerReviews.length }
  });
}

export function askQuestion(user, body, res) {
  const { productId, question } = body;
  if (!productId || !question) return sendError(res, 400, 'productId and question are required');
  const product = db.findById('products', productId);
  if (!product) return sendError(res, 404, 'Product not found');
  if (product.sellerId === user.id) return sendError(res, 400, 'You cannot ask questions on your own product');

  const questionRecord = { id: generateId(), productId, buyerId: user.id, buyerUsername: user.username, sellerId: product.sellerId, question: sanitizeInput(question), answer: null, answeredAt: null, createdAt: new Date().toISOString() };
  db.insert('verification_questions', questionRecord);
  db.update('products', productId, { inquiries: (product.inquiries || 0) + 1 });
  db.insert('notifications', { id: generateId(), userId: product.sellerId, type: 'new_question', title: '❓ New Question', message: `${user.username} asked about "${product.title}"`, metadata: { productId, questionId: questionRecord.id }, read: false, createdAt: new Date().toISOString() });

  sendSuccess(res, { question: questionRecord }, 'Question sent to seller');
}

export function answerQuestion(user, body, res) {
  const { questionId, answer } = body;
  if (!questionId || !answer) return sendError(res, 400, 'questionId and answer are required');
  const question = db.findById('verification_questions', questionId);
  if (!question) return sendError(res, 404, 'Question not found');
  if (question.sellerId !== user.id) return sendError(res, 403, 'Only the seller can answer this question');

  db.update('verification_questions', questionId, { answer: sanitizeInput(answer), answeredAt: new Date().toISOString() });
  db.insert('notifications', { id: generateId(), userId: question.buyerId, type: 'question_answered', title: '💬 Question Answered', message: 'The seller answered your question', metadata: { productId: question.productId, questionId }, read: false, createdAt: new Date().toISOString() });
  sendSuccess(res, {}, 'Answer submitted successfully');
}

export function getProductQuestions(productId, user, res) {
  const product = db.findById('products', productId);
  if (!product) return sendError(res, 404, 'Product not found');
  let questions = db.findAll('verification_questions', { productId });
  if (user && user.id !== product.sellerId) questions = questions.filter(q => q.buyerId === user.id || q.answer !== null);
  sendSuccess(res, { questions });
}

export function updateProduct(user, productId, body, res) {
  const product = db.findById('products', productId);
  if (!product) return sendError(res, 404, 'Product not found');
  if (product.sellerId !== user.id) return sendError(res, 403, 'You can only edit your own products');
  if (product.status === 'sold') return sendError(res, 400, 'Cannot edit a sold product');

  const allowedUpdates = ['title', 'description', 'price', 'deliveryMethod', 'whatsIncluded', 'knownIssues', 'status'];
  const updates = {};
  allowedUpdates.forEach(field => { if (body[field] !== undefined) updates[field] = typeof body[field] === 'string' ? sanitizeInput(body[field]) : body[field]; });
  const updated = db.update('products', productId, updates);
  sendSuccess(res, { product: updated }, 'Product updated successfully');
}

export function getMyProducts(user, res) {
  const products = db.findAll('products', { sellerId: user.id });
  products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  sendSuccess(res, { products, count: products.length });
}
