import { motion } from 'framer-motion';
import useAuthStore from '../../store/authStore';
import './Profile.scss';

const Profile = () => {
  const { user } = useAuthStore();

  return (
    <div className="profile-page">
      <motion.div
        className="profile-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="profile-card__header">
          <div className="avatar">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="info">
            <h1>{user?.fullName}</h1>
            <p>{user?.email}</p>
            <span className="role">{user?.role}</span>
          </div>
        </div>

        <div className="profile-card__details">
          <div className="detail-item">
            <span className="label">Country</span>
            <span className="value">
              {user?.country?.flag} {user?.country?.name}
            </span>
          </div>
          <div className="detail-item">
            <span className="label">Currency</span>
            <span className="value">{user?.country?.currency}</span>
          </div>
          <div className="detail-item">
            <span className="label">Member Since</span>
            <span className="value">
              {new Date(user?.createdAt).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric'
              })}
            </span>
          </div>
        </div>

        <div className="profile-card__notice">
          <span>🚧</span>
          <p>Profile editing coming in the next update!</p>
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;