const SeoSettings = require('../../models/SeoSettings');

// GET SEO SETTINGS
exports.getSeoSettings = async (req, res, next) => {
  try {
    let seo = await SeoSettings.findOne();
    if (!seo) seo = await SeoSettings.create({});
    res.json({ success: true, data: seo });
  } catch (err) {
    next(err);
  }
};

// UPDATE GLOBAL SEO
exports.updateGlobalSeo = async (req, res, next) => {
  try {
    const seo = await SeoSettings.findOneAndUpdate(
      {},
      { global: req.body },
      { new: true, upsert: true }
    );
    res.json({ success: true, data: seo });
  } catch (err) {
    next(err);
  }
};

// UPDATE PAGE SEO
exports.updatePageSeo = async (req, res, next) => {
  try {
    const { pagePath } = req.params;

    const seo = await SeoSettings.findOneAndUpdate(
      { 'pages.pagePath': pagePath },
      { $set: { 'pages.$': req.body } },
      { new: true }
    );

    if (!seo) {
      await SeoSettings.findOneAndUpdate(
        {},
        { $push: { pages: { ...req.body, pagePath } } },
        { upsert: true }
      );
    }

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
