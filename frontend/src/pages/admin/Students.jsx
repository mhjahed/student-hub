import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiFilter, FiMoreVertical, FiUser, FiMail, FiBan, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import adminService from '../../services/adminService';
import Loader from '../../components/common/Loader';
import './Students.scss';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);

  useEffect(() => {
    fetchStudents();
  }, [page, status]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (status) params.status = status;
      if (search) params.search = search;

      const response = await adminService.getStudents(params);
      setStudents(response.data);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Failed to fetch students:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStudents();
  };

  const handleBanToggle = async (student) => {
    const action = student.isBanned ? 'unban' : 'ban';
    if (!window.confirm(`Are you sure you want to ${action} this student?`)) return;

    try {
      const reason = !student.isBanned ? prompt('Enter ban reason (optional):') : '';
      await adminService.toggleBanStudent(student._id, reason);
      toast.success(`Student ${action}ned successfully`);
      fetchStudents();
    } catch (error) {
      toast.error(error.message || `Failed to ${action} student`);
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
    <div className="students-page">
      <div className="students-page__header">
        <div className="header-info">
          <h1>Students</h1>
          <p>Manage students in your country</p>
        </div>
      </div>

      <div className="students-page__filters">
        <form onSubmit={handleSearch} className="search-box">
          <FiSearch />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Students</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="banned">Banned</option>
        </select>
      </div>

      <div className="students-page__table">
        {loading ? (
          <Loader />
        ) : students.length === 0 ? (
          <div className="empty-state">
            <FiUser />
            <h3>No students found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <motion.tr
                  key={student._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <td>
                    <div className="student-info">
                      <div className="avatar">
                        {student.avatar ? (
                          <img src={student.avatar} alt={student.firstName} />
                        ) : (
                          `${student.firstName?.[0]}${student.lastName?.[0]}`
                        )}
                      </div>
                      <span className="name">{student.firstName} {student.lastName}</span>
                    </div>
                  </td>
                  <td>
                    <span className="email">{student.email}</span>
                  </td>
                  <td>
                    {student.isBanned ? (
                      <span className="status-badge banned">Banned</span>
                    ) : student.isActive ? (
                      <span className="status-badge active">Active</span>
                    ) : (
                      <span className="status-badge inactive">Inactive</span>
                    )}
                  </td>
                  <td>
                    <span className="date">
                      {student.lastLogin ? formatDate(student.lastLogin) : 'Never'}
                    </span>
                  </td>
                  <td>
                    <span className="date">{formatDate(student.createdAt)}</span>
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        className="action-btn"
                        onClick={() => setActiveMenu(activeMenu === student._id ? null : student._id)}
                      >
                        <FiMoreVertical />
                      </button>
                      {activeMenu === student._id && (
                        <div className="action-menu">
                          <button onClick={() => handleBanToggle(student)}>
                            {student.isBanned ? (
                              <><FiCheck /> Unban</>
                            ) : (
                              <><FiBan /> Ban</>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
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

export default Students;