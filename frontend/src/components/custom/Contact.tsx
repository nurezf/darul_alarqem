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
      setStatus("እባክዎን ትክክለኛ ኢሜይል ያስገቡ።");
      return false;
    }
    if (formData.message.length < 10) {
      setStatus("መልዕክት ቢያንስ 10 ቃላት መሆን አለበት።");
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
        setStatus("መልዕክትዎ በተሳካ ሁኔታ ተልኳል!");
        setFormData({ name: "", email: "", message: "" });
      } else {
        setStatus(result.error || "መልዕክት መላክ አልተሳካም።");
      }
    } catch (error) {
      setStatus("ችግር ተፈጥሯል። እባክዎን ደግሞ ይሞክሩ።");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contacts" className="max-w-3xl mx-auto mt-10">
      <div
        className="bg-white/70 dark:bg-white/10 backdrop-blur-xl 
                      rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20 
                      p-8 hover:scale-[1.02] transition-all duration-300"
      >
        <h3 className="text-2xl font-bold mb-6 text-amber-600 text-center">
          መልዕክት ይላኩልን
        </h3>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              ስምዎ
            </label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              type="text"
              placeholder="ስምዎን ያስገቡ"
              className="bg-white/60 dark:bg-gray-800 border focus:ring-2 focus:ring-amber-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              ኢሜይል
            </label>
            <Input
              id="email"
              name="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              type="email"
              placeholder="ኢሜይል ያስገቡ"
              className="bg-white/60 dark:bg-gray-800 border focus:ring-2 focus:ring-amber-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="message"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              መልዕክት
            </label>
            <Textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={(e) =>
                setFormData({ ...formData, message: e.target.value })
              }
              placeholder="መልዕክትዎን ይጻፉ..."
              rows={5}
              className="bg-white/60 dark:bg-gray-800 border focus:ring-2 focus:ring-amber-500"
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-xl shadow-md"
            disabled={isSubmitting}
          >
            {isSubmitting ? "በመላክ ላይ..." : "መልዕክት ላክ"}
          </Button>

          {status && (
            <p
              className={`mt-3 text-sm text-center ${
                status.includes("ተሳካ") ? "text-green-600" : "text-red-600"
              }`}
            >
              {status}
            </p>
          )}
        </form>

        {/* Social Links */}
        <div className="flex justify-center gap-6 mt-6 text-gray-500 dark:text-gray-400">
          <a href="#" className="hover:text-blue-600">
            <FaFacebookF />
          </a>
          <a href="#" className="hover:text-pink-500">
            <FaInstagram />
          </a>
          <a href="#" className="hover:text-blue-700">
            <FaLinkedinIn />
          </a>
          <a href="#" className="hover:text-sky-500">
            <FaTwitter />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Contact;
