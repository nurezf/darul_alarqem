"use client";

import React, { useState } from "react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTwitter,
} from "react-icons/fa";

interface FormData {
  name: string;
  email: string;
  message: string;
}

const Contact = () => {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setStatus("Please enter a valid email address.");
      return false;
    }
    if (formData.message.length < 10) {
      setStatus("Message must be at least 10 characters long.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    setStatus("");

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (response.ok) {
        setStatus("Message sent successfully!");
        setFormData({ name: "", email: "", message: "" });
        window.gtag?.("event", "contact_form_submit", { status: "success" });
      } else {
        setStatus(result.error || "Failed to send message.");
        window.gtag?.("event", "contact_form_submit", { status: "error" });
      }
    } catch (error) {
      setStatus("An error occurred. Please try again.");
      window.gtag?.("event", "contact_form_submit", { status: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact">
      <div className=" mx-auto bg-white/30 backdrop-blur-2xl rounded-2xl shadow-lg p-3">
        <div>
          <h3 className="text-xl font-semibold mb-4 text-amber-500">
            Send us a message
          </h3>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <label
                htmlFor="name"
                className="text-sm font-medium text-blue-900"
              >
                Your Name
              </label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                type="text"
                placeholder="Your Name"
                className="bg-white/60 border focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="email"
                className="text-sm font-medium text-blue-900"
              >
                Your Email
              </label>
              <Input
                id="email"
                name="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                type="email"
                placeholder="Your Email"
                className="bg-white/60 border focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="message"
                className="text-sm font-medium text-blue-900"
              >
                Your Message
              </label>
              <Textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                placeholder="Your Message"
                rows={5}
                className="bg-white/60 border focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-blue-900 text-amber-500"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Sending..." : "Send Message"}
            </Button>
            {status && (
              <p
                className={`mt-2 text-sm text-center ${
                  status.includes("successfully")
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {status}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
