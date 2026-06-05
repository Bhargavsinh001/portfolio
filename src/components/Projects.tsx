"use client";

import { motion } from "framer-motion";
import SectionWrapper from "./SectionWrapper";
import { ExternalLink } from "lucide-react";

const projects = [
  {
    title: "CRM",
    description:
      "Designed and implemented a scalable CRM system using React.js to optimize customer data management and communication processes. Automated business processes for sales, marketing, and support teams.",
    tech: ["React.js", "REST APIs", "State Management"],
    image: "/projects/crm.jpg",
    gradient: "from-zinc-700 to-zinc-900",
  },
  {
    title: "HRM",
    description:
      "Developed an HRM system to manage employee data, payroll, attendance, and performance evaluations. Contributed to UI improvements and feature additions for an existing HRM application.",
    tech: ["React.js", "UI/UX", "Data Management"],
    image: "/projects/hrm.jpg",
    gradient: "from-zinc-600 to-zinc-900",
  },
  {
    title: "Meta Society",
    description:
      "Society Management App for residential community management with member management, facility booking, notifications, announcements, and discussion forums. Built with React and React Native.",
    tech: ["React Native", "React.js", "Push Notifications"],
    image: "/projects/meta-society.jpg",
    live: "https://play.google.com/store/apps/details?id=com.metasociety&hl=en_IN",
    gradient: "from-zinc-500 to-zinc-900",
  },
  {
    title: "SonarPlay",
    description:
      "Audio streaming platform providing podcasts, audiobooks, and educational content with offline listening. Features secure payment integration and multi-language support.",
    tech: ["React Native", "Stripe", "Razorpay", "Audio Streaming"],
    image: "/projects/sonarplay.jpg",
    live: "https://sonarplay.com/",
    gradient: "from-zinc-800 to-zinc-950",
  },
];

export default function Projects() {
  return (
    <SectionWrapper id="projects" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="section-title text-3xl sm:text-4xl font-bold mb-4 overflow-hidden">
            <span className="text-line">Featured <span className="text-zinc-400">Projects</span></span>
          </h2>
          <p className="text-zinc-500 max-w-2xl mx-auto">
            A selection of projects I&apos;ve built with passion
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {projects.map((project) => (
            <div
              key={project.title}
              className="project-card group rounded-2xl bg-zinc-900/20 border border-zinc-800 overflow-hidden hover:shadow-xl hover:border-zinc-600 transition-all duration-300 backdrop-blur-sm"
            >
              <div
                className={`h-48 bg-gradient-to-br ${project.gradient} flex items-center justify-center`}
              >
                <span className="text-zinc-300 text-lg font-bold opacity-50 group-hover:opacity-100 transition-opacity duration-300">
                  {project.title}
                </span>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-semibold text-zinc-100 mb-2">
                  {project.title}
                </h3>
                <p className="text-sm text-zinc-500 mb-4 leading-relaxed">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tech.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 text-xs font-medium rounded-md bg-zinc-800/40 text-zinc-400"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {project.live && (
                  <div className="pt-3 border-t border-zinc-800">
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white transition-colors"
                    >
                      <ExternalLink size={14} />
                      Live Demo
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
