import { Cpu, Lock, Sparkles, Zap } from "lucide-react"
import { GraduationCap, Globe, Users } from 'lucide-react';

export default function FeaturesSection() {
  const features = [
    {
      icon: GraduationCap,
      title: "Accredited Degrees",
      description: "Earn degrees recognized by international accreditation bodies",
      color: "text-yellow-400",
      bgColor: "bg-yellow-400/10"
    },
    {
      icon: Globe,
      title: "Industry Recognition",
      description: "Degrees valued by top employers worldwide",
      color: "text-blue-400",
      bgColor: "bg-blue-400/10"
    },
    {
      icon: Users,
      title: "Career Support",
      description: "Get career guidance and job placement assistance",
      color: "text-emerald-400",
      bgColor: "bg-emerald-400/10"
    },
    {
      icon: Sparkles,
      title: "AI Powered",
      description: "Advanced AI tools to enhance your learning experience",
      color: "text-purple-400",
      bgColor: "bg-purple-400/10"
    }
  ];

  return (
    <section className="relative py-12 sm:py-16 md:py-20 lg:py-24 xl:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-purple-500/5 to-transparent pointer-events-none"></div>
      
      <div className="relative mx-auto max-w-7xl space-y-10 sm:space-y-12 md:space-y-16">
        {/* Header Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 md:gap-10 lg:gap-12 items-center">
          <div 
            data-aos="fade-right"
            data-aos-duration="1000"
            data-aos-offset="50"
          >
            <div className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-purple-500/10 border border-purple-500/20 mb-4 sm:mb-6">
              <span className="text-xs sm:text-sm font-medium text-purple-400">Certified Education</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.1]">
              University Registered &{" "}
              <span className="bg-linear-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Accredited Degrees
              </span>
            </h2>
          </div>
          
          <p 
            data-aos="fade-left"
            data-aos-duration="1000"
            data-aos-delay="100"
            data-aos-offset="50"
            className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-400 leading-relaxed"
          >
            Our accredited degree programs are designed with leading universities to ensure you receive the highest quality education. Each program is internationally recognized and valued by employers worldwide.
          </p>
        </div>

        {/* Image Section */}
        <div 
          data-aos="fade-up"
          data-aos-duration="1200"
          data-aos-delay="200"
          data-aos-offset="50"
          className="relative"
        >
          <div className="relative rounded-xl sm:rounded-2xl overflow-hidden border border-white/10 bg-linear-to-br from-purple-500/10 to-blue-500/10 p-0.5 sm:p-1">
            <img
              src="/university-degree.jpg"
              className="w-full h-auto rounded-lg sm:rounded-xl shadow-2xl"
              alt="University accredited degree"
              width={2797}
              height={1037}
              loading="lazy"
            />
            {/* Image Overlay */}
            <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent rounded-lg sm:rounded-xl pointer-events-none"></div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
          {features.map((feature, index) => (
            <div 
              key={index}
              data-aos="fade-up"
              data-aos-duration="800"
              data-aos-delay={50 + index * 50}
              data-aos-offset="30"
              className="group p-4 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-purple-500/50 transition-all duration-300"
            >
              <div className={`inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl ${feature.bgColor} mb-3 sm:mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${feature.color}`} />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-1.5 sm:mb-2">
                {feature.title}
              </h3>
              <p className="text-sm sm:text-base text-gray-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
