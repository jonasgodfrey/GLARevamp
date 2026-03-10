import React, { useState, useEffect } from 'react';
import { Save, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { settingsAPI } from '../../lib/api';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Button } from '../../components/ui/button';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    church_name: '',
    tagline: '',
    address: '',
    phone: '',
    email: '',
    service_day: '',
    service_time: '',
    about_short: '',
    vision: '',
    mission: '',
    facebook_url: '',
    instagram_url: '',
    twitter_url: '',
    youtube_url: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await settingsAPI.get();
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsAPI.update(settings);
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div data-testid="admin-settings-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Site Settings</h1>
        <p className="text-white/60">Configure your website information</p>
      </div>

      <div className="max-w-3xl space-y-6">
        {/* General Information */}
        <div className="p-6 bg-[#121212] border border-white/5 space-y-6">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Settings size={20} className="text-[#cdac69]" />
            General Information
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-white/70 text-sm mb-2">Church Name</label>
              <Input
                type="text"
                value={settings.church_name}
                onChange={(e) => setSettings({ ...settings, church_name: e.target.value })}
                className="input-base w-full"
                data-testid="church-name-input"
              />
            </div>
            <div>
              <label className="block text-white/70 text-sm mb-2">Tagline</label>
              <Input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="input-base w-full"
                data-testid="tagline-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Address</label>
            <Input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="input-base w-full"
              data-testid="address-input"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-white/70 text-sm mb-2">Phone</label>
              <Input
                type="tel"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="input-base w-full"
                data-testid="phone-input"
              />
            </div>
            <div>
              <label className="block text-white/70 text-sm mb-2">Email</label>
              <Input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="input-base w-full"
                data-testid="email-input"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-white/70 text-sm mb-2">Service Day</label>
              <Input
                type="text"
                value={settings.service_day}
                onChange={(e) => setSettings({ ...settings, service_day: e.target.value })}
                placeholder="e.g., Sunday"
                className="input-base w-full"
                data-testid="service-day-input"
              />
            </div>
            <div>
              <label className="block text-white/70 text-sm mb-2">Service Time</label>
              <Input
                type="text"
                value={settings.service_time}
                onChange={(e) => setSettings({ ...settings, service_time: e.target.value })}
                placeholder="e.g., 9:00 AM"
                className="input-base w-full"
                data-testid="service-time-input"
              />
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="p-6 bg-[#121212] border border-white/5 space-y-6">
          <h2 className="text-xl font-semibold text-white">About Section</h2>
          
          <div>
            <label className="block text-white/70 text-sm mb-2">Short Description</label>
            <Textarea
              value={settings.about_short}
              onChange={(e) => setSettings({ ...settings, about_short: e.target.value })}
              rows={3}
              className="input-base w-full resize-none"
              data-testid="about-short-input"
            />
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Vision</label>
            <Textarea
              value={settings.vision}
              onChange={(e) => setSettings({ ...settings, vision: e.target.value })}
              rows={3}
              className="input-base w-full resize-none"
              data-testid="vision-input"
            />
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Mission</label>
            <Textarea
              value={settings.mission}
              onChange={(e) => setSettings({ ...settings, mission: e.target.value })}
              rows={3}
              className="input-base w-full resize-none"
              data-testid="mission-input"
            />
          </div>
        </div>

        {/* Social Media */}
        <div className="p-6 bg-[#121212] border border-white/5 space-y-6">
          <h2 className="text-xl font-semibold text-white">Social Media</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-white/70 text-sm mb-2">Facebook URL</label>
              <Input
                type="url"
                value={settings.facebook_url || ''}
                onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
                placeholder="https://facebook.com/..."
                className="input-base w-full"
                data-testid="facebook-input"
              />
            </div>
            <div>
              <label className="block text-white/70 text-sm mb-2">Instagram URL</label>
              <Input
                type="url"
                value={settings.instagram_url || ''}
                onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                placeholder="https://instagram.com/..."
                className="input-base w-full"
                data-testid="instagram-input"
              />
            </div>
            <div>
              <label className="block text-white/70 text-sm mb-2">Twitter URL</label>
              <Input
                type="url"
                value={settings.twitter_url || ''}
                onChange={(e) => setSettings({ ...settings, twitter_url: e.target.value })}
                placeholder="https://twitter.com/..."
                className="input-base w-full"
                data-testid="twitter-input"
              />
            </div>
            <div>
              <label className="block text-white/70 text-sm mb-2">YouTube URL</label>
              <Input
                type="url"
                value={settings.youtube_url || ''}
                onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })}
                placeholder="https://youtube.com/..."
                className="input-base w-full"
                data-testid="youtube-input"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <Button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center gap-2"
          data-testid="save-settings-btn"
        >
          <Save size={18} />
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </div>
  );
}
