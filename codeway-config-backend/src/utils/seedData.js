const configService = require('../services/configService');
const logger = require('./logger');

const seedData = [
  {
    key: 'freeUsageLimit',
    value: 5,
    description: 'Free usage limit for users'
  },
  {
    key: 'supportEmail',
    value: 'support@codeway.co',
    description: 'Support email address'
  },
  {
    key: 'privacyPage',
    value: 'https://codeway.com/privacy_en.html',
    description: 'Privacy policy page URL'
  },
  {
    key: 'minimumVersion',
    value: '1.0',
    description: 'Minimum app version required'
  },
  {
    key: 'latestVersion',
    value: '2.1',
    description: 'Latest app version available'
  },
  {
    key: 'compressionQuality',
    value: 0.7,
    description: 'Image compression quality (0-1)'
  },
  {
    key: 'btnText',
    value: 'Try now!',
    description: 'Button text for call-to-action'
  }
];

const seedDatabase = async () => {
  try {
    logger.info('Starting database seeding...');
    
    const results = [];
    
    for (const config of seedData) {
      try {
        // Check if config already exists
        const existingConfig = await configService.getConfigByKey(config.key);
        
        if (existingConfig) {
          logger.info(`Config ${config.key} already exists, skipping...`);
          continue;
        }
        
        // Create new config
        const newConfig = await configService.createConfig({
          ...config,
          createdBy: 'system-seed'
        });
        
        results.push(newConfig);
        logger.info(`Created config: ${config.key}`);
      } catch (error) {
        logger.error(`Failed to create config ${config.key}:`, error);
      }
    }
    
    logger.info(`Database seeding completed. Created ${results.length} configurations.`);
    return results;
  } catch (error) {
    logger.error('Database seeding failed:', error);
    throw error;
  }
};

const clearDatabase = async () => {
  try {
    logger.info('Clearing database...');
    
    const configs = await configService.getAllConfigs();
    
    for (const config of configs) {
      await configService.deleteConfig(config.key, 'system-clear');
    }
    
    logger.info(`Database cleared. Removed ${configs.length} configurations.`);
  } catch (error) {
    logger.error('Database clearing failed:', error);
    throw error;
  }
};

module.exports = {
  seedDatabase,
  clearDatabase,
  seedData
}; 
module.exports = { seedDatabase, sampleConfigs }; 