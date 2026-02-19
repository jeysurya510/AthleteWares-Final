const express = require('express');
const router = express.Router();

const { getSeoByPath } = require('../../../controllers/public/seoController');

router.get('/', getSeoByPath);

module.exports = router;
