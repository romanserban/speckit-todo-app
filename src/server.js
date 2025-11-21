const http = require('http');
const fs = require('fs');
const path = require('path');
const {
  loadTodos,
  addTodo,
  toggleTodo,
  deleteTodo,
  defaultDataFile,
} = require('./todoService');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

function serveStatic(req, res) {
  const urlPath = req.url.split('?')[0];
  let filePath = urlPath === '/' ? '/index.html' : urlPath;
  const resolvedPath = path.join(PUBLIC_DIR, filePath);

  if (!resolvedPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(resolvedPath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(resolvedPath);
    const type =
      ext === '.html'
        ? 'text/html'
        : ext === '.js'
          ? 'application/javascript'
          : ext === '.css'
            ? 'text/css'
            : 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': type });
    res.end(data);
  });
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function handleApi(req, res) {
  if (req.method === 'GET' && req.url.startsWith('/api/todos')) {
    const todos = loadTodos();
    sendJson(res, 200, { todos, dataFile: defaultDataFile });
    return true;
  }

  if (req.method === 'POST' && req.url === '/api/todos') {
    parseBody(req)
      .then(({ text }) => {
        const result = addTodo(text);
        if (result.error) {
          sendJson(res, 400, { error: result.error });
          return;
        }

        sendJson(res, 201, { todo: result.todo, todos: result.todos });
      })
      .catch(() => sendJson(res, 400, { error: 'Invalid JSON body.' }));
    return true;
  }

  if (req.method === 'PATCH' && /\/api\/todos\/\d+\/toggle/.test(req.url)) {
    const id = Number(req.url.split('/')[3]);
    const result = toggleTodo(id);
    if (result.error) {
      sendJson(res, 404, { error: result.error });
      return true;
    }

    sendJson(res, 200, { todo: result.todo, todos: result.todos });
    return true;
  }

  if (req.method === 'DELETE' && /\/api\/todos\/\d+/.test(req.url)) {
    const id = Number(req.url.split('/')[3]);
    const result = deleteTodo(id);
    if (result.error) {
      sendJson(res, 404, { error: result.error });
      return true;
    }

    sendJson(res, 200, { todo: result.todo, todos: result.todos });
    return true;
  }

  return false;
}

const server = http.createServer((req, res) => {
  if (handleApi(req, res)) {
    return;
  }

  if (req.method === 'GET') {
    serveStatic(req, res);
    return;
  }

  res.writeHead(405);
  res.end('Method not allowed');
});

server.listen(PORT, HOST, () => {
  console.log(`Todo UI available at http://${HOST}:${PORT}`);
  console.log(`Using data file: ${defaultDataFile}`);
});
