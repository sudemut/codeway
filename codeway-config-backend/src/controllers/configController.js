const configService = require('../services/configService');

class ConfigController {
  // Mobile clients için config data
  async getConfig(req, res, next) {
    try {
      const country = req.query.country; // Bonus feature için
      const projectId = req.query.projectId || req.headers['x-project-id'];
      const config = await configService.getPublicConfig(country, projectId);
      
      res.json(config);
    } catch (error) {
      next(error);
    }
  }

  // Admin panel için tüm config data
  async getAdminConfig(req, res, next) {
    try {
      const projectId = req.query.projectId || req.headers['x-project-id'];
      const configs = await configService.getAllConfigs(projectId);
      
      res.json({
        success: true,
        data: configs
      });
    } catch (error) {
      next(error);
    }
  }

  // Yeni config parametresi oluştur
  async createConfig(req, res, next) {
    try {
      console.log('🔍 Create Config Request:', {
        body: req.body,
        headers: req.headers,
        user: req.user?.uid
      });
      
      const { key, value, description, projectId } = req.body;
      const userId = req.user.uid;
      const finalProjectId = projectId || req.headers['x-project-id'];

      console.log('📋 Extracted data:', {
        key,
        value,
        description,
        projectId,
        finalProjectId,
        userId
      });

      if (!finalProjectId) {
        console.log('❌ Missing projectId');
        return res.status(400).json({
          error: 'Project ID is required',
          message: 'Please provide projectId in request body or x-project-id header'
        });
      }

      if (!key || !value) {
        console.log('❌ Missing required fields:', { key, value });
        return res.status(400).json({
          error: 'Missing required fields',
          message: 'Key and value are required'
        });
      }

      if (!userId) {
        console.log('❌ Missing user authentication');
        return res.status(401).json({
          error: 'Authentication required',
          message: 'User must be authenticated'
        });
      }

      // Key'in zaten var olup olmadığını kontrol et (aynı project içinde)
      const existingConfig = await configService.getConfigByKey(key, finalProjectId);
      if (existingConfig) {
        return res.status(409).json({
          error: 'Configuration key already exists in this project',
          key: key,
          projectId: finalProjectId,
          existingConfig: {
            id: existingConfig.id,
            value: existingConfig.value,
            description: existingConfig.description,
            version: existingConfig.version,
            updatedAt: existingConfig.updatedAt
          }
        });
      }

      const newConfig = await configService.createConfig({
        key,
        value,
        description,
        projectId: finalProjectId,
        createdBy: userId
      });

      res.status(201).json({
        success: true,
        message: 'Configuration created successfully',
        data: newConfig
      });
    } catch (error) {
      next(error);
    }
  }

  // Config parametresi güncelle
  async updateConfig(req, res, next) {
    try {
      const { key } = req.params;
      const { value, description, version, projectId } = req.body;
      const userId = req.user.uid;
      const finalProjectId = projectId || req.headers['x-project-id'];

      if (!finalProjectId) {
        return res.status(400).json({
          error: 'Project ID is required',
          message: 'Please provide projectId in request body or x-project-id header'
        });
      }

      const updatedConfig = await configService.updateConfig(key, {
        value,
        description,
        version,
        updatedBy: userId
      }, finalProjectId);

      if (!updatedConfig) {
        return res.status(404).json({
          error: 'Configuration not found',
          key: key,
          projectId: finalProjectId
        });
      }

      res.json({
        success: true,
        message: 'Configuration updated successfully',
        data: updatedConfig
      });
    } catch (error) {
      if (error.message === 'CONFLICT') {
        return res.status(409).json({
          error: 'Configuration was modified by another user. Please refresh and try again.',
          key: req.params.key
        });
      }
      next(error);
    }
  }

  // Config key exists kontrolü
  async checkConfigKeyExists(req, res, next) {
    try {
      const { key } = req.params;
      const projectId = req.query.projectId || req.headers['x-project-id'];
      
      const existingConfig = await configService.getConfigByKey(key, projectId);
      
      res.json({
        exists: !!existingConfig,
        config: existingConfig ? {
          id: existingConfig.id,
          key: existingConfig.key,
          value: existingConfig.value,
          description: existingConfig.description,
          version: existingConfig.version,
          projectId: existingConfig.projectId,
          updatedAt: existingConfig.updatedAt
        } : null
      });
    } catch (error) {
      next(error);
    }
  }

