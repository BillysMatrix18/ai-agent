// Phone controller factory - returns mock or real controller based on config

const config = require('./config');
const MockPhoneController = require('./mockPhone');
const RealPhoneController = require('./realPhone');

function createPhoneController() {
  if (config.mode === 'real') {
    console.log('[PhoneController] Using REAL phone controller');
    return new RealPhoneController();
  }
  console.log('[PhoneController] Using MOCK phone controller');
  return new MockPhoneController();
}

module.exports = { createPhoneController };
