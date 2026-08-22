/**
 * Dispute Controller
 */

import db from '../config/database.js';
import { CONFIG } from '../config/constants.js';
import { generateId, sanitizeInput, sendSuccess, sendError } from '../utils/helpers.js';

export function openDispute(buyer, body, res) {
  const { transactionId, reason, description, evidence } = body;
  if (!transactionId || !reason || !description) return sendError(res, 400, 'transactionId, reason, and description are required');

  const transaction = db.findById('transactions', transactionId);
  if (!transaction) return sendError(res, 404, 'Transaction not found');
  if (transaction.buyerId !== buyer.id) return sendError(res, 403, 'Only the buyer can open a dispute');

  const disputableStatuses = [CONFIG.TRANSACTION_STATUS.TESTING_PERIOD, CONFIG.TRANSACTION_STATUS.PRODUCT_DELIVERED];
  if (!disputableStatuses.includes(transaction.status)) return sendError(res, 400, 'Disputes can only be opened during the testing period.');

  const existing = db.findOne('disputes', { transactionId, status: CONFIG.DISPUTE_STATUS.OPEN });
  if (existing) return sendError(res, 400, 'A dispute is already open for this transaction');

  const dispute = {
    id: generateId(),
    disputeNumber: `D-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
    transactionId, productId: transaction.productId,
    buyerId: buyer.id, buyerUsername: buyer.username,
    sellerId: transaction.sellerId, sellerUsername: transaction.sellerUsername,
    reason, description: sanitizeInput(description), amount: transaction.totalAmount,
    status: CONFIG.DISPUTE_STATUS.OPEN, resolution: null, resolvedBy: null, resolvedAt: null,
    buyerEvidence: evidence ? [{ id: generateId(), type: 'text', content: sanitizeInput(evidence), submittedAt: new Date().toISOString() }] : [],
    sellerEvidence: [], adminNotes: [],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  };

  db.insert('disputes', dispute);
  db.update('transactions', transactionId, { status: CONFIG.TRANSACTION_STATUS.DISPUTED, disputeId: dispute.id });
  db.insert('notifications', { id: generateId(), userId: transaction.sellerId, type: 'dispute_opened', title: '⚠️ Dispute Opened', message: `${buyer.username} opened a dispute for "${transaction.productTitle}". Reason: ${reason.replace(/_/g, ' ')}`, metadata: { disputeId: dispute.id, transactionId }, read: false, createdAt: new Date().toISOString() });

  sendSuccess(res, { dispute: { id: dispute.id, disputeNumber: dispute.disputeNumber, status: dispute.status } }, 'Dispute opened. Admin will review within 24-48 hours.');
}

export function submitEvidence(user, body, res) {
  const { disputeId, evidenceType, content, description: desc } = body;
  if (!disputeId || !content) return sendError(res, 400, 'disputeId and content are required');

  const dispute = db.findById('disputes', disputeId);
  if (!dispute) return sendError(res, 404, 'Dispute not found');
  if (dispute.buyerId !== user.id && dispute.sellerId !== user.id) return sendError(res, 403, 'You are not a party to this dispute');

  const field = dispute.buyerId === user.id ? 'buyerEvidence' : 'sellerEvidence';
  const currentEvidence = dispute[field] || [];
  currentEvidence.push({ id: generateId(), type: evidenceType || 'text', content: sanitizeInput(content), description: desc ? sanitizeInput(desc) : null, submittedAt: new Date().toISOString() });
  db.update('disputes', disputeId, { [field]: currentEvidence });
  sendSuccess(res, {}, 'Evidence submitted successfully');
}

export function sellerResponse(user, body, res) {
  const { disputeId, response, evidence } = body;
  if (!disputeId || !response) return sendError(res, 400, 'disputeId and response are required');

  const dispute = db.findById('disputes', disputeId);
  if (!dispute) return sendError(res, 404, 'Dispute not found');
  if (dispute.sellerId !== user.id) return sendError(res, 403, 'Only the seller can respond');

  const updates = { sellerResponse: sanitizeInput(response), sellerRespondedAt: new Date().toISOString() };
  if (evidence) {
    const sellerEvidence = dispute.sellerEvidence || [];
    sellerEvidence.push({ id: generateId(), type: 'text', content: sanitizeInput(evidence), submittedAt: new Date().toISOString() });
    updates.sellerEvidence = sellerEvidence;
  }
  db.update('disputes', disputeId, updates);
  db.insert('notifications', { id: generateId(), userId: dispute.buyerId, type: 'dispute_response', title: '💬 Seller Responded', message: `The seller responded to dispute #${dispute.disputeNumber}`, metadata: { disputeId }, read: false, createdAt: new Date().toISOString() });
  sendSuccess(res, {}, 'Response submitted.');
}

export function resolveDispute(admin, body, res) {
  const { disputeId, resolution, reason, refundPercent } = body;
  if (!disputeId || !resolution || !reason) return sendError(res, 400, 'disputeId, resolution (buyer/seller), and reason are required');
  if (!['buyer', 'seller'].includes(resolution)) return sendError(res, 400, 'Resolution must be "buyer" or "seller"');

  const dispute = db.findById('disputes', disputeId);
  if (!dispute) return sendError(res, 404, 'Dispute not found');

  const transaction = db.findById('transactions', dispute.transactionId);
  const escrow = db.findOne('escrow', { transactionId: dispute.transactionId });

  if (resolution === 'buyer') {
    const refundAmount = refundPercent ? (transaction.totalAmount * (parseInt(refundPercent) / 100)) : transaction.totalAmount;
    if (escrow) db.update('escrow', escrow.id, { status: 'refunded_to_buyer', releasedAt: new Date().toISOString(), refundAmount });
    db.update('transactions', dispute.transactionId, { status: CONFIG.TRANSACTION_STATUS.REFUNDED, refundedAt: new Date().toISOString(), refundAmount });
    db.insert('notifications', { id: generateId(), userId: dispute.buyerId, type: 'dispute_resolved', title: '✅ Dispute Resolved - Refund', message: `Refund of ${refundAmount} ${transaction.currency} will be processed.`, read: false, createdAt: new Date().toISOString() });
  } else {
    if (escrow) db.update('escrow', escrow.id, { status: 'released_to_seller', releasedAt: new Date().toISOString() });
    db.update('transactions', dispute.transactionId, { status: CONFIG.TRANSACTION_STATUS.COMPLETED, completedAt: new Date().toISOString() });
    const seller = db.findById('users', dispute.sellerId);
    if (seller) db.update('users', dispute.sellerId, { balance: (seller.balance || 0) + transaction.sellerReceives, totalTrades: (seller.totalTrades || 0) + 1, successfulTrades: (seller.successfulTrades || 0) + 1 });
    db.insert('notifications', { id: generateId(), userId: dispute.sellerId, type: 'dispute_resolved', title: '✅ Funds Released', message: `Dispute resolved. Funds released to your balance.`, read: false, createdAt: new Date().toISOString() });
  }

  db.update('disputes', disputeId, { status: resolution === 'buyer' ? CONFIG.DISPUTE_STATUS.RESOLVED_BUYER : CONFIG.DISPUTE_STATUS.RESOLVED_SELLER, resolution, resolutionReason: sanitizeInput(reason), resolvedBy: admin.id, resolvedAt: new Date().toISOString() });
  sendSuccess(res, { disputeId, resolution, reason }, `Dispute resolved in favor of ${resolution}`);
}

export function getDispute(user, disputeId, res) {
  const dispute = db.findById('disputes', disputeId);
  if (!dispute) return sendError(res, 404, 'Dispute not found');
  if (dispute.buyerId !== user.id && dispute.sellerId !== user.id && user.role !== 'admin') return sendError(res, 403, 'Access denied');
  sendSuccess(res, { dispute });
}

export function getAllDisputes(admin, query, res) {
  let disputes = db.findAll('disputes');
  if (query.status) disputes = disputes.filter(d => d.status === query.status);
  disputes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  sendSuccess(res, { disputes, count: disputes.length, summary: { open: disputes.filter(d => d.status === CONFIG.DISPUTE_STATUS.OPEN).length, underReview: disputes.filter(d => d.status === CONFIG.DISPUTE_STATUS.UNDER_REVIEW).length, resolvedBuyer: disputes.filter(d => d.status === CONFIG.DISPUTE_STATUS.RESOLVED_BUYER).length, resolvedSeller: disputes.filter(d => d.status === CONFIG.DISPUTE_STATUS.RESOLVED_SELLER).length } });
}
