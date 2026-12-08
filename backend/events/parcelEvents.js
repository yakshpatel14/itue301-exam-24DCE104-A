const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

// Single shared EventEmitter instance for parcel domain events
const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;
