import { useEffect, useRef, useState } from 'react';
import Peer from 'peerjs';
import './Sender.css';

// --- DATA STRUCTURE WITH YOUR EXACT SUBJECTS ---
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

    // --- WEBRTC & CAMERA LOGIC (UNTOUCHED) ---
    useEffect(() => {
        let cancelled = false;
        let isReady = false;
        let pendingCall = null;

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

        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (cancelled) {
                    stream.getTracks().forEach(track => track.stop());
                    return;
                }
                currentStream.current = stream;
                if (videoRef.current) videoRef.current.srcObject = stream;
                isReady = true;
                if (pendingCall) {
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
            if (isReady && currentStream.current) {
                activeCall.current = call;
                call.answer(currentStream.current);
            } else {
                pendingCall = call;
            }
        });

        return () => {
            cancelled = true;
            if (currentStream.current) currentStream.current.getTracks().forEach(track => track.stop());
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
        setIsModalOpen(true); // Ensure modal opens when clicking from the main page
    };

    const handleSubjectClick = (pdfUrl) => {
        if (pdfUrl) { setActivePdfUrl(pdfUrl); setIsPdfOpen(true); }
        else { setNoDataMessage(true); }
    };

    const closeSemesterModal = () => { setIsModalOpen(false); setSelectedSemester(null); setNoDataMessage(false); };

    return (
        <div className="sender-container">
            <video ref={videoRef} autoPlay playsInline muted style={{ display: 'none' }} />

            {peerId && (
                <div style={{ position: 'fixed', bottom: 10, right: 10, background: 'rgba(0,0,0,0.8)', color: '#22c55e', padding: '8px 16px', borderRadius: '8px', zIndex: 1000, fontSize: '14px', fontWeight: 'bold' }}>
                    Peer ID: {peerId}
                </div>
            )}

            {/* NAVBAR */}
            <nav className="navbar">
                <div className="nav-logo">
                    <div className="logo-icon">🎓</div>
                    <div className="logo-text">
                        <h1>MAKAUT <span>Portal</span></h1>
                        <p>Maulana Abul Kalam Azad University of Technology</p>
                    </div>
                </div>
                <div className="nav-links">
                    <a href="#" className="active">Home</a>
                    <a href="#">PYQs</a>
                    <a href="#">Study Materials</a>
                    <a href="#">Subjects</a>
                    <a href="#">Community</a>
                </div>
                <button className="theme-toggle" onClick={() => setIsDark(!isDark)}>
                    {isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}
                </button>
            </nav>

            <main className="main-content">
                {/* HERO SECTION */}
                <section className="hero-banner">
                    <div className="hero-content">
                        <h1>Every <span>MAKAUT</span> Question<br />Paper & Note, in One Place</h1>
                        <p>Past papers with solutions, notes, and study resources for B.Tech, B.Sc, and MBA — all semesters.</p>

                        <div className="hero-badges">
                            <span>✅ 100% Free</span>
                            <span>⚡ Instant Access</span>
                            <span>🛡️ Verified Content</span>
                            <span>📖 All Semesters</span>
                        </div>
                    </div>
                    <div className="hero-image">
                        <div className="building-placeholder">🏛️</div>
                    </div>
                </section>

                {/* 4 MAIN CARDS */}
                <section className="main-cards-grid">
                    <div className="action-card card-blue">
                        <div className="card-text">
                            <h3>Previous Year<br />Question Papers</h3>
                            <p>End-sem & mid-sem papers for all courses and branches</p>
                            <button className="card-btn">→</button>
                        </div>
                        <div className="card-graphic">📄</div>
                    </div>
                    <div className="action-card card-green">
                        <div className="card-text">
                            <h3>Notes & Study<br />Materials</h3>
                            <p>Class notes, organizers, suggestions, and books</p>
                            <button className="card-btn">→</button>
                        </div>
                        <div className="card-graphic">📚</div>
                    </div>
                    <div className="action-card card-purple">
                        <div className="card-text">
                            <h3>Subjects &<br />Syllabus</h3>
                            <p>Subject-wise resources and syllabus</p>
                            <button className="card-btn">→</button>
                        </div>
                        <div className="card-graphic">📁</div>
                    </div>
                    <div className="action-card card-orange" onClick={() => setIsModalOpen(true)}>
                        <div className="card-text">
                            <h3>Community /<br />Organiser</h3>
                            <p>Share notes & papers with other students</p>
                            <button className="card-btn">→</button>
                        </div>
                        <div className="card-graphic">👥</div>
                    </div>
                </section>

                {/* LOWER 3 COLUMNS */}
                <section className="lower-grid">
                    {/* Popular Sections */}
                    <div className="lower-card">
                        <div className="lower-header">
                            <h3>⚡ Popular Sections</h3>
                            <a href="#">View All →</a>
                        </div>
                        <ul className="popular-list">
                            <li>🎓 B.Tech Question Papers <span>›</span></li>
                            <li>🧪 B.Sc Question Papers <span>›</span></li>
                            <li>💼 MBA Question Papers <span>›</span></li>
                            <li>📖 Semester-wise Notes <span>›</span></li>
                            <li>📝 Subject Syllabus (All Branches) <span>›</span></li>
                        </ul>
                    </div>

                    {/* Browse by Semester (NOW CLICKABLE) */}
                    <div className="lower-card">
                        <div className="lower-header">
                            <h3>📖 Browse by Semester</h3>
                        </div>
                        <div className="semester-grid">
                            {semestersData.map(sem => (
                                <button
                                    key={sem.id}
                                    className="semester-square"
                                    onClick={() => handleSemesterClick(sem)} // <-- ADDED THIS LINE
                                >
                                    <span className="sem-icon">🎓</span>
                                    {sem.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Latest Updates */}
                    <div className="lower-card">
                        <div className="lower-header">
                            <h3>🔔 Latest Updates</h3>
                            <a href="#">View All →</a>
                        </div>
                        <ul className="updates-list">
                            <li><span className="dot blue"></span> MAKAUT Even Semester 2026 Question Papers Uploaded <span className="date">12 Dec</span></li>
                            <li><span className="dot orange"></span> New Study Materials for 7th Sem <span className="date">05 Dec</span></li>
                            <li><span className="dot green"></span> Previous Year Papers – MBA (Updated) <span className="date">28 Nov</span></li>
                            <li><span className="dot purple"></span> Syllabus PDF for All Branches <span className="date">20 Nov</span></li>
                        </ul>
                    </div>
                </section>

                {/* FOOTER */}
                <footer className="footer">
                    <div className="footer-links">
                        <strong>Useful Links</strong>
                        <a href="#">🌐 MAKAUT Official Website</a>
                        <a href="#">📋 Exam Guidelines</a>
                        <a href="#">📅 Academic Calendar</a>
                        <a href="#">👥 Student Portal</a>
                    </div>
                    <div className="footer-brand">
                        <span>Learn • Prepare • Excel</span>
                    </div>
                </footer>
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
                                <div className="semester-grid-modal">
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
                                            <p>We haven't uploaded the notes for this subject yet.</p>
                                            <button className="back-btn" onClick={() => setNoDataMessage(false)} style={{ margin: '0 auto' }}>← Go back</button>
                                        </div>
                                    ) : (
                                        <ul>
                                            {selectedSemester.subjects.map((subject, index) => (
                                                <li key={index} onClick={() => handleSubjectClick(subject.pdfUrl)}>
                                                    <span>📄 {subject.name}</span>
                                                    <span style={{ color: subject.pdfUrl ? '#4f46e5' : '#94a3b8' }}>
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