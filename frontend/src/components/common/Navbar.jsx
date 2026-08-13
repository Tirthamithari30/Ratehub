import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Star, LayoutDashboard, Store, User, LogOut, LogIn, UserPlus, Shield, Sparkles } from 'lucide-react';
import { getRoleBadgeClass, formatRoleName } from '../../utils/formatters';

export const Navbar = () => {
  const { user, isAuthenticated, logout, isAdmin, isOwner } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header style={{
      backgroundColor: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border-subtle)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backdropFilter: 'blur(8px)',
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '0.875rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            backgroundColor: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(79, 70, 229, 0.3)',
          }}>
            <Star size={22} color="#FFFFFF" fill="#FFFFFF" />
          </div>
          <div>
            <div style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              fontFamily: 'var(--font-heading)',
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
            }}>
              Rate<span style={{ color: 'var(--primary)' }}>Hub</span>
            </div>
            <div style={{ fontSize: '0.675rem', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Discover. Rate. Improve.
            </div>
          </div>
        </Link>

        {/* Center Nav Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link
            to="/stores"
            className={`btn btn-ghost btn-sm ${isActive('/stores') ? 'active-nav' : ''}`}
            style={{ fontWeight: 600, color: isActive('/stores') ? 'var(--primary)' : 'var(--text-secondary)' }}
          >
            <Store size={18} />
            Explore Stores
          </Link>

          {isAdmin && (
            <Link
              to="/admin"
              className="btn btn-ghost btn-sm"
              style={{ fontWeight: 600, color: isActive('/admin') ? 'var(--primary)' : 'var(--text-secondary)' }}
            >
              <Shield size={18} />
              Admin Portal
            </Link>
          )}

          {isOwner && (
            <Link
              to="/owner/dashboard"
              className="btn btn-ghost btn-sm"
              style={{ fontWeight: 600, color: isActive('/owner/dashboard') ? 'var(--primary)' : 'var(--text-secondary)' }}
            >
              <LayoutDashboard size={18} />
              My Store Dashboard
            </Link>
          )}
        </nav>

        {/* Right Auth / Profile Menu */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link
                to="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.625rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--slate-50)',
                  border: '1px solid var(--border-subtle)',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-100)',
                  color: 'var(--primary-700)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                }}>
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                  <span style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-primary)', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user?.name}
                  </span>
                  <span className={`badge ${getRoleBadgeClass(user?.role)}`} style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', width: 'fit-content' }}>
                    {formatRoleName(user?.role)}
                  </span>
                </div>
              </Link>

              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
                title="Log out"
                style={{ padding: '0.45rem 0.65rem' }}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                <LogIn size={16} />
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <UserPlus size={16} />
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
