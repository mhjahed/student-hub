import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiClock, FiUser, FiHeart, FiEye } from 'react-icons/fi';
import blogService from '../../services/blogService';
import Loader from '../../components/common/Loader';
import './BlogList.scss';

const BlogList = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'news', label: 'News' },
    { value: 'tips', label: 'Tips & Advice' },
    { value: 'visa', label: 'Visa & Immigration' },
    { value: 'lifestyle', label: 'Student Life' },
    { value: 'education', label: 'Education' },
    { value: 'jobs', label: 'Jobs & Careers' },
    { value: 'scholarships', label: 'Scholarships' }
  ];

  useEffect(() => {
    fetchBlogs();
  }, [page, category]);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 9 };
      if (category) params.category = category;
      if (search) params.search = search;
      
      const response = await blogService.getAll(params);
      setBlogs(response.data);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Failed to fetch blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBlogs();
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="blog-list-page">
      {/* Hero Section */}
      <div className="blog-list-page__hero">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1>Blog & Articles</h1>
            <p>Insights, tips, and news for international students</p>
          </motion.div>
        </div>
      </div>

      <div className="container">
        {/* Filters */}
        <div className="blog-list-page__filters">
          <form onSubmit={handleSearch} className="search-form">
            <FiSearch />
            <input
              type="text"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          <div className="category-tabs">
            {categories.map((cat) => (
              <button
                key={cat.value}
                className={category === cat.value ? 'active' : ''}
                onClick={() => {
                  setCategory(cat.value);
                  setPage(1);
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Blog Grid */}
        {loading ? (
          <Loader />
        ) : blogs.length === 0 ? (
          <div className="empty-state">
            <span>📝</span>
            <h3>No articles found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="blog-list-page__grid">
            {blogs.map((blog, index) => (
              <motion.article
                key={blog._id}
                className="blog-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={`/blogs/${blog.slug}`}>
                  <div className="blog-card__image">
                    {blog.featuredImage ? (
                      <img src={blog.featuredImage} alt={blog.title} />
                    ) : (
                      <div className="placeholder">📰</div>
                    )}
                    <span className="category">{blog.category}</span>
                  </div>

                  <div className="blog-card__content">
                    <div className="meta">
                      <span className="country">
                        {blog.country?.flag} {blog.country?.name}
                      </span>
                      <span className="date">{formatDate(blog.publishedAt)}</span>
                    </div>

                    <h3>{blog.title}</h3>
                    <p>{blog.excerpt}</p>

                    <div className="footer">
                      <div className="author">
                        <FiUser />
                        <span>{blog.author?.firstName} {blog.author?.lastName}</span>
                      </div>
                      <div className="stats">
                        <span><FiClock /> {blog.readTime} min</span>
                        <span><FiEye /> {blog.views}</span>
                        <span><FiHeart /> {blog.likeCount}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="blog-list-page__pagination">
            <button
              disabled={!pagination.hasPrevPage}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            <span>Page {pagination.page} of {pagination.totalPages}</span>
            <button
              disabled={!pagination.hasNextPage}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogList;