import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiTrash2, FiShield, FiMapPin, FiMail } from 'react-icons/fi';
import toast from 'react-hot-toast';
import superAdminService from '../../services/superAdminService';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import './ManageAdmins.scss';

const ManageAdmins = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      const response = await superAdminService.getAdmins();
      setAdmins(response.data.admins);
    } catch (error) {
      console.error('Failed to fetch admins:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this admin?')) return;

    try {
      await superAdminService.deleteAdmin(id);
      toast.success('Admin removed successfully');
      fetchAdmins();
    } catch (error) {
      toast.error(error.message || 'Failed to remove admin');
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="manage-admins-page">
      <div className="manage-admins-page__header">
        <div className="info">
          <h1>Admin Management</h1>
          <p>Manage country representatives</p>
        </div>
        <Button variant="primary" icon={FiPlus}>
          Add New Admin
        </Button>
      </div>

      <div className="admins-grid">
        {admins.map((admin, index) => (
          <motion.div
            key={admin._id}
            className="admin-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="admin-card__header">
              <div className="avatar">
                {admin.firstName[0]}{admin.lastName[0]}
              </div>
              <div className="info">
                <h3>{admin.firstName} {admin.lastName}</h3>
                <span className="role">
                  <FiShield /> {admin.assignedCountry?.name || 'Unassigned'} Admin
                </span>
              </div>
            </div>

            <div className="admin-card__body">
              <div className="detail">
                <FiMail />
                <span>{admin.email}</span>
              </div>
              <div className="detail">
                <FiMapPin />
                <span>{admin.assignedCountry?.name || 'No Country'}</span>
              </div>
            </div>

            <div className="admin-card__footer">
              <span className="date">Joined {new Date(admin.createdAt).toLocaleDateString()}</span>
              <button 
                className="delete-btn"
                onClick={() => handleDelete(admin._id)}
              >
                <FiTrash2 /> Remove
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ManageAdmins;