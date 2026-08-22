/**
 * Chat Controller - Messages & Notifications
 */

import db from '../config/database.js';
import { generateId, sanitizeInput, sendSuccess, sendError } from '../utils/helpers.js';

export function sendMessage(user, body, res) {
  const { transactionId, message, type } = body;
  if (!transactionId || !message) return sendError(res, 400, 'transactionId and message are required');

  const transaction = db.findById('transactions', transactionId);
  if (!transaction) return sendError(res, 404, 'Transaction not found');
  if (transaction.buyerId !== user.id && transaction.sellerId !== user.id) return sendError(res, 403, 'You are not a party to this transaction');

  const chatMessage = {
    id: generateId(), transactionId, senderId: user.id, senderUsername: user.username,
    senderRole: transaction.buyerId === user.id ? 'buyer' : 'seller',
    message: sanitizeInput(message), type: type || 'text', read: false, createdAt: new Date().toISOString()
  };
  db.insert('messages', chatMessage);

  const recipientId = transaction.buyerId === user.id ? transaction.sellerId : transaction.buyerId;
  db.insert('notifications', { id: generateId(), userId: recipientId, type: 'new_message', title: '💬 New Message', message: `${user.username}: "${message.substring(0, 50)}"`, metadata: { transactionId, messageId: chatMessage.id }, read: false, createdAt: new Date().toISOString() });
  sendSuccess(res, { message: chatMessage }, 'Message sent');
}

export function getMessages(user, transactionId, res) {
  const transaction = db.findById('transactions', transactionId);
  if (!transaction) return sendError(res, 404, 'Transaction not found');
  if (transaction.buyerId !== user.id && transaction.sellerId !== user.id && user.role !== 'admin') return sendError(res, 403, 'Access denied');

  const messages = db.findAll('messages', { transactionId });
  messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  messages.forEach(msg => { if (msg.senderId !== user.id && !msg.read) db.update('messages', msg.id, { read: true }); });
  sendSuccess(res, { messages, count: messages.length });
}

export function getNotifications(user, res) {
  const notifications = db.findAll('notifications', { userId: user.id });
  notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  sendSuccess(res, { notifications: notifications.slice(0, 50), unreadCount: notifications.filter(n => !n.read).length });
}

export function markNotificationsRead(user, body, res) {
  const { notificationIds } = body;
  if (notificationIds && Array.isArray(notificationIds)) {
    notificationIds.forEach(id => { const n = db.findById('notifications', id); if (n && n.userId === user.id) db.update('notifications', id, { read: true }); });
  } else {
    db.findAll('notifications', { userId: user.id, read: false }).forEach(n => db.update('notifications', n.id, { read: true }));
  }
  sendSuccess(res, {}, 'Notifications marked as read');
}
