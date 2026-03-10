import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Edit, Trash2, ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { postsAPI, uploadAPI } from '../../lib/api';
import { formatDate } from '../../lib/utils';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Button } from '../../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../components/ui/alert-dialog';

// Posts List Page
export default function AdminPostsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await postsAPI.getAll();
      setPosts(response.data || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await postsAPI.delete(id);
      toast.success('Post deleted successfully');
      fetchPosts();
    } catch (error) {
      toast.error('Failed to delete post');
    }
  };

  return (
    <div data-testid="admin-posts-page">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Posts</h1>
          <p className="text-white/60">Manage your blog posts</p>
        </div>
        <Link to="/admin/posts/new" className="btn-primary flex items-center gap-2" data-testid="new-post-btn">
          <Plus size={18} /> New Post
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="spinner" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 bg-[#121212] border border-white/5">
          <p className="text-white/60 mb-4">No posts yet</p>
          <Link to="/admin/posts/new" className="btn-outline">
            Create your first post
          </Link>
        </div>
      ) : (
        <div className="bg-[#121212] border border-white/5 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((post) => (
                <TableRow key={post.id} data-testid={`post-row-${post.id}`}>
                  <TableCell className="font-medium text-white">{post.title}</TableCell>
                  <TableCell>
                    <span className={`badge ${post.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                      {post.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-white/60">{formatDate(post.created_at, { month: 'short', day: 'numeric' })}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/admin/posts/${post.id}/edit`}
                        className="p-2 hover:bg-white/5 rounded"
                        data-testid={`edit-post-${post.id}`}
                      >
                        <Edit size={16} className="text-[#cdac69]" />
                      </Link>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="p-2 hover:bg-white/5 rounded" data-testid={`delete-post-${post.id}`}>
                            <Trash2 size={16} className="text-red-400" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Post</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{post.title}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(post.id)} className="bg-red-500 hover:bg-red-600">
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

// Post Form (Create/Edit)
export function AdminPostFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  
  const [form, setForm] = useState({
    title: '',
    content: '',
    featured_image: '',
    status: 'draft',
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      fetchPost();
    }
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await postsAPI.getAll();
      const post = response.data?.find(p => p.id === id);
      if (post) {
        setForm({
          title: post.title,
          content: post.content,
          featured_image: post.featured_image || '',
          status: post.status,
        });
      }
    } catch (error) {
      console.error('Error fetching post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const response = await uploadAPI.upload('posts', file);
      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      setForm({ ...form, featured_image: `${backendUrl}${response.data.path}` });
      toast.success('Image uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content) {
      toast.error('Please fill in title and content');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await postsAPI.update(id, form);
        toast.success('Post updated successfully');
      } else {
        await postsAPI.create(form);
        toast.success('Post created successfully');
      }
      navigate('/admin/posts');
    } catch (error) {
      toast.error(isEdit ? 'Failed to update post' : 'Failed to create post');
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
    <div data-testid="admin-post-form">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/admin/posts')} className="p-2 hover:bg-white/5 rounded">
          <ArrowLeft size={20} className="text-white" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-white">{isEdit ? 'Edit Post' : 'New Post'}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <div className="p-6 bg-[#121212] border border-white/5 space-y-6">
          <div>
            <label className="block text-white/70 text-sm mb-2">Title *</label>
            <Input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Enter post title"
              className="input-base w-full"
              data-testid="post-title-input"
            />
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Content *</label>
            <Textarea
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Write your post content..."
              rows={15}
              className="input-base w-full resize-none"
              data-testid="post-content-input"
            />
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Featured Image</label>
            <div className="flex gap-4 items-start">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="featured-image"
              />
              <label
                htmlFor="featured-image"
                className="btn-outline cursor-pointer"
              >
                {uploading ? 'Uploading...' : 'Upload Image'}
              </label>
              {form.featured_image && (
                <img src={form.featured_image} alt="Preview" className="h-20 object-cover" />
              )}
            </div>
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Status</label>
            <Select value={form.status} onValueChange={(value) => setForm({ ...form, status: value })}>
              <SelectTrigger className="input-base w-48" data-testid="post-status-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex gap-4">
          <Button type="submit" disabled={saving} className="btn-primary flex items-center gap-2" data-testid="save-post-btn">
            <Save size={18} />
            {saving ? 'Saving...' : (isEdit ? 'Update Post' : 'Create Post')}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate('/admin/posts')} className="btn-outline">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
