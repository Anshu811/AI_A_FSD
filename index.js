const http = require('http');
const fs = require('fs');
const path = require('path');

// absolute path to data.json
const dataFilePath = path.join(__dirname, 'data.json');

const server = http.createServer((req, res) => {

    // GET /data
    if (req.url === '/data' && req.method === 'GET') {

        fs.readFile(dataFilePath, 'utf-8', (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
                return;
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(data);
        });
    }

    // POST /data
    else if (req.url === '/data' && req.method === 'POST') {

        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {

            fs.readFile(dataFilePath, 'utf-8', (err, data) => {
                if (err) {
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: err.message }));
                    return;
                }

                let existingData = JSON.parse(data);
                let newData = JSON.parse(body);

                // auto-generate id
                newData.id = existingData.length
                    ? existingData[existingData.length - 1].id + 1
                    : 1;

                existingData.push(newData);

                fs.writeFile(
                    dataFilePath,
                    JSON.stringify(existingData, null, 2),
                    err => {
                        if (err) {
                            res.writeHead(500, { 'Content-Type': 'application/json' });
                            res.end(JSON.stringify({ error: err.message }));
                            return;
                        }

                        res.writeHead(201, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify(newData));
                    }
                );
            });
        });
    }

    // 404
    else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not Found' }));
    }
});

const PORT = 5000;
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
