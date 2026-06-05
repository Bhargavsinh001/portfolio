"use client";

import { motion } from "framer-motion";
import SectionWrapper from "./SectionWrapper";

const skillCategories = [
  {
    title: "Frontend",
    skills: ["HTML5", "CSS3", "JavaScript (ES6+)", "React.js", "Next.js"],
  },
  {
    title: "Mobile",
    skills: ["React Native"],
  },
  {
    title: "UI Libraries",
    skills: ["Bootstrap", "MUI"],
  },
  {
    title: "Tools & APIs",
    skills: ["Git", "GitLab", "REST APIs"],
  },
];

export default function Skills() {
  return (
    <SectionWrapper id="skills" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="section-title text-3xl sm:text-4xl font-bold mb-4 overflow-hidden">
            <span className="text-line">My <span className="text-zinc-400">Skills</span></span>
          </h2>
          <p className="text-zinc-500 max-w-2xl mx-auto">
            Technologies and tools I use to bring ideas to life
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {skillCategories.map((category) => (
            <div
              key={category.title}
              className="skill-category-card p-6 rounded-2xl bg-zinc-900/20 border border-zinc-800 backdrop-blur-sm"
            >
              <h3 className="text-lg font-semibold text-zinc-100 mb-4 pb-3 border-b border-zinc-800">
                {category.title}
              </h3>
              <div className="flex flex-wrap gap-2">
                {category.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 text-sm rounded-lg bg-zinc-800/40 text-zinc-300 font-medium border border-zinc-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
