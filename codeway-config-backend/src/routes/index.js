const express = require('express');
const configRoutes = require('./config');
const authRoutes = require('./auth');
const projectRoutes = require('./projects');

const router = express.Router();

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    message: 'Codeway Configuration API',
    version: '1.0.0',
    endpoints: {
      // Config endpoints
      public_config: '/api/config/public',
      admin_config: '/api/config/admin',
      create_config: '/api/config',
      bulk_create_config: '/api/config/bulk',
      update_config: '/api/config/:key',
      delete_config: '/api/config/:key',
      get_config_by_key: '/api/config/:key',
      conflict_check: '/api/config/:key/conflict-check',
      country_override: '/api/config/:key/country/:country',
      delete_country_override: '/api/config/:key/country/:country',
      
      // Project endpoints
      get_projects: '/api/projects',
      create_project: '/api/projects',
      get_project: '/api/projects/:projectId',
      update_project: '/api/projects/:projectId',
      delete_project: '/api/projects/:projectId',
      project_stats: '/api/projects/:projectId/stats',
      
      // Auth endpoints
      auth: '/api/auth',
      health: '/health'
    }
  });
});

// Mount config routes
router.use('/config', configRoutes);

// Mount auth routes
router.use('/auth', authRoutes);

// Mount project routes
router.use('/projects', projectRoutes);

module.exports = router;