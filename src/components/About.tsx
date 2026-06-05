"use client";

import { motion } from "framer-motion";
import SectionWrapper from "./SectionWrapper";
import { Code2, Briefcase, Globe, Smartphone } from "lucide-react";

const highlights = [
  {
    title: "React.js Expert",
    description: "Building scalable web apps with React.js and reusable components",
    icon: Code2,
  },
  {
    title: "React Native Developer",
    description: "Cross-platform mobile apps with React Native",
    icon: Smartphone,
  },
  {
    title: "Next.js Developer",
    description: "Creating performant web apps with Next.js",
    icon: Globe,
  },
  {
    title: "REST API Integration",
    description: "Seamless integration of third-party REST APIs and data synchronization",
    icon: Briefcase,
  },
];

export default function About() {
  return (
    <SectionWrapper id="about" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="section-title text-3xl sm:text-4xl font-bold mb-4 overflow-hidden">
            <span className="text-line">About <span className="text-zinc-400">Me</span></span>
          </h2>
        </motion.div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {highlights.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
              className="p-6 rounded-2xl bg-zinc-900/20 border border-zinc-800 hover:border-zinc-600 hover:shadow-lg transition-all duration-300 backdrop-blur-sm"
            >
              <item.icon className="w-10 h-10 mb-4 text-zinc-400" />
              <h3 className="text-base font-semibold text-zinc-100 mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-zinc-500">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
