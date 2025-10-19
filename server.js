const express = require('express');
const fs = require('fs-extra');
const path = require('path');
const { EventEmitter } = require('events');

const app = express();
const logger = new EventEmitter();
const port = 3000;
const dataFile = path.join(__dirname, 'data.txt');

// logging
logger.on('log', m => console.log('[log]', m));
app.use((req, _res, next) => { logger.emit('log', `${req.method} ${req.url}`); next(); });

// body parsing
app.use(express.json());

// læs fil
app.get('/read-file', async (_req, res, next) => {
    try {
        const data = await fs.readFile(dataFile, 'utf8');
        res.type('text/plain').send(data);
    } catch (err) { next(err); }
});

// skriv fil
app.post('/write-file', async (req, res, next) => {
    try {
        const content = String(req.body?.content ?? '');
        await fs.writeFile(dataFile, content, 'utf8');
        res.status(201).json({ message: 'fil skrevet', bytes: Buffer.byteLength(content, 'utf8') });
    } catch (err) { next(err); }
});

// error middleware
app.use((err, _req, res, _next) => {
    logger.emit('log', `fejl: ${err.message}`);
    res.status(500).json({ error: 'intern serverfejl' });
});

app.listen(port, () => logger.emit('log', `server kører på http://localhost:${port}`));
