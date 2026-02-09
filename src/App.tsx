import React from 'react';
import { Sidebar } from './components/Sidebar';
import { MainWorkArea } from './components/MainWorkArea';
import { RightPanel } from './components/RightPanel';
import { NewCaseModal } from './components/NewCaseModal';

function App() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50 font-sans text-gray-900 antialiased selection:bg-blue-100 selection:text-blue-900">
      <Sidebar />
      <MainWorkArea />
      <RightPanel />
      <NewCaseModal />
    </div>
  );
}

export default App;
