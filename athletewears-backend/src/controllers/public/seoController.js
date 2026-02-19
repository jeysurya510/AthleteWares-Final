const SeoSettings = require('../../models/SeoSettings');

exports.getSeoByPath = async (req, res, next) => {
  try {
    const path = req.query.path || '/';
    const seo = await SeoSettings.findOne();

    const pageSeo = seo?.pages?.find(p => p.pagePath === path);

    res.json({
      success: true,
      data: pageSeo || seo?.global || {}
    });
  } catch (err) {
    next(err);
  }
};
