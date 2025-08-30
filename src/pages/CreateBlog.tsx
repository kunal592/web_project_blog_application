import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Save, Eye, Image } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

interface BlogFormData {
  title: string;
  content: string;
  excerpt: string;
  category: string;
  tags: string;
  coverImage: string;
  status: 'draft' | 'published';
}

const schema = yup.object({
  title: yup.string().required('Title is required').min(5, 'Title must be at least 5 characters'),
  content: yup.string().required('Content is required').min(100, 'Content must be at least 100 characters'),
  excerpt: yup.string().required('Excerpt is required').max(200, 'Excerpt must be less than 200 characters'),
  category: yup.string().required('Category is required'),
  tags: yup.string(),
  coverImage: yup.string().url('Must be a valid URL').nullable(),
  status: yup.string().oneOf(['draft', 'published']).required()
});

const CreateBlog = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [preview, setPreview] = useState(false);

  const categories = [
    'Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 
    'Education', 'Business', 'Entertainment', 'Other'
  ];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<BlogFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      status: 'draft'
    }
  });

  const watchedValues = watch();

  const onSubmit = async (data: BlogFormData) => {
    try {
      setIsSubmitting(true);
      
      const blogData = {
        ...data,
        tags: data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean) : []
      };

      const response = await axios.post('/blogs', blogData);
      
      toast.success(`Blog ${data.status === 'published' ? 'published' : 'saved as draft'} successfully!`);
      navigate(`/blog/${response.data._id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create blog');
    } finally {
      setIsSubmitting(false);
    }
  };

  const suggestedImages = [
    'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/590016/pexels-photo-590016.jpg?auto=compress&cs=tinysrgb&w=800'
  ];

  return (
    <div className="min-h-screen py-8 bg-gray-50 dark:bg-gray-900 transition-colors duration-500">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-500 animate-fade-in-up">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-700 dark:to-purple-700 px-6 py-4 animate-fade-in-down">
            <h1 className="text-2xl font-bold text-white animate-slide-in-left">Create New Blog</h1>
            <p className="text-blue-100 mt-1 animate-slide-in-right">Share your story with the world</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6">
            {!preview ? (
              <div className="space-y-6 animate-fade-in">
                {/* Title */}
                <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    {...register('title')}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transform focus:scale-105"
                    placeholder="Enter your blog title..."
                  />
                  {errors.title && (
                    <p className="text-red-600 text-sm mt-1">{errors.title.message}</p>
                  )}
                </div>

                {/* Excerpt */}
                <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Excerpt * <span className="text-gray-500 dark:text-gray-400">(Brief description)</span>
                  </label>
                  <textarea
                    {...register('excerpt')}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 resize-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white transform focus:scale-105"
                    placeholder="Write a brief description of your blog..."
                  />
                  {errors.excerpt && (
                    <p className="text-red-600 text-sm mt-1">{errors.excerpt.message}</p>
                  )}
                </div>

                {/* Category and Tags Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Category *
                    </label>
                    <select
                      {...register('category')}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transform focus:scale-105"
                    >
                      <option value="">Select a category</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    {errors.category && (
                      <p className="text-red-600 text-sm mt-1">{errors.category.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Tags <span className="text-gray-500 dark:text-gray-400">(comma separated)</span>
                    </label>
                    <input
                      type="text"
                      {...register('tags')}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transform focus:scale-105"
                      placeholder="react, javascript, tutorial"
                    />
                  </div>
                </div>

                {/* Cover Image */}
                <div className="animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Cover Image URL
                  </label>
                  <input
                    type="url"
                    {...register('coverImage')}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transform focus:scale-105"
                    placeholder="https://example.com/image.jpg"
                  />
                  {errors.coverImage && (
                    <p className="text-red-600 text-sm mt-1">{errors.coverImage.message}</p>
                  )}
                  
                  {/* Suggested Images */}
                  <div className="mt-3">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Or choose from suggested images:</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {suggestedImages.map((image, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setValue('coverImage', image)}
                          className="relative h-20 rounded-md overflow-hidden border-2 border-gray-200 dark:border-gray-600 hover:border-blue-500 transition-all duration-300 transform hover:scale-105"
                        >
                          <img
                            src={image}
                            alt={`Suggested ${index + 1}`}
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preview Cover Image */}
                  {watchedValues.coverImage && (
                    <div className="mt-3">
                      <img
                        src={watchedValues.coverImage}
                        alt="Cover preview"
                        className="w-full max-w-md h-32 object-cover rounded-md border border-gray-200 dark:border-gray-600 animate-scale-in"
                      />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Content *
                  </label>
                  <textarea
                    {...register('content')}
                    rows={12}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 resize-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white transform focus:scale-105"
                    placeholder="Write your blog content here..."
                  />
                  {errors.content && (
                    <p className="text-red-600 text-sm mt-1">{errors.content.message}</p>
                  )}
                </div>
              </div>
            ) : (
              /* Preview Mode */
              <div className="prose max-w-none dark:prose-invert animate-fade-in">
                <div className="mb-6">
                  {watchedValues.coverImage && (
                    <img
                      src={watchedValues.coverImage}
                      alt="Cover"
                      className="w-full h-64 object-cover rounded-lg mb-4 animate-scale-in"
                    />
                  )}
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 animate-fade-in-up">
                    {watchedValues.title || 'Your Blog Title'}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 text-lg mb-4 animate-fade-in-up">
                    {watchedValues.excerpt || 'Your blog excerpt will appear here...'}
                  </p>
                  <div className="flex items-center space-x-4 mb-6 animate-fade-in-up">
                    <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm animate-pulse-slow">
                      {watchedValues.category || 'Category'}
                    </span>
                    {watchedValues.tags && (
                      <div className="flex space-x-2">
                        {watchedValues.tags.split(',').map((tag, index) => (
                          <span key={index} className="text-gray-500 dark:text-gray-400 text-sm">
                            #{tag.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="whitespace-pre-wrap text-gray-800 dark:text-gray-200 leading-relaxed animate-fade-in">
                  {watchedValues.content || 'Your blog content will appear here...'}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-4 sm:space-y-0 animate-fade-in-up">
              <button
                type="button"
                onClick={() => setPreview(!preview)}
                className="flex items-center space-x-2 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-all duration-300 transform hover:scale-105"
              >
                <Eye className="h-4 w-4" />
                <span>{preview ? 'Edit' : 'Preview'}</span>
              </button>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  onClick={() => setValue('status', 'draft')}
                  className="flex items-center space-x-2 px-6 py-2 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md transition-all duration-300 transform hover:scale-105 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSubmitting ? 'Saving...' : 'Save Draft'}</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  onClick={() => setValue('status', 'published')}
                  className="flex items-center space-x-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white rounded-md transition-all duration-300 transform hover:scale-105 disabled:opacity-50 animate-glow"
                >
                  <span>{isSubmitting ? 'Publishing...' : 'Publish'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateBlog;