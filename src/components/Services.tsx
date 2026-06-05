"use client";

import { motion } from "framer-motion";
import SectionWrapper from "./SectionWrapper";
import {
  Smartphone,
  Code2,
  Globe,
  Workflow,
  ShieldCheck,
} from "lucide-react";

const services = [
  {
    icon: Smartphone,
    title: "Mobile App Development",
    description:
      "Cross-platform mobile applications using React Native and Expo for iOS and Android.",
  },
  {
    icon: Code2,
    title: "React Native Development",
    description:
      "Specialized React Native development with performance optimization and native modules.",
  },
  {
    icon: Globe,
    title: "Web Development",
    description:
      "Modern web applications built with Next.js, TypeScript, and responsive design.",
  },
  {
    icon: Workflow,
    title: "API Integration",
    description:
      "Seamless integration of third-party APIs, RESTful services, and data synchronization.",
  },
  {
    icon: ShieldCheck,
    title: "Payment Integration",
    description:
      "Secure payment integration for subscriptions and premium content using Stripe, Razorpay, and Google Play payment gateways.",
  },
];

export default function ServicesPage() {
  return (
    <SectionWrapper id="services" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="section-title text-3xl sm:text-4xl font-bold mb-4 overflow-hidden">
            <span className="text-line">What I <span className="text-zinc-400">Offer</span></span>
          </h2>
          <p className="text-zinc-500 max-w-2xl mx-auto">
            Services I provide to help bring your ideas to life
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="group p-6 rounded-2xl bg-zinc-900/20 border border-zinc-800 hover:border-zinc-600 hover:shadow-lg transition-all duration-300 backdrop-blur-sm"
            >
              <div className="w-12 h-12 rounded-xl bg-zinc-800/40 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <service.icon className="w-6 h-6 text-zinc-400" />
              </div>
              <h3 className="text-lg font-semibold text-zinc-100 mb-2">
                {service.title}
              </h3>
              <p className="text-sm text-zinc-500 leading-relaxed">
                {service.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
