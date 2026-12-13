import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PhoneCamera from './components/PhoneCamera';
import WebReceiver from './components/WebReceiver'; // Import this

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/sender" element={<PhoneCamera />} />
        <Route path="/receiver" element={<WebReceiver />} /> {/* Add this route */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;