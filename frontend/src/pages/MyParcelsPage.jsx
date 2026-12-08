import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function loadParcels() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error('Request failed');
        }

        const data = await response.json();
        if (!ignore) {
          setParcels(data.parcels || []);
        }
      } catch {
        if (!ignore) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadParcels();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((parcel) => parcel.trackingId === trackingId);
    if (!target) return;

    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Failed to cancel parcel.');
        return;
      }

      const updatedParcel = data.parcel;
      setParcels((prev) =>
        prev.map((parcel) =>
          parcel._id === updatedParcel._id ? updatedParcel : parcel
        )
      );
    } catch {
      setError('Unable to cancel parcel right now. Please try again.');
    }
  };

  // Client-side filtering derived at render time; full array stays in state
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const activeCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <section className="page-container">
      <div className="hero-banner">
        <div className="hero-banner-content">
          <span className="hero-eyebrow">Customer Shipments</span>
          <h1>My Parcels</h1>
          <p>
            Track active deliveries across every milestone and cancel bookings before dispatch.
          </p>
        </div>
        <div className="hero-banner-actions">
          <div className="hero-metrics">
            <div className="hero-metric-chip">
              <span>Total</span>
              <strong>{parcels.length}</strong>
            </div>
            <div className="hero-metric-chip">
              <span>Active</span>
              <strong>{activeCount}</strong>
            </div>
            <div className="hero-metric-chip">
              <span>Delivered</span>
              <strong>{deliveredCount}</strong>
            </div>
          </div>
          <Link to="/book" className="btn btn-light">
            + Book New Parcel
          </Link>
        </div>
      </div>

      <div className="toolbar">
        <div className="muted-text" style={{ fontWeight: 600 }}>
          Showing {filteredParcels.length} of {parcels.length} parcel{parcels.length === 1 ? '' : 's'}
        </div>

        <div className="filter-control">
          <label htmlFor="statusFilter">Filter by status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="card empty-state">
          <p>Loading your parcels...</p>
        </div>
      )}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card empty-state">
          <img
            src="/images/parcel-box.svg"
            alt="No parcels"
            className="empty-illustration"
          />
          <p>
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : `No parcels match the "${statusFilter}" status filter.`}
          </p>
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
