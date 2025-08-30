import express from 'express';
import Blog from '../models/Blog.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get all published blogs
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 12, category, search, author } = req.query;
    const query = { status: 'published', isApproved: true };
    
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    if (author) query.author = author;

    const blogs = await Blog.find(query)
      .populate('author', 'name avatar')
      .populate('likes', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Blog.countDocuments(query);
    const totalPages = Math.ceil(total / limit);
    const hasMore = page < totalPages;

    res.json({
      blogs,
      hasMore,
      totalPages,
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get blog by ID
router.get('/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate('author', 'name avatar bio')
      .populate('comments.user', 'name avatar')
      .populate('likes', 'name');

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    // Increment views
    blog.views += 1;
    await blog.save();

    res.json(blog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new blog
router.post('/', authenticate, async (req, res) => {
  try {
    const blog = new Blog({
      ...req.body,
      author: req.user._id
    });

    await blog.save();
    await blog.populate('author', 'name avatar');

    res.status(201).json(blog);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update blog
router.put('/:id', authenticate, async (req, res) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      author: req.user._id
    });

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    Object.assign(blog, req.body);
    await blog.save();
    await blog.populate('author', 'name avatar');

    res.json(blog);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete blog
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      author: req.user._id
    });

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    await Blog.findByIdAndDelete(req.params.id);
    res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Like/Unlike blog
router.post('/:id/like', authenticate, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    const user = await User.findById(req.user._id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const isLiked = blog.likes.includes(req.user._id);
    
    if (isLiked) {
      blog.likes.pull(req.user._id);
      user.likedBlogs.pull(blog._id);
    } else {
      blog.likes.push(req.user._id);
      user.likedBlogs.push(blog._id);
    }

    await blog.save();
    await user.save();

    res.json({ 
      liked: !isLiked, 
      likesCount: blog.likes.length 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add comment
router.post('/:id/comments', authenticate, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const comment = {
      user: req.user._id,
      content: req.body.content
    };

    blog.comments.push(comment);
    await blog.save();
    await blog.populate('comments.user', 'name avatar');

    res.status(201).json(blog.comments[blog.comments.length - 1]);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get user's own blogs
router.get('/user/my-blogs', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const blogs = await Blog.find({ author: req.user._id })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Blog.countDocuments({ author: req.user._id });

    res.json({
      blogs,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get blogs by specific user ID (public route)
router.get('/user/:id', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const blogs = await Blog.find({ author: req.params.id, status: 'published', isApproved: true })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Blog.countDocuments({ author: req.params.id, status: 'published', isApproved: true });

    res.json({
      blogs,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


export default router;