import { createServer } from 'http';
import { ExpressPeerServer } from 'peer';
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());

// Simple health check route
app.get('/', (req, res) => {
    res.send('Backend is running!');
});

const server = createServer(app);

// Setup PeerJS Server on the root path
const peerServer = ExpressPeerServer(server, {
    debug: true
});

// Mount PeerJS on the /peerjs path
app.use('/peerjs', peerServer);

// IMPORTANT: Render requires the port to be read from the environment
const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});