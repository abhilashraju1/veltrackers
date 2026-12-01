import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ScrollToTop } from './components/common/ScrollToTop';
import { PageMetadata } from './components/common/PageMetadata';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ShowInterestModal } from './components/modals/ShowInterestModal';

// Pages
import { HomePage } from './pages/HomePage';
import { ConceptPage } from './pages/ConceptPage';
import { MenuPage } from './pages/MenuPage';
import { BradfordPage } from './pages/BradfordPage';
import { GalleryPage } from './pages/GalleryPage';
import { FranchisePage } from './pages/FranchisePage';

export const App = () => {
  const [interestModalOpen, setInterestModalOpen] = useState(false);
  const [interestTrack, setInterestTrack] = useState('franchise');

  const handleOpenInterestModal = (track = 'franchise') => {
    setInterestTrack(track);
    setInterestModalOpen(true);
  };

  return (
    <BrowserRouter>
      {/* Scroll to absolute top on route change */}
      <ScrollToTop />
      <PageMetadata />

      <div className="min-h-screen bg-[#082629] text-[#F6F1E8] selection:bg-[#F26A21] selection:text-white flex flex-col">
        {/* Global Bradford Flagship Utility Bar */}

        {/* Global Brand Navbar with Clean Navigation */}
        <Navbar onOpenInterestModal={handleOpenInterestModal} />

        {/* Multi-Page Route Outlet */}
        <main id="main-content" className="flex-1" tabIndex={-1}>
          <Routes>
            <Route
              path="/"
              element={<HomePage onOpenInterestModal={handleOpenInterestModal} />}
            />
            <Route
              path="/concept"
              element={<ConceptPage />}
            />
            <Route
              path="/story"
              element={<ConceptPage />}
            />
            <Route
              path="/menu"
              element={<MenuPage />}
            />
            <Route
              path="/bradford"
              element={<BradfordPage onOpenInterestModal={handleOpenInterestModal} />}
            />
            <Route
              path="/locations"
              element={<BradfordPage onOpenInterestModal={handleOpenInterestModal} />}
            />
            <Route
              path="/gallery"
              element={<GalleryPage onOpenInterestModal={handleOpenInterestModal} />}
            />
            <Route
              path="/franchise"
              element={<FranchisePage onOpenInterestModal={handleOpenInterestModal} />}
            />
            {/* Fallback to Home */}
            <Route
              path="*"
              element={<HomePage onOpenInterestModal={handleOpenInterestModal} />}
            />
          </Routes>
        </main>

        {/* Global Luxury Footer */}
        <Footer onOpenInterestModal={handleOpenInterestModal} />

        {/* Unified Show An Interest Modal */}
        <ShowInterestModal
          isOpen={interestModalOpen}
          onClose={() => setInterestModalOpen(false)}
          initialTrack={interestTrack}
        />
      </div>
    </BrowserRouter>
  );
};

export default App;
