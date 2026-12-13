import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { ExpressPeerServer } from 'peer';

const app = express();
app.use(cors());

// Create HTTP server
const server = createServer(app);

// Setup PeerJS
const peerServer = ExpressPeerServer(server, {
    debug: true,
    // Do NOT set 'port' or 'ssl' here; Render handles HTTPS termination
});

app.use('/peerjs', peerServer);

// Render provides the PORT variable
const PORT = process.env.PORT || 5000;

// IMPORTANT: Listen on 0.0.0.0 for Render
server.listen(PORT, '0.0.0.0', () => {
    console.log(`PeerJS server running on port ${PORT}`);
});