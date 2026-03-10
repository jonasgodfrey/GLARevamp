import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import { settingsAPI } from '../../lib/api';

const LOGO_URL = "https://customer-assets.emergentagent.com/job_church-builder-2/artifacts/kaahz5zg_image.png";

export const Footer = () => {
  const [settings, setSettings] = useState({
    church_name: 'Guiding Light Assembly Abuja',
    address: '123 Faith Avenue, Wuse 2, Abuja, Nigeria',
    phone: '+234 800 123 4567',
    email: 'info@guidinglightassembly.org',
    service_day: 'Sunday',
    service_time: '9:00 AM',
    facebook_url: '',
    instagram_url: '',
    twitter_url: '',
    youtube_url: '',
  });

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

  const quickLinks = [
    { name: 'About Us', path: '/about' },
    { name: 'Sermons', path: '/sermons' },
    { name: 'Events', path: '/events' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <footer data-testid="footer" className="bg-[#0a0a0a] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Logo & About */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block mb-6">
              <img src={LOGO_URL} alt="GLA Logo" className="h-16 w-auto" />
            </Link>
            <p className="text-white/60 text-sm leading-relaxed mb-6">
              Building Leaders. Changing the World. Join us every {settings.service_day} at {settings.service_time}.
            </p>
            <div className="flex gap-4">
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-white/5 hover:bg-[#cdac69] hover:text-black rounded-sm transition-colors"
                  data-testid="social-facebook"
                >
                  <Facebook size={18} />
                </a>
              )}
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-white/5 hover:bg-[#cdac69] hover:text-black rounded-sm transition-colors"
                  data-testid="social-instagram"
                >
                  <Instagram size={18} />
                </a>
              )}
              {settings.twitter_url && (
                <a
                  href={settings.twitter_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-white/5 hover:bg-[#cdac69] hover:text-black rounded-sm transition-colors"
                  data-testid="social-twitter"
                >
                  <Twitter size={18} />
                </a>
              )}
              {settings.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-white/5 hover:bg-[#cdac69] hover:text-black rounded-sm transition-colors"
                  data-testid="social-youtube"
                >
                  <Youtube size={18} />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-6 uppercase tracking-wider text-sm">Quick Links</h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-white/60 hover:text-[#cdac69] text-sm transition-colors"
                    data-testid={`footer-link-${link.name.toLowerCase().replace(' ', '-')}`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Service Times */}
          <div>
            <h4 className="text-white font-semibold mb-6 uppercase tracking-wider text-sm">Service Times</h4>
            <div className="space-y-4">
              <div className="p-4 bg-white/5 border border-white/5">
                <p className="text-[#cdac69] font-semibold">{settings.service_day} Service</p>
                <p className="text-white/60 text-sm">{settings.service_time}</p>
              </div>
              <div className="p-4 bg-white/5 border border-white/5">
                <p className="text-[#cdac69] font-semibold">Wednesday Bible Study</p>
                <p className="text-white/60 text-sm">6:00 PM</p>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-white font-semibold mb-6 uppercase tracking-wider text-sm">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="text-[#cdac69] mt-1 flex-shrink-0" />
                <span className="text-white/60 text-sm">{settings.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-[#cdac69] flex-shrink-0" />
                <a href={`tel:${settings.phone}`} className="text-white/60 text-sm hover:text-[#cdac69]">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-[#cdac69] flex-shrink-0" />
                <a href={`mailto:${settings.email}`} className="text-white/60 text-sm hover:text-[#cdac69]">
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/40 text-sm">
            © {new Date().getFullYear()} {settings.church_name}. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link to="/admin/login" className="text-white/40 hover:text-[#cdac69] text-sm" data-testid="admin-login-link">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
