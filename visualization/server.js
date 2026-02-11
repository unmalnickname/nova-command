#!/usr/bin/env node

/**
 * Nova Command Visualization Server
 * Serves the interactive architecture diagram with animations
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3333;

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.otf': 'font/otf'
};

function getContentType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    return MIME_TYPES[ext] || 'application/octet-stream';
}

function serveFile(res, filePath) {
    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>404 - Not Found</title>
                    <style>
                        body {
                            font-family: 'Inter', sans-serif;
                            background: #0a0a0f;
                            color: #fff;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            height: 100vh;
                            margin: 0;
                        }
                        .error-container {
                            text-align: center;
                            padding: 2rem;
                        }
                        .error-code {
                            font-size: 6rem;
                            font-weight: 800;
                            background: linear-gradient(135deg, #00d4ff, #a855f7);
                            -webkit-background-clip: text;
                            -webkit-text-fill-color: transparent;
                        }
                        .error-message {
                            font-size: 1.5rem;
                            color: #94a3b8;
                            margin-top: 1rem;
                        }
                    </style>
                </head>
                <body>
                    <div class="error-container">
                        <div class="error-code">404</div>
                        <div class="error-message">File not found: ${path.basename(filePath)}</div>
                    </div>
                </body>
                </html>
            `);
            return;
        }

        res.writeHead(200, { 
            'Content-Type': getContentType(filePath),
            'Cache-Control': 'public, max-age=3600'
        });
        res.end(data);
    });
}

const server = http.createServer((req, res) => {
    // CORS headers for development
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // Parse URL
    let url = req.url === '/' ? '/index.html' : req.url;
    
    // Security: prevent directory traversal
    url = url.split('?')[0]; // Remove query string
    url = path.normalize(url).replace(/^(\.\.[\/\\])+/, '');
    
    const filePath = path.join(__dirname, url);
    
    // Check if file exists and serve
    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            // Try index.html for directories
            const indexPath = path.join(filePath, 'index.html');
            fs.stat(indexPath, (err2, stats2) => {
                if (err2 || !stats2.isFile()) {
                    res.writeHead(404, { 'Content-Type': 'text/html' });
                    res.end(`
                        <!DOCTYPE html>
                        <html>
                        <head>
                            <title>404 - Not Found</title>
                            <style>
                                body {
                                    font-family: 'Inter', sans-serif;
                                    background: #0a0a0f;
                                    color: #fff;
                                    display: flex;
                                    justify-content: center;
                                    align-items: center;
                                    height: 100vh;
                                    margin: 0;
                                }
                                .error-container {
                                    text-align: center;
                                    padding: 2rem;
                                }
                                .error-code {
                                    font-size: 6rem;
                                    font-weight: 800;
                                    background: linear-gradient(135deg, #00d4ff, #a855f7);
                                    -webkit-background-clip: text;
                                    -webkit-text-fill-color: transparent;
                                }
                                .error-message {
                                    font-size: 1.5rem;
                                    color: #94a3b8;
                                    margin-top: 1rem;
                                }
                            </style>
                        </head>
                        <body>
                            <div class="error-container">
                                <div class="error-code">404</div>
                                <div class="error-message">Page not found</div>
                            </div>
                        </body>
                        </html>
                    `);
                    return;
                }
                serveFile(res, indexPath);
            });
            return;
        }
        
        serveFile(res, filePath);
    });
});

server.listen(PORT, () => {
    console.log(`
    ╔═══════════════════════════════════════════════════════════════╗
    ║                                                               ║
    ║   🚀 NOVA COMMAND VISUALIZATION SERVER                        ║
    ║                                                               ║
    ║   Server running at: http://localhost:${PORT}                    ║
    ║                                                               ║
    ║   Press Ctrl+C to stop                                        ║
    ║                                                               ║
    ╚═══════════════════════════════════════════════════════════════╝
    `);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n👋 Shutting down server...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

process.on('SIGTERM', () => {
    server.close(() => {
        process.exit(0);
    });
});
