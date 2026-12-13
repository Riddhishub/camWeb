import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PhoneCamera from './components/PhoneCamera';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Only the Sender route should exist now */}
        <Route path="/sender" element={<PhoneCamera />} />
        <Route path="/" element={<div><h1>Welcome</h1><a href="/sender">Go to Sender</a></div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;