import React, { useState, useEffect } from 'react';
import { Upload, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { galleryAPI, uploadAPI } from '../../lib/api';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../components/ui/alert-dialog';

const categories = [
  { value: 'worship', label: 'Worship' },
  { value: 'conferences', label: 'Conferences' },
  { value: 'community', label: 'Community' },
  { value: 'general', label: 'General' },
];

export default function AdminGalleryPage() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({ caption: '', category: 'general' });
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    try {
      const response = await galleryAPI.getAll();
      setImages(response.data || []);
    } catch (error) {
      console.error('Error fetching gallery:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setShowUploadModal(true);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // Upload file
      const uploadResponse = await uploadAPI.upload('gallery', selectedFile);
      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      
      // Create gallery entry
      await galleryAPI.create({
        image_path: `${backendUrl}${uploadResponse.data.path}`,
        caption: uploadForm.caption,
        category: uploadForm.category,
      });
      
      toast.success('Image uploaded successfully');
      setShowUploadModal(false);
      setSelectedFile(null);
      setUploadForm({ caption: '', category: 'general' });
      fetchGallery();
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await galleryAPI.delete(id);
      toast.success('Image deleted successfully');
      fetchGallery();
    } catch (error) {
      toast.error('Failed to delete image');
    }
  };

  return (
    <div data-testid="admin-gallery-page">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Gallery</h1>
          <p className="text-white/60">Manage your image gallery</p>
        </div>
        <div>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id="gallery-upload"
          />
          <label
            htmlFor="gallery-upload"
            className="btn-primary flex items-center gap-2 cursor-pointer"
            data-testid="upload-image-btn"
          >
            <Upload size={18} /> Upload Image
          </label>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="spinner" />
        </div>
      ) : images.length === 0 ? (
        <div className="text-center py-20 bg-[#121212] border border-white/5">
          <p className="text-white/60 mb-4">No images in the gallery</p>
          <label htmlFor="gallery-upload" className="btn-outline cursor-pointer">
            Upload your first image
          </label>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((image) => (
            <div
              key={image.id}
              className="relative group aspect-square bg-[#121212] border border-white/5 overflow-hidden"
              data-testid={`gallery-item-${image.id}`}
            >
              <img
                src={image.image_path}
                alt={image.caption || 'Gallery image'}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      className="p-3 bg-red-500 hover:bg-red-600 rounded-full"
                      data-testid={`delete-image-${image.id}`}
                    >
                      <Trash2 size={20} className="text-white" />
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Image</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this image? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(image.id)} className="bg-red-500 hover:bg-red-600">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
              {image.caption && (
                <div className="absolute bottom-0 left-0 right-0 p-2 bg-black/70">
                  <p className="text-white text-sm truncate">{image.caption}</p>
                </div>
              )}
              <div className="absolute top-2 right-2">
                <span className="badge badge-gold text-xs">{image.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Image</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            {selectedFile && (
              <div className="aspect-video bg-[#1c1c1c] overflow-hidden">
                <img
                  src={URL.createObjectURL(selectedFile)}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div>
              <label className="block text-white/70 text-sm mb-2">Caption</label>
              <Input
                type="text"
                value={uploadForm.caption}
                onChange={(e) => setUploadForm({ ...uploadForm, caption: e.target.value })}
                placeholder="Image caption (optional)"
                className="input-base w-full"
                data-testid="image-caption-input"
              />
            </div>
            <div>
              <label className="block text-white/70 text-sm mb-2">Category</label>
              <Select
                value={uploadForm.category}
                onValueChange={(value) => setUploadForm({ ...uploadForm, category: value })}
              >
                <SelectTrigger className="input-base w-full" data-testid="image-category-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-4 pt-4">
              <Button
                onClick={handleUpload}
                disabled={uploading}
                className="btn-primary flex-1"
                data-testid="confirm-upload-btn"
              >
                {uploading ? 'Uploading...' : 'Upload'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowUploadModal(false);
                  setSelectedFile(null);
                }}
                className="btn-outline"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
