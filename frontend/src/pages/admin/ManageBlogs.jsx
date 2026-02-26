import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus, FiSearch, FiEdit2, FiTrash2, FiEye,
  FiMoreVertical, FiFileText
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import adminService from '../../services/adminService';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import './ManageBlogs.scss';

const ManageBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);

  useEffect(() => {
    fetchBlogs();
  }, [page, status]);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (status) params.status = status;
      if (search) params.search = search;

      const response = await adminService.getBlogs(params);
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

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blog?')) return;

    try {
      await adminService.deleteBlog(id);
      toast.success('Blog deleted successfully');
      fetchBlogs();
    } catch (error) {
      toast.error(error.message || 'Failed to delete blog');
    }
    setActiveMenu(null);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="manage-blogs-page">
      <div className="manage-blogs-page__header">
        <div className="header-info">
          <h1>Manage Blogs</h1>
          <p>Create and manage blog posts for your country</p>
        </div>
        <Link to="/admin/blogs/new">
          <Button variant="primary" icon={FiPlus}>
            New Blog
          </Button>
        </Link>
      </div>

      <div className="manage-blogs-page__filters">
        <form onSubmit={handleSearch} className="search-box">
          <FiSearch />
          <input
            type="text"
            placeholder="Search blogs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="manage-blogs-page__content">
        {loading ? (
          <Loader />
        ) : blogs.length === 0 ? (
          <div className="empty-state">
            <FiFileText />
            <h3>No blogs found</h3>
            <p>Start by creating your first blog post</p>
            <Link to="/admin/blogs/new">
              <Button variant="primary" icon={FiPlus}>
                Create Blog
              </Button>
            </Link>
          </div>
        ) : (
          <div className="blogs-grid">
            {blogs.map((blog, index) => (
              <motion.div
                key={blog._id}
                className="blog-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="blog-card__header">
                  <span className={`status ${blog.status}`}>{blog.status}</span>
                  <div className="actions">
                    <button onClick={() => setActiveMenu(activeMenu === blog._id ? null : blog._id)}>
                      <FiMoreVertical />
                    </button>
                    <AnimatePresence>
                      {activeMenu === blog._id && (
                        <motion.div
                          className="action-menu"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                        >
                          <Link to={`/admin/blogs/${blog._id}/edit`}>
                            <FiEdit2 /> Edit
                          </Link>
                          <Link to={`/blogs/${blog.slug}`} target="_blank">
                            <FiEye /> View
                          </Link>
                          <button className="delete" onClick={() => handleDelete(blog._id)}>
                            <FiTrash2 /> Delete
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="blog-card__body">
                  <h3>{blog.title}</h3>
                  <div className="meta">
                    <span className="views"><FiEye /> {blog.views} views</span>
                    <span className="date">{formatDate(blog.createdAt)}</span>
                  </div>
                </div>

                <div className="blog-card__footer">
                  <span className="author">
                    By {blog.author?.firstName} {blog.author?.lastName}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="pagination">
            <button disabled={!pagination.hasPrevPage} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span>Page {pagination.page} of {pagination.totalPages}</span>
            <button disabled={!pagination.hasNextPage} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageBlogs;