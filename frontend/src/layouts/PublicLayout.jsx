import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import './PublicLayout.scss';

const PublicLayout = () => {
  return (
    <div className="public-layout">
      <Navbar />
      <main className="public-layout__content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default PublicLayout;