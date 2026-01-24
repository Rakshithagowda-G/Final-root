import StatsCount from "../components/ui/statscount";
import { FloatingLines } from "../components/FloatingLines";

const HeroSection = () => {
  return (
    <div className="flex flex-col items-center  mt-4 sm:mt-6 lg:mt-0 font-inter px-4 sm:px-6">
      
      {/* Main Heading with modern font */}
      <div className="relative max-w-6xl mx-auto w-full">
        {/* Background glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-3xl -z-10"></div>
        
        <div 
          data-aos="fade-up"
          data-aos-duration="800"
          data-aos-delay="0"
          className="inline-block mb-4 sm:mb-6 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-purple-500/10 border border-purple-500/20"
        >
          <span className="text-xs sm:text-sm font-medium text-purple-400">
            Start Your Journey Today
          </span>
        </div>
        
        <h1 
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-delay="100"
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl 
            text-center 
            tracking-tight 
            leading-[1.1]
            font-bold 
            text-white
            mb-4 sm:mb-6"
        >
          Transform your future with
          <span className="block mt-2 sm:mt-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Eduverse
          </span>
        </h1>
      </div>

      {/* Description with lighter weight */}
      <p 
        data-aos="fade-up"
        data-aos-duration="1000"
        data-aos-delay="300"
        className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-400 max-w-3xl mt-3 sm:mt-4 mb-3 sm:mb-4 leading-relaxed text-center px-4"
      >
        Master the skills that matter with world-class education.
      </p>

      {/* CTA Button with medium weight */}
      <div 
        data-aos="zoom-in"
        data-aos-duration="800"
        data-aos-delay="500"
        className="flex justify-center my-6 sm:my-8 md:my-10 w-full"
      >
        <a 
          href="/apply" 
          className="bg-gradient-to-r from-[#7C3AED] to-[#182FFF] text-white 
            py-3 sm:py-4 px-6 sm:px-8 
            rounded-full 
            text-base sm:text-lg 
            font-semibold 
            hover:from-[#6D28D9] hover:to-[#2563EB] 
            hover:scale-105 hover:shadow-xl hover:shadow-purple-500/30
            active:scale-95
            transition-all duration-300 
            font-inter
            w-full sm:w-auto
            max-w-xs sm:max-w-none
            text-center
            inline-block"
        >
          Get Started
        </a>
      </div>

      {/* Stats Section */}
      <div 
        className="-mt-12 sm:-mt-16 md:-mt-20 w-full max-w-6xl px-4 sm:px-6"
        data-aos="fade-up"
        data-aos-duration="1000"
        data-aos-delay="600"
      >
        <StatsCount
          stats={stats}
          showDividers={true}
          className="font-inter"
        />
      </div>
    </div>
  );
};

// Stats data
const stats = [
  { value: 30000, suffix: "+", label: "Active Learners" },
  { value: 1200, suffix: "+", label: "Online Courses" },
  { value: 99, suffix: "%", label: "Performance optimized for web" },
  { value: 100, suffix: "+", label: "Countries supported worldwide"},
];

const logos = [
  {
    src: "/uni/mit.png",
    alt: "MIT",
  },
  {
    src: "/uni/har.png",
    alt: "Harvard",
  },
  {
    src: "/uni/sta.png",
    alt: "Stanford",
  },
  {
    src: "/uni/cam.png",
    alt: "Cambridge",
  },
  {
    src: "/uni/ber.png",
    alt: "UC Berkeley",
  },
  {
    src: "/uni/yal.png",
    alt: "Yale",
  },
  {
    src: "/uni/pri.png",
    alt: "Princeton",
  },
  {
    src: "/uni/ox.png",
    alt: "Oxford",
  },
];

export default HeroSection;
