import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BRADFORD_DETAILS } from '../../data/inventoryData';

export const Footer = () => (
  <footer className="brand-footer">
    <div className="brand-container">
      <div className="footer-grid">
        <div>
          <Link to="/" aria-label="V12 Carfé home">
            <img
              src="/assets/images/v12-wordmark-light.svg"
              alt="V12 Carfé"
              width={160}
              height={64}
            />
          </Link>
          <p>
            Diecast. Coffee. Desserts.
            <br />
            One shared experience.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <Link to="/concept">Our Story</Link>
          <Link to="/bradford">Locations &amp; Bradford Flagship</Link>
          <Link to="/menu">104 Desserts &amp; Coffee Menu</Link>
          <Link to="/gallery">Diecast Model Boutique</Link>
          <Link to="/franchise">Franchise Opportunities</Link>
        </nav>

        <div>
          <p className="footer-label">FRANCHISE &amp; VISITS</p>
          <a href={`mailto:${BRADFORD_DETAILS.franchiseEmail}`}>
            {BRADFORD_DETAILS.franchiseEmail}
          </a>
          <a href="tel:+441274912800">+44 1274 912 800</a>
          <p>
            174 Westgate, Bradford
            <br />
            West Yorkshire, BD1 2RN
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} V12 Carfé Ltd. All rights reserved.</span>
        <a href="#enquire" className="brand-link" style={{ fontSize: '11px' }}>
          Franchise Enquiry <ArrowUpRight size={14} />
        </a>
      </div>
    </div>
  </footer>
);
