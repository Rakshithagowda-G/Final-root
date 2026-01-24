"use client";

import { Check, Package, Award, Building2 } from "lucide-react";
import { useState, useId } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { type Plan } from "@/lib/billingsdk-config";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";

const sectionVariants = cva("py-24 md:py-32 relative overflow-hidden bg-black", {
  variants: {
    size: {
      small: "py-16",
      medium: "py-24 md:py-32",
      large: "py-32 md:py-40",
    },
    theme: {
      minimal: "bg-black",
      classic: "bg-black",
    },
  },
  defaultVariants: {
    size: "medium",
    theme: "minimal",
  },
});

const cardVariants = cva(
  "relative h-full transition-all duration-300 rounded-2xl bg-zinc-900/50 backdrop-blur-sm hover:bg-zinc-900/70",
  {
    variants: {
      size: {
        small: "p-6",
        medium: "p-8",
        large: "p-10",
      },
      theme: {
        minimal: "border border-zinc-800 hover:border-zinc-700",
        classic: "border border-zinc-800 hover:border-zinc-700",
      },
      highlight: {
        true: "border-indigo-500/50 ring-2 ring-indigo-500/20 bg-gradient-to-b from-indigo-950/30 to-zinc-900/50 hover:border-indigo-500/70 hover:ring-indigo-500/30",
        false: "",
      },
    },
    defaultVariants: {
      size: "large",
      theme: "minimal",
      highlight: false,
    },
  }
);

const buttonVariants = cva(
  "w-full transition-all duration-300 hover:cursor-pointer rounded-xl font-semibold py-3.5 h-auto text-base",
  {
    variants: {
      theme: {
        minimal: "bg-indigo-600 hover:bg-indigo-500 hover:scale-105 text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50",
        classic: "bg-indigo-600 hover:bg-indigo-500 hover:scale-105 text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50",
      },
    },
    defaultVariants: {
      theme: "minimal",
    },
  }
);

const defaultIcons = {
  starter: <Package className="w-6 h-6" />,
  pro: <Award className="w-6 h-6" />,
  enterprise: <Building2 className="w-6 h-6" />,
};

export interface PricingTableFourProps extends VariantProps<typeof sectionVariants> {
  plans: Plan[];
  title?: string;
  description?: string;
  subtitle?: string;
  onPlanSelect?: (planId: string) => void;
  className?: string;
  showBillingToggle?: boolean;
  billingToggleLabels?: {
    monthly: string;
    yearly: string;
  };
}

