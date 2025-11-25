'use client';

import { useState } from 'react';
import { User, updateUser } from '../utils/api';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { X } from 'lucide-react';

interface EditProfileModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updatedUser: User) => void;
}

export default function EditProfileModal({ user, isOpen, onClose, onUpdate }: EditProfileModalProps) {
  const [formData, setFormData] = useState({
    name: user.name,
    city: user.city || '',
    age: user.age || '',
    bio: user.bio || '',
    profilePic: user.profilePic || '',
    coverPhoto: user.coverPhoto || '',
  });
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);
  const [coverPhotoFile, setCoverPhotoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const submissionData = new FormData();
      submissionData.append('name', formData.name);
      submissionData.append('city', formData.city);
      if (formData.age) submissionData.append('age', formData.age.toString());
      submissionData.append('bio', formData.bio);
      
      if (profilePicFile) {
        submissionData.append('profilePic', profilePicFile);
      } else {
        submissionData.append('profilePic', formData.profilePic);
      }

      if (coverPhotoFile) {
        submissionData.append('coverPhoto', coverPhotoFile);
      } else {
        submissionData.append('coverPhoto', formData.coverPhoto);
      }

      const res = await updateUser(user.id.toString(), submissionData);
      onUpdate(res.data);
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-bold">Edit Profile</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Display Name</label>
            <Input 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})} 
              required 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Bio</label>
            <textarea 
              className="w-full p-3 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-950 dark:border-gray-800"
              rows={3}
              value={formData.bio}
              onChange={e => setFormData({...formData, bio: e.target.value})}
              placeholder="Tell us about yourself..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">City</label>
              <Input 
                value={formData.city} 
                onChange={e => setFormData({...formData, city: e.target.value})} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Age</label>
              <Input 
                type="number"
                value={formData.age} 
                onChange={e => setFormData({...formData, age: e.target.value})} 
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Profile Picture</label>
            <Input 
              type="file"
              accept="image/*"
              onChange={e => setProfilePicFile(e.target.files?.[0] || null)} 
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Cover Photo</label>
            <Input 
              type="file"
              accept="image/*"
              onChange={e => setCoverPhotoFile(e.target.files?.[0] || null)} 
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
