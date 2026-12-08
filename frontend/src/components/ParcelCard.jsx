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

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="parcel-card">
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
              <h3 className="tracking-id">{trackingId}</h3>
            </div>
          </div>

          <div className="badge-group">
            {serviceType === 'express' && (
              <span className="express-tag">EXPRESS</span>
            )}
            <span className="status-pill" style={badgeStyle}>
              {status}
            </span>
          </div>
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-detail">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Service</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Charge</span>
          <span className="detail-value charge-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
