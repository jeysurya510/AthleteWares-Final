const mongoose = require('mongoose');

const pageSeoSchema = new mongoose.Schema({
  pagePath: String,          // /, /products, /men/tshirt
  title: String,
  description: String,
  keywords: [String],
  canonicalUrl: String,
  robots: String,
  ogImage: String
});

const seoSettingsSchema = new mongoose.Schema(
  {
    global: {
      siteName: String,
      titleSuffix: String,
      defaultDescription: String,
      defaultKeywords: [String],
      favicon: String,
      ogImage: String
    },
    pages: [pageSeoSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('SeoSettings', seoSettingsSchema);
