import { useState } from 'react';

const SAMPLE_HUBS = [
  { _id: 'hub-anand', name: 'Anand Central Hub', city: 'Anand' },
  { _id: 'hub-amd', name: 'Ahmedabad West Hub', city: 'Ahmedabad' },
  { _id: 'hub-vad', name: 'Vadodara Express Hub', city: 'Vadodara' },
];

export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState(SAMPLE_HUBS[0]._id);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [error, setError] = useState('');

  // Derived during render from controlled state values (never stored in separate state)
  const numericWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(numericWeight) && numericWeight > 0;
  const baseCharge = isValidWeight ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = isValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');

    if (!destinationCity.trim()) {
      setError('Destination city is required.');
      return;
    }
    if (!isValidWeight || numericWeight < 0.1 || numericWeight > 30) {
      setError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    const previewTrackingId = `SP${Date.now().toString().slice(-6)}${Math.floor(
      10 + Math.random() * 90
    )}`;
    setBookedTrackingId(previewTrackingId);
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book a Parcel</h1>
        <p className="muted-text">
          Enter shipment details below to calculate postage and book your parcel.
        </p>
      </div>

      <div className="card form-card">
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
            >
              {SAMPLE_HUBS.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city})
                </option>
              ))}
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

          <button type="submit" className="btn btn-primary btn-full">
            Confirm Booking
          </button>
        </form>
      </div>
    </section>
  );
}
