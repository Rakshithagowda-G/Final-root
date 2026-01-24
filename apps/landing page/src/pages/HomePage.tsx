// src/pages/HomePage.tsx
import { useEffect, useRef } from 'react';
import AOS from 'aos';
import HeroSection from "../components/HeroSection";
import { LogoCloud } from "../components/logo-cloud";
import ScrollToTop from '../components/ui/ScrollToTop';

import { HowItWorksSection } from "../components/HowItWorksSection";
import StackingCards from "../components/StackingCards";
import FeaturesSectionDemo2 from "../components/features-section-demo-2";
import ContentSection from "../components/content-7";
import FeaturesSection from "../components/features-6";
import { TestimonialsColumn } from "../components/testimonial-columns";
import { PricingTableFour } from "../components/billingsdk/pricing-table-four";
import { plans } from "../lib/billingsdk-config";
import ContactSections02 from "../components/creative-tim/blocks/contact-sections-02";
import FooterSection from "../components/footer";

const logos = [
  { src: "/uni/mit.png", alt: "MIT" },
  { src: "/uni/har.png", alt: "Harvard" },
  { src: "/uni/sta.png", alt: "Stanford" },
  { src: "/uni/cam.png", alt: "Cambridge" },
  { src: "/uni/ber.png", alt: "UC Berkeley" },
  { src: "/uni/yal.png", alt: "Yale" },
  { src: "/uni/pri.png", alt: "Princeton" },
  { src: "/uni/ox.png", alt: "Oxford" },
];

const testimonials = [
  {
    text: "This ERP revolutionized our operations, streamlining finance and inventory. The cloud-based platform keeps us productive, even remotely.",
    image: "https://randomuser.me/api/portraits/women/1.jpg",
    name: "Briana Patton",
    role: "Operations Manager",
  },
  {
    text: "Implementing this ERP was smooth and quick. The customizable, user-friendly interface made team training effortless.",
    image: "https://randomuser.me/api/portraits/men/2.jpg",
    name: "Bilal Ahmed",
    role: "IT Manager",
  },
  {
    text: "The support team is exceptional, guiding us through setup and providing ongoing assistance, ensuring our satisfaction.",
    image: "https://randomuser.me/api/portraits/women/3.jpg",
    name: "Saman Malik",
    role: "Customer Support Lead",
  },
  {
    text: "This ERP's seamless integration enhanced our business operations and efficiency. Highly recommend for its intuitive interface.",
    image: "https://randomuser.me/api/portraits/men/4.jpg",
    name: "Omar Raza",
    role: "CEO",
  },
  {
    text: "Its robust features and quick support have transformed our workflow, making us significantly more efficient.",
    image: "https://randomuser.me/api/portraits/women/5.jpg",
    name: "Zainab Hussain",
    role: "Project Manager",
  },
  {
    text: "The smooth implementation exceeded expectations. It streamlined processes, improving overall business performance.",
    image: "https://randomuser.me/api/portraits/women/6.jpg",
    name: "Aliza Khan",
    role: "Business Analyst",
  },
  {
    text: "Our business functions improved with a user-friendly design and positive customer feedback.",
    image: "https://randomuser.me/api/portraits/men/7.jpg",
    name: "Farhan Siddiqui",
    role: "Marketing Director",
  },
  {
    text: "They delivered a solution that exceeded expectations, understanding our needs and enhancing our operations.",
    image: "https://randomuser.me/api/portraits/women/8.jpg",
    name: "Sana Sheikh",
    role: "Sales Manager",
  },
  {
    text: "Using this ERP, our online presence and conversions significantly improved, boosting business performance.",
    image: "https://randomuser.me/api/portraits/men/9.jpg",
    name: "Hassan Ali",
    role: "E-commerce Manager",
  },
];

const firstColumn = testimonials.slice(0, 3);
const secondColumn = testimonials.slice(3, 6);
const thirdColumn = testimonials.slice(6, 9);

