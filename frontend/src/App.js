import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import NewTraining from './pages/NewTraining';
import ModuleEditor from './pages/ModuleEditor';
import History from './pages/History';
import TrainingDetails from './pages/TrainingDetails';
import './App.css';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/new-training" element={<NewTraining />} />
          <Route path="/module/:trainingId/:moduleIndex" element={<ModuleEditor />} />
          <Route path="/history" element={<History />} />
          <Route path="/training/:trainingId" element={<TrainingDetails />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;