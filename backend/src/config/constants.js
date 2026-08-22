/**
 * SafeTrade Constants & Configuration
 */

export const CONFIG = {
  PORT: 3000,
  JWT_SECRET: 'safetrade_secret_key_change_in_production_2024',
  JWT_EXPIRY: '7d',
  
  // Platform fees
  PLATFORM_FEE_PERCENT: 5, // 5% fee on each transaction
  
  // KYC Verification levels
  KYC_LEVELS: {
    NONE: 0,        // Not verified
    BASIC: 1,       // Email + Phone
    VERIFIED: 2,    // ID + Selfie
    TRUSTED: 3      // ID + Selfie + Address + 10+ trades
  },

  // Transaction limits per KYC level (in MAD)
  TRANSACTION_LIMITS: {
    0: 0,       // Cannot sell
    1: 500,     // Basic: up to 500 MAD
    2: 5000,    // Verified: up to 5000 MAD
    3: 999999   // Trusted: unlimited
  },

  // Testing periods per category (in hours)
  TESTING_PERIODS: {
    gaming_account: 72,
    social_media_account: 48,
    software_license: 24,
    digital_files: 24,
    website_domain: 168,  // 7 days
    digital_service: 48,
    other: 48
  },

  // Product categories
  CATEGORIES: [
    'gaming_account',
    'social_media_account', 
    'software_license',
    'digital_files',
    'website_domain',
    'digital_service',
    'other'
  ],

  // Transaction statuses
  TRANSACTION_STATUS: {
    PENDING_PAYMENT: 'pending_payment',
    PAYMENT_HELD: 'payment_held',
    PRODUCT_DELIVERED: 'product_delivered',
    TESTING_PERIOD: 'testing_period',
    COMPLETED: 'completed',
    DISPUTED: 'disputed',
    REFUNDED: 'refunded',
    CANCELLED: 'cancelled'
  },

  // Dispute statuses
  DISPUTE_STATUS: {
    OPEN: 'open',
    UNDER_REVIEW: 'under_review',
    RESOLVED_BUYER: 'resolved_buyer',
    RESOLVED_SELLER: 'resolved_seller',
    CLOSED: 'closed'
  },

  // KYC statuses
  KYC_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    RESUBMIT: 'resubmit'
  },

  // Upload limits
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  ALLOWED_DOC_TYPES: ['image/jpeg', 'image/png', 'application/pdf']
};

export const VERIFICATION_QUESTIONS = {
  gaming_account: [
    "What email is linked to the account?",
    "When was the account created?",
    "Has the account ever been banned or suspended?",
    "Is 2FA enabled? Will you transfer it?",
    "What is the account level/rank?",
    "Are there any linked payment methods?",
    "Can you provide a live screenshot with today's date?",
    "Will you provide recovery email/phone access?"
  ],
  social_media_account: [
    "What email is linked to the account?",
    "How many followers/subscribers does the account have?",
    "When was the account created?",
    "Has it ever received strikes or violations?",
    "Is the account monetized?",
    "Will you transfer the associated email?",
    "Can you show a live screenshot with today's date?",
    "Is there any pending content or scheduled posts?"
  ],
  software_license: [
    "Is this a lifetime or subscription license?",
    "Can the license be transferred to my email?",
    "Has this key been used on other devices?",
    "What's the original purchase date?",
    "Is there a refund policy from the vendor?",
    "How many activations remain?",
    "Can you provide proof of purchase?"
  ],
  digital_files: [
    "Can I see a preview or sample?",
    "What format are the files in?",
    "What is the total file size?",
    "Are there any DRM restrictions?",
    "Is this original content or resale?",
    "Will I receive future updates?"
  ],
  website_domain: [
    "What is the domain age?",
    "What is the monthly traffic?",
    "What is the revenue (if monetized)?",
    "Are there any active penalties from Google?",
    "What hosting is currently used?",
    "Is the content included in the sale?",
    "Can you show WHOIS information?",
    "Are there any backlinks or SEO history?"
  ],
  digital_service: [
    "What exactly is included in the service?",
    "What is the delivery timeline?",
    "Can you show examples of past work?",
    "What revisions are included?",
    "Do you offer any warranty or support?",
    "What tools/software do you use?"
  ],
  other: [
    "Please describe the product in detail",
    "What proof of ownership can you provide?",
    "How will the product be delivered?",
    "Is there any warranty or guarantee?",
    "Can you provide a preview or demo?"
  ]
};
