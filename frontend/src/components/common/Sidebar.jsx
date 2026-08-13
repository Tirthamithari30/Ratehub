import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard,
  Store,
  Users,
  PlusCircle,
  UserPlus,
  User,
  LogOut,
  Star,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { getRoleBadgeClass, formatRoleName } from '../../utils/formatters';

export const Sidebar = ({ onAddStoreClick, onAddUserClick }) => {
  const { user, logout, isAdmin, isOwner } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside style={{
      width: '260px',
      backgroundColor: 'var(--bg-surface)',
      borderRight: '1px solid var(--border-subtle)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      minHeight: '100vh',
    }}>
      {/* Brand Header */}
      <div style={{
        padding: '1.25rem 1.5rem',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.625rem',
      }}>
        <div style={{
          width: '34px',
          height: '34px',
          borderRadius: '8px',
          backgroundColor: 'var(--primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 6px rgba(79, 70, 229, 0.3)',
        }}>
          <Star size={18} color="#FFFFFF" fill="#FFFFFF" />
        </div>
        <div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
            Rate<span style={{ color: 'var(--primary)' }}>Hub</span>
          </div>
          <div style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            {isAdmin ? 'Admin Console' : 'Store Owner Portal'}
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <div style={{ padding: '1.25rem 0.875rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        {isAdmin && (
          <>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--slate-400)', textTransform: 'uppercase', padding: '0.5rem 0.75rem', letterSpacing: '0.05em' }}>
              Management
            </div>

            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `btn ${isActive ? 'btn-primary' : 'btn-ghost'}`
              }
              style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.875rem', padding: '0.6rem 0.875rem' }}
            >
              <LayoutDashboard size={18} />
              Dashboard
            </NavLink>

            <NavLink
              to="/admin/stores"
              className={({ isActive }) =>
                `btn ${isActive ? 'btn-primary' : 'btn-ghost'}`
              }
              style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.875rem', padding: '0.6rem 0.875rem' }}
            >
              <Store size={18} />
              Stores
            </NavLink>

            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                `btn ${isActive ? 'btn-primary' : 'btn-ghost'}`
              }
              style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.875rem', padding: '0.6rem 0.875rem' }}
            >
              <Users size={18} />
              Users
            </NavLink>

            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--slate-400)', textTransform: 'uppercase', padding: '0.75rem 0.75rem 0.25rem', letterSpacing: '0.05em' }}>
              Quick Actions
            </div>

            {onAddStoreClick ? (
              <button
                onClick={onAddStoreClick}
                className="btn btn-ghost"
                style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.875rem', padding: '0.6rem 0.875rem' }}
              >
                <PlusCircle size={18} color="var(--primary)" />
                Add Store
              </button>
            ) : (
              <NavLink
                to="/admin/stores?action=add"
                className="btn btn-ghost"
                style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.875rem', padding: '0.6rem 0.875rem' }}
              >
                <PlusCircle size={18} color="var(--primary)" />
                Add Store
              </NavLink>
            )}

            {onAddUserClick ? (
              <button
                onClick={onAddUserClick}
                className="btn btn-ghost"
                style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.875rem', padding: '0.6rem 0.875rem' }}
              >
                <UserPlus size={18} color="var(--emerald-600)" />
                Add User
              </button>
            ) : (
              <NavLink
                to="/admin/users?action=add"
                className="btn btn-ghost"
                style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.875rem', padding: '0.6rem 0.875rem' }}
              >
                <UserPlus size={18} color="var(--emerald-600)" />
                Add User
              </NavLink>
            )}
          </>
        )}

        {isOwner && (
          <>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--slate-400)', textTransform: 'uppercase', padding: '0.5rem 0.75rem', letterSpacing: '0.05em' }}>
              Store Overview
            </div>

            <NavLink
              to="/owner/dashboard"
              className={({ isActive }) =>
                `btn ${isActive ? 'btn-primary' : 'btn-ghost'}`
              }
              style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.875rem', padding: '0.6rem 0.875rem' }}
            >
              <LayoutDashboard size={18} />
              Store Analytics
            </NavLink>
          </>
        )}

        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <NavLink
            to="/stores"
            className="btn btn-ghost"
            style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.875rem', padding: '0.6rem 0.875rem', color: 'var(--text-secondary)' }}
          >
            <ExternalLink size={18} />
            Public Store View
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `btn ${isActive ? 'btn-secondary' : 'btn-ghost'}`
            }
            style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.875rem', padding: '0.6rem 0.875rem' }}
          >
            <User size={18} />
            My Profile
          </NavLink>

          <button
            onClick={handleLogout}
            className="btn btn-ghost"
            style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.875rem', padding: '0.6rem 0.875rem', color: 'var(--rose-600)' }}
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </div>

      {/* User Footer Card */}
      <div style={{
        padding: '1rem 1.25rem',
        borderTop: '1px solid var(--border-subtle)',
        backgroundColor: 'var(--slate-50)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
      }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          backgroundColor: 'var(--primary-100)',
          color: 'var(--primary-700)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: '0.9rem',
          flexShrink: 0,
        }}>
          {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </div>
        <div style={{ overflow: 'hidden' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.name}
          </div>
          <span className={`badge ${getRoleBadgeClass(user?.role)}`} style={{ fontSize: '0.65rem', padding: '0.1rem 0.35rem' }}>
            {formatRoleName(user?.role)}
          </span>
        </div>
      </div>
    </aside>
  );
};
