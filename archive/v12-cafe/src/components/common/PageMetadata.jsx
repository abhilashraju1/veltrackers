import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const pageMetadata = {
  '/': ['V12 Carfé | Diecast, Coffee & Desserts Franchise', 'Discover V12 Carfé: a café concept combining diecast model cars, coffee and desserts. Explore the franchise opportunity and our Bradford experience.'],
  '/franchise': ['Franchise Enquiries | V12 Carfé', 'Explore the V12 Carfé franchise concept. Contact the team about your preferred location, investment questions and the next steps.'],
  '/menu': ['Dessert Menu | V12 Carfé Bradford', 'Explore the V12 Carfé dessert menu. Browse categories and search the selection at 174 Westgate, Bradford.'],
  '/gallery': ['Diecast & Automotive Gallery | V12 Carfé', 'Explore the automotive side of V12 Carfé, from collectible diecast model cars to the Bradford gallery experience.'],
  '/bradford': ['Visit Bradford | V12 Carfé', 'Plan your visit to V12 Carfé at 174 Westgate, Bradford, BD1 2RN. Find directions and contact the team about your visit.'],
};

export const PageMetadata = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const [title, description] = pageMetadata[pathname] || pageMetadata['/'];
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [pathname]);
  return null;
};
