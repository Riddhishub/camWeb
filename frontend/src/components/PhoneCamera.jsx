import { useEffect, useRef, useState } from 'react';
import Peer from 'peerjs';
import './Sender.css';

// --- DATA STRUCTURE ---
const semestersData = [
    {
        id: 1, name: 'SEM 1', subjects: [
            { name: 'Physics-1', pdfUrl: null }, { name: 'Mathematics-1A', pdfUrl: null }, { name: 'Basic electrical engineering', pdfUrl: null }
        ]
    },
    {
        id: 2, name: 'SEM 2', subjects: [
            { name: 'Chemistry-1', pdfUrl: null }, { name: 'Mathematics-2A', pdfUrl: null }, { name: 'Programming for problem solving', pdfUrl: null }, { name: 'English', pdfUrl: null }
        ]
    },
    {
        id: 3, name: 'SEM 3', subjects: [
            { name: 'Analog and digital electronics', pdfUrl: null }, { name: 'Data structure and algorithm', pdfUrl: null }, { name: 'Computer organization', pdfUrl: null }, { name: 'Linear algebra', pdfUrl: null }, { name: 'Economics for engineering', pdfUrl: null }
        ]
    },
    {
        id: 4, name: 'SEM 4', subjects: [
            { name: 'Discrete maths', pdfUrl: null }, { name: 'Artificial intelligence', pdfUrl: null }, { name: 'Optimization technique', pdfUrl: null }, { name: 'Design and analysis of algorithm', pdfUrl: null }, { name: 'Biology', pdfUrl: null }, { name: 'Environmental science', pdfUrl: null }
        ]
    },
    {
        id: 5, name: 'SEM 5', subjects: [
            { name: 'Probability and Statistics', pdfUrl: null }, { name: 'Operating system', pdfUrl: null }, { name: 'Object Oriented Programming', pdfUrl: null }, { name: 'Introduction to Machine Learning', pdfUrl: null }, { name: 'Introduction to Industrial Management', pdfUrl: null }, { name: 'Pattern Recognition', pdfUrl: null }
        ]
    },
    {
        id: 6, name: 'SEM 6', subjects: [
            { name: 'Machine learning application', pdfUrl: null }, { name: 'Deep learning', pdfUrl: null }, { name: 'Soft computing', pdfUrl: null }, { name: 'Computer networks', pdfUrl: null }, { name: 'Data mining', pdfUrl: null }, { name: 'Database management system', pdfUrl: null }
        ]
    },
    {
        id: 7, name: 'SEM 7', subjects: [
            { name: 'Quantum computing', pdfUrl: 'https://drive.google.com/file/d/19Ov1lj1VV685F5Rw2V2RvcduWYO2Sn9r/preview' }, { name: 'E commerce and ERP', pdfUrl: null }, { name: 'Internet of Things', pdfUrl: null }, { name: 'Project management and entrepreneurship', pdfUrl: null }
        ]
    },
    {
        id: 8, name: 'SEM 8', subjects: [
            { name: 'Natural language Processing', pdfUrl: null }, { name: 'Cyber law and ethics', pdfUrl: null }, { name: 'Mobile Computing', pdfUrl: null }, { name: 'Economic policies in India', pdfUrl: null }, { name: 'Microelectronics and VLSI design', pdfUrl: null }, { name: 'Software engineering', pdfUrl: null }, { name: 'Human resource development and organizational behavior', pdfUrl: null }, { name: 'Research methodology', pdfUrl: null }, { name: 'Soft skill and interpersonal communication', pdfUrl: null }
        ]
    }
];

