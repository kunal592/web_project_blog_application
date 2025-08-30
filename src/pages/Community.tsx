import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, UserPlus, Star, BookOpen, Calendar, Search } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

interface User {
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

const Community = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [followingUsers, setFollowingUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (currentUser) {
      setFollowingUsers(new Set(currentUser.following || []));
    }
  }, [currentUser]);

  useEffect(() => {
    if (searchTerm.trim()) {
      const filtered = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.bio.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [searchTerm, users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      // Since we don't have a public users endpoint, we'll simulate with mock data
      // In a real app, you would fetch from /api/users/community or similar
      
      const mockUsers: User[] = [
        {
          _id: '1',
          name: 'Sarah Johnson',
          email: 'sarah@example.com',
          avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150',
          bio: 'Tech enthusiast and full-stack developer. Love writing about React, Node.js, and web development best practices.',
          followers: ['2', '3', '4'],
          following: ['2', '5'],
          blogCount: 12,
          createdAt: '2023-01-15T10:00:00Z'
        },
        {
          _id: '2',
          name: 'Michael Chen',
          email: 'michael@example.com',
          avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=150',
          bio: 'Digital nomad and travel blogger. Sharing stories from around the world and tips for remote work.',
          followers: ['1', '3'],
          following: ['1', '4', '5'],
          blogCount: 8,
          createdAt: '2023-02-20T14:30:00Z'
        },
        {
          _id: '3',
          name: 'Emily Rodriguez',
          email: 'emily@example.com',
          avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150',
          bio: 'Food lover and chef. Documenting culinary adventures and sharing recipes from different cultures.',
          followers: ['1', '2', '4', '5'],
          following: ['2'],
          blogCount: 15,
          createdAt: '2023-03-10T09:15:00Z'
        },
        {
          _id: '4',
          name: 'David Kim',
          email: 'david@example.com',
          avatar: 'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=150',
          bio: 'Fitness trainer and wellness coach. Helping people achieve their health goals through proper nutrition and exercise.',
          followers: ['3', '5'],
          following: ['1', '3'],
          blogCount: 6,
          createdAt: '2023-04-05T16:45:00Z'
        },
        {
          _id: '5',
          name: 'Lisa Thompson',
          email: 'lisa@example.com',
          avatar: 'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=150',
          bio: 'Business strategist and entrepreneur. Writing about startup life, leadership, and building successful teams.',
          followers: ['4'],
          following: ['1', '2', '3'],
          blogCount: 10,
          createdAt: '2023-05-12T11:20:00Z'
        }
      ];

      setUsers(mockUsers);
    } catch (error) {
      toast.error('Failed to fetch community members');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId: string) => {
    if (!currentUser) {
      toast.error('Please login to follow users');
      return;
    }

    if (userId === currentUser._id) {
      toast.error('You cannot follow yourself');
      return;
    }

    if (userId === currentUser._id) {
      toast.error('You cannot follow yourself');
      return;
    }

    try {
      // For demo purposes, simulate follow/unfollow
      // In production: const response = await axios.post(`/users/${userId}/follow`);
      const isCurrentlyFollowing = followingUsers.has(userId);
      const mockResponse = {
        data: {
          following: !isCurrentlyFollowing,
          followersCount: isCurrentlyFollowing ? 2 : 4
        }
      };
      
      const newFollowingUsers = new Set(followingUsers);
      if (mockResponse.data.following) {
        newFollowingUsers.add(userId);
        toast.success('Successfully followed user!');
      } else {
        newFollowingUsers.delete(userId);
        toast.success('Successfully unfollowed user!');
      }
      
      setFollowingUsers(newFollowingUsers);
      
      // Update the user's follower count in the list
      setUsers(prev => prev.map(user => 
        user._id === userId 
          ? { ...user, followers: mockResponse.data.following 
              ? [...user.followers, currentUser._id]
              : user.followers.filter(id => id !== currentUser._id)
            }
          : user
      ));
    } catch (error) {
      toast.error('Failed to follow user');
    }
  };

  const isFollowing = (userId: string) => followingUsers.has(userId);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg p-8 mb-8 text-white">
          <div className="flex items-center space-x-3 mb-4">
            <Users className="h-8 w-8" />
            <h1 className="text-3xl font-bold">Community</h1>
          </div>
          <p className="text-purple-100 text-lg">
            Connect with amazing writers and discover new perspectives
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search community members..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-colors"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white p-6 rounded-lg shadow border">
                <div className="flex items-start space-x-4">
                  <div className="h-16 w-16 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-3 w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {filteredUsers.length === 0 ? (
              <div className="text-center py-16">
                <div className="bg-gray-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                  <Users className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-medium text-gray-900 mb-4">
                  {searchTerm ? 'No users found' : 'No community members yet'}
                </h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  {searchTerm 
                    ? 'Try adjusting your search terms to find community members.'
                    : 'Be among the first to join our growing community of writers and readers.'
                  }
                </p>
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-md font-medium transition-colors"
                  >
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <p className="text-gray-600">
                    {searchTerm ? (
                      <>Found <span className="font-semibold text-purple-600">{filteredUsers.length}</span> {filteredUsers.length === 1 ? 'member' : 'members'} matching "{searchTerm}"</>
                    ) : (
                      <>Showing <span className="font-semibold text-purple-600">{filteredUsers.length}</span> community {filteredUsers.length === 1 ? 'member' : 'members'}</>
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredUsers.map((member) => (
                    <div key={member._id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border overflow-hidden">
                      <div className="p-6">
                        <div className="flex items-start space-x-4 mb-4">
                          <Link to={`/profile/${member._id}`}>
                            <img
                              src={member.avatar}
                              alt={member.name}
                              className="h-16 w-16 rounded-full border-2 border-gray-200 hover:border-purple-500 transition-colors"
                            />
                          </Link>
                          <div className="flex-1 min-w-0">
                            <Link
                              to={`/profile/${member._id}`}
                              className="text-lg font-semibold text-gray-900 hover:text-purple-600 transition-colors truncate block"
                            >
                              {member.name}
                            </Link>
                            <p className="text-sm text-gray-500 mb-2">
                              Joined {new Date(member.createdAt).toLocaleDateString('en-US', { 
                                month: 'short', 
                                year: 'numeric' 
                              })}
                            </p>
                            {isFollowing(member._id) && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                Following
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                          {member.bio}
                        </p>

                        <div className="flex items-center justify-between mb-4">
                          <div className="flex space-x-4 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <BookOpen className="h-4 w-4" />
                              <span>{member.blogCount} blogs</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Users className="h-4 w-4" />
                              <span>{member.followers.length} followers</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3">
                          <Link
                            to={`/profile/${member._id}`}
                            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-md text-sm font-medium text-center transition-colors"
                          >
                            View Profile
                          </Link>
                          {currentUser && member._id !== currentUser._id && (
                            <button
                              onClick={() => handleFollow(member._id)}
                              className={`flex items-center space-x-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                isFollowing(member._id)
                                  ? 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                                  : 'bg-purple-600 hover:bg-purple-700 text-white'
                              }`}
                            >
                              <UserPlus className="h-4 w-4" />
                              <span>{isFollowing(member._id) ? 'Unfollow' : 'Follow'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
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

export default Community;