import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { FranchiseEngine } from '../components/franchise/FranchiseEngine';
import { FranchiseContact } from '../components/common/FranchiseContact';

export const FranchisePage = ({ onOpenInterestModal }) => (
  <div className="brand-page">
    {/* Franchise Intro */}
    <section className="brand-section franchise-intro">
      <div className="brand-container">
        <p className="eyebrow">V12 CARFÉ / FRANCHISE OPPORTUNITY</p>
        <h1>
          Where Performance Meets Desserts.
        </h1>
        <p className="section-description">
          Diecast model cars, specialty coffee, and handcrafted desserts come together at V12 Carfé. Explore our high-margin unit economics and speak with our development directors about securing an exclusive franchise territory.
        </p>
        <div className="brand-actions">
          <button
            type="button"
            className="brand-button"
            onClick={() => onOpenInterestModal ? onOpenInterestModal('franchise') : (window.location.hash = '#enquire')}
          >
            Apply for Territory <ArrowUpRight size={18} />
          </button>
          <Link className="brand-link" to="/concept">
            Discover Our Story <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>

    {/* Interactive Territory & ROI Financial Calculator */}
    <FranchiseEngine onOpenInterestModal={onOpenInterestModal} />

    {/* The 3-in-1 Concept */}
    <section className="brand-section experience-section">
      <div className="brand-container opportunity-grid">
        <div>
          <p className="eyebrow">THE HYBRID MODEL</p>
          <h2>
            Three passions.
            <br />
            One V12 Carfé.
          </h2>
          <p className="section-description">
            Diecast brings passionate collectors and automotive enthusiasts. Coffee drives high-frequency morning and afternoon footfall. Artisanal desserts create destination late-night dining. Together, they shape an extraordinary café with high-margin unit economics.
          </p>
          <div style={{ marginTop: '24px' }}>
            <Link className="brand-link" to="/bradford">
              Explore the Flagship Venue <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <img
          className="franchise-image"
          src="/assets/images/franchise-lounge.jpg"
          alt="Flagship luxury automotive dessert lounge and cafe interior with rotating supercar display"
          width={1200}
          height={900}
          loading="lazy"
        />
      </div>
    </section>

    {/* Application Steps */}
    <section className="brand-section concept-section">
      <div className="brand-container">
        <p className="eyebrow">START THE CONVERSATION</p>
        <h2>Let’s talk about your plans.</h2>
        <div className="franchise-topics">
          <div>
            <span>01</span>
            <h3>Your territory</h3>
            <p>Tell us the target city or region you have in mind and check territory availability with our development team.</p>
          </div>
          <div>
            <span>02</span>
            <h3>Commercial model</h3>
            <p>Discuss premises criteria, fit-out specifications, equipment packages, and ongoing operational support.</p>
          </div>
          <div>
            <span>03</span>
            <h3>Next steps</h3>
            <p>Connect directly with franchise directors to review concept feasibility and initiate the discovery process.</p>
          </div>
        </div>
      </div>
    </section>

    {/* Enquiry Section */}
    <FranchiseContact />
  </div>
);
