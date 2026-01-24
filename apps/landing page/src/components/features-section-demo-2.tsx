import { cn } from "../lib/utils";
import {
  IconAdjustmentsBolt,
  IconCloud,
  IconCurrencyDollar,
  IconEaseInOut,
  IconHeart,
  IconHelp,
  IconRouteAltLeft,
  IconTerminal2,
} from "@tabler/icons-react";

export default function FeaturesSectionDemo2() {
  const features = [
    {
      title: "Built for developers",
      description:
        "Built for engineers, developers, dreamers, thinkers and doers.",
      icon: <IconTerminal2 />,
    },
    {
      title: "Ease of use",
      description:
        "It's as easy as using an Apple, and as expensive as buying one.",
      icon: <IconEaseInOut />,
    },
    {
      title: "Pricing like no other",
      description:
        "Our prices are best in the market. No cap, no lock, no credit card required.",
      icon: <IconCurrencyDollar />,
    },
    {
      title: "100% Uptime guarantee",
      description: "We just cannot be taken down by anyone.",
      icon: <IconCloud />,
    },
    {
      title: "Multi-tenant Architecture",
      description: "You can simply share passwords instead of buying new seats",
      icon: <IconRouteAltLeft />,
    },
    {
      title: "24/7 Customer Support",
      description:
        "We are available a 100% of the time. Atleast our AI Agents are.",
      icon: <IconHelp />,
    },
    {
      title: "Money back guarantee",
      description:
        "If you donot like EveryAI, we will convince you to like us.",
      icon: <IconAdjustmentsBolt />,
    },
    {
      title: "And everything else",
      description: "I just ran out of copy ideas. Accept my sincere apologies",
      icon: <IconHeart />,
    },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 relative z-10 py-6 sm:py-8 md:py-10 max-w-7xl mx-auto text-white px-4 sm:px-6 lg:px-8">
      {features.map((feature, index) => (
        <Feature key={feature.title} {...feature} index={index} />
      ))}
    </div>
  );
}

const Feature = ({
  title,
  description,
  icon,
  index,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  index: number;
}) => {
  return (
    <div
      data-aos="fade-up"
      data-aos-duration="800"
      data-aos-delay={index * 50}
      data-aos-offset="30"
      className={cn(
        "flex flex-col py-6 sm:py-8 lg:py-10 relative group/feature border-white/10 hover:bg-white/5 transition-all duration-200",
        // Mobile: Show bottom border for all except last item
        "border-b last:border-b-0",
        // Tablet (sm): Add right border for odd items, bottom border for first 6 items
        "sm:border-b-0 sm:odd:border-r",
        "sm:nth-[-n+6]:border-b",
        // Desktop (lg): Original border logic
        "lg:border-b-0 lg:border-r lg:last:border-r-0",
        "lg:nth-[4n+1]:border-l",
        "lg:nth-[-n+4]:border-b"
      )}
    >
      {/* Gradient overlays - only show on hover for larger screens */}
      <div className="hidden md:block opacity-0 group-hover/feature:opacity-100 transition duration-200 absolute inset-0 h-full w-full bg-linear-to-t from-white/10 to-transparent pointer-events-none" />

      {/* Icon */}
      <div className="mb-3 sm:mb-4 relative z-10 px-4 sm:px-6 lg:px-10 text-white/80">
        <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 flex items-center justify-center">
          {icon}
        </div>
      </div>

      {/* Title */}
      <div className="text-base sm:text-lg font-bold mb-2 relative z-10 px-4 sm:px-6 lg:px-10">
        <div className="absolute left-0 inset-y-0 h-5 sm:h-6 group-hover/feature:h-7 sm:group-hover/feature:h-8 w-1 rounded-tr-full rounded-br-full bg-white/30 group-hover/feature:bg-blue-500 transition-all duration-200 origin-center" />
        <span className="group-hover/feature:translate-x-1 sm:group-hover/feature:translate-x-2 transition duration-200 inline-block text-white">
          {title}
        </span>
      </div>

      {/* Description */}
      <p className="text-xs sm:text-sm text-white/70 max-w-xs relative z-10 px-4 sm:px-6 lg:px-10 leading-relaxed">
        {description}
      </p>
    </div>
  );
};
