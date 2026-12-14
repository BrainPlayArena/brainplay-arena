/* BrainPlay Arena - advertising configuration (shared by ALL games).
 * Everything is OFF by default. No ad provider is installed and no third-party
 * script is loaded. Nothing here contains credentials.
 *
 * To enable real ads later (only after a provider has approved the site):
 *   1. Add the provider's official script on the game pages AFTER ad-adapter.js,
 *      together with a small provider file that calls BPAAds.registerProvider(...)
 *      (see the PROVIDER INTEGRATION POINT in ad-adapter.js).
 *   2. Set enabled: true and provider: "<the name you registered>".
 *   3. Connect consentGranted to a real consent notice where the law requires it
 *      (call BPAAds.setConsent(true) only after the visitor agrees).
 *   4. Update the Privacy Policy before going live.
 */
window.BPA_ADS_CONFIG = {
  enabled: false,
  provider: null,
  consentRequired: true,
  consentGranted: false,
  banner: { enabled: true },
  rewarded: { enabled: true, maxWaitMs: 120000 },
  interstitial: { enabled: true, skipFirstGame: true, minGamesBetween: 3, minSecondsBetween: 180, maxWaitMs: 60000 }
};
