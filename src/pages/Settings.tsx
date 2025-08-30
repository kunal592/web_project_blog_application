import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { User, Save, Eye, EyeOff, Bell, Shield, Trash2 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

interface ProfileFormData {
  name: string;
  bio: string;
}

const profileSchema = yup.object({
  name: yup.string().required('Name is required').min(2, 'Name must be at least 2 characters'),
  bio: yup.string().max(500, 'Bio must be less than 500 characters')
});

const Settings = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<ProfileFormData>({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || ''
    }
  });

  const onSubmitProfile = async (data: ProfileFormData) => {
    try {
      setIsSubmitting(true);
      const response = await axios.put('/users/profile', data);
      updateUser(response.data);
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmation = window.prompt(
      'This action cannot be undone. Type "DELETE" to confirm account deletion:'
    );

    if (confirmation === 'DELETE') {
      try {
        await axios.delete('/users/profile');
        toast.success('Account deleted successfully');
        // Redirect to login or home page
        window.location.href = '/';
      } catch (error) {
        toast.error('Failed to delete account');
      }
    } else if (confirmation !== null) {
      toast.error('Account deletion cancelled - incorrect confirmation');
    }
  };

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'security', name: 'Security', icon: Shield }
  ];

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-lg p-8 mb-8 text-white">
          <div className="flex items-center space-x-3 mb-4">
            <User className="h-8 w-8" />
            <h1 className="text-3xl font-bold">Settings</h1>
          </div>
          <p className="text-green-100 text-lg">
            Manage your account preferences and security settings
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <nav className="bg-white rounded-lg shadow border overflow-hidden">
              {tabs.map(({ id, name, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 ${
                    activeTab === id ? 'bg-blue-50 text-blue-700 border-r-2 border-r-blue-600' : 'text-gray-700'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{name}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow border overflow-hidden">
              {activeTab === 'profile' && (
                <div className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Profile Information</h2>
                  
                  <form onSubmit={handleSubmit(onSubmitProfile)} className="space-y-6">
                    {/* Profile Picture */}
                    <div className="flex items-center space-x-6">
                      <img
                        src={user?.avatar || 'https://via.placeholder.com/80'}
                        alt={user?.name}
                        className="h-20 w-20 rounded-full border-2 border-gray-300"
                      />
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">Profile Picture</h3>
                        <p className="text-sm text-gray-600 mb-2">
                          Your profile picture is managed through your Google account
                        </p>
                        <p className="text-xs text-gray-500">
                          Changes to your Google profile picture will automatically update here
                        </p>
                      </div>
                    </div>

                    {/* Name */}
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                        Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        {...register('name')}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                        placeholder="Enter your name"
                      />
                      {errors.name && (
                        <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>
                      )}
                    </div>

                    {/* Email (Read-only) */}
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        value={user?.email || ''}
                        disabled
                        className="w-full px-4 py-3 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Email address is managed through your Google account and cannot be changed here
                      </p>
                    </div>

                    {/* Bio */}
                    <div>
                      <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                        Bio
                      </label>
                      <textarea
                        id="bio"
                        {...register('bio')}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors resize-none"
                        placeholder="Tell us a little about yourself..."
                      />
                      {errors.bio && (
                        <p className="text-red-600 text-sm mt-1">{errors.bio.message}</p>
                      )}
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Save className="h-4 w-4" />
                        <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Notification Preferences</h2>
                  
                  <div className="space-y-6">
                    <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                      <h3 className="font-medium text-blue-900 mb-2">Coming Soon</h3>
                      <p className="text-blue-700 text-sm">
                        Notification settings will be available in a future update. You'll be able to customize:
                      </p>
                      <ul className="text-blue-700 text-sm mt-2 ml-4 list-disc">
                        <li>Email notifications for new comments</li>
                        <li>Notifications when someone likes your blog</li>
                        <li>New follower notifications</li>
                        <li>Weekly blog digest</li>
                      </ul>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {[
                        { id: 'comments', label: 'Comments on my blogs', description: 'Get notified when someone comments on your blog posts' },
                        { id: 'likes', label: 'Blog likes', description: 'Get notified when someone likes your blog posts' },
                        { id: 'followers', label: 'New followers', description: 'Get notified when someone follows you' },
                        { id: 'digest', label: 'Weekly digest', description: 'Receive a weekly summary of blog activity' }
                      ].map((setting) => (
                        <div key={setting.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-md opacity-50">
                          <div>
                            <h4 className="font-medium text-gray-900">{setting.label}</h4>
                            <p className="text-sm text-gray-600">{setting.description}</p>
                          </div>
                          <div className="relative">
                            <input
                              type="checkbox"
                              disabled
                              className="sr-only"
                            />
                            <div className="w-10 h-6 bg-gray-200 rounded-full shadow-inner cursor-not-allowed"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Security Settings</h2>
                  
                  <div className="space-y-8">
                    {/* Account Security Info */}
                    <div className="bg-green-50 border border-green-200 rounded-md p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <Shield className="h-5 w-5 text-green-600" />
                        <h3 className="font-medium text-green-900">Secure Google Authentication</h3>
                      </div>
                      <p className="text-green-700 text-sm">
                        Your account is secured by Google's authentication system. Password management and two-factor authentication are handled through your Google account settings.
                      </p>
                    </div>

                    {/* Account Information */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Account Information</h3>
                      <div className="bg-gray-50 rounded-md p-4 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-700">Authentication Method</span>
                          <span className="text-sm text-gray-600">Google OAuth</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-700">Account Created</span>
                          <span className="text-sm text-gray-600">Via Google Sign-In</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-700">Last Sign-In</span>
                          <span className="text-sm text-gray-600">Current session</span>
                        </div>
                      </div>
                    </div>

                    {/* Security Actions */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Security Actions</h3>
                      <div className="space-y-3">
                        <a
                          href="https://myaccount.google.com/security"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-4 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
                        >
                          <div>
                            <h4 className="font-medium text-gray-900">Manage Google Account Security</h4>
                            <p className="text-sm text-gray-600">Update password, enable 2FA, and manage security settings</p>
                          </div>
                          <div className="text-blue-600">
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </div>
                        </a>
                      </div>
                    </div>

                    {/* Danger Zone */}
                    <div className="border-t pt-8">
                      <h3 className="text-lg font-medium text-red-900 mb-4">Danger Zone</h3>
                      <div className="bg-red-50 border border-red-200 rounded-md p-4">
                        <div className="flex items-start space-x-3">
                          <Trash2 className="h-5 w-5 text-red-600 mt-0.5" />
                          <div className="flex-1">
                            <h4 className="font-medium text-red-900 mb-1">Delete Account</h4>
                            <p className="text-sm text-red-700 mb-3">
                              Permanently delete your account and all associated data. This action cannot be undone.
                            </p>
                            <button
                              onClick={handleDeleteAccount}
                              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                            >
                              Delete Account
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;