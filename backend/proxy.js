const http = require('http');
const httpProxy = require('http-proxy');
const axios = require('axios');
const { verifyToken } = require('./auth.js');

const proxy = httpProxy.createProxyServer({});
const blockedDomains = ['tor', 'onion', 'dark', 'illegal'];

const server = http.createServer((req, res) => {
  const auth = req.headers['authorization'];
  if (!auth || !auth.startsWith('Bearer ')) {
    res.writeHead(401);
    return res.end('Unauthorized');
  }

  const token = auth.split(' ')[1];
  const payload = verifyToken(token);
  if (!payload) {
    res.writeHead(401);
    return res.end('Invalid token');
  }

  const userId = payload.userId;
  const url = req.url;

  if (blockedDomains.some(d => url.includes(d))) {
    res.writeHead(403);
    return res.end('Blocked domain');
  }

  const startBytes = parseInt(req.headers['content-length'] || 0);
  let bytesTransferred = 0;

  proxy.web(req, res, {
    target: `http://${req.headers.host}`,
    changeOrigin: true,
    selfHandleResponse: true
  });

  proxy.on('proxyRes', (proxyRes) => {
    let body = [];
    proxyRes.on('data', chunk => body.push(chunk));
    proxyRes.on('end', async () => {
      const responseBody = Buffer.concat(body);
      bytesTransferred = startBytes + responseBody.length;
      const gb = bytesTransferred / (1024 ** 3);

      try {
        await axios.post(process.env.BUBBLE_API_URL, {
          userId,
          gb: parseFloat(gb.toFixed(6)),
          ip: req.socket.remoteAddress
        }, {
          headers: { 'Authorization': `Bearer ${process.env.BUBBLE_API_KEY}` }
        });
      } catch (err) {
        console.error('Bubble report failed:', err.message);
      }
    });
  });
});

server.listen(8080, () => console.log('Proxy running on :8080'));