  // Config parametresi sil
  async deleteConfig(req, res, next) {
    try {
      const { key } = req.params;
      const userId = req.user.uid;
      const projectId = req.query.projectId || req.headers['x-project-id'];

      if (!projectId) {
        return res.status(400).json({
          error: 'Project ID is required',
          message: 'Please provide projectId in query parameters or x-project-id header'
        });
      }

      console.log('🗑️ Delete request received:', { key, userId, projectId });

      const deleted = await configService.deleteConfig(key, userId, projectId);

      console.log('🗑️ Delete result:', deleted);

      if (!deleted) {
        console.log('❌ Configuration not found for deletion');
        return res.status(404).json({
          error: 'Configuration not found',
          key: key,
          projectId: projectId
        });
      }

      console.log('✅ Configuration deleted successfully');
      res.json({
        success: true,
        message: 'Configuration deleted successfully',
        key: key,
        projectId: projectId
      });
    } catch (error) {
      console.error('❌ Delete controller error:', error.message);
      next(error);
    }
  }

  // Tek bir config parametresi getir
  async getConfigByKey(req, res, next) {
    try {
      const { key } = req.params;
      const projectId = req.query.projectId || req.headers['x-project-id'];
      const config = await configService.getConfigByKey(key, projectId);

      if (!config) {
        return res.status(404).json({
          error: 'Configuration not found',
          key: key,
          projectId: projectId
        });
      }

      res.json({
        success: true,
        data: config
      });
    } catch (error) {
      next(error);
    }
  }

