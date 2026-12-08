import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [error, setError] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function fetchHubs() {
      setHubsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/hubs`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Failed to load hubs');
        }
        const hubList = data.hubs || [];
        if (!ignore) {
          setHubs(hubList);
          const firstOperational = hubList.find((h) => h.isOperational) || hubList[0];
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load hubs.');
        }
      } finally {
        if (!ignore) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      ignore = true;
    };
  }, []);

  // Derived during render from controlled state values (never stored in separate state)
  const numericWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(numericWeight) && numericWeight > 0;
  const baseCharge = isValidWeight ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = isValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');

    if (!originHubId) {
      setError('Please select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Destination city is required.');
      return;
    }
    if (!isValidWeight || numericWeight < 0.1 || numericWeight > 30) {
      setError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Unable to book parcel.');
        return;
      }

      const trackingId = data.parcel?.trackingId || data.trackingId;
      setBookedTrackingId(trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch {
      setError('Network error while booking parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="hero-banner">
        <div className="hero-banner-content">
          <span className="hero-eyebrow">New Shipment</span>
          <h1>Book a Parcel</h1>
          <p>
            Select an operational dispatch hub, choose your delivery speed, and get an instant tariff calculation.
          </p>
        </div>
        <div className="hero-banner-actions">
          <Link to="/my-parcels" className="btn btn-light btn-sm">
            View My Parcels
          </Link>
        </div>
      </div>

      <div className="book-grid">
        <div className="card">
          {error && <div className="alert alert-error">{error}</div>}
          {bookedTrackingId && (
            <div className="alert alert-success">
              Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="originHub">Origin Hub</label>
              <select
                id="originHub"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading}
                required
              >
                {hubsLoading ? (
                  <option value="">Loading hubs...</option>
                ) : hubs.length === 0 ? (
                  <option value="">No hubs available</option>
                ) : (
                  hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} ({hub.city}){hub.isOperational ? '' : ' [Inactive]'}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="destinationCity">Destination City</label>
              <input
                id="destinationCity"
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Surat"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="weightKg">Weight (kg)</label>
                <input
                  id="weightKg"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="30"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="serviceType">Service Type</label>
                <select
                  id="serviceType"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                >
                  <option value="standard">Standard (1.0x)</option>
                  <option value="express">Express (1.5x)</option>
                </select>
              </div>
            </div>

            <div className="estimate-banner">
              <span>Estimated charge:</span>
              <strong>₹{estimatedCharge}</strong>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting || hubsLoading}
            >
              {submitting ? 'Booking Parcel...' : 'Confirm Booking'}
            </button>
          </form>
        </div>

        <aside className="card book-side-card">
          <div className="showcase-image-wrap">
            <img
              src="/images/hero-courier.jpg"
              alt="SwiftParcel pickup and express delivery"
              className="showcase-image"
            />
          </div>

          <div className="pricing-guide">
            <h3>Tariff &amp; Dispatch Rules</h3>
            <ul className="pricing-list">
              <li>Base fee: <strong>₹50</strong> + <strong>₹20 per kg</strong> (0.1 kg – 30 kg).</li>
              <li><strong>Express</strong> priority delivery applies a <strong>1.5×</strong> multiplier, rounded to the nearest rupee.</li>
              <li>Final charge and unique <code>SP...</code> tracking ID are verified on the server upon confirmation.</li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
