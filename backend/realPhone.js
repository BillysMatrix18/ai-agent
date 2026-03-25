// Real iPhone controller stub - uses WebDriverAgent/Appium
// Replace this with actual WDA/Appium calls when connecting a real device.
//
// To use real iPhone control:
// 1. Install WebDriverAgent on your iPhone
// 2. Start WDA: xcodebuild test -project WebDriverAgent.xcodeproj ...
// 3. Set WDA_HOST and WDA_PORT in .env
// 4. Set PHONE_MODE=real in .env
// 5. Implement the methods below with actual HTTP calls to WDA

const config = require('./config');

class RealPhoneController {
  constructor() {
    this.baseUrl = `http://${config.wdaHost}:${config.wdaPort}`;
    console.log(`[RealPhone] Configured for WDA at ${this.baseUrl}`);
    console.log('[RealPhone] NOTE: This is a stub. Implement WDA/Appium calls for real control.');
  }

  async getState() {
    // TODO: Replace with actual WDA session/source call
    // Example: GET ${this.baseUrl}/status
    // Example: GET ${this.baseUrl}/source (to get UI element tree)
    //
    // Real implementation would:
    // 1. GET /status to check device connection
    // 2. GET /source to get the full UI element hierarchy
    // 3. Parse the XML/JSON response into our state format
    // 4. Take a screenshot via GET /screenshot
    throw new Error(
      'Real phone controller not implemented. ' +
      'Set PHONE_MODE=mock in .env or implement WDA integration.'
    );
  }

  async executeAction(action) {
    // TODO: Replace with actual WDA calls
    // Examples:
    //   tap:       POST /session/{id}/wda/tap  { x, y }
    //   swipe:     POST /session/{id}/wda/dragfromtoforduration { fromX, fromY, toX, toY, duration }
    //   type_text: POST /session/{id}/wda/keys { value: [...chars] }
    //   open_app:  POST /session/{id}/wda/apps/launch { bundleId }
    //
    // Real implementation pattern:
    //
    // const response = await fetch(`${this.baseUrl}/session/${sessionId}/wda/tap`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ x: action.x, y: action.y }),
    // });
    // return { success: response.ok, message: await response.text() };

    throw new Error(
      'Real phone controller not implemented. ' +
      'Set PHONE_MODE=mock in .env or implement WDA integration.'
    );
  }

  async getScreenshot() {
    // TODO: Replace with actual WDA screenshot call
    // GET ${this.baseUrl}/screenshot returns base64 PNG
    //
    // const response = await fetch(`${this.baseUrl}/screenshot`);
    // const data = await response.json();
    // return { type: 'image', data: data.value }; // base64 PNG
    throw new Error('Real screenshot not implemented.');
  }
}

module.exports = RealPhoneController;
