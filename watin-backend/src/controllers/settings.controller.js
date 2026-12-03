const StoreSettings = require('../models/StoreSettings');
const catchAsync = require('../utils/catchAsync');

const DEFAULTS = {
  storeName: { ar: 'وتين ستور', en: 'Watin Store' },
  logo: null,
  currency: 'ILS',
  contact: {},
};

// PUBLIC: only fields that are safe to show to visitors.
// (Payment accounts/instructions are exposed later, at checkout - Sprint 3.)
exports.getPublic = catchAsync(async (req, res) => {
  const s = await StoreSettings.findOne({ singleton: 'main' }).lean();
  const settings = s
    ? {
        storeName: s.storeName || DEFAULTS.storeName,
        logo: s.logo?.url ? { url: s.logo.url } : null,
        currency: s.currency || DEFAULTS.currency,
        contact: s.contact || {},
      }
    : DEFAULTS;
  res.json({ success: true, settings });
});
