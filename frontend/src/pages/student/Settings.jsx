import { useState } from 'react';
import { FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../config/axios';
import useAuthStore from '../../store/authStore';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import '../auth/Auth.scss'; // Reuse auth styles for forms

const Settings = () => {
  const { user } = useAuthStore();
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) return toast.error("Passwords don't match");
    
    try {
      await api.put('/auth/change-password', {
        currentPassword: passwords.current,
        newPassword: passwords.new,
        confirmPassword: passwords.confirm
      });
      toast.success('Password updated successfully');
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem' }}>
      <h1>Settings</h1>
      
      <div className="auth-card" style={{ marginTop: '2rem' }}>
        <h3>Change Password</h3>
        <form onSubmit={handlePasswordChange} style={{ marginTop: '1.5rem' }}>
          <Input 
            label="Current Password" 
            type="password"
            value={passwords.current}
            onChange={(e) => setPasswords({...passwords, current: e.target.value})}
          />
          <Input 
            label="New Password" 
            type="password"
            value={passwords.new}
            onChange={(e) => setPasswords({...passwords, new: e.target.value})}
          />
          <Input 
            label="Confirm New Password" 
            type="password"
            value={passwords.confirm}
            onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
          />
          <Button type="submit" variant="primary" icon={FiSave}>Update Password</Button>
        </form>
      </div>
    </div>
  );
};

export default Settings;