export default function PhoneCamera() {
    const videoRef = useRef(null);
    const [peerId, setPeerId] = useState(null);
    const activeCall = useRef(null);
    const currentStream = useRef(null);

    // --- WEBRTC & CAMERA LOGIC ---
    useEffect(() => {
        // Set to true on cleanup so a late-resolving getUserMedia (e.g. from the
        // first StrictMode mount) doesn't leave an orphaned camera stream running.
        let cancelled = false;
        let isReady = false;
        let pendingCall = null;

        // CHANGE THIS BLOCK:
        const peer = new Peer('web-sender', {
            host: 'camweb-backend.onrender.com',
            port: 443,
            path: '/peerjs',
            secure: true,
        });

        peer.on('open', (id) => {
            console.log('My Peer ID is:', id);
            setPeerId(id);
        });

        peer.on('error', (err) => {
            console.error('PeerJS error:', err);
        });

        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });

                if (cancelled) {
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }

                currentStream.current = stream;
                if (videoRef.current) videoRef.current.srcObject = stream;

                isReady = true;
                console.log('Camera is ready!');

                if (pendingCall) {
                    console.log('Answering pending call with stream');
                    pendingCall.answer(stream);
                    activeCall.current = pendingCall;
                    pendingCall = null;
                }
            } catch (err) {
                console.error('Camera error:', err);
            }
        };

        startCamera();

        peer.on('call', (call) => {
            console.log('Receiving call from mobile app');
            if (isReady && currentStream.current) {
                activeCall.current = call;
                call.answer(currentStream.current);
            } else {
                console.log('Camera not ready yet. Holding the call...');
                pendingCall = call;
            }
        });

        return () => {
            cancelled = true;
            if (currentStream.current) {
                currentStream.current.getTracks().forEach((track) => track.stop());
                currentStream.current = null;
            }
            peer.destroy();
        };
    }, []);

    // --- THEME TOGGLE LOGIC ---
    const [isDark, setIsDark] = useState(false);
    useEffect(() => {
        if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
        else document.documentElement.removeAttribute('data-theme');
    }, [isDark]);

    // --- MODAL & NAVIGATION LOGIC ---
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPdfOpen, setIsPdfOpen] = useState(false);
    const [selectedSemester, setSelectedSemester] = useState(null);
    const [activePdfUrl, setActivePdfUrl] = useState('');
    const [noDataMessage, setNoDataMessage] = useState(false);

    const handleSemesterClick = (semester) => {
        setSelectedSemester(semester);
        setNoDataMessage(false);
    };

    const handleSubjectClick = (pdfUrl) => {
        if (pdfUrl) {
            setActivePdfUrl(pdfUrl);
            setIsPdfOpen(true);
        } else {
            setNoDataMessage(true);
        }
    };

    const closeSemesterModal = () => {
        setIsModalOpen(false);
        setSelectedSemester(null);
        setNoDataMessage(false);
    };

    return (
        <div className="sender-container">
            {/* HIDDEN VIDEO ELEMENT FOR WEBRTC */}
            <video ref={videoRef} autoPlay playsInline muted style={{ display: 'none' }} />

            {/* DISPLAY PEER ID FOR DEBUGGING */}
            {peerId && (
                <div style={{ position: 'fixed', bottom: 10, right: 10, background: 'rgba(0,0,0,0.8)', color: '#22c55e', padding: '8px 16px', borderRadius: '8px', zIndex: 1000, fontSize: '14px', fontWeight: 'bold' }}>
                    Peer ID: {peerId}
                </div>
            )}

            {/* NAVBAR */}
            <nav className="sender-navbar">
                <div className="nav-brand"><span>🎓</span> MAKAUT Portal</div>
                <div className="nav-links">
                    <a href="#">Home</a><a href="#">PYQs</a><a href="#">Study Materials</a><a href="#">Subjects</a><a href="#">Community</a>
                </div>
                <button className="theme-toggle" onClick={() => setIsDark(!isDark)}>
                    {isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}
                </button>
            </nav>

            {/* HERO SECTION */}
            <header className="sender-hero">
                <h1>Every MAKAUT question paper & note, in one place</h1>
                <p>Past papers with solutions, plus notes for B.Tech, B.Sc and MBA, every semester. Free, no sign-up.</p>
            </header>

            {/* MAIN CONTENT */}
            <main className="sender-main">
                <h2 className="section-title">Four places to start. All free to read, no account needed.</h2>

                <div className="grid-container">
                    <div className="portal-card">
                        <div className="card-icon">📄</div>
                        <h3>Previous year question papers</h3>
                        <p>End-sem and mid-sem papers for every semester, sorted by course, branch and year.</p>
                        <span className="card-link">Browse papers →</span>
                    </div>
                    <div className="portal-card">
                        <div className="card-icon">📚</div>
                        <h3>Notes & study materials</h3>
                        <p>Class notes, organizers, suggestions and books, by subject.</p>
                        <span className="card-link">Explore →</span>
                    </div>
                    <div className="portal-card">
                        <div className="card-icon">🗂️</div>
                        <h3>Subjects & syllabus</h3>
                        <p>One page per subject with its papers, notes and syllabus.</p>
                        <span className="card-link">Explore →</span>
                    </div>

                    <div className="portal-card" onClick={() => setIsModalOpen(true)}>
                        <div className="card-icon">👥</div>
                        <h3>Organiser</h3>
                        <p>Papers and notes shared by other students.</p>
                        <span className="card-link">Explore →</span>
                    </div>
                </div>
            </main>

            {/* MODAL 1: SEMESTER & SUBJECT BROWSER */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={closeSemesterModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{selectedSemester ? selectedSemester.name : 'Select a Semester'}</h2>
                            <button className="close-btn" onClick={closeSemesterModal}>✕</button>
                        </div>

                        <div className="modal-body">
                            {!selectedSemester ? (
                                <div className="filter-grid" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
                                    {semestersData.map((sem) => (
                                        <button key={sem.id} className="semester-btn" onClick={() => handleSemesterClick(sem)}>
                                            {sem.name}
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="subject-list">
                                    <button className="back-btn" onClick={() => { setSelectedSemester(null); setNoDataMessage(false); }}>
                                        ← Back to Semesters
                                    </button>

                                    {noDataMessage ? (
                                        <div className="no-data-message">
                                            <span style={{ fontSize: '40px' }}>📭</span>
                                            <h3>No data yet</h3>
                                            <p>We haven't uploaded the notes for this subject yet. Check back soon!</p>
                                            <button className="back-btn" onClick={() => setNoDataMessage(false)} style={{ margin: '0 auto' }}>← Go back</button>
                                        </div>
                                    ) : (
                                        <ul>
                                            {selectedSemester.subjects.map((subject, index) => (
                                                <li key={index} onClick={() => handleSubjectClick(subject.pdfUrl)}>
                                                    <span>📄 {subject.name}</span>
                                                    <span style={{ color: subject.pdfUrl ? 'var(--primary)' : 'var(--text-muted)' }}>
                                                        {subject.pdfUrl ? 'View PDF →' : 'No data yet'}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 2: PDF VIEWER */}
            {isPdfOpen && (
                <div className="modal-overlay" onClick={() => setIsPdfOpen(false)}>
                    <div className="pdf-modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Document Viewer</h2>
                            <button className="close-btn" onClick={() => setIsPdfOpen(false)}>✕</button>
                        </div>
                        <div className="pdf-body">
                            <iframe src={activePdfUrl} title="PDF Viewer" width="100%" height="100%" style={{ border: 'none' }} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}