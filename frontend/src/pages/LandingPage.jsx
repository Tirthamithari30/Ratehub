import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { dashboardService } from '../services/dashboardService';
import { RatingStars } from '../components/common/RatingStars';
import { Skeleton } from '../components/common/Skeleton';
import {
  Star,
  Store,
  Users,
  Award,
  ShieldCheck,
  Search,
  ArrowRight,
  TrendingUp,
  MapPin,
  CheckCircle2,
} from 'lucide-react';

export const LandingPage = () => {
  const { isAuthenticated, user, isAdmin, isOwner } = useAuth();
  const [stats, setStats] = useState({
    totalStores: 0,
    activeUsers: 0,
    totalRatings: 0,
    featuredStores: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getPublicStats();
      if (res.success && res.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.warn('Failed to load dynamic stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const getDashboardLink = () => {
    if (isAdmin) return '/admin';
    if (isOwner) return '/owner/dashboard';
    return '/stores';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* 1. HERO SECTION */}
      <section style={{
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
        padding: '5rem 1.5rem 6rem',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ maxWidth: '840px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Subtle badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.35rem 0.875rem',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--blue-50)',
            border: '1px solid var(--blue-200)',
            color: 'var(--blue-700)',
            fontSize: '0.8rem',
            fontWeight: 700,
            marginBottom: '1.75rem',
          }}>
            <Star size={14} fill="var(--color-primary-accent)" color="var(--color-primary-accent)" />
            <span>AUTHENTIC RATINGS & DISCOVERY PLATFORM</span>
          </div>

          {/* Main Title */}
          <h1 style={{
            fontSize: 'clamp(2.5rem, 5vw, 3.75rem)',
            fontWeight: 800,
            color: 'var(--text-primary)',
            lineHeight: 1.15,
            marginBottom: '1.5rem',
            letterSpacing: '-0.03em',
          }}>
            Rate the Places That Matter.
          </h1>

          {/* Subtitle */}
          <p style={{
            fontSize: '1.2rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            maxWidth: '680px',
            marginBottom: '2.5rem',
          }}>
            Discover registered stores in your area and share your authentic experiences through trusted 1–5 star ratings. RateHub bridges customers and business owners with transparent insights.
          </p>

          {/* Hero CTAs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/stores" className="btn btn-primary btn-lg">
              <Store size={20} />
              Explore Stores
            </Link>

            {isAuthenticated ? (
              <Link to={getDashboardLink()} className="btn btn-secondary btn-lg">
                Go to Dashboard
                <ArrowRight size={18} />
              </Link>
            ) : (
              <Link to="/login" className="btn btn-secondary btn-lg">
                Sign In to Rate
                <ArrowRight size={18} />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 2. DYNAMIC STATS SECTION (Deep Navy #0F172A) */}
      <section style={{
        padding: '3rem 1.5rem',
        backgroundColor: 'var(--color-primary-navy)',
        color: '#FFFFFF',
      }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '2rem',
            textAlign: 'center',
          }}>
            {/* Stat 1 */}
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ color: 'var(--color-secondary-accent)', marginBottom: '0.5rem' }}>
                <Store size={32} />
              </div>
              <div style={{ fontSize: '2.75rem', fontWeight: 800, fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>
                {loading ? <Skeleton width="80px" height="40px" style={{ margin: '0 auto', background: '#334155' }} /> : stats.totalStores}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--slate-400)', fontWeight: 600, marginTop: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Registered Stores
              </div>
            </div>

            {/* Stat 2 */}
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ color: 'var(--color-success-green)', marginBottom: '0.5rem' }}>
                <Users size={32} />
              </div>
              <div style={{ fontSize: '2.75rem', fontWeight: 800, fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>
                {loading ? <Skeleton width="80px" height="40px" style={{ margin: '0 auto', background: '#334155' }} /> : stats.activeUsers}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--slate-400)', fontWeight: 600, marginTop: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Active Reviewers
              </div>
            </div>

            {/* Stat 3 */}
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ color: 'var(--color-warning-amber)', marginBottom: '0.5rem' }}>
                <Award size={32} />
              </div>
              <div style={{ fontSize: '2.75rem', fontWeight: 800, fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>
                {loading ? <Skeleton width="80px" height="40px" style={{ margin: '0 auto', background: '#334155' }} /> : stats.totalRatings}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--slate-400)', fontWeight: 600, marginTop: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Ratings Submitted
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURES SECTION */}
      <section style={{
        padding: '5rem 1.5rem',
        maxWidth: '1240px',
        margin: '0 auto',
        width: '100%',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-primary-accent)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
            Built For Trust & Clarity
          </div>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Everything You Need in a Rating Platform
          </h2>
        </div>

        <div className="grid-4">
          {/* Feature 1 */}
          <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--amber-50)',
              color: 'var(--amber-600)',
              border: '1px solid #FEF3C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Star size={22} fill="var(--color-warning-amber)" />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Trusted Ratings</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              A strict one-rating-per-user policy enforced at the database level prevents artificial inflation and duplicate spam.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--blue-50)',
              color: 'var(--color-primary-accent)',
              border: '1px solid var(--blue-100)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Search size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Discover Stores</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Effortlessly search and filter stores by business name, address, or overall rating with fast responsive pagination.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--emerald-50)',
              color: 'var(--color-success-green)',
              border: '1px solid var(--emerald-100)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <CheckCircle2 size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Simple Reviews</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Rate on an intuitive 1–5 star scale with live hover previews, and easily modify your rating whenever your experience evolves.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--slate-100)',
              color: 'var(--color-primary-navy)',
              border: '1px solid var(--slate-200)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <ShieldCheck size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Role-Based Access</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Tailored workspaces for System Administrators, Store Owners, and Normal Users protected by JWT authentication.
            </p>
          </div>
        </div>
      </section>

      {/* 4. FEATURED STORES SHOWCASE */}
      {stats.featuredStores && stats.featuredStores.length > 0 && (
        <section style={{
          backgroundColor: 'var(--slate-50)',
          borderTop: '1px solid var(--border-subtle)',
          padding: '5rem 1.5rem',
        }}>
          <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.875rem', fontWeight: 800 }}>Top Rated Community Favorites</h2>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                  Explore highly rated venues recommended by customers.
                </p>
              </div>

              <Link to="/stores" className="btn btn-secondary">
                View All Stores
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid-3">
              {stats.featuredStores.map((store) => (
                <div key={store.id} className="card card-hover" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span className="badge badge-rating" style={{ fontSize: '0.85rem', padding: '0.25rem 0.6rem' }}>
                        ★ {store.averageRating.toFixed(1)}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {store.totalRatings} {store.totalRatings === 1 ? 'rating' : 'ratings'}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                      {store.name}
                    </h3>

                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem', fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                      <MapPin size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>{store.address}</span>
                    </div>
                  </div>

                  <Link to={`/stores/${store.id}`} className="btn btn-outline btn-sm" style={{ width: '100%' }}>
                    View Store & Ratings
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. CALL TO ACTION (Deep Navy #0F172A Background) */}
      <section style={{
        padding: '5rem 1.5rem',
        maxWidth: '1000px',
        margin: '0 auto',
        textAlign: 'center',
      }}>
        <div className="card" style={{
          padding: '3.5rem 2rem',
          backgroundColor: 'var(--color-primary-navy)',
          color: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-xl)',
        }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '1rem' }}>
            Ready to Share Your Rating?
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--blue-200)', maxWidth: '560px', margin: '0 auto 2rem', lineHeight: 1.6 }}>
            Join thousands of active reviewers. Discover the best establishments in your community and let your voice be heard.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-lg" style={{ backgroundColor: '#FFFFFF', color: 'var(--color-primary-navy)', fontWeight: 700 }}>
              Create Free Account
            </Link>
            {!isAuthenticated && (
              <Link to="/login" className="btn btn-outline btn-lg" style={{ borderColor: 'rgba(255,255,255,0.4)', color: '#FFFFFF' }}>
                Sign In
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
