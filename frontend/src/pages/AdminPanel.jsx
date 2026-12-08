import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api';

const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8', borderColor: '#93c5fd' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c', borderColor: '#fdba74' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#7e22ce', borderColor: '#d8b4fe' },
  delivered: { backgroundColor: '#dcfce7', color: '#15803d', borderColor: '#86efac' },
  cancelled: { backgroundColor: '#f3f4f6', color: '#4b5563', borderColor: '#d1d5db' },
};

export default function AdminPanel() {
  const [data, setData] = useState({
    stats: {
      totalParcels: 0,
      totalHubs: 0,
      operationalHubs: 0,
      totalUsers: 0,
      totalRevenue: 0,
    },
    parcels: [],
    hubs: [],
    users: [],
  });
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function loadOverview() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/admin/overview`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || 'Unable to load admin overview.');
        }

        if (!ignore) {
          setData({
            stats: result.stats,
            parcels: result.parcels || [],
            hubs: result.hubs || [],
            users: result.users || [],
          });
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load admin overview.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadOverview();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const filteredParcels =
    statusFilter === 'All'
      ? data.parcels
      : data.parcels.filter((p) => p.status === statusFilter);

  return (
    <section className="page-container">
      <div className="hero-banner">
        <div className="hero-banner-content">
          <span className="hero-eyebrow">Administrator Console</span>
          <h1>Admin Overview Panel</h1>
          <p>
            System-wide visibility across all SwiftParcel bookings, regional hubs, and registered accounts.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card empty-state">
          <p>Loading admin overview...</p>
        </div>
      ) : (
        <div className="agent-sections">
          <div className="stats-grid">
            <div className="card stat-card">
              <span className="detail-label">Total Parcels</span>
              <strong className="stat-value">{data.stats.totalParcels}</strong>
            </div>
            <div className="card stat-card">
              <span className="detail-label">Operational Hubs</span>
              <strong className="stat-value">
                {data.stats.operationalHubs} / {data.stats.totalHubs}
              </strong>
            </div>
            <div className="card stat-card">
              <span className="detail-label">Registered Accounts</span>
              <strong className="stat-value">{data.stats.totalUsers}</strong>
            </div>
            <div className="card stat-card">
              <span className="detail-label">Active Revenue</span>
              <strong className="stat-value">₹{data.stats.totalRevenue}</strong>
            </div>
          </div>

          <div className="agent-section">
            <div className="toolbar">
              <div className="section-header">
                <h2>All Parcels ({filteredParcels.length})</h2>
              </div>
              <div className="filter-control">
                <label htmlFor="adminStatusFilter">Filter by status:</label>
                <select
                  id="adminStatusFilter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All</option>
                  <option value="booked">booked</option>
                  <option value="in-transit">in-transit</option>
                  <option value="out-for-delivery">out-for-delivery</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
            </div>

            <div className="card table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tracking ID</th>
                    <th>Customer</th>
                    <th>Origin Hub</th>
                    <th>Destination</th>
                    <th>Weight</th>
                    <th>Service</th>
                    <th>Charge</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredParcels.map((parcel) => (
                    <tr key={parcel._id}>
                      <td><strong>{parcel.trackingId}</strong></td>
                      <td>{parcel.customerId?.name || parcel.customerId?.email || 'N/A'}</td>
                      <td>{parcel.originHubId?.name || 'N/A'}</td>
                      <td>{parcel.destinationCity}</td>
                      <td>{parcel.weightKg} kg</td>
                      <td style={{ textTransform: 'capitalize' }}>{parcel.serviceType}</td>
                      <td>₹{parcel.charge}</td>
                      <td>
                        <span
                          className="status-pill"
                          style={STATUS_COLOR_MAP[parcel.status] || STATUS_COLOR_MAP.cancelled}
                        >
                          {parcel.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredParcels.length === 0 && (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', color: 'var(--muted)' }}>
                        No parcels found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="agent-section">
            <div className="section-header" style={{ marginBottom: '0.75rem' }}>
              <h2>Users &amp; Roles ({data.users.length})</h2>
            </div>
            <div className="card table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((user) => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.phone || '—'}</td>
                      <td>
                        <span className="user-pill" style={{ textTransform: 'uppercase' }}>
                          {user.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
