const Joi = require('joi');

const validateConfig = (req, res, next) => {
  const schema = Joi.object({
    key: Joi.string().required().min(1).max(100),
    value: Joi.alternatives().try(
      Joi.string(),
      Joi.number(),
      Joi.boolean()
    ).required(),
    description: Joi.string().max(500).allow('').optional(),
    version: Joi.number().integer().min(0).optional(),
    projectId: Joi.string().optional()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateConfigUpdate = (req, res, next) => {
  const schema = Joi.object({
    value: Joi.alternatives().try(
      Joi.string(),
      Joi.number(),
      Joi.boolean()
    ).required(),
    description: Joi.string().max(500).allow('').optional(),
    version: Joi.number().integer().min(0).optional(),
    projectId: Joi.string().optional()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateCountryOverride = (req, res, next) => {
  const schema = Joi.object({
    value: Joi.alternatives().try(
      Joi.string(),
      Joi.number(),
      Joi.boolean()
    ).required()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateUser = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    displayName: Joi.string().max(100).optional(),
    photoURL: Joi.string().uri().optional(),
    emailVerified: Joi.boolean().optional(),
    disabled: Joi.boolean().optional()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateUserUpdate = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().optional(),
    displayName: Joi.string().max(100).optional(),
    photoURL: Joi.string().uri().optional(),
    emailVerified: Joi.boolean().optional(),
    disabled: Joi.boolean().optional(),
    password: Joi.string().min(6).optional()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateCustomToken = (req, res, next) => {
  const schema = Joi.object({
    uid: Joi.string().required(),
    additionalClaims: Joi.object().optional()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateBulkConfig = (req, res, next) => {
  const configSchema = Joi.object({
    key: Joi.string().required().min(1).max(100),
    value: Joi.alternatives().try(
      Joi.string(),
      Joi.number(),
      Joi.boolean()
    ).required(),
    description: Joi.string().max(500).allow('').optional()
  });

  const schema = Joi.object({
    configs: Joi.array().items(configSchema).min(1).max(500).required(), // Increased from 100 to 500
    projectId: Joi.string().optional()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateImportConfig = (req, res, next) => {
  const configSchema = Joi.object({
    key: Joi.string().required().min(1).max(100),
    value: Joi.alternatives().try(
      Joi.string(),
      Joi.number(),
      Joi.boolean()
    ).required(),
    description: Joi.string().max(500).allow('').optional(),
    projectId: Joi.string().optional(),
    countryOverrides: Joi.object().pattern(Joi.string(), Joi.alternatives().try(
      Joi.string(),
      Joi.number(),
      Joi.boolean()
    )).optional()
  });

  const optionsSchema = Joi.object({
    updateExisting: Joi.boolean().optional()
  });

  const schema = Joi.object({
    configs: Joi.array().items(configSchema).min(1).max(1000).required(),
    options: optionsSchema.optional(),
    projectId: Joi.string().optional()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateProject = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().required().min(1).max(100).trim(),
    description: Joi.string().max(500).allow('').optional()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateProjectUpdate = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().min(1).max(100).trim().optional(),
    description: Joi.string().max(500).allow('').optional()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

module.exports = {
  validateConfig,
  validateConfigUpdate,
  validateCountryOverride,
  validateUser,
  validateUserUpdate,
  validateCustomToken,
  validateBulkConfig,
  validateImportConfig,
  validateProject,
  validateProjectUpdate
};