export function PricingTableFour({
  plans,
  title = "Choose Your Perfect Plan",
  description = "Transform your project with our comprehensive pricing options designed for every need.",
  subtitle = "PRICING",
  onPlanSelect,
  className,
  size = "medium",
  theme = "minimal",
  showBillingToggle = true,
  billingToggleLabels = {
    monthly: "Monthly",
    yearly: "Yearly",
  },
}: PricingTableFourProps) {
  const [isAnnually, setIsAnnually] = useState(false);
  const uniqueId = useId();

  function calculateDiscount(monthlyPrice: string, yearlyPrice: string): number {
    const monthly = parseFloat(monthlyPrice);
    const yearly = parseFloat(yearlyPrice);

    if (
      monthlyPrice.toLowerCase() === "custom" ||
      yearlyPrice.toLowerCase() === "custom" ||
      isNaN(monthly) ||
      isNaN(yearly) ||
      monthly === 0
    ) {
      return 0;
    }

    const discount = ((monthly * 12 - yearly) / (monthly * 12)) * 100;
    return Math.round(discount);
  }

  const yearlyPriceDiscount = plans.length
    ? Math.max(
        ...plans.map((plan) =>
          calculateDiscount(plan.monthlyPrice, plan.yearlyPrice)
        )
      )
    : 17;

  const handlePlanSelect = (planId: string) => {
    onPlanSelect?.(planId);
  };

  const getPlanIcon = (planId: string) => {
    return defaultIcons[planId as keyof typeof defaultIcons] || <Package className="w-6 h-6" />;
  };

  return (
    <section className={cn(sectionVariants({ size, theme }), className)}>
      {/* Background Effects */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-purple-500/5 to-transparent pointer-events-none"></div>
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-size-[64px_64px]"></div>

      <div className="container max-w-7xl mx-auto relative px-6">
        {/* Header */}
        <div className="text-center mb-16 space-y-6">
          {subtitle && (
            <div 
              data-aos="fade-up"
              data-aos-duration="800"
              data-aos-offset="100"
              data-aos-once="true"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 backdrop-blur-sm">
                <span className="text-sm font-medium text-purple-400">{subtitle}</span>
              </span>
            </div>
          )}
          
          <h2 
            data-aos="fade-up"
            data-aos-duration="1000"
            data-aos-delay="100"
            data-aos-offset="100"
            data-aos-once="true"
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]"
          >
            {title}
          </h2>
          
          <p 
            data-aos="fade-up"
            data-aos-duration="1000"
            data-aos-delay="200"
            data-aos-offset="100"
            data-aos-once="true"
            className="text-lg sm:text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed"
          >
            {description}
          </p>

          {/* Divider */}
          <div 
            data-aos="fade"
            data-aos-duration="1000"
            data-aos-delay="300"
            data-aos-offset="100"
            
            className="mx-auto h-px max-w-md bg-linear-to-r from-transparent via-white/20 to-transparent"
          />

          {showBillingToggle && (
            <div 
              data-aos="zoom-in"
              data-aos-duration="800"
              data-aos-delay="400"
              data-aos-offset="100"
              data-aos-once="true"
              className="flex justify-center mt-8"
            >
              <div className="flex h-12 w-fit items-center rounded-xl p-1.5 bg-zinc-900/80 border border-zinc-800">
                <RadioGroup
                  defaultValue="monthly"
                  className="h-full grid-cols-2 grid"
                  onValueChange={(value) => {
                    setIsAnnually(value === "annually");
                  }}
                >
                  <div className='has-[button[data-state="checked"]]:bg-zinc-800 h-full rounded-lg transition-all'>
                    <RadioGroupItem
                      value="monthly"
                      id={`${uniqueId}-monthly`}
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor={`${uniqueId}-monthly`}
                      className="text-gray-400 peer-data-[state=checked]:text-white flex h-full cursor-pointer items-center justify-center px-8 font-medium transition-all"
                    >
                      {billingToggleLabels.monthly}
                    </Label>
                  </div>
                  <div className='has-[button[data-state="checked"]]:bg-zinc-800 h-full rounded-lg transition-all'>
                    <RadioGroupItem
                      value="annually"
                      id={`${uniqueId}-annually`}
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor={`${uniqueId}-annually`}
                      className="text-gray-400 peer-data-[state=checked]:text-white flex h-full cursor-pointer items-center justify-center gap-2 px-8 font-medium transition-all"
                    >
                      {billingToggleLabels.yearly}
                      {yearlyPriceDiscount > 0 && (
                        <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-300 font-semibold">
                          Save {yearlyPriceDiscount}%
                        </span>
                      )}
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          )}
        </div>

        {/* Pricing Cards */}
        
        <div className="overflow-x-auto md:overflow-x-visible -mx-6 px-6">
  <div className={cn(
    "grid gap-8 max-w-6xl mx-auto",
    "min-w-max md:min-w-0",
    plans.length === 1 && "grid-cols-1 max-w-md",
    plans.length === 2 && "grid-cols-2",
    plans.length === 3 && "grid-cols-3",
    plans.length >= 4 && "grid-cols-2 lg:grid-cols-4"
  )}>
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              className="relative group h-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: index * 0.1,
                ease: "easeOut"
              }}
            >
              {/* Popular badge */}
              {plan.badge && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-20 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-4 py-1.5 rounded-full text-xs font-semibold shadow-lg">
                  {plan.badge}
                </Badge>
              )}

              <div className={cn(cardVariants({ size, theme, highlight: plan.highlight }))}>
                <div className="flex flex-col h-full">
                  {/* Icon and Title */}
                  <div className="flex items-start justify-between mb-8">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold mb-2 text-white">
                        {plan.title}
                      </h3>
                      <p className="text-base text-gray-400 leading-relaxed">
                        {plan.description}
                      </p>
                    </div>
                    <div className="w-14 h-14 flex items-center rounded-xl justify-center shrink-0 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:scale-110 transition-transform">
                      {getPlanIcon(plan.id)}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-8">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={isAnnually ? "year" : "month"}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                      >
                        {isAnnually ? (
                          <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-bold text-white">
                              {parseFloat(plan.yearlyPrice) >= 0 && plan.yearlyPrice.toLowerCase() !== 'custom' && (
                                <>{plan.currency}</>
                              )}
                              {plan.yearlyPrice}
                            </span>
                            <span className="text-gray-400 text-lg">/year</span>
                          </div>
                        ) : (
                          <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-bold text-white">
                              {parseFloat(plan.monthlyPrice) >= 0 && plan.monthlyPrice.toLowerCase() !== 'custom' && (
                                <>{plan.currency}</>
                              )}
                              {plan.monthlyPrice}
                            </span>
                            <span className="text-gray-400 text-lg">/month</span>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* CTA Button */}
                  <div className="mb-8">
                    <Button
                    
                      onClick={() => handlePlanSelect(plan.id)}
                      className={cn(buttonVariants({ theme }))}
                    >
                      {plan.buttonText}
                    </Button>
                  </div>

                  {/* Features */}
                  <div className="flex-1 pt-6 border-t border-zinc-800">
                    <ul className="space-y-4">
                      {plan.features.map((feature, featureIndex) => (
                        <motion.li 
                          key={featureIndex} 
                          className="flex gap-3 items-start"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: featureIndex * 0.05 }}
                        >
                          <Check className="flex-none w-5 h-5 text-emerald-400 mt-0.5" strokeWidth={2.5} />
                          <span className="text-base text-gray-300 leading-relaxed">
                            {feature.name}
                          </span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
            
          ))}
          </div>
        </div>
      </div>
    </section>
  );
}
