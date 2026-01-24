import { CircleCheck } from 'lucide-react';

export default function ContentSection() {
  return (
    <section className="relative py-12 sm:py-16 md:py-20 lg:py-24 xl:py-32 px-4 sm:px-6 lg:px-8">
      
      {/* Background Effect */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-purple-500/5 to-transparent pointer-events-none"></div>
      
      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <div 
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-offset="50"
          className="text-center mb-8 sm:mb-12 md:mb-16 space-y-4 sm:space-y-6"
        >
          <div className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-purple-500/10 border border-purple-500/20">
            <span className="text-xs sm:text-sm font-medium text-purple-400">Flexible Learning</span>
          </div>
        </div>

        {/* Section Header */}
        <div 
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-offset="50"
          className="mb-8 sm:mb-12 md:mb-16 space-y-3 sm:space-y-4"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white tracking-tight leading-[1.1] max-w-4xl">
            Self-paced Learning for{" "}
            <span className="bg-linear-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Modern Learners
            </span>
          </h2>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 md:gap-12 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-6 sm:space-y-8 order-2 lg:order-1">
            {/* Description */}
            <p 
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="100"
              data-aos-offset="30"
              className="text-sm sm:text-base lg:text-lg text-gray-400 leading-relaxed"
            >
              Our self-paced learning system is designed for today's busy professionals.
              Whether you're working full-time, managing a family, or juggling multiple
              responsibilities, our flexible learning approach adapts to your lifestyle.{" "}
              <span className="text-white font-semibold">
                Study whenever you want, wherever you want, and progress at your own speed.
              </span>
            </p>

            {/* Feature List */}
            <div className="space-y-3 sm:space-y-4">
              <div 
                data-aos="fade-up"
                data-aos-duration="800"
                data-aos-delay="200"
                data-aos-offset="30"
                className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <CircleCheck className="w-5 h-5 sm:w-6 sm:h-6 text-green-400 shrink-0 mt-0.5 sm:mt-1" />
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-white mb-1">
                    Learn Anytime, Anywhere
                  </h3>
                  <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
                    Access course materials from any device, anytime you want
                  </p>
                </div>
              </div>

              <div 
                data-aos="fade-up"
                data-aos-duration="800"
                data-aos-delay="300"
                data-aos-offset="30"
                className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <CircleCheck className="w-5 h-5 sm:w-6 sm:h-6 text-green-400 shrink-0 mt-0.5 sm:mt-1" />
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-white mb-1">
                    Personalized Learning Paths
                  </h3>
                  <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
                    Customized curriculum tailored to your goals and learning style
                  </p>
                </div>
              </div>

              <div 
                data-aos="fade-up"
                data-aos-duration="800"
                data-aos-delay="400"
                data-aos-offset="30"
                className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <CircleCheck className="w-5 h-5 sm:w-6 sm:h-6 text-green-400 shrink-0 mt-0.5 sm:mt-1" />
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-white mb-1">
                    Expert Support
                  </h3>
                  <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
                    Get help from instructors whenever you need it
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Image */}
          <div 
            data-aos="fade-left"
            data-aos-duration="1000"
            data-aos-delay="200"
            data-aos-offset="50"
            className="relative order-1 lg:order-2"
          >
            <div className="relative rounded-xl sm:rounded-2xl overflow-hidden border border-white/10 bg-linear-to-br from-purple-500/10 to-blue-500/10 p-0.5 sm:p-1">
              <img
                src="/self-paced.png"
                className="rounded-lg sm:rounded-xl w-full h-auto shadow-2xl"
                alt="Self-paced learning illustration"
                width={1206}
                height={612}
              />
              {/* Optional Glow Effect */}
              <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent rounded-lg sm:rounded-xl pointer-events-none"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
