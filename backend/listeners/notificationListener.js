const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async (payload) => {
  const { trackingId, destinationCity, customerEmail } = payload || {};

  try {
    console.log(
      `[NOTIFY] start | ${new Date().toISOString()} | trackingId=${trackingId} | destination=${destinationCity} | email=${customerEmail}`
    );

    // Simulate SMS notification dispatch taking 2 seconds
    await delay(2000);

    console.log(
      `[NOTIFY] done  | ${new Date().toISOString()} | trackingId=${trackingId} | SMS sent for ${destinationCity} (${customerEmail})`
    );
  } catch (err) {
    console.error(
      `[NOTIFY] error | ${new Date().toISOString()} | trackingId=${trackingId} | ${err.message}`
    );
  }
});

parcelEvents.on('error', (err) => {
  console.error(`[NOTIFY] emitter error | ${new Date().toISOString()} | ${err.message}`);
});
