const http = require('http');
const net = require('net');
const url = require('url');
const auth = require('basic-auth');

// ========== 配置 ==========
const PORT = process.env.PORT || 3000;
const PROXY_AUTH_USER = process.env.PROXY_USER || 'admin';
const PROXY_AUTH_PASS = process.env.PROXY_PASS || 'railway2026';

/**
 * 这是一个全功能 HTTP 代理服务器
 * 1. 支持标准 HTTP 代理 (GET/POST)
 * 2. 支持 HTTPS 隧道代理 (CONNECT 方法)
 * 3. 支持 Basic Auth 认证
 */

const server = http.createServer((req, res) => {
    // 1. 认证检查
    const credentials = auth(req);
    if (!credentials || credentials.name !== PROXY_AUTH_USER || credentials.pass !== PROXY_AUTH_PASS) {
        res.statusCode = 407;
        res.setHeader('Proxy-Authenticate', 'Basic realm="Railway Proxy"');
        res.end('Proxy Authentication Required');
        return;
    }

    // 2. 处理标准 HTTP 请求
    const parsedUrl = url.parse(req.url);
    const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || 80,
        path: parsedUrl.path,
        method: req.method,
        headers: req.headers
    };

    console.log(`[HTTP] ${req.method} ${req.url}`);

    const proxyReq = http.request(options, (proxyRes) => {
        res.writeHead(proxyRes.statusCode, proxyRes.headers);
        proxyRes.pipe(res);
    });

    proxyReq.on('error', (e) => {
        res.statusCode = 502;
        res.end(`Proxy Error: ${e.message}`);
    });

    req.pipe(proxyReq);
});

// 3. 处理 HTTPS CONNECT 请求
server.on('connect', (req, clientSocket, head) => {
    // 认证检查
    const credentials = auth.parse(req.headers['proxy-authorization']);
    if (!credentials || credentials.name !== PROXY_AUTH_USER || credentials.pass !== PROXY_AUTH_PASS) {
        clientSocket.write('HTTP/1.1 407 Proxy Authentication Required\r\nProxy-Authenticate: Basic realm="Railway Proxy"\r\n\r\n');
        clientSocket.destroy();
        return;
    }

    const { port, hostname } = url.parse(`http://${req.url}`);
    console.log(`[HTTPS] CONNECT ${hostname}:${port}`);

    const serverSocket = net.connect(port || 443, hostname, () => {
        clientSocket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
        serverSocket.write(head);
        serverSocket.pipe(clientSocket);
        clientSocket.pipe(serverSocket);
    });

    serverSocket.on('error', (e) => {
        console.error(`[ERROR] ${hostname}:${port} - ${e.message}`);
        clientSocket.write(`HTTP/1.1 502 Bad Gateway\r\n\r\n`);
        clientSocket.destroy();
    });

    clientSocket.on('error', () => {
        serverSocket.destroy();
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Railway Proxy is running on port ${PORT}`);
    console.log(`Auth: ${PROXY_AUTH_USER}:${PROXY_AUTH_PASS}`);
});
