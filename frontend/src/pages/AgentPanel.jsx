export default function AgentPanel() {
  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Agent Delivery Operations Panel</h1>
        <p className="muted-text">
          Restricted workspace for delivery agents to manage parcel status transitions and hub availability.
        </p>
      </div>

      <div className="card">
        <h2>Parcel Status Updates</h2>
        <p className="muted-text">
          Status update workflow placeholder: agents advance parcels sequentially from{' '}
          <code>booked</code> → <code>in-transit</code> → <code>out-for-delivery</code> →{' '}
          <code>delivered</code> and toggle hub operational availability via the API.
        </p>
      </div>
    </section>
  );
}
