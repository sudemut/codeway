const { auth } = require('../config/firebase');
const logger = require('../utils/logger');

class AuthController {
  // Firebase token doğrulama
  async verifyToken(req, res, next) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({
          error: 'Authorization token required'
        });
      }

      const decodedToken = await auth.verifyIdToken(token);
      req.user = decodedToken;
      
      logger.info('Token verified successfully', { uid: decodedToken.uid });
      next();
    } catch (error) {
      logger.error('Token verification failed', error);
      return res.status(401).json({
        error: 'Invalid token',
        message: error.message
      });
    }
  }

  // Kullanıcı bilgilerini getir
  async getUserInfo(req, res, next) {
    try {
      const { uid } = req.user;
      
      const userRecord = await auth.getUser(uid);
      
      res.json({
        success: true,
        data: {
          uid: userRecord.uid,
          email: userRecord.email,
          displayName: userRecord.displayName,
          photoURL: userRecord.photoURL,
          emailVerified: userRecord.emailVerified,
          disabled: userRecord.disabled,
          metadata: {
            creationTime: userRecord.metadata.creationTime,
            lastSignInTime: userRecord.metadata.lastSignInTime
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get user info', error);
      next(error);
    }
  }

  // Kullanıcı oluştur (admin only)
  async createUser(req, res, next) {
    try {
      const { email, password, displayName } = req.body;

      const userRecord = await auth.createUser({
        email,
        password,
        displayName,
        emailVerified: false
      });

      logger.info('User created successfully', { uid: userRecord.uid });

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: {
          uid: userRecord.uid,
          email: userRecord.email,
          displayName: userRecord.displayName
        }
      });
    } catch (error) {
      logger.error('Failed to create user', error);
      next(error);
    }
  }

  // Kullanıcı güncelle (admin only)
  async updateUser(req, res, next) {
    try {
      const { uid } = req.params;
      const updateData = req.body;

      const userRecord = await auth.updateUser(uid, updateData);

      logger.info('User updated successfully', { uid });

      res.json({
        success: true,
        message: 'User updated successfully',
        data: {
          uid: userRecord.uid,
          email: userRecord.email,
          displayName: userRecord.displayName,
          photoURL: userRecord.photoURL,
          emailVerified: userRecord.emailVerified,
          disabled: userRecord.disabled
        }
      });
    } catch (error) {
      logger.error('Failed to update user', error);
      next(error);
    }
  }

  // Kullanıcı sil (admin only)
  async deleteUser(req, res, next) {
    try {
      const { uid } = req.params;

      await auth.deleteUser(uid);

      logger.info('User deleted successfully', { uid });

      res.json({
        success: true,
        message: 'User deleted successfully',
        uid: uid
      });
    } catch (error) {
      logger.error('Failed to delete user', error);
      next(error);
    }
  }

  // Kullanıcı listesi (admin only)
  async listUsers(req, res, next) {
    try {
      const { pageToken } = req.query;
      const listUsersResult = await auth.listUsers(1000, pageToken);

      const users = listUsersResult.users.map(userRecord => ({
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName,
        photoURL: userRecord.photoURL,
        emailVerified: userRecord.emailVerified,
        disabled: userRecord.disabled,
        metadata: {
          creationTime: userRecord.metadata.creationTime,
          lastSignInTime: userRecord.metadata.lastSignInTime
        }
      }));

      res.json({
        success: true,
        data: {
          users,
          nextPageToken: listUsersResult.pageToken
        }
      });
    } catch (error) {
      logger.error('Failed to list users', error);
      next(error);
    }
  }

  // Custom token oluştur (admin only)
  async createCustomToken(req, res, next) {
    try {
      const { uid, additionalClaims } = req.body;

      const customToken = await auth.createCustomToken(uid, additionalClaims);

      logger.info('Custom token created', { uid });

      res.json({
        success: true,
        data: {
          customToken
        }
      });
    } catch (error) {
      logger.error('Failed to create custom token', error);
      next(error);
    }
  }
}

module.exports = new AuthController(); 