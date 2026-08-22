/**
 * SafeTrade Server
 * Digital Product Escrow Marketplace
 * Zero external dependencies - uses only Node.js built-in modules
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleRequest } from './routes/router.js';
import { CONFIG } from './config/constants.js';
import { checkAutoRelease } from './controllers/transactionController.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.join(__dirname, '../../frontend/public');

const MIME_TYPES = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
  if (req.url.startsWith('/api/')) return handleRequest(req, res);

  // Serve static files (frontend)
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.join(FRONTEND_DIR, filePath);
  if (!filePath.startsWith(FRONTEND_DIR)) { res.writeHead(403); return res.end('Forbidden'); }

  try {
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(fs.readFileSync(filePath));
    } else {
      const indexPath = path.join(FRONTEND_DIR, 'index.html');
      if (fs.existsSync(indexPath)) { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(fs.readFileSync(indexPath)); }
      else { res.writeHead(404); res.end('<h1>404</h1>'); }
    }
  } catch { res.writeHead(500); res.end('Internal Server Error'); }
});

server.listen(CONFIG.PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════╗
║           🛡️  SafeTrade Server Started           ║
║──────────────────────────────────────────────────║
║  Port: ${CONFIG.PORT}                                    ║
║  API:  http://localhost:${CONFIG.PORT}/api                ║
║  Web:  http://localhost:${CONFIG.PORT}                    ║
║──────────────────────────────────────────────────║
║  Digital Product Escrow Marketplace              ║
║  Secure transactions. Zero scams.                ║
╚══════════════════════════════════════════════════╝
  `);
});

// Auto-release expired testing periods every 5 minutes
setInterval(() => checkAutoRelease(null), 5 * 60 * 1000);
