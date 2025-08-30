import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart3, 
  Users, 
  BookOpen, 
  Eye, 
  Heart, 
  Award,
  PlusCircle,
  Activity
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

interface Blog {
  _id: string;
  title: string;
  views: number;
  likes: string[];
  comments: any[];
  status: 'published' | 'draft';
  createdAt: string;
}

interface DashboardStats {
  blogStats: {
    total: number;
    published: number;
    drafts: number;
    recent: number;
  };
  engagementStats: {
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    avgViewsPerBlog: number;
  };
  socialStats: {
    followers: number;
    following: number;
  };
  topBlog: Blog | null;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?._id) {
      fetchDashboardStats();
    }
  }, [user]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);

      // ✅ Fetch user blogs
      const response = await axios.get(`/blogs/user/${user._id}`);
      const blogs: Blog[] = response.data.blogs || [];

      if (!blogs.length) {
        setStats({
          blogStats: { total: 0, published: 0, drafts: 0, recent: 0 },
          engagementStats: { totalViews: 0, totalLikes: 0, totalComments: 0, avgViewsPerBlog: 0 },
          socialStats: { followers: 0, following: 0 }, // optional
          topBlog: null
        });
        return;
      }

      const total = blogs.length;
      const published = blogs.filter(b => b.status === 'published').length;
      const drafts = blogs.filter(b => b.status === 'draft').length;

      const now = new Date();
      const recent = blogs.filter(b => new Date(b.createdAt).getMonth() === now.getMonth()).length;

      const totalViews = blogs.reduce((sum, b) => sum + b.views, 0);
      const totalLikes = blogs.reduce((sum, b) => sum + b.likes.length, 0);
      const totalComments = blogs.reduce((sum, b) => sum + b.comments.length, 0);
      const avgViewsPerBlog = Math.round(totalViews / total);

      const topBlog = blogs.reduce((prev, current) => (prev.views > current.views ? prev : current));

      setStats({
        blogStats: { total, published, drafts, recent },
        engagementStats: { totalViews, totalLikes, totalComments, avgViewsPerBlog },
        socialStats: { followers: 0, following: 0 }, // update if you have social features
        topBlog
      });

    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      toast.error('Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="animate-pulse">
            <div className="bg-gray-200 h-32 rounded-lg mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-gray-200 h-24 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold">No Data Available</h2>
          <p className="text-gray-500">Start by creating your first blog!</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Views',
      value: stats.engagementStats.totalViews.toLocaleString(),
      icon: Eye,
      color: 'bg-blue-500',
      change: '+12%',
      changeType: 'positive'
    },
    {
      title: 'Total Likes',
      value: stats.engagementStats.totalLikes.toLocaleString(),
      icon: Heart,
      color: 'bg-red-500',
      change: '+8%',
      changeType: 'positive'
    },
    {
      title: 'Published Blogs',
      value: stats.blogStats.published.toString(),
      icon: BookOpen,
      color: 'bg-purple-500',
      change: `+${stats.blogStats.recent}`,
      changeType: 'positive'
    },
    {
      title: 'Total Comments',
      value: stats.engagementStats.totalComments.toString(),
      icon: Users,
      color: 'bg-green-500',
      change: '+5%',
      changeType: 'positive'
    }
  ];

  return (
    <div className="min-h-screen py-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg p-8 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
              <p className="text-blue-100">Here's how your blogs are performing</p>
            </div>
            <Link
              to="/create"
              className="flex items-center bg-white/20 px-6 py-3 rounded-lg hover:bg-white/30"
            >
              <PlusCircle className="h-5 w-5 mr-2" />
              Create Blog
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <div className={`p-3 rounded-lg ${card.color} text-white`}>
                  <card.icon className="h-6 w-6" />
                </div>
                <span className="text-green-500">{card.change}</span>
              </div>
              <h3 className="text-sm text-gray-500">{card.title}</h3>
              <p className="text-2xl font-bold">{card.value}</p>
            </div>
          ))}
        </div>

        {/* Blog Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-lg font-bold mb-4 flex items-center">
              <BarChart3 className="h-5 w-5 mr-2 text-blue-500" />
              Blog Performance
            </h2>
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="text-center bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <p className="text-2xl font-bold text-blue-500">{stats.engagementStats.avgViewsPerBlog}</p>
                <p className="text-sm text-gray-500">Avg Views per Blog</p>
              </div>
              <div className="text-center bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <p className="text-2xl font-bold text-green-500">{stats.blogStats.total}</p>
                <p className="text-sm text-gray-500">Total Blogs</p>
              </div>
            </div>

            {stats.topBlog && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Top Performing Blog</h3>
                <Link to={`/blog/${stats.topBlog._id}`} className="text-blue-600 dark:text-blue-400">
                  {stats.topBlog.title}
                </Link>
                <div className="flex items-center space-x-4 mt-2 text-sm">
                  <span className="flex items-center">
                    <Eye className="h-4 w-4 mr-1" /> {stats.topBlog.views} views
                  </span>
                  <span className="flex items-center">
                    <Heart className="h-4 w-4 mr-1" /> {stats.topBlog.likes.length} likes
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
              <Link to="/create" className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg hover:bg-blue-100">
                <PlusCircle className="h-5 w-5 text-blue-600" />
                <span>Create Blog</span>
              </Link>
              <Link to="/profile" className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg hover:bg-green-100">
                <Users className="h-5 w-5 text-green-600" />
                <span>View Profile</span>
              </Link>
              <Link to="/community" className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg hover:bg-purple-100">
                <Activity className="h-5 w-5 text-purple-600" />
                <span>Explore Community</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
