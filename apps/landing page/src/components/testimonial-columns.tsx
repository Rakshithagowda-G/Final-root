"use client";
import { motion } from "motion/react";
import React from "react";

export type Testimonial = {
  text: string;
  image: string;
  name: string;
  role: string;
};

export const TestimonialsColumn = (props: {
  className?: string;
  testimonials: Testimonial[];
  duration?: number;
}) => (
  <div 
    data-aos="fade-up"
    data-aos-duration="1000"
    data-aos-offset="100"
    data-aos-once="true"
    className={props.className}
  >
    <motion.div
      animate={{
        translateY: "-50%",
      }}
      className="flex flex-col gap-6 pb-6"
      transition={{
        duration: props.duration || 10,
        repeat: Number.POSITIVE_INFINITY,
        ease: "linear",
        repeatType: "loop",
      }}
    >
      {[
        ...new Array(2).fill(0).map((_, index) => (
          <React.Fragment key={`column-${index}`}>
            {props.testimonials.map(({ text, image, name, role }) => (
              <div
                className="w-full max-w-xs rounded-3xl border border-zinc-700 bg-zinc-900/80 backdrop-blur-md p-8 shadow-2xl shadow-black/60 hover:border-indigo-500/50 hover:bg-zinc-900/90 transition-all duration-300"
                key={name}
              >
                {/* Testimonial Text */}
                <div className="text-gray-300 text-base leading-relaxed">
                  {text}
                </div>
                
                {/* Author Info */}
                <div className="mt-5 flex items-center gap-3">
                  <img
                    alt={name}
                    className="h-10 w-10 rounded-full border-2 border-zinc-700 object-cover"
                    height={40}
                    src={image}
                    width={40}
                  />
                  <div className="flex flex-col">
                    <div className="font-semibold text-white leading-5 tracking-tight">
                      {name}
                    </div>
                    <div className="text-sm text-gray-400 leading-5 tracking-tight">
                      {role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </React.Fragment>
        )),
      ]}
    </motion.div>
  </div>
);
