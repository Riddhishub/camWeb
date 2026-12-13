import { useEffect, useRef, useState } from 'react';
import Peer from 'peerjs';
import './Receiver.css'; // We will create this CSS next

export default function WebReceiver() {
    const [isConnected, setIsConnected] = useState(false);
    const videoRef = useRef(null);

    useEffect(() => {
        // Connect to the Render backend
        const peer = new Peer({
            host: 'camweb-backend.onrender.com',
            port: 443,
            path: '/peerjs',
            secure: true
        });

        peer.on('open', (id) => {
            console.log('Receiver Peer ID:', id);

            // Wait 3 seconds to ensure the sender is online
            setTimeout(() => {
                console.log('Attempting to call web-sender...');
                // Create a dummy stream to initiate the WebRTC connection
                const canvas = document.createElement('canvas');
                canvas.width = 2;
                canvas.height = 2;
                const dummyStream = canvas.captureStream(1);

                const call = peer.call('web-sender', dummyStream);

                if (call) {
                    call.on('stream', (remoteStream) => {
                        console.log('Received stream!');
                        if (videoRef.current) {
                            videoRef.current.srcObject = remoteStream;
                        }
                        setIsConnected(true);
                    });
                }
            }, 3000);
        });

        return () => peer.destroy();
    }, []);

    return (
        <div className="receiver-page">
            <header className="receiver-header">
                <h1>Live Monitor</h1>
                <div className={`status-badge ${isConnected ? 'online' : 'offline'}`}>
                    <span className="dot"></span>
                    {isConnected ? 'Online' : 'Offline'}
                </div>
            </header>
            <main className="receiver-main">
                <div className="video-wrapper">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        style={{ display: isConnected ? 'block' : 'none' }}
                    />
                    {!isConnected && <p className="waiting-text">Waiting for sender...</p>}
                </div>
            </main>
        </div>
    );
}