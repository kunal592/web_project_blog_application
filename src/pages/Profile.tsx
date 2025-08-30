import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  User, 
  MapPin, 
  Calendar, 
  BookOpen, 
  Heart, 
  Users, 
  Settings,
  UserPlus,
  Edit,
  Eye,
  MessageCircle
} from 'lucide-react';
import { format } from 'date-fns';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  followers: string[];
  following: string[];
  blogCount: number;
  createdAt: string;
}

interface Blog {
  _id: string;
  title: string;
  excerpt: string;
  coverImage: string;
  category: string;
  tags: string[];
  likes: string[];
  views: number;
  comments: any[];
  createdAt: string;
  status: string;
}

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [blogsLoading, setBlogsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('blogs');

  // If no ID provided, show current user's profile
  const profileId = id || currentUser?._id;
  const isOwnProfile = currentUser && profileId === currentUser._id;

  useEffect(() => {
    if (profileId) {
      fetchProfile();
      fetchUserBlogs();
    }
  }, [profileId]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      
      if (isOwnProfile && currentUser) {
        // Use current user data for own profile
        setProfile({
          _id: currentUser._id,
          name: currentUser.name,
          email: currentUser.email,
          avatar: currentUser.avatar,
          bio: currentUser.bio || '',
          followers: currentUser.followers || [],
          following: currentUser.following || [],
          blogCount: 0, // Will be updated when blogs are fetched
          createdAt: new Date().toISOString() // Mock creation date
        });
      } else {
        // For demo purposes, create mock profile for other users
        const mockProfile: UserProfile = {
          _id: profileId!,
          name: 'Sarah Johnson',
          email: 'sarah@example.com',
          avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=300',
          bio: 'Tech enthusiast and full-stack developer. Love writing about React, Node.js, and web development best practices. Always learning and sharing knowledge with the community.',
          followers: ['1', '2', '3'],
          following: ['4', '5'],
          blogCount: 12,
          createdAt: '2023-01-15T10:00:00Z'
        };
        setProfile(mockProfile);
      }
    } catch (error) {
      toast.error('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBlogs = async () => {
    try {
      setBlogsLoading(true);
      
      if (isOwnProfile) {
        // Fetch current user's blogs
        const response = await axios.get('/blogs/user/my-blogs');
        setBlogs(response.data.blogs);
        
        // Update profile with actual blog count
        setProfile(prev => prev ? { ...prev, blogCount: response.data.total } : null);
      } else {
        // Mock blogs for other users
        const mockBlogs: Blog[] = [
          {
            _id: '1',
            title: 'Getting Started with React Hooks',
            excerpt: 'A comprehensive guide to understanding and using React Hooks in your applications.',
            coverImage: 'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=800',
            category: 'Technology',
            tags: ['React', 'JavaScript', 'Frontend'],
            likes: ['1', '2', '3'],
            views: 245,
            comments: [{}, {}],
            createdAt: '2023-11-15T10:00:00Z',
            status: 'published'
          },
          {
            _id: '2',
            title: 'Modern Web Development Best Practices',
            excerpt: 'Learn about the latest best practices for building modern web applications.',
            coverImage: 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=800',
            category: 'Technology',
            tags: ['Web Development', 'Best Practices', 'JavaScript'],
            likes: ['1', '2'],
            views: 189,
            comments: [{}, {}, {}],
            createdAt: '2023-11-10T14:30:00Z',
            status: 'published'
          }
        ];
        setBlogs(mockBlogs);
      }
    } catch (error) {
      toast.error('Failed to fetch user blogs');
    } finally {
      setBlogsLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!currentUser) {
      toast.error('Please login to follow users');
      return;
    }

    try {
      toast.success('Follow functionality would work with backend integration');
    } catch (error) {
      toast.error('Failed to follow user');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Found</h1>
          <p className="text-gray-600">The user profile you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const featuredImages = [
    'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=800'
  ];

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-lg border overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 h-32"></div>
          <div className="px-6 pb-6">
            <div className="flex flex-col md:flex-row items-start md:items-end space-y-4 md:space-y-0 md:space-x-6 -mt-16">
              <img
                src={profile.avatar || 'https://via.placeholder.com/120'}
                alt={profile.name}
                className="h-32 w-32 rounded-full border-4 border-white shadow-lg bg-white"
              />
              
              <div className="flex-1 md:mt-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                      {profile.name}
                    </h1>
                    <p className="text-gray-600 mb-4 max-w-2xl">
                      {profile.bio || 'No bio available.'}
                    </p>
                  </div>
                  
                  <div className="flex space-x-3">
                    {isOwnProfile ? (
                      <Link
                        to="/settings"
                        className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-md font-medium transition-colors"
                      >
                        <Settings className="h-4 w-4" />
                        <span>Edit Profile</span>
                      </Link>
                    ) : (
                      <button
                        onClick={handleFollow}
                        className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
                      >
                        <UserPlus className="h-4 w-4" />
                        <span>Follow</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center space-x-8 text-sm">
                  <div className="flex items-center space-x-2">
                    <BookOpen className="h-4 w-4 text-gray-500" />
                    <span className="font-medium text-gray-900">{profile.blogCount}</span>
                    <span className="text-gray-500">blogs</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="font-medium text-gray-900">{profile.followers.length}</span>
                    <span className="text-gray-500">followers</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="font-medium text-gray-900">{profile.following.length}</span>
                    <span className="text-gray-500">following</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-500">
                      Joined {format(new Date(profile.createdAt), 'MMMM yyyy')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow border mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('blogs')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'blogs'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Blogs ({profile.blogCount})
              </button>
              <button
                onClick={() => setActiveTab('about')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'about'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                About
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'blogs' && (
              <div>
                {blogsLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="bg-gray-200 h-48 rounded-t-lg"></div>
                        <div className="bg-gray-50 p-4 rounded-b-lg">
                          <div className="h-4 bg-gray-200 rounded mb-2"></div>
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : blogs.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-medium text-gray-900 mb-2">
                      {isOwnProfile ? 'No blogs yet' : 'No blogs published'}
                    </h3>
                    <p className="text-gray-600 mb-6">
                      {isOwnProfile 
                        ? 'Start sharing your thoughts and ideas with the world!'
                        : 'This user hasn\'t published any blogs yet.'
                      }
                    </p>
                    {isOwnProfile && (
                      <Link
                        to="/create"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-medium transition-colors"
                      >
                        Create Your First Blog
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {blogs.map((blog, index) => (
                      <article key={blog._id} className="bg-gray-50 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                        <Link to={`/blog/${blog._id}`}>
                          <div className="relative h-40 bg-gray-200">
                            <img
                              src={blog.coverImage || featuredImages[index % featuredImages.length]}
                              alt={blog.title}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute top-2 left-2">
                              <span className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium">
                                {blog.category}
                              </span>
                            </div>
                          </div>
                        </Link>

                        <div className="p-4">
                          <Link to={`/blog/${blog._id}`}>
                            <h3 className="font-semibold text-gray-900 mb-2 hover:text-blue-600 transition-colors line-clamp-2">
                              {blog.title}
                            </h3>
                          </Link>
                          
                          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                            {blog.excerpt}
                          </p>

                          <div className="flex items-center justify-between text-sm text-gray-500">
                            <div className="flex items-center space-x-3">
                              <div className="flex items-center space-x-1">
                                <Heart className="h-3 w-3" />
                                <span>{blog.likes.length}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Eye className="h-3 w-3" />
                                <span>{blog.views}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <MessageCircle className="h-3 w-3" />
                                <span>{blog.comments.length}</span>
                              </div>
                            </div>
                            <span>
                              {format(new Date(blog.createdAt), 'MMM dd')}
                            </span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'about' && (
              <div className="max-w-2xl">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Bio</h3>
                    <p className="text-gray-600 leading-relaxed">
                      {profile.bio || 'No bio available.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Member Since</h4>
                      <p className="text-gray-600">
                        {format(new Date(profile.createdAt), 'MMMM dd, yyyy')}
                      </p>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Email</h4>
                      <p className="text-gray-600">
                        {isOwnProfile ? profile.email : 'Private'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Activity Summary</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="text-2xl font-bold text-blue-600">{profile.blogCount}</div>
                          <div className="text-sm text-gray-600">Blogs Published</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-green-600">{profile.followers.length}</div>
                          <div className="text-sm text-gray-600">Followers</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-purple-600">{profile.following.length}</div>
                          <div className="text-sm text-gray-600">Following</div>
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
  );
};

export default Profile;