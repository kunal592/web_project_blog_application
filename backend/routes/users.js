import express from 'express';
import User from '../models/User.js';
import Blog from '../models/Blog.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('followers', 'name avatar')
      .populate('following', 'name avatar')
      .select('-googleId');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const blogCount = await Blog.countDocuments({ 
      author: user._id, 
      status: 'published' 
    });

    res.json({
      ...user.toJSON(),
      blogCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user dashboard stats
router.get('/dashboard/stats', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get blog stats
    const totalBlogs = await Blog.countDocuments({ author: userId });
    const publishedBlogs = await Blog.countDocuments({ author: userId, status: 'published' });
    const draftBlogs = await Blog.countDocuments({ author: userId, status: 'draft' });
    
    // Get engagement stats
    const blogs = await Blog.find({ author: userId });
    const totalViews = blogs.reduce((sum, blog) => sum + blog.views, 0);
    const totalLikes = blogs.reduce((sum, blog) => sum + blog.likes.length, 0);
    const totalComments = blogs.reduce((sum, blog) => sum + blog.comments.length, 0);
    
    // Get follower stats
    const user = await User.findById(userId);
    const followersCount = user.followers.length;
    const followingCount = user.following.length;
    
    // Get recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentBlogs = await Blog.countDocuments({
      author: userId,
      createdAt: { $gte: thirtyDaysAgo }
    });
    
    // Get top performing blog
    const topBlog = await Blog.findOne({ author: userId })
      .sort({ views: -1, likes: -1 })
      .select('title views likes');
    
    res.json({
      blogStats: {
        total: totalBlogs,
        published: publishedBlogs,
        drafts: draftBlogs,
        recent: recentBlogs
      },
      engagementStats: {
        totalViews,
        totalLikes,
        totalComments,
        avgViewsPerBlog: totalBlogs > 0 ? Math.round(totalViews / totalBlogs) : 0
      },
      socialStats: {
        followers: followersCount,
        following: followingCount
      },
      topBlog
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get following feed
router.get('/feed/following', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const user = await User.findById(req.user._id);
    
    if (user.following.length === 0) {
      return res.json({
        blogs: [],
        hasMore: false,
        totalPages: 0,
        currentPage: page
      });
    }
    
    const blogs = await Blog.find({
      author: { $in: user.following },
      status: 'published',
      isApproved: true
    })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Blog.countDocuments({
      author: { $in: user.following },
      status: 'published',
      isApproved: true
    });
    
    const totalPages = Math.ceil(total / limit);
    const hasMore = page < totalPages;
    
    res.json({
      blogs,
      hasMore,
      totalPages,
      currentPage: parseInt(page)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update profile
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { name, bio } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio },
      { new: true }
    ).select('-googleId');

    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Follow/Unfollow user
router.post('/:id/follow', authenticate, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (targetUser._id.equals(currentUser._id)) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    const isFollowing = currentUser.following.includes(targetUser._id);

    if (isFollowing) {
      currentUser.following.pull(targetUser._id);
      targetUser.followers.pull(currentUser._id);
    } else {
      currentUser.following.push(targetUser._id);
      targetUser.followers.push(currentUser._id);
    }

    await currentUser.save();
    await targetUser.save();

    res.json({ 
      following: !isFollowing,
      followersCount: targetUser.followers.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get liked blogs
router.get('/liked/blogs', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'likedBlogs',
        populate: {
          path: 'author',
          select: 'name avatar'
        }
      });

    res.json(user.likedBlogs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;