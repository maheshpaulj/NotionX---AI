// server.js
import { Miniflare } from 'miniflare';
import { createServer } from 'http';

// Miniflare uses the wrangler.toml file to configure the worker
const mf = new Miniflare({
    // This should point to your main worker script
    scriptPath: 'src/index.ts',
    // We need to enable the HTTP server
    port: 8080, // The port our server will listen on
});

// Create a standard Node.js HTTP server
const server = createServer(async (req, res) => {
    try {
        // Forward the request to the Miniflare (Cloudflare Worker) instance
        const response = await mf.dispatchFetch(req.url, {
            method: req.method,
            headers: req.headers,
            body: req,
        });

        // Pipe the worker's response back to the client
        res.writeHead(response.status, Object.fromEntries(response.headers));
        response.body?.pipe(res);
    } catch (e) {
        console.error(e);
        res.writeHead(500);
        res.end(e.stack);
    }
});

// Start listening
const port = 8888;
server.listen(port, () => {
    console.log(`Cloudflare Worker simulator running on http://localhost:${port}`);
});