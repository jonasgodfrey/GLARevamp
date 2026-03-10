import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Edit, Trash2, ArrowLeft, Save, Calendar, Clock, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { eventsAPI, uploadAPI } from '../../lib/api';
import { formatDate, formatTime } from '../../lib/utils';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Button } from '../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../components/ui/alert-dialog';

// Events List Page
export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await eventsAPI.getAll();
      setEvents(response.data || []);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await eventsAPI.delete(id);
      toast.success('Event deleted successfully');
      fetchEvents();
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  return (
    <div data-testid="admin-events-page">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Events</h1>
          <p className="text-white/60">Manage your church events</p>
        </div>
        <Link to="/admin/events/new" className="btn-primary flex items-center gap-2" data-testid="new-event-btn">
          <Plus size={18} /> New Event
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="spinner" />
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-20 bg-[#121212] border border-white/5">
          <p className="text-white/60 mb-4">No events yet</p>
          <Link to="/admin/events/new" className="btn-outline">
            Create your first event
          </Link>
        </div>
      ) : (
        <div className="bg-[#121212] border border-white/5 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((event) => (
                <TableRow key={event.id} data-testid={`event-row-${event.id}`}>
                  <TableCell className="font-medium text-white">{event.title}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2 text-white/80">
                      <Calendar size={14} className="text-[#cdac69]" />
                      {formatDate(event.event_date, { month: 'short', day: 'numeric' })}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2 text-white/80">
                      <Clock size={14} className="text-[#cdac69]" />
                      {formatTime(event.event_time)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2 text-white/60">
                      <MapPin size={14} className="text-[#cdac69]" />
                      {event.location}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/admin/events/${event.id}/edit`}
                        className="p-2 hover:bg-white/5 rounded"
                        data-testid={`edit-event-${event.id}`}
                      >
                        <Edit size={16} className="text-[#cdac69]" />
                      </Link>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="p-2 hover:bg-white/5 rounded" data-testid={`delete-event-${event.id}`}>
                            <Trash2 size={16} className="text-red-400" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Event</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{event.title}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(event.id)} className="bg-red-500 hover:bg-red-600">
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

// Event Form (Create/Edit)
export function AdminEventFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  
  const [form, setForm] = useState({
    title: '',
    description: '',
    event_date: new Date().toISOString().split('T')[0],
    event_time: '09:00',
    location: '',
    banner: '',
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      fetchEvent();
    }
  }, [id]);

  const fetchEvent = async () => {
    try {
      const response = await eventsAPI.getAll();
      const event = response.data?.find(e => e.id === id);
      if (event) {
        setForm({
          title: event.title,
          description: event.description,
          event_date: event.event_date,
          event_time: event.event_time,
          location: event.location,
          banner: event.banner || '',
        });
      }
    } catch (error) {
      console.error('Error fetching event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const response = await uploadAPI.upload('events', file);
      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      setForm({ ...form, banner: `${backendUrl}${response.data.path}` });
      toast.success('Banner uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload banner');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.event_date || !form.event_time || !form.location) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await eventsAPI.update(id, form);
        toast.success('Event updated successfully');
      } else {
        await eventsAPI.create(form);
        toast.success('Event created successfully');
      }
      navigate('/admin/events');
    } catch (error) {
      toast.error(isEdit ? 'Failed to update event' : 'Failed to create event');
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
    <div data-testid="admin-event-form">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/admin/events')} className="p-2 hover:bg-white/5 rounded">
          <ArrowLeft size={20} className="text-white" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-white">{isEdit ? 'Edit Event' : 'New Event'}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <div className="p-6 bg-[#121212] border border-white/5 space-y-6">
          <div>
            <label className="block text-white/70 text-sm mb-2">Event Title *</label>
            <Input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Event title"
              className="input-base w-full"
              data-testid="event-title-input"
            />
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <label className="block text-white/70 text-sm mb-2">Date *</label>
              <Input
                type="date"
                value={form.event_date}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                className="input-base w-full"
                data-testid="event-date-input"
              />
            </div>
            <div>
              <label className="block text-white/70 text-sm mb-2">Time *</label>
              <Input
                type="time"
                value={form.event_time}
                onChange={(e) => setForm({ ...form, event_time: e.target.value })}
                className="input-base w-full"
                data-testid="event-time-input"
              />
            </div>
            <div>
              <label className="block text-white/70 text-sm mb-2">Location *</label>
              <Input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Event location"
                className="input-base w-full"
                data-testid="event-location-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Description *</label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Event description..."
              rows={6}
              className="input-base w-full resize-none"
              data-testid="event-description-input"
            />
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Banner Image</label>
            <div className="flex gap-4 items-start">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="event-banner"
              />
              <label
                htmlFor="event-banner"
                className="btn-outline cursor-pointer"
              >
                {uploading ? 'Uploading...' : 'Upload Banner'}
              </label>
              {form.banner && (
                <img src={form.banner} alt="Preview" className="h-20 object-cover" />
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button type="submit" disabled={saving} className="btn-primary flex items-center gap-2" data-testid="save-event-btn">
            <Save size={18} />
            {saving ? 'Saving...' : (isEdit ? 'Update Event' : 'Create Event')}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate('/admin/events')} className="btn-outline">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
