import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../config/axios';
import Loader from '../../components/common/Loader';
import './Home.scss';

const Countries = () => {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/countries').then(res => {
      setCountries(res.data.countries);
      setLoading(false);
    });
  }, []);

  if (loading) return <Loader fullScreen />;

  return (
    <div className="home" style={{paddingTop: '80px'}}>
      <div className="container">
        <div className="section-header">
          <h1>Explore Countries</h1>
          <p>Discover top study destinations</p>
        </div>
        <div className="countries-grid">
          {countries.map((country, index) => (
            <motion.div
              key={country._id}
              className="country-card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.05 }}
            >
              <Link to={`/countries/${country.code}`} style={{textDecoration: 'none', color: 'inherit'}}>
                <span className="flag">{country.flag}</span>
                <h3>{country.name}</h3>
                <p>{country.currencySymbol} {country.currency}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Countries;