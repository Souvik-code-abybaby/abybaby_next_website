'use client';
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Send, ChevronUp, MessageCircle } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
} from "react-icons/fa";

// Change this to match your API folder: app/api/<name>/route.js  ->  /api/<name>
const API_URL = "/api/message-sent";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY_FORM = { name: "", email: "", phone: "", purpose: "" };

const SOCIALS = [
  {
    icon: FaFacebookF,
    label: "Facebook",
    color: "#1877F2",
    url: "https://www.facebook.com/AbybabyEventsNetwork",
  },
  {
    icon: FaInstagram,
    label: "Instagram",
    color: "#E1306C",
    url: "https://www.instagram.com/abybabyevents/",
  },
  {
    icon: FaLinkedinIn,
    label: "LinkedIn",
    color: "#0A66C2",
    url: "https://www.linkedin.com/company/13250906/admin/dashboard/",
  },
  {
    icon: FaYoutube,
    label: "Youtube",
    color: "#FF0000",
    url: "https://www.youtube.com/@abybabyevents8902",
  },
];

export function ChatbotWidget({ isOpen = false, onClose }) {
  const [open, setOpen] = useState(false);
  const [socialOpen, setSocialOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState(EMPTY_FORM);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setOpen(isOpen);
  }, [isOpen]);

  // Returns an error string for a given field + value, or "" if valid.
  // These rules mirror the server's Zod schema, so users see errors instantly.
  const validateField = (field, value) => {
    switch (field) {
      case "name":
        if (!value.trim()) return "Name is required.";
        return "";
      case "email":
        if (!value.trim()) return "Email is required.";
        if (!EMAIL_REGEX.test(value))
          return "Please enter a valid email address.";
        return "";
      case "phone":
        if (!value.trim()) return "Phone number is required.";
        if (!/^\d{10}$/.test(value))
          return "Phone number must be exactly 10 digits.";
        return "";
      case "purpose":
        if (!value.trim()) return "Please tell us the purpose.";
        return "";
      default:
        return "";
    }
  };

  const validateAll = () => {
    const newErrors = {
      name: validateField("name", form.name),
      email: validateField("email", form.email),
      phone: validateField("phone", form.phone),
      purpose: validateField("purpose", form.purpose),
    };
    setErrors(newErrors);
    return Object.values(newErrors).every((err) => err === "");
  };

  const handleFieldChange = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    setSubmitError("");
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    handleFieldChange("phone", value);
  };

  const closeWidget = () => {
    setOpen(false);
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateAll()) return;
    if (submitting) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The API calls the phone number "contact"
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          contact: form.phone,
          purpose: form.purpose,
        }),
      });

      // Success (201): show the confirmation, then reset and close
      if (res.ok) {
        setSubmitted(true);
        setTimeout(() => {
          setSubmitted(false);
          closeWidget();
          setForm(EMPTY_FORM);
          setErrors(EMPTY_FORM);
        }, 2000);
        return;
      }

      // Validation errors from the server (400): show them next to the fields
      if (res.status === 400) {
        const data = await res.json().catch(() => null);
        const fe = data?.error?.fieldErrors;
        if (fe) {
          setErrors({
            name: fe.name?.[0] ?? "",
            email: fe.email?.[0] ?? "",
            phone: fe.contact?.[0] ?? "", // server "contact" = form "phone"
            purpose: fe.purpose?.[0] ?? "",
          });
          return;
        }
      }

      // Anything else (500, etc.)
      setSubmitError(
        "Something went wrong on our end. Please try again shortly.",
      );
    } catch (error) {
      console.error("Submission error:", error);
      setSubmitError(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-xl px-4 outline-none bg-[#f5f5f7] text-sm border ${
      hasError ? "border-red-400" : "border-transparent"
    }`;

  return (
    <div className="fixed bottom-6 right-6 z-[70] flex flex-col items-end gap-2">
      {/* Contact modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 28, stiffness: 380 }}
            className="bg-white rounded-3xl shadow-2xl overflow-hidden w-[320px] border border-black/8"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-br from-[#579F63] to-[#7CFC58]">
              <div>
                <div className="font-sans text-white text-lg">
                  Let's Connect
                </div>
                <div className="text-white/80 text-xs">
                  We'll respond within 2 hours
                </div>
              </div>
              <button onClick={closeWidget} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center gap-3 py-10 px-6"
                >
                  <div className="rounded-full flex items-center justify-center h-14 w-14 bg-[#579F63]/10">
                    <Send size={22} className="text-[#579F63]" />
                  </div>
                  <div className="text-base font-semibold text-[#1a1a1a]">
                    Message Sent!
                  </div>
                  <div className="text-[13px] text-[#8e8e93] text-center">
                    Our team will get back to you soon.
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="px-5 py-4 flex flex-col gap-3"
                >
                  {/* Name */}
                  <div className="flex flex-col gap-1">
                    <input
                      type="text"
                      placeholder="Name"
                      value={form.name}
                      onChange={(e) =>
                        handleFieldChange("name", e.target.value)
                      }
                      className={`${inputClass(errors.name)} h-[42px]`}
                    />
                    {errors.name && (
                      <span className="text-[12px] text-red-500 px-1">
                        {errors.name}
                      </span>
                    )}
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-1">
                    <input
                      type="email"
                      placeholder="Email"
                      value={form.email}
                      onChange={(e) =>
                        handleFieldChange("email", e.target.value)
                      }
                      className={`${inputClass(errors.email)} h-[42px]`}
                    />
                    {errors.email && (
                      <span className="text-[12px] text-red-500 px-1">
                        {errors.email}
                      </span>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="flex flex-col gap-1">
                    <input
                      type="tel"
                      inputMode="numeric"
                      placeholder="Phone"
                      value={form.phone}
                      onChange={handlePhoneChange}
                      maxLength={10}
                      className={`${inputClass(errors.phone)} h-[42px]`}
                    />
                    {errors.phone && (
                      <span className="text-[12px] text-red-500 px-1">
                        {errors.phone}
                      </span>
                    )}
                  </div>

                  {/* Purpose */}
                  <div className="flex flex-col gap-1">
                    <textarea
                      placeholder="Purpose"
                      value={form.purpose}
                      onChange={(e) =>
                        handleFieldChange("purpose", e.target.value)
                      }
                      className={`${inputClass(errors.purpose)} py-3 resize-none h-[90px]`}
                    />
                    {errors.purpose && (
                      <span className="text-[12px] text-red-500 px-1">
                        {errors.purpose}
                      </span>
                    )}
                  </div>

                  {/* General (non-field) error: server or network problem */}
                  {submitError && (
                    <span className="text-[12px] text-red-500 px-1">
                      {submitError}
                    </span>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl py-3 flex items-center justify-center gap-2 transition-opacity bg-gradient-to-br from-[#579F63] to-[#7CFC58] text-white font-semibold text-[15px] disabled:opacity-60"
                  >
                    <Send size={16} />
                    {submitting ? "Sending..." : "Send Message"}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Social dropdown */}
      <AnimatePresence>
        {socialOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="flex flex-col gap-2"
          >
            {SOCIALS.map(({ icon: Icon, label, color, url }) => (
              <motion.a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center justify-end gap-2"
              >
                <span className="px-3 py-1 rounded-full bg-white text-xs font-medium shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
                  {label}
                </span>
                <div
                  className="rounded-full flex items-center justify-center shrink-0 w-10 h-10 shadow-[0_4px_12px_rgba(0,0,0,0.15)] text-white"
                  style={{ backgroundColor: color }}
                >
                  <Icon size={18} />
                </div>
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Widget buttons */}
      <div className="flex items-center gap-2">
        {/* Social toggle */}
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setSocialOpen((o) => !o)}
          aria-label="Toggle social links"
          className={`rounded-full flex items-center justify-center shadow-lg w-12 h-12 border border-black/10 ${
            socialOpen ? "bg-[#1a1a1a] text-white" : "bg-white text-[#1a1a1a]"
          }`}
        >
          <ChevronUp
            size={18}
            className={`transition-transform duration-200 ${
              socialOpen ? "rotate-180" : "rotate-0"
            }`}
          />
        </motion.button>

        {/* Chat toggle */}
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle contact form"
          className={`w-[45px] h-[45px] rounded-full flex items-center justify-center shadow-xl ${
            open ? "bg-[#1a1a1a]" : "bg-linear-to-r from-lime-700 to-lime-500"
          }`}
        >
          <AnimatePresence mode="wait">
            {open ? (
              <motion.div
                key="close"
                initial={{ rotate: -90 }}
                animate={{ rotate: 0 }}
                exit={{ rotate: 90 }}
                transition={{ duration: 0.15 }}
              >
                <X size={22} style={{ color: "#fff" }} />
              </motion.div>
            ) : (
              <motion.div
                key="open"
                initial={{ rotate: 90 }}
                animate={{ rotate: 0 }}
                exit={{ rotate: -90 }}
                transition={{ duration: 0.15 }}
              >
                <MessageCircle size={22} style={{ color: "#fff" }} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}