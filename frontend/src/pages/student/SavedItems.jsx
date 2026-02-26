import { useState, useEffect } from 'react';
import { FiBookmark, FiTrash2, FiExternalLink } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../config/axios';
import Loader from '../../components/common/Loader';
import '../public/BlogList.scss'; // Reuse blog grid styles

const SavedItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSaved();
  }, []);

  const fetchSaved = async () => {
    try {
      const response = await api.get('/saved');
      setItems(response.data.savedItems);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id, type) => {
    try {
      await api.delete(`/saved/${type.toLowerCase()}/${id}`);
      toast.success('Removed from saved items');
      fetchSaved();
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  return (
    <div className="blog-list-page" style={{padding: '2rem'}}>
      <div className="blog-list-page__hero" style={{padding: '3rem 0', marginBottom: '2rem', borderRadius: '1rem'}}>
        <div className="container">
          <h1>Saved Items</h1>
          <p>Your bookmarks and favorites</p>
        </div>
      </div>

      {loading ? <Loader /> : items.length === 0 ? (
        <div className="empty-state">
          <span>🔖</span>
          <h3>No saved items</h3>
          <p>Bookmark items to see them here</p>
        </div>
      ) : (
        <div className="blog-list-page__grid">
          {items.map((item) => (
            <div key={item._id} className="blog-card">
              <div className="blog-card__content">
                <div className="meta">
                  <span className="status published">{item.itemModel}</span>
                </div>
                <h3>{item.itemId?.title || item.itemId?.name}</h3>
                <div className="footer" style={{marginTop: '1rem'}}>
                  <button className="action-btn" onClick={() => handleRemove(item.itemId._id, item.itemModel)}>
                    <FiTrash2 /> Remove
                  </button>
                  <Link to={`/${item.itemModel.toLowerCase()}s/${item.itemId.slug}`} style={{marginLeft: 'auto'}}>
                    <FiExternalLink /> View
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedItems;