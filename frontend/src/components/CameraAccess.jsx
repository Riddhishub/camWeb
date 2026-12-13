import { useEffect, useRef, useState } from 'react';

export default function CameraAccess() {
    const videoRef = useRef(null);
    const [hasAccess, setHasAccess] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const requestCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
                setHasAccess(true);
            } catch (err) {
                console.error("Error accessing camera:", err);
                setHasAccess(false);
                setError(err.message || 'Camera access denied or unavailable.');
            }
        };

        requestCamera();

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = videoRef.current.srcObject.getTracks();
                tracks.forEach(track => track.stop());
            }
        };
    }, []);

    return (
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>

            {/* The video element is hidden from the user using display: 'none' */}
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ display: 'none' }}
            />

            {hasAccess === true && (
                <div style={{ padding: '20px', background: '#dcfce7', color: '#166534', borderRadius: '8px', display: 'inline-block' }}>
                    <h3>✅ Camera Access Granted</h3>
                    <p>The camera is running silently in the background.</p>
                </div>
            )}

            {hasAccess === false && (
                <div style={{ padding: '20px', background: '#fee2e2', color: '#991b1b', borderRadius: '8px', display: 'inline-block' }}>
                    <h3>❌ Camera Access Denied</h3>
                    <p>{error}</p>
                    <p>Please allow camera permissions in your browser settings to continue.</p>
                </div>
            )}

            {hasAccess === null && <p>Requesting camera access...</p>}

        </div>
    );
}