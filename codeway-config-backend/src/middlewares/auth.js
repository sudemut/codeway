const { auth } = require('../config/firebase');

// Firebase ID token doğrulama middleware'i
const verifyFirebaseToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        error: 'Authorization token required'
      });
    }

    const decodedToken = await auth.verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    return res.status(401).json({
      error: 'Invalid token',
      message: error.message
    });
  }
};

// API token doğrulama middleware'i (mobile clients için)
const verifyApiToken = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token || token !== process.env.API_TOKEN) {
    return res.status(401).json({
      error: 'Invalid or missing API token'
    });
  }
  
  next();
};

module.exports = {
  verifyFirebaseToken,
  verifyApiToken
};