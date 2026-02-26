import { useState, useEffect } from 'react';
import { FiSearch, FiUser, FiMoreVertical, FiBan, FiCheck, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../config/axios'; // Using direct API for speed
import Loader from '../../components/common/Loader';
import '../admin/Students.scss'; // Reusing existing styles

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeMenu, setActiveMenu] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // In a real app, pagination would be handled here
      const response = await api.get('/admin/students?limit=100'); // Reusing admin endpoint for now or create specific superadmin one
      setUsers(response.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleBanToggle = async (user) => {
    try {
      await api.put(`/admin/students/${user._id}/ban`);
      toast.success(`User ${user.isBanned ? 'unbanned' : 'banned'} successfully`);
      fetchUsers();
    } catch (error) {
      toast.error('Action failed');
    }
    setActiveMenu(null);
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(search.toLowerCase()) || 
    u.firstName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="students-page">
      <div className="students-page__header">
        <div className="header-info">
          <h1>Manage Users</h1>
          <p>Global student management</p>
        </div>
      </div>

      <div className="students-page__filters">
        <div className="search-box">
          <FiSearch />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="students-page__table">
        {loading ? <Loader /> : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="student-info">
                      <div className="avatar">{user.firstName[0]}</div>
                      <span className="name">{user.firstName} {user.lastName}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td><span className="status-badge inactive">{user.role}</span></td>
                  <td>
                    <span className={`status-badge ${user.isBanned ? 'banned' : 'active'}`}>
                      {user.isBanned ? 'Banned' : 'Active'}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <button className="action-btn" onClick={() => setActiveMenu(activeMenu === user._id ? null : user._id)}>
                        <FiMoreVertical />
                      </button>
                      {activeMenu === user._id && (
                        <div className="action-menu">
                          <button onClick={() => handleBanToggle(user)}>
                            {user.isBanned ? <><FiCheck /> Unban</> : <><FiBan /> Ban</>}
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ManageUsers;