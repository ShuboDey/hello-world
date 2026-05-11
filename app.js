const http = require('http');
const url = require('url');
const querystring = require('querystring');
const { Client } = require('pg');

// Database connection (we'll set this up next)
const client = new Client({
  user: 'postgres',
  password: 'yourpassword', // change this
  host: 'localhost',
  port: 5432,
  database: 'hello_world'
});

client.connect();

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // GET / — display form and all names
  if (pathname === '/' && req.method === 'GET') {
    try {
      const result = await client.query('SELECT name FROM names ORDER BY id DESC');
      const names = result.rows.map(row => row.name).join('<li>');
      
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`
        <html>
          <body>
            <h1>Hello World</h1>
            <form method="POST" action="/submit">
              <input type="text" name="name" placeholder="Enter your name" required>
              <button type="submit">Submit</button>
            </form>
            <h2>Names:</h2>
            <ul><li>${names}</ul>
          </body>
        </html>
      `);
    } catch (err) {
      res.writeHead(500);
      res.end('Database error');
    }
  }

  // POST /submit — save name to database
  else if (pathname === '/submit' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const params = querystring.parse(body);
        const name = params.name;
        
        await client.query('INSERT INTO names (name) VALUES ($1)', [name]);
        
        res.writeHead(302, { 'Location': '/' });
        res.end();
      } catch (err) {
        res.writeHead(500);
        res.end('Error saving name');
      }
    });
  }

  else {
    res.writeHead(404);
    res.end('Not found');
  }
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});