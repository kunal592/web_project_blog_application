import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  Eye, 
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalUsers: number;
  totalBlogs: number;
  publishedBlogs: number;
  pendingBlogs: number;
  recentUsers: number;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalBlogs: 0,
    publishedBlogs: 0,
    pendingBlogs: 0,
    recentUsers: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      
      // For demo purposes, using mock data
      // In production, this would call: const response = await axios.get('/admin/dashboard');
      const mockStats: DashboardStats = {
        totalUsers: 1247,
        totalBlogs: 3456,
        publishedBlogs: 3211,
        pendingBlogs: 23,
        recentUsers: 89
      };
      
      setStats(mockStats);
    } catch (error: any) {
      toast.error('Failed to fetch dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-500',
      link: '/admin/users'
    },
    {
      title: 'Total Blogs',
      value: stats.totalBlogs,
      icon: BookOpen,
      color: 'bg-green-500',
      link: '/admin/blogs'
    },
    {
      title: 'Published Blogs',
      value: stats.publishedBlogs,
      icon: CheckCircle,
      color: 'bg-purple-500',
      link: '/admin/blogs?status=published'
    },
    {
      title: 'Pending Approval',
      value: stats.pendingBlogs,
      icon: AlertCircle,
      color: 'bg-orange-500',
      link: '/admin/blogs?approved=false'
    }
  ];

  const quickActions = [
    {
      title: 'Manage Users',
      description: 'View and manage all registered users',
      icon: Users,
      link: '/admin/users',
      color: 'bg-blue-50 hover:bg-blue-100 border-blue-200'
    },
    {
      title: 'Review Blogs',
      description: 'Approve or reject submitted blog posts',
      icon: BookOpen,
      link: '/admin/blogs',
      color: 'bg-green-50 hover:bg-green-100 border-green-200'
    },
    {
      title: 'Content Moderation',
      description: 'Monitor and moderate user-generated content',
      icon: Eye,
      link: '/admin/blogs?status=pending',
      color: 'bg-purple-50 hover:bg-purple-100 border-purple-200'
    }
  ];

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-8 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
              <p className="text-indigo-100 text-lg">
                Welcome back! Here's what's happening on your platform.
              </p>
            </div>
            <div className="hidden md:block">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <div className="flex items-center space-x-2 text-indigo-100">
                  <Clock className="h-5 w-5" />
                  <span className="text-sm">
                    Last updated: {new Date().toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-lg shadow border p-6">
                <div className="flex items-center">
                  <div className="h-12 w-12 bg-gray-200 rounded-lg"></div>
                  <div className="ml-4 flex-1">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {statsCards.map((card, index) => (
                <Link
                  key={index}
                  to={card.link}
                  className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border overflow-hidden group"
                >
                  <div className="p-6">
                    <div className="flex items-center">
                      <div className={`p-3 rounded-lg ${card.color} text-white group-hover:scale-110 transition-transform`}>
                        <card.icon className="h-6 w-6" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">{card.title}</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {card.value.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-6 py-3 group-hover:bg-gray-100 transition-colors">
                    <p className="text-sm text-gray-600 group-hover:text-gray-800">
                      View details →
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Recent Activity Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow border">
                  <div className="p-6 border-b border-gray-200">
                    <h2 className="text-lg font-bold text-gray-900">Recent Activity Overview</h2>
                  </div>
                  <div className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between py-3 border-b border-gray-100">
                        <div className="flex items-center space-x-3">
                          <TrendingUp className="h-5 w-5 text-green-500" />
                          <span className="font-medium text-gray-900">New Users (Last 30 days)</span>
                        </div>
                        <span className="text-lg font-bold text-green-600">+{stats.recentUsers}</span>
                      </div>
                      
                      <div className="flex items-center justify-between py-3 border-b border-gray-100">
                        <div className="flex items-center space-x-3">
                          <BookOpen className="h-5 w-5 text-blue-500" />
                          <span className="font-medium text-gray-900">Published Blogs</span>
                        </div>
                        <span className="text-lg font-bold text-blue-600">{stats.publishedBlogs}</span>
                      </div>
                      
                      <div className="flex items-center justify-between py-3">
                        <div className="flex items-center space-x-3">
                          <AlertCircle className="h-5 w-5 text-orange-500" />
                          <span className="font-medium text-gray-900">Pending Reviews</span>
                        </div>
                        <span className="text-lg font-bold text-orange-600">{stats.pendingBlogs}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="bg-white rounded-lg shadow border">
                  <div className="p-6 border-b border-gray-200">
                    <h2 className="text-lg font-bold text-gray-900">System Status</h2>
                  </div>
                  <div className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Server Status</span>
                        <span className="flex items-center text-green-600">
                          <div className="h-2 w-2 bg-green-600 rounded-full mr-2"></div>
                          Online
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Database</span>
                        <span className="flex items-center text-green-600">
                          <div className="h-2 w-2 bg-green-600 rounded-full mr-2"></div>
                          Connected
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Content Moderation</span>
                        <span className="flex items-center text-yellow-600">
                          <div className="h-2 w-2 bg-yellow-600 rounded-full mr-2"></div>
                          {stats.pendingBlogs} Pending
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow border">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-bold text-gray-900">Quick Actions</h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {quickActions.map((action, index) => (
                    <Link
                      key={index}
                      to={action.link}
                      className={`p-6 rounded-lg border-2 transition-colors ${action.color}`}
                    >
                      <div className="flex items-center space-x-3 mb-3">
                        <action.icon className="h-8 w-8 text-gray-600" />
                        <h3 className="font-semibold text-gray-900">{action.title}</h3>
                      </div>
                      <p className="text-gray-600 text-sm">{action.description}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;