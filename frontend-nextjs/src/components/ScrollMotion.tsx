'use client';

import { useEffect } from 'react';

export default function ScrollMotion() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const onScroll = () => {
      document.documentElement.dataset.scrolling = 'true';
      clearTimeout(timer);
      timer = setTimeout(() => {
        delete document.documentElement.dataset.scrolling;
      }, 180);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(timer);
      delete document.documentElement.dataset.scrolling;
    };
  }, []);

  return null;
}