import React, { useState, useEffect } from 'react';
import { Radio, ExternalLink, Save } from 'lucide-react';
import { toast } from 'sonner';
import { livestreamAPI } from '../../lib/api';
import { getYouTubeEmbedUrl } from '../../lib/utils';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { Switch } from '../../components/ui/switch';

export default function AdminLivestreamPage() {
  const [livestream, setLivestream] = useState({ youtube_url: '', is_active: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchLivestream();
  }, []);

  const fetchLivestream = async () => {
    try {
      const response = await livestreamAPI.get();
      setLivestream(response.data);
    } catch (error) {
      console.error('Error fetching livestream:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await livestreamAPI.update(livestream);
      toast.success('Livestream settings saved');
    } catch (error) {
      toast.error('Failed to save livestream settings');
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
    <div data-testid="admin-livestream-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Livestream</h1>
        <p className="text-white/60">Configure your YouTube livestream settings</p>
      </div>

      <div className="max-w-3xl space-y-6">
        <div className="p-6 bg-[#121212] border border-white/5 space-y-6">
          {/* Enable/Disable Toggle */}
          <div className="flex items-center justify-between p-4 bg-[#0a0a0a] border border-white/5">
            <div className="flex items-center gap-4">
              <div className={`p-3 ${livestream.is_active ? 'bg-red-500/20' : 'bg-white/5'}`}>
                <Radio className={`w-6 h-6 ${livestream.is_active ? 'text-red-500' : 'text-white/40'}`} />
              </div>
              <div>
                <h3 className="text-white font-semibold">Livestream Status</h3>
                <p className="text-white/60 text-sm">
                  {livestream.is_active ? 'Livestream is visible on the homepage' : 'Livestream is hidden'}
                </p>
              </div>
            </div>
            <Switch
              checked={livestream.is_active}
              onCheckedChange={(checked) => setLivestream({ ...livestream, is_active: checked })}
              data-testid="livestream-toggle"
            />
          </div>

          {/* YouTube URL */}
          <div>
            <label className="block text-white/70 text-sm mb-2">YouTube Livestream URL</label>
            <Input
              type="url"
              value={livestream.youtube_url}
              onChange={(e) => setLivestream({ ...livestream, youtube_url: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=... or youtube.com/live/..."
              className="input-base w-full"
              data-testid="livestream-url-input"
            />
            <p className="text-white/40 text-xs mt-2">
              Paste your YouTube video URL, livestream URL, or embed URL
            </p>
          </div>

          {/* Preview */}
          {livestream.youtube_url && (
            <div>
              <label className="block text-white/70 text-sm mb-2">Preview</label>
              <div className="aspect-video bg-[#0a0a0a] overflow-hidden" data-testid="livestream-preview">
                <iframe
                  src={getYouTubeEmbedUrl(livestream.youtube_url)}
                  title="Livestream Preview"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            </div>
          )}
        </div>

        {/* Save Button */}
        <Button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center gap-2"
          data-testid="save-livestream-btn"
        >
          <Save size={18} />
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>

        {/* Help Text */}
        <div className="p-4 bg-[#121212] border border-[#cdac69]/20">
          <h4 className="text-[#cdac69] font-semibold mb-2">How to use:</h4>
          <ol className="text-white/60 text-sm space-y-2 list-decimal list-inside">
            <li>Go to YouTube and start your livestream or get the URL of the video you want to display</li>
            <li>Copy the URL from your browser</li>
            <li>Paste it in the field above</li>
            <li>Toggle the switch to enable the livestream on your homepage</li>
            <li>Click "Save Settings"</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
