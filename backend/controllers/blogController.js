const Blog = require('../models/Blog');
const SavedItem = require('../models/SavedItem');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middlewares/errorMiddleware');
const { getPagination, getPaginationResult } = require('../utils/helpers');

// @desc    Get all blogs (public)
// @route   GET /api/v1/blogs
// @access  Public
const getBlogs = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, category, country, search, sort = '-publishedAt' } = req.query;

  const query = { status: 'published' };

  if (category) query.category = category;
  if (country) query.country = country;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  const { skip } = getPagination(page, limit);

  const [blogs, total] = await Promise.all([
    Blog.find(query)
      .populate('country', 'name code flag')
      .populate('author', 'firstName lastName avatar')
      .select('-content')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Blog.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, blogs, pagination, 'Blogs retrieved successfully');
});

// @desc    Get single blog by slug
// @route   GET /api/v1/blogs/:slug
// @access  Public
const getBlog = asyncHandler(async (req, res, next) => {
  const blog = await Blog.findOne({ slug: req.params.slug, status: 'published' })
    .populate('country', 'name code flag')
    .populate('author', 'firstName lastName avatar bio');

  if (!blog) {
    return next(new ApiError('Blog not found', 404));
  }

  // Increment views
  blog.views += 1;
  await blog.save({ validateBeforeSave: false });

  // Get related blogs
  const relatedBlogs = await Blog.find({
    _id: { $ne: blog._id },
    status: 'published',
    $or: [
      { category: blog.category },
      { country: blog.country },
      { tags: { $in: blog.tags } }
    ]
  })
    .select('title slug excerpt featuredImage category publishedAt readTime')
    .limit(4);

  ApiResponse.success(res, 'Blog retrieved successfully', { blog, relatedBlogs });
});

// @desc    Get featured blogs
// @route   GET /api/v1/blogs/featured
// @access  Public
const getFeaturedBlogs = asyncHandler(async (req, res, next) => {
  const blogs = await Blog.find({ status: 'published', isFeatured: true })
    .populate('country', 'name code flag')
    .populate('author', 'firstName lastName avatar')
    .select('-content')
    .sort('-publishedAt')
    .limit(5);

  ApiResponse.success(res, 'Featured blogs retrieved', { blogs });
});

// @desc    Get blogs by category
// @route   GET /api/v1/blogs/category/:category
// @access  Public
const getBlogsByCategory = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10 } = req.query;
  const { skip } = getPagination(page, limit);

  const query = { status: 'published', category: req.params.category };

  const [blogs, total] = await Promise.all([
    Blog.find(query)
      .populate('country', 'name code flag')
      .populate('author', 'firstName lastName avatar')
      .select('-content')
      .sort('-publishedAt')
      .skip(skip)
      .limit(parseInt(limit)),
    Blog.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, blogs, pagination, 'Blogs retrieved successfully');
});

// @desc    Create blog (Admin)
// @route   POST /api/v1/blogs
// @access  Private/Admin
const createBlog = asyncHandler(async (req, res, next) => {
  const { title, content, excerpt, category, tags, featuredImage, status, isFeatured, isImportant } = req.body;

  // Set country based on admin's assigned country
  const country = req.user.role === 'superadmin' ? req.body.country : req.user.assignedCountry;

  if (!country) {
    return next(new ApiError('Country is required', 400));
  }

  const blog = await Blog.create({
    title,
    content,
    excerpt,
    category,
    tags,
    featuredImage,
    status: status || 'draft',
    isFeatured,
    isImportant,
    country,
    author: req.user.id
  });

  const populatedBlog = await Blog.findById(blog._id)
    .populate('country', 'name code flag')
    .populate('author', 'firstName lastName avatar');

  ApiResponse.created(res, 'Blog created successfully', { blog: populatedBlog });
});

// @desc    Update blog (Admin)
// @route   PUT /api/v1/blogs/:id
// @access  Private/Admin
const updateBlog = asyncHandler(async (req, res, next) => {
  let blog = await Blog.findById(req.params.id);

  if (!blog) {
    return next(new ApiError('Blog not found', 404));
  }

  // Check authorization
  if (req.user.role === 'admin' && blog.country.toString() !== req.user.assignedCountry?.toString()) {
    return next(new ApiError('Not authorized to update this blog', 403));
  }

  blog = await Blog.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  })
    .populate('country', 'name code flag')
    .populate('author', 'firstName lastName avatar');

  ApiResponse.success(res, 'Blog updated successfully', { blog });
});

// @desc    Delete blog (Admin)
// @route   DELETE /api/v1/blogs/:id
// @access  Private/Admin
const deleteBlog = asyncHandler(async (req, res, next) => {
  const blog = await Blog.findById(req.params.id);

  if (!blog) {
    return next(new ApiError('Blog not found', 404));
  }

  // Check authorization
  if (req.user.role === 'admin' && blog.country.toString() !== req.user.assignedCountry?.toString()) {
    return next(new ApiError('Not authorized to delete this blog', 403));
  }

  await blog.deleteOne();

  // Remove from saved items
  await SavedItem.deleteMany({ itemType: 'blog', itemId: blog._id });

  ApiResponse.success(res, 'Blog deleted successfully');
});

// @desc    Like/Unlike blog
// @route   POST /api/v1/blogs/:id/like
// @access  Private
const toggleLike = asyncHandler(async (req, res, next) => {
  const blog = await Blog.findById(req.params.id);

  if (!blog) {
    return next(new ApiError('Blog not found', 404));
  }

  const userIndex = blog.likes.indexOf(req.user.id);

  if (userIndex > -1) {
    blog.likes.splice(userIndex, 1);
  } else {
    blog.likes.push(req.user.id);
  }

  await blog.save({ validateBeforeSave: false });

  ApiResponse.success(res, userIndex > -1 ? 'Blog unliked' : 'Blog liked', {
    liked: userIndex === -1,
    likeCount: blog.likes.length
  });
});

// @desc    Get admin blogs
// @route   GET /api/v1/blogs/admin
// @access  Private/Admin
const getAdminBlogs = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, status, search } = req.query;
  const { skip } = getPagination(page, limit);

  const query = {};

  // Filter by country for admin
  if (req.user.role === 'admin') {
    query.country = req.user.assignedCountry;
  }

  if (status) query.status = status;
  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }

  const [blogs, total] = await Promise.all([
    Blog.find(query)
      .populate('country', 'name code flag')
      .populate('author', 'firstName lastName avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit)),
    Blog.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, blogs, pagination, 'Blogs retrieved successfully');
});

module.exports = {
  getBlogs,
  getBlog,
  getFeaturedBlogs,
  getBlogsByCategory,
  createBlog,
  updateBlog,
  deleteBlog,
  toggleLike,
  getAdminBlogs
};