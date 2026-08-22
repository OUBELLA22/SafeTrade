/**
 * KYC (Know Your Customer) Controller
 * Handles: ID/Passport upload, Selfie verification, Admin review
 */

import db from '../config/database.js';
import { CONFIG } from '../config/constants.js';
import { generateId, sendSuccess, sendError } from '../utils/helpers.js';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KYC_UPLOAD_DIR = path.join(__dirname, '../../uploads/kyc');
if (!fs.existsSync(KYC_UPLOAD_DIR)) fs.mkdirSync(KYC_UPLOAD_DIR, { recursive: true });

export function submitKYC(user, body, res) {
  const existing = db.findOne('kyc_verifications', { userId: user.id, status: CONFIG.KYC_STATUS.PENDING });
  if (existing) return sendError(res, 400, 'You already have a pending KYC verification.');

  const { idType, idNumber, fullName, dateOfBirth, nationality, address, idFrontImage, idBackImage, selfieImage, consentGiven } = body;

  if (!idType || !idNumber || !fullName || !dateOfBirth || !nationality) return sendError(res, 400, 'Missing required fields: idType, idNumber, fullName, dateOfBirth, nationality');
  if (!idFrontImage || !selfieImage) return sendError(res, 400, 'ID front photo and selfie with ID are required');
  if (!consentGiven) return sendError(res, 400, 'You must consent to data processing for KYC verification (required by Law 09-08/CNDP)');

  const validIdTypes = ['cin', 'passport', 'drivers_license'];
  if (!validIdTypes.includes(idType)) return sendError(res, 400, `Invalid ID type. Must be one of: ${validIdTypes.join(', ')}`);

  const idFrontPath = saveImage(idFrontImage, user.id, 'id_front');
  const idBackPath = idBackImage ? saveImage(idBackImage, user.id, 'id_back') : null;
  const selfiePath = saveImage(selfieImage, user.id, 'selfie');
  if (!idFrontPath || !selfiePath) return sendError(res, 400, 'Invalid image format.');

  const kycRecord = {
    id: generateId(), userId: user.id, idType,
    idNumber: maskIdNumber(idNumber),
    idNumberHash: crypto.createHash('sha256').update(idNumber).digest('hex'),
    fullName, dateOfBirth, nationality, address: address || null,
    idFrontPath, idBackPath, selfiePath,
    status: CONFIG.KYC_STATUS.PENDING, level: CONFIG.KYC_LEVELS.VERIFIED,
    consentGiven: true, consentDate: new Date().toISOString(),
    reviewedBy: null, reviewedAt: null, rejectionReason: null,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  };

  db.insert('kyc_verifications', kycRecord);
  db.update('users', user.id, { kycStatus: 'pending' });
  sendSuccess(res, { kycId: kycRecord.id, status: 'pending' }, 'KYC documents submitted successfully. Review typically takes 24-48 hours.');
}

export function getKYCStatus(user, res) {
  const kycRecords = db.findAll('kyc_verifications', { userId: user.id });
  if (kycRecords.length === 0) return sendSuccess(res, { kycLevel: user.kycLevel, status: 'not_submitted', requirements: getKYCRequirements() });
  const latest = kycRecords[kycRecords.length - 1];
  sendSuccess(res, { kycLevel: user.kycLevel, status: latest.status, submittedAt: latest.createdAt, reviewedAt: latest.reviewedAt, rejectionReason: latest.rejectionReason, requirements: latest.status === 'rejected' ? getKYCRequirements() : null });
}

export function reviewKYC(admin, body, res) {
  const { kycId, decision, rejectionReason } = body;
  if (!kycId || !decision) return sendError(res, 400, 'kycId and decision (approve/reject) are required');
  if (!['approve', 'reject', 'resubmit'].includes(decision)) return sendError(res, 400, 'Decision must be: approve, reject, or resubmit');

  const kyc = db.findById('kyc_verifications', kycId);
  if (!kyc) return sendError(res, 404, 'KYC record not found');
  if (kyc.status !== CONFIG.KYC_STATUS.PENDING) return sendError(res, 400, 'This KYC has already been reviewed');
  if (decision === 'reject' && !rejectionReason) return sendError(res, 400, 'Rejection reason is required');

  const statusMap = { approve: CONFIG.KYC_STATUS.APPROVED, reject: CONFIG.KYC_STATUS.REJECTED, resubmit: CONFIG.KYC_STATUS.RESUBMIT };
  db.update('kyc_verifications', kycId, { status: statusMap[decision], reviewedBy: admin.id, reviewedAt: new Date().toISOString(), rejectionReason: rejectionReason || null });

  if (decision === 'approve') {
    db.update('users', kyc.userId, { kycLevel: CONFIG.KYC_LEVELS.VERIFIED, kycStatus: 'approved' });
    db.insert('notifications', { id: generateId(), userId: kyc.userId, type: 'kyc_approved', title: '✅ KYC Approved!', message: 'Your identity has been verified. You can now list products for sale.', read: false, createdAt: new Date().toISOString() });
  } else {
    db.update('users', kyc.userId, { kycStatus: decision === 'reject' ? 'rejected' : 'resubmit' });
    db.insert('notifications', { id: generateId(), userId: kyc.userId, type: 'kyc_rejected', title: '❌ KYC Review Update', message: `Your KYC was ${decision}ed: ${rejectionReason || 'Please resubmit'}`, read: false, createdAt: new Date().toISOString() });
  }

  sendSuccess(res, { kycId, decision }, `KYC ${decision}ed successfully`);
}

export function getPendingKYC(admin, res) {
  const pending = db.findAll('kyc_verifications', { status: CONFIG.KYC_STATUS.PENDING });
  const enriched = pending.map(kyc => {
    const user = db.findById('users', kyc.userId);
    return { ...kyc, userName: user?.username, userEmail: user?.email, userJoinDate: user?.createdAt };
  });
  sendSuccess(res, { submissions: enriched, count: enriched.length });
}

function saveImage(base64Data, userId, type) {
  try {
    const base64Clean = base64Data.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Clean, 'base64');
    const ext = (buffer[0] === 0x89 && buffer[1] === 0x50) ? 'png' : 'jpg';
    const filename = `${userId}_${type}_${Date.now()}.${ext}`;
    fs.writeFileSync(path.join(KYC_UPLOAD_DIR, filename), buffer);
    return filename;
  } catch { return null; }
}

function maskIdNumber(idNumber) {
  if (idNumber.length <= 4) return '****';
  return '****' + idNumber.slice(-4);
}

function getKYCRequirements() {
  return {
    required: ['Government-issued ID (CIN, Passport, or Driver\'s License)', 'Clear photo of ID (front side)', 'Selfie holding your ID next to your face', 'Handwritten note: "SafeTrade [today\'s date]"', 'Consent to data processing (CNDP Law 09-08)'],
    tips: ['Ensure good lighting', 'All text on ID must be readable', 'No sunglasses/masks in selfie', 'Face clearly visible alongside the ID'],
    acceptedDocuments: ['CIN (Carte d\'Identité Nationale) - Morocco', 'Passport (any country)', 'Driver\'s License (any country)']
  };
}
