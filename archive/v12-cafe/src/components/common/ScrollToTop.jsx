import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
export const ScrollToTop = () => {
 const { pathname,hash,key } = useLocation();
 useEffect(() => {const frame = requestAnimationFrame(() => {if(hash) {const target = document.getElementById(decodeURIComponent(hash.slice(1)));if(target) {target.scrollIntoView({behavior:'instant',block:'start'});return;}} window.scrollTo({top:0,left:0,behavior:'instant'});});return () => cancelAnimationFrame(frame);},[pathname,hash,key]);return null;
};
