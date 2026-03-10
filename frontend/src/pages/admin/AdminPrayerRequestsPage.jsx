import React, { useState, useEffect } from 'react';
import { Heart, Mail, Trash2, Check } from 'lucide-react';
import { toast } from 'sonner';
import { prayerRequestsAPI } from '../../lib/api';
import { formatDate } from '../../lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../components/ui/alert-dialog';

export default function AdminPrayerRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await prayerRequestsAPI.getAll();
      setRequests(response.data || []);
    } catch (error) {
      console.error('Error fetching prayer requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await prayerRequestsAPI.markRead(id);
      toast.success('Marked as read');
      fetchRequests();
    } catch (error) {
      toast.error('Failed to mark as read');
    }
  };

  const handleDelete = async (id) => {
    try {
      await prayerRequestsAPI.delete(id);
      toast.success('Prayer request deleted');
      fetchRequests();
    } catch (error) {
      toast.error('Failed to delete prayer request');
    }
  };

  const unreadRequests = requests.filter(r => !r.is_read);
  const readRequests = requests.filter(r => r.is_read);

  return (
    <div data-testid="admin-prayer-requests-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Prayer Requests</h1>
        <p className="text-white/60">View and manage prayer requests from visitors</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="spinner" />
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-20 bg-[#121212] border border-white/5">
          <Heart className="w-12 h-12 text-[#cdac69] mx-auto mb-4" />
          <p className="text-white/60">No prayer requests yet</p>
        </div>
      ) : (
        <Tabs defaultValue="unread">
          <TabsList className="mb-6 bg-[#1c1c1c] border border-white/10">
            <TabsTrigger value="unread" data-testid="unread-tab">
              Unread ({unreadRequests.length})
            </TabsTrigger>
            <TabsTrigger value="read" data-testid="read-tab">
              Read ({readRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="unread">
            {unreadRequests.length === 0 ? (
              <div className="text-center py-12 bg-[#121212] border border-white/5">
                <p className="text-white/60">No unread prayer requests</p>
              </div>
            ) : (
              <div className="space-y-4">
                {unreadRequests.map((request) => (
                  <PrayerRequestCard
                    key={request.id}
                    request={request}
                    onMarkRead={handleMarkRead}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="read">
            {readRequests.length === 0 ? (
              <div className="text-center py-12 bg-[#121212] border border-white/5">
                <p className="text-white/60">No read prayer requests</p>
              </div>
            ) : (
              <div className="space-y-4">
                {readRequests.map((request) => (
                  <PrayerRequestCard
                    key={request.id}
                    request={request}
                    onDelete={handleDelete}
                    isRead
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function PrayerRequestCard({ request, onMarkRead, onDelete, isRead }) {
  return (
    <div
      className={`p-6 bg-[#121212] border ${isRead ? 'border-white/5' : 'border-[#cdac69]/30'}`}
      data-testid={`prayer-request-${request.id}`}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-white font-semibold">{request.name}</h3>
          <p className="text-white/60 text-sm flex items-center gap-2">
            <Mail size={14} />
            {request.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-white/40 text-sm">{formatDate(request.created_at, { month: 'short', day: 'numeric' })}</span>
          {!isRead && onMarkRead && (
            <button
              onClick={() => onMarkRead(request.id)}
              className="p-2 hover:bg-white/5 rounded text-green-400"
              title="Mark as read"
              data-testid={`mark-read-${request.id}`}
            >
              <Check size={18} />
            </button>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="p-2 hover:bg-white/5 rounded text-red-400" data-testid={`delete-prayer-${request.id}`}>
                <Trash2 size={18} />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Prayer Request</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this prayer request from {request.name}?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(request.id)} className="bg-red-500 hover:bg-red-600">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      <div className="p-4 bg-[#0a0a0a] border border-white/5">
        <p className="text-white/80 whitespace-pre-wrap">{request.request}</p>
      </div>
    </div>
  );
}
