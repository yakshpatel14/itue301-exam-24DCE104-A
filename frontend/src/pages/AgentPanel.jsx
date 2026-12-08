import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const STATUS_FILTER_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

const STATUS_COLOR_MAP = {
  booked: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderColor: '#93c5fd',
  },
  'in-transit': {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    borderColor: '#fdba74',
  },
  'out-for-delivery': {
    backgroundColor: '#f3e8ff',
    color: '#7e22ce',
    borderColor: '#d8b4fe',
  },
  delivered: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#86efac',
  },
  cancelled: {
    backgroundColor: '#f3f4f6',
    color: '#4b5563',
    borderColor: '#d1d5db',
  },
};

function getNextStatus(currentStatus) {
  const index = FLOW.indexOf(currentStatus);
  if (index === -1 || index >= FLOW.length - 1) {
    return null;
  }
  return FLOW[index + 1];
}

export default function AgentPanel() {
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [busyParcelId, setBusyParcelId] = useState(null);
  const [busyHubId, setBusyHubId] = useState(null);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function loadAgentData() {
      setLoading(true);
      setError('');

      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE_URL}/hubs`),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();

        if (!parcelsRes.ok) {
          throw new Error(parcelsData.message || 'Failed to load parcels.');
        }
        if (!hubsRes.ok) {
          throw new Error(hubsData.message || 'Failed to load hubs.');
        }

        if (!ignore) {
          setParcels(parcelsData.parcels || []);
          setHubs(hubsData.hubs || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load agent operations data.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadAgentData();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (parcel) => {
    const nextStatus = getNextStatus(parcel.status);
    if (!nextStatus) return;

    setError('');
    setActionMessage('');
    setBusyParcelId(parcel._id);

    try {
      const response = await fetch(`${API_BASE_URL}/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Unable to update parcel status.');
        return;
      }

      const updatedParcel = data.parcel;
      setParcels((prev) =>
        prev.map((item) => (item._id === updatedParcel._id ? updatedParcel : item))
      );
      setActionMessage(
        `Parcel ${updatedParcel.trackingId} moved to "${updatedParcel.status}".`
      );
    } catch {
      setError('Network error while updating parcel status.');
    } finally {
      setBusyParcelId(null);
    }
  };

  const handleToggleHub = async (hubId) => {
    setError('');
    setActionMessage('');
    setBusyHubId(hubId);

    try {
      const response = await fetch(`${API_BASE_URL}/hubs/${hubId}`, {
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
        setError(data.message || 'Unable to toggle hub status.');
        return;
      }

      const updatedHub = data.hub;
      setHubs((prev) =>
        prev.map((item) => (item._id === updatedHub._id ? updatedHub : item))
      );
      setActionMessage(
        `${updatedHub.name} is now ${updatedHub.isOperational ? 'operational' : 'inactive'} (hub cache invalidated).`
      );
    } catch {
      setError('Network error while updating hub availability.');
    } finally {
      setBusyHubId(null);
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const activeDeliveriesCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const operationalHubsCount = hubs.filter((h) => h.isOperational).length;

  return (
    <section className="page-container">
      <div className="hero-banner">
        <div className="hero-banner-content">
          <span className="hero-eyebrow">Delivery Agent Workspace</span>
          <h1>Agent Delivery Operations Panel</h1>
          <p>
            Advance parcel delivery statuses sequentially and manage regional hub operational availability.
          </p>
        </div>

        <div className="hero-metrics">
          <div className="hero-metric-chip">
            <span>Total Parcels</span>
            <strong>{parcels.length}</strong>
          </div>
          <div className="hero-metric-chip">
            <span>In Progress</span>
            <strong>{activeDeliveriesCount}</strong>
          </div>
          <div className="hero-metric-chip">
            <span>Delivered</span>
            <strong>{deliveredCount}</strong>
          </div>
          <div className="hero-metric-chip">
            <span>Active Hubs</span>
            <strong>
              {operationalHubsCount}/{hubs.length}
            </strong>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}

      {loading ? (
        <div className="card empty-state">
          <p>Loading parcels and hub availability...</p>
        </div>
      ) : (
        <div className="agent-workspace">
          <div className="agent-section">
            <div className="toolbar">
              <div className="section-header">
                <h2>Parcel Status Updates ({filteredParcels.length})</h2>
                <p className="muted-text">
                  Sequential flow: <code>booked</code> → <code>in-transit</code> →{' '}
                  <code>out-for-delivery</code> → <code>delivered</code>
                </p>
              </div>

              <div className="filter-control">
                <label htmlFor="agentStatusFilter">Filter by status:</label>
                <select
                  id="agentStatusFilter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {STATUS_FILTER_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredParcels.length === 0 ? (
              <div className="card empty-state">
                <img
                  src="/images/parcel-box.svg"
                  alt="No parcels"
                  className="empty-illustration"
                />
                <p>No parcels found for this filter.</p>
              </div>
            ) : (
              <div className="parcels-grid">
                {filteredParcels.map((parcel) => {
                  const badgeStyle =
                    STATUS_COLOR_MAP[parcel.status] || STATUS_COLOR_MAP.cancelled;
                  const nextStatus = getNextStatus(parcel.status);

                  return (
                    <article key={parcel._id} className="parcel-card">
                      <div className="parcel-card-header">
                        <div className="parcel-card-top-row">
                          <div className="tracking-row">
                            <span className="parcel-mini-icon" aria-hidden="true">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                                <path d="m3.3 7 8.7 5 8.7-5" />
                                <path d="M12 22V12" />
                              </svg>
                            </span>
                            <div>
                              <span className="tracking-label">Tracking ID</span>
                              <h3 className="tracking-id">{parcel.trackingId}</h3>
                            </div>
                          </div>

                          <div className="badge-group">
                            {parcel.serviceType === 'express' && (
                              <span className="express-tag">EXPRESS</span>
                            )}
                            <span className="status-pill" style={badgeStyle}>
                              {parcel.status}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="parcel-card-body">
                        <div className="parcel-detail">
                          <span className="detail-label">Customer</span>
                          <span className="detail-value">
                            {parcel.customerId?.name || parcel.customerId?.email || 'N/A'}
                          </span>
                        </div>
                        <div className="parcel-detail">
                          <span className="detail-label">Origin Hub</span>
                          <span className="detail-value">
                            {parcel.originHubId?.name || 'N/A'}
                          </span>
                        </div>
                        <div className="parcel-detail">
                          <span className="detail-label">Destination</span>
                          <span className="detail-value">{parcel.destinationCity}</span>
                        </div>
                        <div className="parcel-detail">
                          <span className="detail-label">Weight / Charge</span>
                          <span className="detail-value charge-value">
                            {parcel.weightKg} kg · ₹{parcel.charge}
                          </span>
                        </div>
                      </div>

                      <div className="parcel-card-footer">
                        {nextStatus ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={busyParcelId === parcel._id}
                            onClick={() => handleAdvanceStatus(parcel)}
                          >
                            {busyParcelId === parcel._id
                              ? 'Updating...'
                              : `Move to ${nextStatus}`}
                          </button>
                        ) : (
                          <span className="muted-text" style={{ fontSize: '0.84rem' }}>
                            {parcel.status === 'delivered'
                              ? 'Delivery completed'
                              : 'Cancelled — no further transitions'}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="agent-hubs-sidebar">
            <div className="section-header">
              <h2>Hub Availability ({hubs.length})</h2>
              <p className="muted-text" style={{ fontSize: '0.86rem' }}>
                Toggle hub operational state via <code>PATCH /api/v1/hubs/:id</code>.
              </p>
            </div>

            {hubs.length === 0 ? (
              <div className="card empty-state">
                <p>No hubs configured.</p>
              </div>
            ) : (
              <div className="hubs-stack">
                {hubs.map((hub) => (
                  <article key={hub._id} className="hub-card">
                    <div className="hub-card-header">
                      <div>
                        <h3 className="tracking-id" style={{ margin: 0, fontFamily: 'inherit' }}>
                          {hub.name}
                        </h3>
                        <span className="muted-text" style={{ fontSize: '0.85rem' }}>
                          {hub.city} · {hub.pincode}
                        </span>
                      </div>

                      <span
                        className={`status-pill ${
                          hub.isOperational ? 'hub-badge-active' : 'hub-badge-inactive'
                        }`}
                      >
                        {hub.isOperational ? 'Operational' : 'Inactive'}
                      </span>
                    </div>

                    <div className="parcel-card-footer" style={{ paddingTop: '0.65rem' }}>
                      <button
                        type="button"
                        className={`btn btn-sm btn-full ${
                          hub.isOperational ? 'btn-outline' : 'btn-primary'
                        }`}
                        disabled={busyHubId === hub._id}
                        onClick={() => handleToggleHub(hub._id)}
                      >
                        {busyHubId === hub._id
                          ? 'Updating...'
                          : hub.isOperational
                            ? 'Mark Inactive'
                            : 'Mark Operational'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
