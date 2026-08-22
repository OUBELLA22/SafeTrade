/**
 * Transaction & Escrow Controller
 * Handles: Purchase initiation, escrow management, delivery confirmation, testing period
 */

import db from '../config/database.js';
import { CONFIG } from '../config/constants.js';
import { generateId, addHours, sendSuccess, sendError } from '../utils/helpers.js';

export function initiatePurchase(buyer, body, res) {
  const { productId } = body;
  if (!productId) return sendError(res, 400, 'productId is required');

  const product = db.findById('products', productId);
  if (!product) return sendError(res, 404, 'Product not found');
  if (product.status !== 'active') return sendError(res, 400, 'This product is no longer available');
  if (product.sellerId === buyer.id) return sendError(res, 400, 'You cannot buy your own product');

  const existingTx = db.findOne('transactions', { productId, buyerId: buyer.id, status: CONFIG.TRANSACTION_STATUS.PENDING_PAYMENT });
  if (existingTx) return sendError(res, 400, 'You already have a pending transaction for this product');

  const platformFee = (product.price * CONFIG.PLATFORM_FEE_PERCENT / 100);
  const totalAmount = product.price + platformFee;

  const transaction = {
    id: generateId(),
    transactionNumber: `ST-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
    productId, productTitle: product.title, productCategory: product.category,
    buyerId: buyer.id, buyerUsername: buyer.username,
    sellerId: product.sellerId, sellerUsername: product.sellerUsername,
    amount: product.price, platformFee, totalAmount, sellerReceives: product.price,
    currency: product.currency || 'MAD',
    status: CONFIG.TRANSACTION_STATUS.PENDING_PAYMENT,
    testingPeriodHours: product.testingPeriodHours,
    testingStarted: null, testingEndsAt: null, deliveredAt: null, completedAt: null,
    disputeId: null, paymentMethod: null,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  };

  db.insert('transactions', transaction);
  db.insert('notifications', { id: generateId(), userId: product.sellerId, type: 'new_order', title: '🛒 New Order!', message: `${buyer.username} wants to buy "${product.title}"`, metadata: { transactionId: transaction.id, productId }, read: false, createdAt: new Date().toISOString() });

  sendSuccess(res, { transaction: { id: transaction.id, transactionNumber: transaction.transactionNumber, totalAmount, platformFee, sellerReceives: product.price, status: transaction.status } }, 'Purchase initiated. Please complete payment.');
}

export function confirmPayment(buyer, body, res) {
  const { transactionId, paymentMethod } = body;
  if (!transactionId) return sendError(res, 400, 'transactionId is required');

  const transaction = db.findById('transactions', transactionId);
  if (!transaction) return sendError(res, 404, 'Transaction not found');
  if (transaction.buyerId !== buyer.id) return sendError(res, 403, 'This is not your transaction');
  if (transaction.status !== CONFIG.TRANSACTION_STATUS.PENDING_PAYMENT) return sendError(res, 400, `Cannot pay. Current status: ${transaction.status}`);

  const escrow = {
    id: generateId(), transactionId: transaction.id,
    amount: transaction.totalAmount, sellerAmount: transaction.sellerReceives,
    platformFeeAmount: transaction.platformFee, currency: transaction.currency,
    status: 'held', heldAt: new Date().toISOString(), releasedAt: null, createdAt: new Date().toISOString()
  };
  db.insert('escrow', escrow);
  db.update('transactions', transactionId, { status: CONFIG.TRANSACTION_STATUS.PAYMENT_HELD, paymentMethod: paymentMethod || 'card', escrowId: escrow.id });
  db.update('products', transaction.productId, { status: 'sold' });
  db.insert('notifications', { id: generateId(), userId: transaction.sellerId, type: 'payment_received', title: '💰 Payment In Escrow', message: `Payment of ${transaction.totalAmount} ${transaction.currency} held. Please deliver the product.`, metadata: { transactionId }, read: false, createdAt: new Date().toISOString() });

  sendSuccess(res, { transaction: { id: transaction.id, status: CONFIG.TRANSACTION_STATUS.PAYMENT_HELD, escrowId: escrow.id }, escrow: { id: escrow.id, amount: escrow.amount, status: 'held' } }, 'Payment confirmed! Funds are now held securely in escrow.');
}

export function confirmDelivery(seller, body, res) {
  const { transactionId, deliveryDetails } = body;
  if (!transactionId) return sendError(res, 400, 'transactionId is required');

  const transaction = db.findById('transactions', transactionId);
  if (!transaction) return sendError(res, 404, 'Transaction not found');
  if (transaction.sellerId !== seller.id) return sendError(res, 403, 'This is not your transaction');
  if (transaction.status !== CONFIG.TRANSACTION_STATUS.PAYMENT_HELD) return sendError(res, 400, `Cannot deliver. Current status: ${transaction.status}`);

  const now = new Date();
  const testingEnds = addHours(now, transaction.testingPeriodHours);
  db.update('transactions', transactionId, { status: CONFIG.TRANSACTION_STATUS.TESTING_PERIOD, deliveredAt: now.toISOString(), testingStarted: now.toISOString(), testingEndsAt: testingEnds.toISOString(), deliveryDetails: deliveryDetails || null });
  db.insert('notifications', { id: generateId(), userId: transaction.buyerId, type: 'product_delivered', title: '📦 Product Delivered!', message: `You have ${transaction.testingPeriodHours} hours to test "${transaction.productTitle}".`, metadata: { transactionId, testingEndsAt: testingEnds.toISOString() }, read: false, createdAt: new Date().toISOString() });

  sendSuccess(res, { transaction: { id: transaction.id, status: CONFIG.TRANSACTION_STATUS.TESTING_PERIOD, testingStarted: now.toISOString(), testingEndsAt: testingEnds.toISOString(), testingPeriodHours: transaction.testingPeriodHours } }, `Product delivered. Buyer has ${transaction.testingPeriodHours} hours to test.`);
}

export function confirmReceipt(buyer, body, res) {
  const { transactionId, rating, review } = body;
  if (!transactionId) return sendError(res, 400, 'transactionId is required');

  const transaction = db.findById('transactions', transactionId);
  if (!transaction) return sendError(res, 404, 'Transaction not found');
  if (transaction.buyerId !== buyer.id) return sendError(res, 403, 'This is not your transaction');
  if (transaction.status !== CONFIG.TRANSACTION_STATUS.TESTING_PERIOD) return sendError(res, 400, `Cannot confirm. Current status: ${transaction.status}`);

  const escrow = db.findOne('escrow', { transactionId: transaction.id });
  if (escrow) db.update('escrow', escrow.id, { status: 'released_to_seller', releasedAt: new Date().toISOString() });

  db.update('transactions', transactionId, { status: CONFIG.TRANSACTION_STATUS.COMPLETED, completedAt: new Date().toISOString() });

  const seller = db.findById('users', transaction.sellerId);
  const newTotalTrades = (seller.totalTrades || 0) + 1;
  const newSuccessful = (seller.successfulTrades || 0) + 1;
  db.update('users', transaction.sellerId, { balance: (seller.balance || 0) + transaction.sellerReceives, totalTrades: newTotalTrades, successfulTrades: newSuccessful, trustScore: Math.round((newSuccessful / newTotalTrades) * 100) });
  db.update('users', buyer.id, { totalTrades: (buyer.totalTrades || 0) + 1, successfulTrades: (buyer.successfulTrades || 0) + 1 });

  if (rating) db.insert('reviews', { id: generateId(), transactionId: transaction.id, productId: transaction.productId, buyerId: buyer.id, buyerUsername: buyer.username, sellerId: transaction.sellerId, rating: Math.min(5, Math.max(1, parseInt(rating))), review: review || '', createdAt: new Date().toISOString() });

  db.insert('notifications', { id: generateId(), userId: transaction.sellerId, type: 'transaction_completed', title: '🎉 Transaction Completed!', message: `${buyer.username} confirmed. ${transaction.sellerReceives} ${transaction.currency} added to balance.`, metadata: { transactionId }, read: false, createdAt: new Date().toISOString() });

  sendSuccess(res, { transaction: { id: transaction.id, status: CONFIG.TRANSACTION_STATUS.COMPLETED, completedAt: new Date().toISOString() } }, 'Transaction completed! Funds released to seller. Thank you for using SafeTrade.');
}

export function checkAutoRelease(res) {
  const testing = db.findAll('transactions', { status: CONFIG.TRANSACTION_STATUS.TESTING_PERIOD });
  const now = new Date();
  let autoReleased = 0;

  testing.forEach(tx => {
    if (new Date(tx.testingEndsAt) < now) {
      const escrow = db.findOne('escrow', { transactionId: tx.id });
      if (escrow) db.update('escrow', escrow.id, { status: 'released_to_seller', releasedAt: now.toISOString() });
      db.update('transactions', tx.id, { status: CONFIG.TRANSACTION_STATUS.COMPLETED, completedAt: now.toISOString(), autoCompleted: true });
      const seller = db.findById('users', tx.sellerId);
      if (seller) db.update('users', tx.sellerId, { balance: (seller.balance || 0) + tx.sellerReceives, totalTrades: (seller.totalTrades || 0) + 1, successfulTrades: (seller.successfulTrades || 0) + 1 });
      autoReleased++;
    }
  });

  if (res) sendSuccess(res, { autoReleased }, `${autoReleased} transactions auto-completed`);
}

export function getTransaction(user, transactionId, res) {
  const transaction = db.findById('transactions', transactionId);
  if (!transaction) return sendError(res, 404, 'Transaction not found');
  if (transaction.buyerId !== user.id && transaction.sellerId !== user.id && user.role !== 'admin') return sendError(res, 403, 'Access denied');

  const escrow = db.findOne('escrow', { transactionId });
  const messages = db.findAll('messages', { transactionId });
  sendSuccess(res, { transaction, escrow: escrow ? { id: escrow.id, amount: escrow.amount, status: escrow.status, heldAt: escrow.heldAt, releasedAt: escrow.releasedAt } : null, messages: messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)), timeRemaining: transaction.testingEndsAt ? Math.max(0, new Date(transaction.testingEndsAt) - new Date()) : null });
}

export function getMyTransactions(user, query, res) {
  let transactions = db.findAll('transactions').filter(t => t.buyerId === user.id || t.sellerId === user.id);
  if (query.role === 'buyer') transactions = transactions.filter(t => t.buyerId === user.id);
  else if (query.role === 'seller') transactions = transactions.filter(t => t.sellerId === user.id);
  if (query.status) transactions = transactions.filter(t => t.status === query.status);
  transactions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  sendSuccess(res, { transactions, count: transactions.length, summary: { total: transactions.length, completed: transactions.filter(t => t.status === CONFIG.TRANSACTION_STATUS.COMPLETED).length, active: transactions.filter(t => [CONFIG.TRANSACTION_STATUS.PAYMENT_HELD, CONFIG.TRANSACTION_STATUS.TESTING_PERIOD].includes(t.status)).length, disputed: transactions.filter(t => t.status === CONFIG.TRANSACTION_STATUS.DISPUTED).length } });
}