// CHANGED: Function name from "App" to "HomePage"
export default function HomePage() {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize AOS only (removed scroll restoration)
    AOS.init({
      duration: 1000,
      once: false,
      mirror: true,
    });
  }, []);

  return (
    <>
      <div ref={pageRef}>

      {/* hero section */}
      <div id="home" className="max-w-7xl mx-auto pt-40 px-6">
        <HeroSection />
      </div>

      {/* Logo Cloud */}
      <div className='mb-0'>
        <LogoCloud logos={logos} />
      </div>

      {/* stacking cards section */}
      <section id="courses">
        <StackingCards />
      </section>


      {/* Feature Showcase Section */}
      
          <div className='-mt-20' id='how-it-works'>
            <HowItWorksSection />
          </div>
    
      

      <div id="about" className='pb-20'></div>

      {/* features section-2 */}
      <section className="relative w-full py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 space-y-6">
            <div data-aos="fade-up" data-aos-duration="800" data-aos-offset="100" className="inline-block">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-300">Powerful Features</span>
              </div>
            </div>

            <h2 data-aos="fade-up" data-aos-duration="1000" data-aos-delay="100" data-aos-offset="100" className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.1]">
              <span className="text-white">Everything You Need to </span>
              <span className="bg-linear-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Succeed
              </span>
            </h2>

            <p data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200" data-aos-offset="100" className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
              From interactive learning to expert support, explore the tools that make education accessible and effective
            </p>
            <div className="mt-6">
              <div data-aos="fade" data-aos-duration="1000" data-aos-delay="300" data-aos-offset="100" className="mx-auto h-px max-w-md bg-linear-to-r from-transparent via-white/20 to-transparent" />
            </div>
          </div>

          <div className='-mt-10' data-aos="zoom-in" data-aos-duration="1000" data-aos-delay="300" data-aos-offset="50">
            <FeaturesSectionDemo2 />
          </div>
        </div>
      </section>

      <div className="my-0 py-0 px-8 md:px-16 lg:px-24">
        <ContentSection />
      </div>

      <div className="my-0 py-0 px-8 md:px-16 lg:px-24">
        <FeaturesSection />
      </div>

      {/* testimonials section */}
      <section className="relative py-24 md:py-32 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-size-[64px_64px]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(120,119,198,0.15),transparent)]"></div>

        <div className="relative mx-auto max-w-7xl">
          <div className="max-w-4xl mx-auto text-center mb-20 space-y-6">
            <div data-aos="fade-up" data-aos-duration="800" data-aos-offset="100" className="inline-block">
              <div className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="flex -space-x-2">
                  <div className="w-6 h-6 rounded-full bg-linear-to-br from-blue-400 to-purple-600 border-2 border-white/20"></div>
                  <div className="w-6 h-6 rounded-full bg-linear-to-br from-purple-400 to-pink-600 border-2 border-white/20"></div>
                  <div className="w-6 h-6 rounded-full bg-linear-to-br from-pink-400 to-red-600 border-2 border-white/20"></div>
                </div>
                <span className="text-sm font-medium text-gray-300">10,000+ Happy Students</span>
              </div>
            </div>

            <h2 data-aos="fade-up" data-aos-duration="1000" data-aos-delay="100" data-aos-offset="100" className="text-5xl sm:text-6xl md:text-7xl font-bold text-white tracking-tight leading-[1.1]">
              Loved by{" "}
              <span className="bg-linear-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Students
              </span>{" "}
              Worldwide
            </h2>

            <p data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200" data-aos-offset="100" className="text-xl text-gray-400 leading-relaxed">
              Join thousands of successful students who transformed their careers with our programs
            </p>
          </div>

          <div className="flex max-h-[740px] justify-center gap-6 overflow-hidden mask-[linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]">
            <div data-aos="zoom-in" data-aos-duration="1000" data-aos-delay="300" data-aos-offset="50">
              <TestimonialsColumn duration={16} testimonials={firstColumn} />
            </div>
            
            <div data-aos="zoom-in" data-aos-duration="1000" data-aos-delay="400" data-aos-offset="50" className="hidden md:block">
              <TestimonialsColumn duration={20} testimonials={secondColumn} />
            </div>
            
            <div data-aos="zoom-in" data-aos-duration="1000" data-aos-delay="500" data-aos-offset="50" className="hidden lg:block">
              <TestimonialsColumn duration={18} testimonials={thirdColumn} />
            </div>
          </div>
        </div>
      </section>


      {/* pricing table section */}
      <div id="pricing" className='-mt-10'>
        <PricingTableFour
          plans={plans}
          title="Choose Your Perfect Plan"
          description="Transform your project with our comprehensive pricing options designed for every need."
          subtitle="Simple Pricing"
          onPlanSelect={(planId) => console.log('Selected plan:', planId)}
          size="large"
          theme="classic"
        />
      </div>

      {/* contact section */}
      <ContactSections02 />

      {/* footer section */}
      <FooterSection />

      {/* Scroll to Top Button */}
      <ScrollToTop />
      </div>
    </>
  );
}
