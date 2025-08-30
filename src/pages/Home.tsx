import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Heart, Eye, MessageCircle, Calendar, BookOpen, Users, Star, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';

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

const Home = () => {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const categories = [
    'All', 'Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 
    'Education', 'Business', 'Entertainment', 'Other'
  ];

  useEffect(() => {
    fetchBlogs(true);
  }, [searchTerm, selectedCategory]);

  const fetchBlogs = async (reset = false) => {
    try {
      if (reset) {
        setLoading(true);
        setCurrentPage(1);
      } else {
        setLoadingMore(true);
      }

      const page = reset ? 1 : currentPage;
      const category = selectedCategory === 'All' ? '' : selectedCategory;

      // ✅ Fetch from backend
      const response = await axios.get('/blogs', {
        params: {
          page,
          limit: 12,
          search: searchTerm,
          category
        }
      });

      const fetchedBlogs = response.data.blogs || [];
      const moreAvailable = response.data.hasMore || fetchedBlogs.length === 12;

      if (reset) {
        setBlogs(fetchedBlogs);
      } else {
        setBlogs(prev => [...prev, ...fetchedBlogs]);
      }

      setHasMore(moreAvailable);
      setCurrentPage(page + 1);
    } catch (error) {
      console.error('Failed to fetch blogs:', error);
      toast.error('Failed to fetch blogs');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      fetchBlogs(false);
    }
  };

  const { lastElementRef } = useInfiniteScroll(loadMore, hasMore, loadingMore);

  const handleLike = async (blogId: string) => {
    if (!user) {
      toast.error('Please login to like blogs');
      return;
    }

    try {
      await axios.post(`/blogs/${blogId}/like`);
      setBlogs(prev =>
        prev.map(blog =>
          blog._id === blogId
            ? { ...blog, likes: blog.likes.includes(user._id) ? blog.likes.filter(id => id !== user._id) : [...blog.likes, user._id] }
            : blog
        )
      );
    } catch (error) {
      toast.error('Failed to like blog');
    }
  };

  const stats = [
    { label: 'Total Blogs', value: blogs.length.toString(), icon: BookOpen, color: 'text-blue-600' },
    { label: 'Active Writers', value: '456', icon: Users, color: 'text-green-600' },
    { label: 'Total Views', value: '89K', icon: Eye, color: 'text-purple-600' },
    { label: 'This Month', value: '+23%', icon: TrendingUp, color: 'text-orange-600' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-500">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">Welcome to <span className="text-yellow-300">BlogSpace</span></h1>
          <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
            Discover amazing stories, share your thoughts, and connect with writers from around the world
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <Link to="/create" className="bg-yellow-400 hover:bg-yellow-300 text-gray-900 px-8 py-4 rounded-lg font-semibold text-lg">
                Start Writing Today
              </Link>
            ) : (
              <Link to="/login" className="bg-yellow-400 hover:bg-yellow-300 text-gray-900 px-8 py-4 rounded-lg font-semibold text-lg">
                Join Our Community
              </Link>
            )}
            <a href="#blogs" className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-gray-900">
              Explore Blogs
            </a>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white dark:bg-gray-800 py-12 border-b">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, i) => (
            <div key={i}>
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-4">
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Search & Filter */}
        <div id="blogs" className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border p-6">
            <div className="flex flex-col lg:flex-row gap-4 justify-between">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search blogs, tags, or topics..."
                  className="w-full pl-10 pr-4 py-3 border rounded-lg"
                />
              </div>
              <div className="flex items-center space-x-2 flex-wrap">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat === 'All' ? '' : cat)}
                    className={`px-4 py-2 rounded-full text-sm font-medium ${
                      (cat === 'All' && selectedCategory === '') || selectedCategory === cat
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Blogs */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse h-48 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-6" />
            <h3 className="text-2xl font-medium mb-4">No blogs found</h3>
            <p className="mb-8">{searchTerm || selectedCategory ? 'Try different filters.' : 'Be the first to share your story!'}</p>
            {user && (
              <Link to="/create" className="bg-blue-600 text-white px-6 py-3 rounded-md">
                Create Your First Blog
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {blogs.map((blog, index) => (
                <article
                  key={blog._id}
                  ref={index === blogs.length - 1 ? lastElementRef : null}
                  className="bg-white rounded-lg shadow-md overflow-hidden"
                >
                  <Link to={`/blog/${blog._id}`}>
                    <img src={blog.coverImage} alt={blog.title} className="w-full h-48 object-cover" />
                  </Link>
                  <div className="p-6">
                    <Link to={`/blog/${blog._id}`}>
                      <h3 className="text-xl font-bold mb-2">{blog.title}</h3>
                    </Link>
                    <p className="text-gray-600 mb-4">{blog.excerpt}</p>
                    <div className="flex justify-between items-center text-sm">
                      <span>{format(new Date(blog.createdAt), 'MMM dd, yyyy')}</span>
                      <button onClick={() => handleLike(blog._id)} className="flex items-center space-x-1">
                        <Heart className="h-4 w-4" />
                        <span>{blog.likes.length}</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {loadingMore && (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
