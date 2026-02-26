import { useState, useEffect } from 'react';
import { FiSearch, FiMapPin } from 'react-icons/fi';
import api from '../../config/axios';
import Loader from '../../components/common/Loader';
import '../public/BlogList.scss';

const Universities = () => {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/universities?search=${search}`);
      setUniversities(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="blog-list-page" style={{paddingTop: '80px'}}>
      <div className="container">
        <h1>Top Universities</h1>
        
        <div className="blog-list-page__filters">
          <form onSubmit={(e) => { e.preventDefault(); fetchData(); }} className="search-form">
            <FiSearch />
            <input 
              type="text" 
              placeholder="Search universities..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>
        </div>

        {loading ? <Loader /> : (
          <div className="blog-list-page__grid">
            {universities.map((uni) => (
              <div key={uni._id} className="blog-card">
                <div className="blog-card__content">
                  <h3>{uni.name}</h3>
                  <div className="meta">
                    <span className="country">
                      <FiMapPin /> {uni.city}, {uni.country?.name}
                    </span>
                  </div>
                  <p>{uni.description?.substring(0, 100)}...</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Universities;