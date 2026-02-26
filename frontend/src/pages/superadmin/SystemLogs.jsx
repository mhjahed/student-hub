import { useState, useEffect } from 'react';
import { FiActivity } from 'react-icons/fi';
import api from '../../config/axios';
import Loader from '../../components/common/Loader';
import '../admin/Students.scss';

const SystemLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await api.get('/superadmin/logs');
        setLogs(response.data.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="students-page">
      <div className="students-page__header">
        <div className="header-info">
          <h1>System Logs</h1>
          <p>Monitor platform activity</p>
        </div>
      </div>

      <div className="students-page__table">
        {loading ? <Loader /> : (
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Action</th>
                <th>User</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {logs.length > 0 ? logs.map((log) => (
                <tr key={log._id}>
                  <td><span className="status-badge active">{log.type}</span></td>
                  <td>{log.action}</td>
                  <td>{log.user?.email || 'System'}</td>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              )) : (
                <tr><td colSpan="4" style={{textAlign: 'center', padding: '2rem'}}>No logs found</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default SystemLogs;