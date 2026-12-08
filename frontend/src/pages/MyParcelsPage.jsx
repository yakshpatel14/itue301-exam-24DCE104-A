import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

const INITIAL_SAMPLE_PARCELS = [
  {
    _id: '1',
    trackingId: 'SP104921',
    destinationCity: 'Surat',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
  {
    _id: '2',
    trackingId: 'SP104810',
    destinationCity: 'Vadodara',
    weightKg: 3.5,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 120,
  },
  {
    _id: '3',
    trackingId: 'SP104702',
    destinationCity: 'Rajkot',
    weightKg: 1.5,
    serviceType: 'express',
    status: 'delivered',
    charge: 120,
  },
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(INITIAL_SAMPLE_PARCELS);

  const handleCancel = (trackingId) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: 'cancelled' }
          : parcel
      )
    );
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>My Parcels</h1>
        <p className="muted-text">
          Track active deliveries and cancel bookings before dispatch.
        </p>
      </div>

      {parcels.length === 0 ? (
        <div className="card empty-state">
          <p>You have not booked any parcels yet.</p>
        </div>
      ) : (
        <div className="parcels-grid">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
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