  // Bonus: Country override ekle/güncelle
  async updateCountryOverride(req, res, next) {
    try {
      const { key, country } = req.params;
      const { value } = req.body;
      const userId = req.user.uid;
      const projectId = req.query.projectId || req.headers['x-project-id'];

      if (!projectId) {
        return res.status(400).json({
          error: 'Project ID is required',
          message: 'Please provide projectId in query parameters or x-project-id header'
        });
      }

      const updated = await configService.updateCountryOverride(key, country, value, userId, projectId);

      if (!updated) {
        return res.status(404).json({
          error: 'Configuration not found',
          key: key,
          projectId: projectId
        });
      }

      res.json({
        success: true,
        message: `Country override for ${country} updated successfully`,
        data: {
          key,
          country,
          value,
          projectId: projectId
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Bulk config operations
  async bulkCreateConfig(req, res, next) {
    try {
      const { configs, projectId } = req.body;
      const userId = req.user.uid;
      const finalProjectId = projectId || req.headers['x-project-id'];

      if (!finalProjectId) {
        return res.status(400).json({
          error: 'Project ID is required',
          message: 'Please provide projectId in request body or x-project-id header'
        });
      }

      const results = await configService.bulkCreateConfig(configs, userId, finalProjectId);

      res.status(201).json({
        success: true,
        message: 'Bulk configuration created successfully',
        data: results
      });
    } catch (error) {
      next(error);
    }
  }

  // Config conflict check
  async checkConfigConflict(req, res, next) {
    try {
      const { key } = req.params;
      const { version } = req.query;
      const projectId = req.query.projectId || req.headers['x-project-id'];

      const conflict = await configService.checkConfigConflict(key, parseInt(version), projectId);

      res.json({
        success: true,
        data: {
          hasConflict: conflict,
          key: key,
          projectId: projectId,
          currentVersion: conflict ? conflict.version : null
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Config revision geçmişini getir
  async getConfigRevisions(req, res, next) {
    try {
      const { key } = req.params;
      const projectId = req.query.projectId || req.headers['x-project-id'];

      const revisions = await configService.getConfigRevisions(key, projectId);

      // Check if revisions is empty due to missing index
      if (revisions.length === 0) {
        return res.json({
          success: true,
          data: {
            key: key,
            projectId: projectId,
            revisions: [],
            message: "No revisions found. This might be due to missing Firestore index. Check server logs for details."
          }
        });
      }

      res.json({
        success: true,
        data: {
          key: key,
          projectId: projectId,
          revisions: revisions
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Belirli bir versiyona geri al
  async revertToVersion(req, res, next) {
    try {
      const { key } = req.params;
      const { version, projectId } = req.body;
      const userId = req.user.uid;
      const finalProjectId = projectId || req.headers['x-project-id'];

      if (!finalProjectId) {
        return res.status(400).json({
          error: 'Project ID is required',
          message: 'Please provide projectId in request body or x-project-id header'
        });
      }

      const revertedConfig = await configService.revertToVersion(key, parseInt(version), userId, finalProjectId);

      res.json({
        success: true,
        message: `Configuration reverted to version ${version} successfully`,
        data: revertedConfig
      });
    } catch (error) {
      next(error);
    }
  }

  // Bonus: Country override sil
  async deleteCountryOverride(req, res, next) {
    try {
      const { key, country } = req.params;
      const userId = req.user.uid;
      const projectId = req.query.projectId || req.headers['x-project-id'];

      if (!projectId) {
        return res.status(400).json({
          error: 'Project ID is required',
          message: 'Please provide projectId in query parameters or x-project-id header'
        });
      }

      const deleted = await configService.deleteCountryOverride(key, country, userId, projectId);

      if (!deleted) {
        return res.status(404).json({
          error: 'Configuration or country override not found',
          key: key,
          country: country,
          projectId: projectId
        });
      }

      res.json({
        success: true,
        message: `Country override for ${country} deleted successfully`,
        data: {
          key,
          country,
          projectId: projectId
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Debug: Revision durumu kontrol et
  async debugRevisions(req, res, next) {
    try {
      const { key } = req.params;
      const projectId = req.query.projectId || req.headers['x-project-id'];

      // Mevcut config'i al
      const config = await configService.getConfigByKey(key, projectId);
      
      // Revision'ları al
      const revisions = await configService.getConfigRevisions(key, projectId);

      res.json({
        success: true,
        data: {
          config: config,
          revisions: revisions,
          revisionCount: revisions.length,
          configVersion: config ? config.version : 'N/A',
          projectId: projectId
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Export all configs as JSON
  async exportConfigs(req, res, next) {
    try {
      console.log('📤 Export request received');
      
      const projectId = req.query.projectId || req.headers['x-project-id'];
      const configs = await configService.exportConfigs(projectId);
      
      // Set headers for file download
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="configs-export.json"');
      
      res.json({
        success: true,
        message: 'Configurations exported successfully',
        data: configs,
        exportDate: new Date().toISOString(),
        totalConfigs: configs.length,
        projectId: projectId
      });
    } catch (error) {
      next(error);
    }
  }

  // Import configs from JSON
  async importConfigs(req, res, next) {
    try {
      console.log('📥 Import request received');
      console.log('📥 Request body:', req.body);
      console.log('📥 Request headers:', req.headers);
      
      const { configs, options = {}, projectId } = req.body;
      const userId = req.user.uid;
      const finalProjectId = projectId || req.headers['x-project-id'];

      console.log('🔍 Extracted data:', { 
        configsCount: configs ? configs.length : 0, 
        options, 
        projectId, 
        headerProjectId: req.headers['x-project-id'],
        finalProjectId 
      });

      if (!finalProjectId) {
        console.error('❌ No project ID found in request');
        return res.status(400).json({
          error: 'Project ID is required',
          message: 'Please provide projectId in request body or x-project-id header'
        });
      }

      console.log('✅ Using project ID:', finalProjectId);

      // Validate input data
      const validationErrors = configService.validateImportData(configs);
      if (validationErrors.length > 0) {
        console.error('❌ Validation errors:', validationErrors);
        return res.status(400).json({
          error: 'Invalid import data',
          details: validationErrors
        });
      }

      // Import configs
      const results = await configService.importConfigs(configs, userId, options, finalProjectId);
      
      console.log('✅ Import completed:', results);
      
      res.json({
        success: true,
        message: 'Import completed',
        data: results
      });
    } catch (error) {
      console.error('❌ Import error:', error);
      next(error);
    }
  }
}

module.exports = new ConfigController();