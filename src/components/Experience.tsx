"use client";

import { motion } from "framer-motion";
import SectionWrapper from "./SectionWrapper";
import { Briefcase } from "lucide-react";

const experiences = [
  {
    title: "Front End Developer",
    company: "11axis Services Pvt Ltd",
    period: "Dec 2024 - Present",
    description:
      "Building web and mobile applications using React JS and React Native with focus on reusable components and performance optimization.",
    highlights: [
      "Developing scalable front-end solutions",
      "REST API integration",
      "State management",
      "Performance optimization",
      "Secure payment integration with Stripe, Razorpay, and Google Play",
    ],
  },
  {
    title: "Front End Developer",
    company: "Centillion Softech Pvt Ltd",
    period: "Jun 2023 - Oct 2024",
    description:
      "Designed and implemented scalable web applications using React.js, integrating multiple third-party APIs and optimizing business processes.",
    highlights: [
      "CRM system development",
      "HRM application enhancement",
      "Third-party API integration",
      "UI/UX improvements",
    ],
  },
];

export default function Experience() {
  return (
    <SectionWrapper
      id="experience"
      className="py-20 sm:py-28"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="section-title text-3xl sm:text-4xl font-bold mb-4 overflow-hidden">
            <span className="text-line">Work <span className="text-zinc-400">Experience</span></span>
          </h2>
          <p className="text-zinc-500 max-w-2xl mx-auto">
            My professional journey in software development
          </p>
        </motion.div>

        <div className="relative max-w-3xl mx-auto">
          <div className="absolute left-8 top-0 bottom-0 w-px bg-zinc-800 hidden sm:block" />

          <div className="space-y-8 sm:space-y-12">
            {experiences.map((exp) => (
              <div
                key={`${exp.company}-${exp.title}`}
                className="exp-item relative pl-0 sm:pl-20"
              >
                <div className="hidden sm:flex absolute left-4 top-1 w-9 h-9 rounded-full bg-zinc-800/40 border-4 border-black items-center justify-center">
                  <Briefcase
                    size={14}
                    className="text-zinc-400"
                  />
                </div>

                <div className="p-6 rounded-2xl bg-zinc-900/20 border border-zinc-800 hover:shadow-md hover:border-zinc-600 transition-all duration-300 backdrop-blur-sm">
                  <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-zinc-800/40 text-zinc-300 mb-3">
                    {exp.period}
                  </span>
                  <h3 className="text-lg font-semibold text-zinc-100 mb-1">
                    {exp.title}
                  </h3>
                  <p className="text-sm font-medium text-zinc-400 mb-2">
                    {exp.company}
                  </p>
                  <p className="text-sm text-zinc-500 mb-4 leading-relaxed">
                    {exp.description}
                  </p>
                  <ul className="space-y-1.5">
                    {exp.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-sm text-zinc-400"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
