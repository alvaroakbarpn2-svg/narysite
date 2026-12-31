import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { Page } from './animations';
import { useAuth } from './hooks/useAuth';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PublicProfile from './pages/PublicProfile';

export default function App() {
  const { pathname } = useLocation();
  const { user, loading } = useAuth();
  const isProfile = !['/', '/masuk', '/daftar', '/dashboard'].includes(pathname);
  return (
    <>
      {!isProfile && pathname !== '/dashboard' && (
        <nav className="glass sticky top-2 z-20 mx-2 flex items-center justify-between gap-2 px-3 py-2 sm:mx-auto sm:max-w-5xl">
          <Link to="/" className="flex items-center gap-2 font-bold"><img src="/favicon.svg" alt="" className="size-7" />Nàrysite</Link>
          <div className="flex text-sm"><Link className="btn !px-3" to="/masuk">Masuk</Link><Link className="btn primary !px-4" to="/daftar">Daftar</Link></div>
        </nav>
      )}
      <Page id={pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/masuk" element={<Login user={user} />} />
          <Route path="/daftar" element={<Register user={user} />} />
          <Route path="/dashboard" element={<Dashboard user={user} loading={loading} />} />
          <Route path="/:username" element={<PublicProfile />} />
          <Route path="*" element={<p className="p-10 text-center">Halaman tidak ditemukan. <Link to="/" className="underline">Ke beranda</Link></p>} />
        </Routes>
      </Page>
    </>
  );
}
