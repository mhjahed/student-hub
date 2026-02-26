import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiToggleRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../config/axios';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import '../admin/Students.scss'; // Reusing table styles

const ManageCountries = () => {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      const response = await api.get('/countries');
      setCountries(response.data.countries);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      await api.put(`/countries/${id}/toggle-status`);
      toast.success('Status updated');
      fetchCountries();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="students-page">
      <div className="students-page__header">
        <div className="header-info">
          <h1>Manage Countries</h1>
          <p>Configure supported countries</p>
        </div>
        <Button variant="primary" icon={FiPlus}>Add Country</Button>
      </div>

      <div className="students-page__table">
        {loading ? <Loader /> : (
          <table>
            <thead>
              <tr>
                <th>Country</th>
                <th>Code</th>
                <th>Currency</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {countries.map((country) => (
                <tr key={country._id}>
                  <td>
                    <div className="student-info">
                      <span style={{fontSize: '1.5rem'}}>{country.flag}</span>
                      <span className="name">{country.name}</span>
                    </div>
                  </td>
                  <td>{country.code}</td>
                  <td>{country.currency} ({country.currencySymbol})</td>
                  <td>
                    <span className={`status-badge ${country.isActive ? 'active' : 'banned'}`}>
                      {country.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td>
                    <div style={{display: 'flex', gap: '0.5rem'}}>
                      <button className="action-btn" onClick={() => toggleStatus(country._id)}>
                        <FiToggleRight />
                      </button>
                      <button className="action-btn"><FiEdit2 /></button>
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

export default ManageCountries;