import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Heart, 
  Eye, 
  MessageCircle, 
  Calendar, 
  User, 
  Edit, 
  Trash2,
  Send 
} from 'lucide-react';
import { format } from 'date-fns';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

interface Blog {
  _id: string;
  title: string;
  content: string;
  excerpt: string;
  coverImage: string;
  author: {
    _id: string;
    name: string;
    avatar: string;
    bio: string;
  };
  category: string;
  tags: string[];
  likes: string[];
  views: number;
  comments: Array<{
    _id: string;
    user: {
      _id: string;
      name: string;
      avatar: string;
    };
    content: string;
    createdAt: string;
  }>;
  createdAt: string;
  status: string;
}

const BlogDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    fetchBlog();
  }, [id]);

  useEffect(() => {
    if (blog && user) {
      setLiked(blog.likes.includes(user._id));
      setLikesCount(blog.likes.length);
    }
  }, [blog, user]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/blogs/${id}`);
      setBlog(response.data);
    } catch (error: any) {
      toast.error('Blog not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) {
      toast.error('Please login to like blogs');
      return;
    }

    try {
      const response = await axios.post(`/blogs/${id}/like`);
      setLiked(response.data.liked);
      setLikesCount(response.data.likesCount);
    } catch (error) {
      toast.error('Failed to like blog');
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please login to comment');
      return;
    }

    if (!newComment.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    try {
      setSubmittingComment(true);
      const response = await axios.post(`/blogs/${id}/comments`, {
        content: newComment.trim()
      });
      
      setBlog(prev => prev ? {
        ...prev,
        comments: [...prev.comments, response.data]
      } : null);
      
      setNewComment('');
      toast.success('Comment added successfully');
    } catch (error) {
      toast.error('Failed to add comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this blog?')) return;

    try {
      await axios.delete(`/blogs/${id}`);
      toast.success('Blog deleted successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to delete blog');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Blog Not Found</h1>
          <p className="text-gray-600 mb-4">The blog you're looking for doesn't exist.</p>
          <Link 
            to="/" 
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const isAuthor = user && user._id === blog.author._id;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <article className="bg-white rounded-lg shadow-lg border overflow-hidden">
          {/* Cover Image */}
          {blog.coverImage && (
            <div className="relative h-64 md:h-80">
              <img
                src={blog.coverImage}
                alt={blog.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            </div>
          )}

          <div className="p-6 md:p-8">
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                  {blog.category}
                </span>
                
                {isAuthor && (
                  <div className="flex space-x-2">
                    <Link
                      to={`/edit/${blog._id}`}
                      className="flex items-center space-x-1 px-3 py-1 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                      <span>Edit</span>
                    </Link>
                    <button
                      onClick={handleDelete}
                      className="flex items-center space-x-1 px-3 py-1 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {blog.title}
              </h1>

              <p className="text-lg text-gray-600 mb-6">
                {blog.excerpt}
              </p>

              {/* Author Info */}
              <div className="flex items-center justify-between">
                <Link 
                  to={`/profile/${blog.author._id}`}
                  className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
                >
                  <img
                    src={blog.author.avatar || 'https://via.placeholder.com/48'}
                    alt={blog.author.name}
                    className="h-12 w-12 rounded-full border-2 border-gray-200"
                  />
                  <div>
                    <h3 className="font-medium text-gray-900">{blog.author.name}</h3>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      {format(new Date(blog.createdAt), 'MMMM dd, yyyy')}
                    </div>
                  </div>
                </Link>

                <div className="flex items-center space-x-6 text-sm text-gray-500">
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
            </div>

            {/* Tags */}
            {blog.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {blog.tags.map((tag, index) => (
                  <span 
                    key={index}
                    className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Content */}
            <div className="prose max-w-none mb-8">
              <div className="whitespace-pre-wrap text-gray-800 leading-relaxed text-lg">
                {blog.content}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between py-6 border-t border-b">
              <button
                onClick={handleLike}
                disabled={!user}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                  liked
                    ? 'bg-red-50 text-red-600 hover:bg-red-100'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                } ${!user ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} />
                <span>{likesCount} Likes</span>
              </button>

              <div className="text-sm text-gray-500">
                Share this amazing blog with others!
              </div>
            </div>

            {/* Comments Section */}
            <div className="mt-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Comments ({blog.comments.length})
              </h3>

              {/* Add Comment Form */}
              {user ? (
                <form onSubmit={handleComment} className="mb-8">
                  <div className="flex space-x-3">
                    <img
                      src={user.avatar || 'https://via.placeholder.com/40'}
                      alt={user.name}
                      className="h-10 w-10 rounded-full border-2 border-gray-200 flex-shrink-0"
                    />
                    <div className="flex-1">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write a comment..."
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors resize-none"
                      />
                      <div className="mt-3 flex justify-end">
                        <button
                          type="submit"
                          disabled={submittingComment || !newComment.trim()}
                          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Send className="h-4 w-4" />
                          <span>{submittingComment ? 'Posting...' : 'Post Comment'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="bg-gray-50 rounded-md p-4 mb-8 text-center">
                  <p className="text-gray-600">
                    <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
                      Login
                    </Link>{' '}
                    to join the conversation
                  </p>
                </div>
              )}

              {/* Comments List */}
              <div className="space-y-6">
                {blog.comments.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No comments yet. Be the first to comment!</p>
                  </div>
                ) : (
                  blog.comments.map((comment) => (
                    <div key={comment._id} className="flex space-x-3">
                      <img
                        src={comment.user.avatar || 'https://via.placeholder.com/40'}
                        alt={comment.user.name}
                        className="h-10 w-10 rounded-full border-2 border-gray-200 flex-shrink-0"
                      />
                      <div className="flex-1">
                        <div className="bg-gray-50 rounded-lg px-4 py-3">
                          <div className="flex items-center justify-between mb-2">
                            <Link
                              to={`/profile/${comment.user._id}`}
                              className="font-medium text-gray-900 hover:text-blue-600 transition-colors"
                            >
                              {comment.user.name}
                            </Link>
                            <span className="text-xs text-gray-500">
                              {format(new Date(comment.createdAt), 'MMM dd, yyyy · h:mm a')}
                            </span>
                          </div>
                          <p className="text-gray-800 whitespace-pre-wrap">
                            {comment.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};

export default BlogDetail;