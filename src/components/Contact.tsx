"use client";

import { useState, FormEvent } from "react";
import { motion } from "framer-motion";
import SectionWrapper from "./SectionWrapper";
import { Send, Mail, MapPin, Phone } from "lucide-react";
import emailjs from "@emailjs/browser";
import Toast from "./Toast";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(field: string, value: string): string {
  const trimmed = value.trim();
  switch (field) {
    case "name":
      if (!trimmed) return "Name is required";
      if (trimmed.length < 2) return "Name must be at least 2 characters";
      return "";
    case "email":
      if (!trimmed) return "Email is required";
      if (!EMAIL_RE.test(trimmed)) return "Enter a valid email address";
      return "";
    case "message":
      if (!trimmed) return "Message is required";
      if (trimmed.length < 10) return "Message must be at least 10 characters";
      return "";
    default:
      return "";
  }
}

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      const err = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleBlur = (field: string, value: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const isValid = (): boolean => {
    const newErrors: Record<string, string> = {};
    const allTouched: Record<string, boolean> = {};
    let valid = true;
    for (const field of ["name", "email", "message"]) {
      const val = formData[field as keyof typeof formData];
      const err = validateField(field, val);
      if (err) {
        newErrors[field] = err;
        valid = false;
      }
      allTouched[field] = true;
    }
    setErrors(newErrors);
    setTouched(allTouched);
    return valid;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValid()) return;
    setStatus("sending");

    try {
      await emailjs.send(
        "service_d7a59lt",
        "template_1yup2r9",
        {
          name: formData.name,
          from_email: formData.email,
          message: formData.message,
          subject: "New Portfolio Message",
          title: "Portfolio Contact",
        },
        "bwlY9LKXp9-f1ZRbG"
      );
      setStatus("success");
      setToast({ type: "success", message: "Message sent successfully! I'll get back to you soon." });
      setFormData({ name: "", email: "", message: "" });
      setErrors({});
      setTouched({});
    } catch {
      setStatus("error");
      setToast({ type: "error", message: "Failed to send message. Please try again or email me directly." });
    }
  };

  const contactInfo = [
    { icon: Mail, label: "Email", value: "bhargavsinhdodiya4@gmail.com" },
    { icon: MapPin, label: "Location", value: "Ahmedabad, India" },
    { icon: Phone, label: "Phone", value: "+91 8160356110" },
  ];

  return (
    <SectionWrapper id="contact" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="section-title text-3xl sm:text-4xl font-bold mb-4 overflow-hidden">
            <span className="text-line">Get In <span className="text-zinc-400">Touch</span></span>
          </h2>
          <p className="text-zinc-500 max-w-2xl mx-auto">
            Have a project in mind? Let&apos;s work together
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-8 sm:gap-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2 space-y-6"
          >
            {contactInfo.map((item) => (
              <div
                key={item.label}
                className="contact-info-item flex items-center gap-4 p-4 rounded-xl bg-zinc-900/20 border border-zinc-800 backdrop-blur-sm"
              >
                <div className="w-10 h-10 rounded-lg bg-zinc-800/40 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-5 h-5 text-zinc-400" />
                </div>
                <div>
                  <div className="text-xs text-zinc-500">
                    {item.label}
                  </div>
                  <div className="text-sm font-medium text-zinc-100">
                    {item.value}
                  </div>
                </div>
              </div>
            ))}
          </motion.div>

          <motion.form
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            onSubmit={handleSubmit}
            className="lg:col-span-3 space-y-5"
          >
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-zinc-400 mb-1.5"
                >
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  onBlur={(e) => handleBlur("name", e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl bg-zinc-900/20 border text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-zinc-500 transition-all backdrop-blur-sm ${
                    errors.name && touched.name ? "border-red-500/50" : "border-zinc-800"
                  }`}
                  placeholder="Your name"
                />
                {errors.name && touched.name && (
                  <p className="text-red-400 text-sm mt-1.5">{errors.name}</p>
                )}
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-zinc-400 mb-1.5"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  onBlur={(e) => handleBlur("email", e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl bg-zinc-900/20 border text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-zinc-500 transition-all backdrop-blur-sm ${
                    errors.email && touched.email ? "border-red-500/50" : "border-zinc-800"
                  }`}
                  placeholder="your@email.com"
                />
                {errors.email && touched.email && (
                  <p className="text-red-400 text-sm mt-1.5">{errors.email}</p>
                )}
              </div>
            </div>
            <div>
              <label
                htmlFor="message"
                className="block text-sm font-medium text-zinc-400 mb-1.5"
              >
                Message
              </label>
              <textarea
                id="message"
                rows={5}
                value={formData.message}
                onChange={(e) => handleChange("message", e.target.value)}
                onBlur={(e) => handleBlur("message", e.target.value)}
                className={`w-full px-4 py-3 rounded-xl bg-zinc-900/20 border text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-zinc-500 transition-all resize-none backdrop-blur-sm ${
                  errors.message && touched.message ? "border-red-500/50" : "border-zinc-800"
                }`}
                placeholder="Tell me about your project..."
              />
              {errors.message && touched.message && (
                <p className="text-red-400 text-sm mt-1.5">{errors.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black hover:bg-zinc-200 disabled:bg-zinc-600 font-medium transition-all duration-200 shadow-lg"
            >
              <Send size={16} />
              {status === "sending" ? "Sending..." : "Send Message"}
            </button>

          </motion.form>
        </div>
      </div>

      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </SectionWrapper>
  );
}
