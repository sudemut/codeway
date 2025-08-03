const express = require('express');
const configController = require('../controllers/configController');
const { verifyFirebaseToken, verifyApiToken } = require('../middlewares/auth');
const { validateConfig, validateConfigUpdate, validateCountryOverride, validateBulkConfig, validateImportConfig } = require('../middlewares/validation');

const router = express.Router();

// Mobile clients için config data - API token ile
router.get('/public', verifyApiToken, configController.getConfig);

// Admin panel için tüm config data - Firebase token ile
router.get('/admin', verifyFirebaseToken, configController.getAdminConfig);

// Export all configs as JSON - Firebase token ile (BEFORE parameterized routes)
router.get('/export', verifyFirebaseToken, configController.exportConfigs);

// Import configs from JSON - Firebase token ile (BEFORE parameterized routes)
router.post('/import', verifyFirebaseToken, validateImportConfig, configController.importConfigs);

// Config parametresi ekle - Firebase token ile
router.post('/', verifyFirebaseToken, validateConfig, configController.createConfig);

// Bulk config operations - Firebase token ile
router.post('/bulk', verifyFirebaseToken, validateBulkConfig, configController.bulkCreateConfig);

// Config parametresi güncelle - Firebase token ile
router.put('/:key', verifyFirebaseToken, validateConfigUpdate, configController.updateConfig);

// Config parametresi sil - Firebase token ile
router.delete('/:key', verifyFirebaseToken, configController.deleteConfig);

// Config parametresi detayı - Firebase token ile
router.get('/:key', verifyFirebaseToken, configController.getConfigByKey);

// Config key exists kontrolü - Firebase token ile
router.get('/:key/exists', verifyFirebaseToken, configController.checkConfigKeyExists);

// Config conflict check - Firebase token ile
router.get('/:key/conflict-check', verifyFirebaseToken, configController.checkConfigConflict);

// Config revision geçmişi - Firebase token ile
router.get('/:key/revisions', verifyFirebaseToken, configController.getConfigRevisions);

// Belirli versiyona geri al - Firebase token ile
router.post('/:key/revert', verifyFirebaseToken, configController.revertToVersion);

// Bonus: Country override ekle/güncelle - Firebase token ile
router.put('/:key/country/:country', verifyFirebaseToken, validateCountryOverride, configController.updateCountryOverride);

// Bonus: Country override sil - Firebase token ile
router.delete('/:key/country/:country', verifyFirebaseToken, configController.deleteCountryOverride);

// Debug: Revision durumu kontrol et - Firebase token ile
router.get('/:key/debug-revisions', verifyFirebaseToken, configController.debugRevisions);

module.exports = router;