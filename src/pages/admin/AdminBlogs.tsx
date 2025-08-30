import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle,
  Calendar,
  User,
  Heart,
  MessageCircle,
  AlertTriangle
} from 'lucide-react';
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
    email: string;
    avatar: string;
  };
  category: string;
  tags: string[];
  likes: string[];
  views: number;
  comments: any[];
  status: 'draft' | 'published' | 'archived';
  isApproved: boolean;
  createdAt: string;
}

const AdminBlogs = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published' | 'archived'>('all');
  const [approvalFilter, setApprovalFilter] = useState<'all' | 'approved' | 'pending'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchBlogs();
  }, [currentPage, searchTerm, statusFilter, approvalFilter]);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      
      // For demo purposes, using mock data
      // In production, this would call: const response = await axios.get('/admin/blogs', { params });
      const mockBlogs: Blog[] = [
        {
          _id: '1',
          title: 'Getting Started with React Hooks - A Complete Guide',
          excerpt: 'Learn the fundamentals of React Hooks and how to use them effectively in your applications.',
          coverImage: 'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=400',
          author: {
            _id: '1',
            name: 'Sarah Johnson',
            email: 'sarah@example.com',
            avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=50'
          },
          category: 'Technology',
          tags: ['React', 'JavaScript', 'Frontend'],
          likes: ['1', '2', '3'],
          views: 245,
          comments: [{}, {}],
          status: 'published',
          isApproved: true,
          createdAt: '2023-11-15T10:00:00Z'
        },
        {
          _id: '2',
          title: 'The Future of Web Development: Trends to Watch',
          excerpt: 'Explore the latest trends and technologies shaping the future of web development.',
          coverImage: 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=400',
          author: {
            _id: '2',
            name: 'Michael Chen',
            email: 'michael@example.com',
            avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=50'
          },
          category: 'Technology',
          tags: ['Web Development', 'Trends', 'Future'],
          likes: ['1'],
          views: 89,
          comments: [{}],
          status: 'published',
          isApproved: false,
          createdAt: '2023-11-20T14:30:00Z'
        },
        {
          _id: '3',
          title: 'Delicious Mediterranean Recipes for Beginners',
          excerpt: 'Discover easy and healthy Mediterranean recipes perfect for home cooking.',
          coverImage: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=400',
          author: {
            _id: '3',
            name: 'Emily Rodriguez',
            email: 'emily@example.com',
            avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=50'
          },
          category: 'Food',
          tags: ['Cooking', 'Mediterranean', 'Healthy'],
          likes: ['2', '3', '4', '5'],
          views: 156,
          comments: [{}, {}, {}],
          status: 'published',
          isApproved: true,
          createdAt: '2023-11-18T09:15:00Z'
        },
        {
          _id: '4',
          title: 'Draft: Building a Sustainable Workout Routine',
          excerpt: 'Tips and strategies for creating a workout routine that you can stick to long-term.',
          coverImage: '',
          author: {
            _id: '4',
            name: 'David Kim',
            email: 'david@example.com',
            avatar: 'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=50'
          },
          category: 'Health',
          tags: ['Fitness', 'Health', 'Wellness'],
          likes: [],
          views: 0,
          comments: [],
          status: 'draft',
          isApproved: true,
          createdAt: '2023-11-22T16:45:00Z'
        }
      ];

      // Apply filters
      let filteredBlogs = mockBlogs;
      
      if (searchTerm) {
        filteredBlogs = filteredBlogs.filter(blog => 
          blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          blog.author.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      
      if (statusFilter !== 'all') {
        filteredBlogs = filteredBlogs.filter(blog => blog.status === statusFilter);
      }
      
      if (approvalFilter !== 'all') {
        const isApproved = approvalFilter === 'approved';
        filteredBlogs = filteredBlogs.filter(blog => blog.isApproved === isApproved);
      }

      setBlogs(filteredBlogs);
      setTotalPages(Math.ceil(filteredBlogs.length / 10));
    } catch (error: any) {
      toast.error('Failed to fetch blogs');
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (blogId: string, isApproved: boolean) => {
    try {
      // In production: await axios.put(`/admin/blogs/${blogId}/approval`, { isApproved });
      
      setBlogs(prev => prev.map(blog => 
        blog._id === blogId ? { ...blog, isApproved } : blog
      ));
      
      toast.success(`Blog ${isApproved ? 'approved' : 'rejected'} successfully`);
    } catch (error) {
      toast.error('Failed to update blog approval status');
    }
  };

  const handleDelete = async (blogId: string) => {
    if (!window.confirm('Are you sure you want to delete this blog? This action cannot be undone.')) {
      return;
    }

    try {
      // In production: await axios.delete(`/admin/blogs/${blogId}`);
      
      setBlogs(prev => prev.filter(blog => blog._id !== blogId));
      toast.success('Blog deleted successfully');
    } catch (error) {
      toast.error('Failed to delete blog');
    }
  };

  const getStatusBadge = (status: string, isApproved: boolean) => {
    if (status === 'draft') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          Draft
        </span>
      );
    }
    
    if (!isApproved) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          <AlertTriangle className="h-3 w-3 mr-1" />
          Pending Review
        </span>
      );
    }
    
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <CheckCircle className="h-3 w-3 mr-1" />
        Published
      </span>
    );
  };

  const filteredBlogs = blogs;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-lg p-8 mb-8 text-white">
          <div className="flex items-center space-x-3 mb-4">
            <BookOpen className="h-8 w-8" />
            <h1 className="text-3xl font-bold">Blog Management</h1>
          </div>
          <p className="text-green-100 text-lg">
            Review, approve, and manage all blog posts on the platform
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow border mb-8">
          <div className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search blogs by title or author..."
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors"
                >
                  <option value="all">All Status</option>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>

                <select
                  value={approvalFilter}
                  onChange={(e) => setApprovalFilter(e.target.value as any)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors"
                >
                  <option value="all">All Approval</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending Review</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Blogs List */}
        <div className="bg-white rounded-lg shadow border overflow-hidden">
          {loading ? (
            <div className="p-8">
              <div className="animate-pulse space-y-6">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-start space-x-4">
                    <div className="h-20 w-32 bg-gray-200 rounded"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      <div className="flex space-x-4">
                        <div className="h-3 bg-gray-200 rounded w-16"></div>
                        <div className="h-3 bg-gray-200 rounded w-20"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-200">
                {filteredBlogs.map((blog) => (
                  <div key={blog._id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start space-x-4">
                      {/* Thumbnail */}
                      <div className="flex-shrink-0">
                        <div className="h-20 w-32 bg-gray-200 rounded-lg overflow-hidden">
                          {blog.coverImage ? (
                            <img
                              src={blog.coverImage}
                              alt={blog.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-gray-400">
                              <BookOpen className="h-8 w-8" />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 mr-4">
                            <div className="flex items-center space-x-2 mb-2">
                              <Link
                                to={`/blog/${blog._id}`}
                                className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-2"
                              >
                                {blog.title}
                              </Link>
                            </div>
                            
                            <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                              {blog.excerpt}
                            </p>

                            <div className="flex items-center flex-wrap gap-4 text-sm text-gray-500">
                              <div className="flex items-center space-x-1">
                                <User className="h-4 w-4" />
                                <span>{blog.author.name}</span>
                              </div>
                              
                              <div className="flex items-center space-x-1">
                                <Calendar className="h-4 w-4" />
                                <span>{format(new Date(blog.createdAt), 'MMM dd, yyyy')}</span>
                              </div>
                              
                              <div className="flex items-center space-x-1">
                                <Eye className="h-4 w-4" />
                                <span>{blog.views}</span>
                              </div>
                              
                              <div className="flex items-center space-x-1">
                                <Heart className="h-4 w-4" />
                                <span>{blog.likes.length}</span>
                              </div>
                              
                              <div className="flex items-center space-x-1">
                                <MessageCircle className="h-4 w-4" />
                                <span>{blog.comments.length}</span>
                              </div>
                              
                              <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                                {blog.category}
                              </span>
                            </div>
                          </div>

                          {/* Status and Actions */}
                          <div className="flex flex-col items-end space-y-3">
                            {getStatusBadge(blog.status, blog.isApproved)}
                            
                            <div className="flex items-center space-x-2">
                              {!blog.isApproved && blog.status === 'published' && (
                                <>
                                  <button
                                    onClick={() => handleApproval(blog._id, true)}
                                    className="flex items-center space-x-1 text-green-600 hover:text-green-800 text-sm font-medium transition-colors"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                    <span>Approve</span>
                                  </button>
                                  <button
                                    onClick={() => handleApproval(blog._id, false)}
                                    className="flex items-center space-x-1 text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
                                  >
                                    <XCircle className="h-4 w-4" />
                                    <span>Reject</span>
                                  </button>
                                </>
                              )}
                              
                              <Link
                                to={`/blog/${blog._id}`}
                                className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                              >
                                View
                              </Link>
                              
                              <button
                                onClick={() => handleDelete(blog._id)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredBlogs.length === 0 && (
                <div className="text-center py-12">
                  <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No blogs found</h3>
                  <p className="text-gray-600">
                    {searchTerm || statusFilter !== 'all' || approvalFilter !== 'all'
                      ? 'Try adjusting your search or filter criteria.'
                      : 'No blogs have been submitted yet.'
                    }
                  </p>
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-700">
                      Showing page {currentPage} of {totalPages}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Previous
                      </button>
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminBlogs;