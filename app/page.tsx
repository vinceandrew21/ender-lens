'use client';

import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import StatsBar from '@/components/StatsBar';
import Portfolio from '@/components/Portfolio';
import VirtualTour from '@/components/VirtualTour';
import About from '@/components/About';
import Testimonials from '@/components/Testimonials';
import CTA from '@/components/CTA';
import Footer from '@/components/Footer';
import { useReveal } from '@/hooks/useReveal';

export default function Page() {
  useReveal();

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' });
  };

  return (
    <>
      <Navbar onBook={scrollToContact} />
      <Hero onBook={scrollToContact} />
      <StatsBar />
      <Portfolio />
      <VirtualTour />
      <About />
      <Testimonials />
      <CTA />
      <Footer />
    </>
  );
}
