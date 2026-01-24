// https://motion-primitives.com/docs/infinite-slider
import { InfiniteSlider } from "./ui/infinite-slider";
import { cn } from "../lib/utils";

type Logo = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

type LogoCloudProps = React.ComponentProps<"div"> & {
  logos: Logo[];
};

export function LogoCloud({ className, logos, ...props }: LogoCloudProps) {
  return (
    <div
      {...props}
      className={cn(
        // Optional mask for smoother edges
        // "overflow-hidden py-4 max-w-full [mask-image:linear-gradient(to_right,transparent,white,transparent)]",
        className
      )}
    >
      <div className="relative w-full py-12 sm:py-16 md:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 w-full bg-linear-to-b from-purple-500/5 via-transparent to-blue-500/5"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(120,119,198,0.1),transparent_50%)]"></div>

        <section className="relative mx-auto max-w-7xl">
          {/* Heading Section */}
          <div className="text-center space-y-4 sm:space-y-6 mb-12 sm:mb-16 md:mb-20">
            <div 
              data-aos="fade-up"
              data-aos-duration="800"
              data-aos-offset="50"
            >
              <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm text-xs sm:text-sm font-medium text-gray-300 mb-4 sm:mb-6">
                World-Class Education Partners
              </span>
            </div>

            <h2 
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="100"
              data-aos-offset="50"
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white tracking-tight leading-[1.1] px-4"
            >
              Learn from the{" "}
              <span className="bg-linear-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Best Universities
              </span>
            </h2>

            <p 
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="200"
              data-aos-offset="50"
              className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed px-4"
            >
              Partner with leading institutions worldwide to deliver industry-recognized credentials and cutting-edge education.
            </p>
          </div>
        </section>
        
        <div className="relative w-full max-w-7xl mx-auto overflow-hidden">
          {/* Left fade - responsive width */}
          <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-20 md:w-24 lg:w-32 bg-linear-to-r from-neutral-950 via-neutral-950/80 to-transparent z-10 pointer-events-none"></div>
          
          {/* Right fade - responsive width */}
          <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-20 md:w-24 lg:w-32 bg-linear-to-l from-neutral-950 via-neutral-950/80 to-transparent z-10 pointer-events-none"></div>
          
          {/* Mobile-optimized slider (slower speed, larger gap) */}
          <div className="block sm:hidden">
            <InfiniteSlider 
              gap={40} 
              reverse 
              speed={60} 
              speedOnHover={20} 
              className="w-full"
            >
              {logos.map((logo) => (
                <img
                  key={`logo-mobile-${logo.alt}`}
                  src={logo.src}
                  alt={logo.alt}
                  loading="lazy"
                  width={logo.width || "auto"}
                  height={logo.height || "auto"}
                  className="pointer-events-none h-6 select-none"
                  style={{ filter: "invert(0) brightness(1.2)" }}
                />
              ))}
            </InfiniteSlider>
          </div>

          {/* Tablet slider (medium speed) */}
          <div className="hidden sm:block md:hidden">
            <InfiniteSlider 
              gap={50} 
              reverse 
              speed={70} 
              speedOnHover={25} 
              className="w-full"
            >
              {logos.map((logo) => (
                <img
                  key={`logo-tablet-${logo.alt}`}
                  src={logo.src}
                  alt={logo.alt}
                  loading="lazy"
                  width={logo.width || "auto"}
                  height={logo.height || "auto"}
                  className="pointer-events-none h-8 select-none"
                  style={{ filter: "invert(0) brightness(1.2)" }}
                />
              ))}
            </InfiniteSlider>
          </div>

          {/* Desktop slider (original speed) */}
          <div className="hidden md:block">
            <InfiniteSlider 
              gap={55} 
              reverse 
              speed={80} 
              speedOnHover={25} 
              className="w-full"
            >
              {logos.map((logo) => (
                <img
                  key={`logo-desktop-${logo.alt}`}
                  src={logo.src}
                  alt={logo.alt}
                  loading="lazy"
                  width={logo.width || "auto"}
                  height={logo.height || "auto"}
                  className="pointer-events-none h-8 md:h-10 select-none"
                  style={{ filter: "invert(0) brightness(1.2)" }}
                />
              ))}
            </InfiniteSlider>
          </div>
        </div>
      </div>
    </div>
  );
}
