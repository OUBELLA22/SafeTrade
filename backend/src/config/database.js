/**
 * SafeTrade Database - JSON file-based database
 * Uses JSON files for persistence (no external dependencies)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../../data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class Database {
  constructor() {
    this.tables = {};
    this.initTables();
  }

  initTables() {
    const tableNames = [
      'users',
      'kyc_verifications',
      'products',
      'product_proofs',
      'verification_questions',
      'transactions',
      'escrow',
      'disputes',
      'dispute_evidence',
      'messages',
      'reviews',
      'notifications'
    ];

    tableNames.forEach(name => {
      const filePath = path.join(DATA_DIR, `${name}.json`);
      if (fs.existsSync(filePath)) {
        try {
          this.tables[name] = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        } catch {
          this.tables[name] = [];
        }
      } else {
        this.tables[name] = [];
        fs.writeFileSync(filePath, '[]');
      }
    });
  }

  save(tableName) {
    const filePath = path.join(DATA_DIR, `${tableName}.json`);
    fs.writeFileSync(filePath, JSON.stringify(this.tables[tableName], null, 2));
  }

  insert(tableName, record) {
    if (!this.tables[tableName]) {
      this.tables[tableName] = [];
    }
    this.tables[tableName].push(record);
    this.save(tableName);
    return record;
  }

  findAll(tableName, filter = null) {
    const data = this.tables[tableName] || [];
    if (!filter) return data;
    return data.filter(item => {
      return Object.entries(filter).every(([key, value]) => item[key] === value);
    });
  }

  findOne(tableName, filter) {
    const data = this.tables[tableName] || [];
    return data.find(item => {
      return Object.entries(filter).every(([key, value]) => item[key] === value);
    });
  }

  findById(tableName, id) {
    return this.findOne(tableName, { id });
  }

  update(tableName, id, updates) {
    const data = this.tables[tableName] || [];
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return null;
    this.tables[tableName][index] = { ...data[index], ...updates, updatedAt: new Date().toISOString() };
    this.save(tableName);
    return this.tables[tableName][index];
  }

  delete(tableName, id) {
    const data = this.tables[tableName] || [];
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return false;
    this.tables[tableName].splice(index, 1);
    this.save(tableName);
    return true;
  }

  count(tableName, filter = null) {
    return this.findAll(tableName, filter).length;
  }
}

const db = new Database();
export default db;
