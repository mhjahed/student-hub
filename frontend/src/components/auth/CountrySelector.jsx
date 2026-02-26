import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown, FiCheck, FiSearch } from 'react-icons/fi';
import countryService from '../../services/countryService';
import './CountrySelector.scss';

const CountrySelector = ({ value, onChange, error }) => {
  const [countries, setCountries] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await countryService.getActive();
        setCountries(response.data.countries);
      } catch (err) {
        console.error('Failed to fetch countries:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCountries();
  }, []);

  const filteredCountries = countries.filter((country) =>
    country.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedCountry = countries.find((c) => c._id === value);

  const handleSelect = (country) => {
    onChange(country._id);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <div className="country-selector">
      <label className="country-selector__label">
        Select Your Country <span className="required">*</span>
      </label>

      <div
        className={`country-selector__trigger ${isOpen ? 'open' : ''} ${error ? 'error' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {selectedCountry ? (
          <div className="country-selector__selected">
            <span className="flag">{selectedCountry.flag}</span>
            <span className="name">{selectedCountry.name}</span>
            <span className="currency">{selectedCountry.currencySymbol} {selectedCountry.currency}</span>
          </div>
        ) : (
          <span className="placeholder">Choose a country...</span>
        )}
        <FiChevronDown className={`chevron ${isOpen ? 'rotate' : ''}`} />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="country-selector__dropdown"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="country-selector__search">
              <FiSearch />
              <input
                type="text"
                placeholder="Search countries..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            <div className="country-selector__list">
              {loading ? (
                <div className="loading">Loading countries...</div>
              ) : filteredCountries.length === 0 ? (
                <div className="no-results">No countries found</div>
              ) : (
                filteredCountries.map((country) => (
                  <motion.div
                    key={country._id}
                    className={`country-selector__option ${value === country._id ? 'selected' : ''}`}
                    onClick={() => handleSelect(country)}
                    whileHover={{ backgroundColor: '#f1f5f9' }}
                  >
                    <span className="flag">{country.flag}</span>
                    <div className="info">
                      <span className="name">{country.name}</span>
                      <span className="details">
                        {country.currency} • {country.languages?.join(', ')}
                      </span>
                    </div>
                    {value === country._id && (
                      <FiCheck className="check" />
                    )}
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && <span className="country-selector__error">{error}</span>}
    </div>
  );
};

export default CountrySelector;