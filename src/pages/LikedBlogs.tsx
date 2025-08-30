import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, MessageCircle, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Blog {
  _id: string;
  title: string;
  excerpt: string;
  coverImage: string;
  author: {
    _id: string;
    name: string;
    avatar: string;
  };
  category: string;
  tags: string[];
  likes: string[];
  views: number;
  comments: any[];
  createdAt: string;
}

const LikedBlogs = () => {
  const [likedBlogs, setLikedBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLikedBlogs();
  }, []);

  const fetchLikedBlogs = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/users/liked/blogs');
      setLikedBlogs(response.data);
    } catch (error) {
      toast.error('Failed to fetch liked blogs');
    } finally {
      setLoading(false);
    }
  };

  const featuredImages = [
    'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/590016/pexels-photo-590016.jpg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1181316/pexels-photo-1181316.jpeg?auto=compress&cs=tinysrgb&w=800'
  ];

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 to-red-500 rounded-lg p-8 mb-8 text-white">
          <div className="flex items-center space-x-3 mb-4">
            <Heart className="h-8 w-8 fill-current" />
            <h1 className="text-3xl font-bold">Liked Blogs</h1>
          </div>
          <p className="text-pink-100 text-lg">
            Your favorite blogs collection - all in one place
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-t-lg"></div>
                <div className="bg-white p-6 rounded-b-lg border">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-4 w-3/4"></div>
                  <div className="flex items-center space-x-4">
                    <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {likedBlogs.length === 0 ? (
              <div className="text-center py-16">
                <div className="bg-gray-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                  <Heart className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-medium text-gray-900 mb-4">No Liked Blogs Yet</h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  Start exploring and liking blogs to build your personal collection of favorites.
                </p>
                <Link
                  to="/"
                  className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-3 rounded-md font-medium transition-colors"
                >
                  Discover Blogs
                </Link>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <p className="text-gray-600">
                    You have liked <span className="font-semibold text-pink-600">{likedBlogs.length}</span> {likedBlogs.length === 1 ? 'blog' : 'blogs'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {likedBlogs.map((blog, index) => (
                    <article key={blog._id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border overflow-hidden">
                      <Link to={`/blog/${blog._id}`}>
                        <div className="relative h-48 bg-gray-200">
                          <img
                            src={blog.coverImage || featuredImages[index % featuredImages.length]}
                            alt={blog.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-3 left-3">
                            <span className="bg-pink-600 text-white px-2 py-1 rounded text-xs font-medium">
                              {blog.category}
                            </span>
                          </div>
                          <div className="absolute top-3 right-3">
                            <div className="bg-white/90 backdrop-blur-sm rounded-full p-2">
                              <Heart className="h-4 w-4 text-pink-600 fill-current" />
                            </div>
                          </div>
                        </div>
                      </Link>

                      <div className="p-6">
                        <Link to={`/blog/${blog._id}`}>
                          <h3 className="text-xl font-bold text-gray-900 mb-2 hover:text-pink-600 transition-colors line-clamp-2">
                            {blog.title}
                          </h3>
                        </Link>
                        
                        <p className="text-gray-600 mb-4 line-clamp-3">
                          {blog.excerpt}
                        </p>

                        {blog.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-4">
                            {blog.tags.slice(0, 3).map((tag, tagIndex) => (
                              <span 
                                key={tagIndex}
                                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <Link 
                            to={`/profile/${blog.author._id}`}
                            className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
                          >
                            <img
                              src={blog.author.avatar || 'https://via.placeholder.com/32'}
                              alt={blog.author.name}
                              className="h-8 w-8 rounded-full border-2 border-gray-200"
                            />
                            <span className="text-sm font-medium text-gray-700">
                              {blog.author.name}
                            </span>
                          </Link>

                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Heart className="h-4 w-4" />
                              <span>{blog.likes.length}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Eye className="h-4 w-4" />
                              <span>{blog.views}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <MessageCircle className="h-4 w-4" />
                              <span>{blog.comments.length}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center text-xs text-gray-500 mt-3 pt-3 border-t">
                          <Calendar className="h-3 w-3 mr-1" />
                          {format(new Date(blog.createdAt), 'MMM dd, yyyy')}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LikedBlogs;