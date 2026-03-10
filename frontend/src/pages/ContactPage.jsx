import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { toast } from 'sonner';
import { contactAPI, settingsAPI } from '../lib/api';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Button } from '../components/ui/button';

export default function ContactPage() {
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await settingsAPI.get();
        setSettings(response.data);
      } catch (error) {
        console.error('Error fetching settings:', error);
      }
    };
    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await contactAPI.submit(form);
      toast.success('Message sent successfully! We will get back to you soon.');
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-testid="contact-page" className="pt-20">
      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-[#111111]" data-testid="contact-hero">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <span className="text-[#cdac69] text-sm uppercase tracking-widest mb-4 block">Get In Touch</span>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">Contact Us</h1>
            <p className="text-xl text-white/70 max-w-2xl mx-auto">
              We'd love to hear from you. Reach out with any questions or prayer requests.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Info & Form */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Information */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-semibold text-white mb-8">Get Directions</h2>
              
              {/* Google Maps Embed */}
              <div className="aspect-video bg-[#121212] mb-8 overflow-hidden" data-testid="google-map">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3939.8233599037397!2d7.4904!3d9.0765!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zOcKwMDQnMzUuNCJOIDfCsDI5JzI1LjQiRQ!5e0!3m2!1sen!2sng!4v1234567890"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Church Location"
                />
              </div>

              {/* Contact Details */}
              <div className="space-y-6">
                <div className="flex items-start gap-4 p-4 bg-[#121212] border border-white/5">
                  <div className="p-3 bg-[#cdac69]/10">
                    <MapPin className="w-6 h-6 text-[#cdac69]" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Address</h3>
                    <p className="text-white/60">{settings?.address || '123 Faith Avenue, Wuse 2, Abuja, Nigeria'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-[#121212] border border-white/5">
                  <div className="p-3 bg-[#cdac69]/10">
                    <Phone className="w-6 h-6 text-[#cdac69]" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Phone</h3>
                    <a href={`tel:${settings?.phone}`} className="text-white/60 hover:text-[#cdac69]">
                      {settings?.phone || '+234 800 123 4567'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-[#121212] border border-white/5">
                  <div className="p-3 bg-[#cdac69]/10">
                    <Mail className="w-6 h-6 text-[#cdac69]" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Email</h3>
                    <a href={`mailto:${settings?.email}`} className="text-white/60 hover:text-[#cdac69]">
                      {settings?.email || 'info@guidinglightassembly.org'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-[#121212] border border-white/5">
                  <div className="p-3 bg-[#cdac69]/10">
                    <Clock className="w-6 h-6 text-[#cdac69]" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Service Times</h3>
                    <p className="text-white/60">{settings?.service_day || 'Sunday'} - {settings?.service_time || '9:00 AM'}</p>
                    <p className="text-white/60">Wednesday Bible Study - 6:00 PM</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-semibold text-white mb-8">Send a Message</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6" data-testid="contact-form">
                <div>
                  <label className="block text-white/70 text-sm mb-2">Your Name *</label>
                  <Input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter your name"
                    className="input-base w-full"
                    data-testid="contact-name-input"
                  />
                </div>

                <div>
                  <label className="block text-white/70 text-sm mb-2">Email Address *</label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Enter your email"
                    className="input-base w-full"
                    data-testid="contact-email-input"
                  />
                </div>

                <div>
                  <label className="block text-white/70 text-sm mb-2">Phone Number</label>
                  <Input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Enter your phone number"
                    className="input-base w-full"
                    data-testid="contact-phone-input"
                  />
                </div>

                <div>
                  <label className="block text-white/70 text-sm mb-2">Message *</label>
                  <Textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="How can we help you?"
                    rows={6}
                    className="input-base w-full resize-none"
                    data-testid="contact-message-input"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                  data-testid="contact-submit-btn"
                >
                  {submitting ? 'Sending...' : (
                    <>
                      <Send size={18} />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
