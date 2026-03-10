import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Edit, Trash2, ArrowLeft, Save, Play } from 'lucide-react';
import { toast } from 'sonner';
import { sermonsAPI, uploadAPI } from '../../lib/api';
import { formatDate } from '../../lib/utils';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Button } from '../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../components/ui/alert-dialog';

// Sermons List Page
export default function AdminSermonsPage() {
  const [sermons, setSermons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSermons();
  }, []);

  const fetchSermons = async () => {
    try {
      const response = await sermonsAPI.getAll();
      setSermons(response.data || []);
    } catch (error) {
      console.error('Error fetching sermons:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await sermonsAPI.delete(id);
      toast.success('Sermon deleted successfully');
      fetchSermons();
    } catch (error) {
      toast.error('Failed to delete sermon');
    }
  };

  return (
    <div data-testid="admin-sermons-page">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Sermons</h1>
          <p className="text-white/60">Manage your sermon library</p>
        </div>
        <Link to="/admin/sermons/new" className="btn-primary flex items-center gap-2" data-testid="new-sermon-btn">
          <Plus size={18} /> New Sermon
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="spinner" />
        </div>
      ) : sermons.length === 0 ? (
        <div className="text-center py-20 bg-[#121212] border border-white/5">
          <p className="text-white/60 mb-4">No sermons yet</p>
          <Link to="/admin/sermons/new" className="btn-outline">
            Add your first sermon
          </Link>
        </div>
      ) : (
        <div className="bg-[#121212] border border-white/5 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Speaker</TableHead>
                <TableHead>Series</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sermons.map((sermon) => (
                <TableRow key={sermon.id} data-testid={`sermon-row-${sermon.id}`}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#1c1c1c] flex items-center justify-center">
                        <Play size={14} className="text-[#cdac69]" />
                      </div>
                      <span className="font-medium text-white">{sermon.title}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-white/80">{sermon.speaker}</TableCell>
                  <TableCell>
                    {sermon.series && <span className="badge badge-gold">{sermon.series}</span>}
                  </TableCell>
                  <TableCell className="text-white/60">{formatDate(sermon.sermon_date, { month: 'short', day: 'numeric' })}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/admin/sermons/${sermon.id}/edit`}
                        className="p-2 hover:bg-white/5 rounded"
                        data-testid={`edit-sermon-${sermon.id}`}
                      >
                        <Edit size={16} className="text-[#cdac69]" />
                      </Link>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="p-2 hover:bg-white/5 rounded" data-testid={`delete-sermon-${sermon.id}`}>
                            <Trash2 size={16} className="text-red-400" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Sermon</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{sermon.title}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(sermon.id)} className="bg-red-500 hover:bg-red-600">
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

// Sermon Form (Create/Edit)
export function AdminSermonFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  
  const [form, setForm] = useState({
    title: '',
    speaker: '',
    series: '',
    description: '',
    video_url: '',
    thumbnail: '',
    sermon_date: new Date().toISOString().split('T')[0],
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      fetchSermon();
    }
  }, [id]);

  const fetchSermon = async () => {
    try {
      const response = await sermonsAPI.getAll();
      const sermon = response.data?.find(s => s.id === id);
      if (sermon) {
        setForm({
          title: sermon.title,
          speaker: sermon.speaker,
          series: sermon.series || '',
          description: sermon.description || '',
          video_url: sermon.video_url,
          thumbnail: sermon.thumbnail || '',
          sermon_date: sermon.sermon_date,
        });
      }
    } catch (error) {
      console.error('Error fetching sermon:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const response = await uploadAPI.upload('sermons', file);
      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      setForm({ ...form, thumbnail: `${backendUrl}${response.data.path}` });
      toast.success('Thumbnail uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload thumbnail');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.speaker || !form.video_url || !form.sermon_date) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await sermonsAPI.update(id, form);
        toast.success('Sermon updated successfully');
      } else {
        await sermonsAPI.create(form);
        toast.success('Sermon created successfully');
      }
      navigate('/admin/sermons');
    } catch (error) {
      toast.error(isEdit ? 'Failed to update sermon' : 'Failed to create sermon');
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
    <div data-testid="admin-sermon-form">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/admin/sermons')} className="p-2 hover:bg-white/5 rounded">
          <ArrowLeft size={20} className="text-white" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-white">{isEdit ? 'Edit Sermon' : 'New Sermon'}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <div className="p-6 bg-[#121212] border border-white/5 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-white/70 text-sm mb-2">Title *</label>
              <Input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Sermon title"
                className="input-base w-full"
                data-testid="sermon-title-input"
              />
            </div>
            <div>
              <label className="block text-white/70 text-sm mb-2">Speaker *</label>
              <Input
                type="text"
                value={form.speaker}
                onChange={(e) => setForm({ ...form, speaker: e.target.value })}
                placeholder="Speaker name"
                className="input-base w-full"
                data-testid="sermon-speaker-input"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-white/70 text-sm mb-2">Series</label>
              <Input
                type="text"
                value={form.series}
                onChange={(e) => setForm({ ...form, series: e.target.value })}
                placeholder="Sermon series (optional)"
                className="input-base w-full"
                data-testid="sermon-series-input"
              />
            </div>
            <div>
              <label className="block text-white/70 text-sm mb-2">Sermon Date *</label>
              <Input
                type="date"
                value={form.sermon_date}
                onChange={(e) => setForm({ ...form, sermon_date: e.target.value })}
                className="input-base w-full"
                data-testid="sermon-date-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">YouTube Video URL *</label>
            <Input
              type="url"
              value={form.video_url}
              onChange={(e) => setForm({ ...form, video_url: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
              className="input-base w-full"
              data-testid="sermon-video-input"
            />
            <p className="text-white/40 text-xs mt-1">Paste the YouTube video URL</p>
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Description</label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Sermon description..."
              rows={6}
              className="input-base w-full resize-none"
              data-testid="sermon-description-input"
            />
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Thumbnail</label>
            <div className="flex gap-4 items-start">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="sermon-thumbnail"
              />
              <label
                htmlFor="sermon-thumbnail"
                className="btn-outline cursor-pointer"
              >
                {uploading ? 'Uploading...' : 'Upload Thumbnail'}
              </label>
              {form.thumbnail && (
                <img src={form.thumbnail} alt="Preview" className="h-20 object-cover" />
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button type="submit" disabled={saving} className="btn-primary flex items-center gap-2" data-testid="save-sermon-btn">
            <Save size={18} />
            {saving ? 'Saving...' : (isEdit ? 'Update Sermon' : 'Create Sermon')}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate('/admin/sermons')} className="btn-outline">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
