const { admin, auth, db } = require('../config/firebase');
const logger = require('../utils/logger');

class FirebaseService {
  constructor() {
    this.auth = auth;
    this.db = db;
    this.admin = admin;
  }

  // Token doğrulama
  async verifyIdToken(idToken) {
    try {
      const decodedToken = await this.auth.verifyIdToken(idToken);
      logger.info('Token verified', { uid: decodedToken.uid });
      return decodedToken;
    } catch (error) {
      logger.error('Token verification failed', error);
      throw error;
    }
  }

  // Custom token oluştur
  async createCustomToken(uid, additionalClaims = {}) {
    try {
      const customToken = await this.auth.createCustomToken(uid, additionalClaims);
      logger.info('Custom token created', { uid });
      return customToken;
    } catch (error) {
      logger.error('Failed to create custom token', error);
      throw error;
    }
  }

  // Kullanıcı bilgilerini getir
  async getUser(uid) {
    try {
      const userRecord = await this.auth.getUser(uid);
      logger.info('User retrieved', { uid });
      return userRecord;
    } catch (error) {
      logger.error('Failed to get user', error);
      throw error;
    }
  }

  // Kullanıcı oluştur
  async createUser(userData) {
    try {
      const userRecord = await this.auth.createUser(userData);
      logger.info('User created', { uid: userRecord.uid });
      return userRecord;
    } catch (error) {
      logger.error('Failed to create user', error);
      throw error;
    }
  }

  // Kullanıcı güncelle
  async updateUser(uid, updateData) {
    try {
      const userRecord = await this.auth.updateUser(uid, updateData);
      logger.info('User updated', { uid });
      return userRecord;
    } catch (error) {
      logger.error('Failed to update user', error);
      throw error;
    }
  }

  // Kullanıcı sil
  async deleteUser(uid) {
    try {
      await this.auth.deleteUser(uid);
      logger.info('User deleted', { uid });
      return true;
    } catch (error) {
      logger.error('Failed to delete user', error);
      throw error;
    }
  }

  // Kullanıcı listesi
  async listUsers(maxResults = 1000, pageToken) {
    try {
      const listUsersResult = await this.auth.listUsers(maxResults, pageToken);
      logger.info('Users listed', { count: listUsersResult.users.length });
      return listUsersResult;
    } catch (error) {
      logger.error('Failed to list users', error);
      throw error;
    }
  }

  // Email ile kullanıcı bul
  async getUserByEmail(email) {
    try {
      const userRecord = await this.auth.getUserByEmail(email);
      logger.info('User found by email', { email });
      return userRecord;
    } catch (error) {
      logger.error('Failed to get user by email', error);
      throw error;
    }
  }

  // Kullanıcı metadata'sını güncelle
  async updateUserMetadata(uid, metadata) {
    try {
      const userRecord = await this.auth.updateUser(uid, {
        metadata: metadata
      });
      logger.info('User metadata updated', { uid });
      return userRecord;
    } catch (error) {
      logger.error('Failed to update user metadata', error);
      throw error;
    }
  }

  // Kullanıcı custom claims'ini güncelle
  async setCustomUserClaims(uid, claims) {
    try {
      await this.auth.setCustomUserClaims(uid, claims);
      logger.info('Custom claims set', { uid, claims });
      return true;
    } catch (error) {
      logger.error('Failed to set custom claims', error);
      throw error;
    }
  }

  // Kullanıcı custom claims'ini getir
  async getCustomUserClaims(uid) {
    try {
      const userRecord = await this.auth.getUser(uid);
      logger.info('Custom claims retrieved', { uid });
      return userRecord.customClaims || {};
    } catch (error) {
      logger.error('Failed to get custom claims', error);
      throw error;
    }
  }

  // Email doğrulama linki gönder
  async sendEmailVerification(uid) {
    try {
      const actionCodeSettings = {
        url: process.env.FRONTEND_URL + '/verify-email',
        handleCodeInApp: true
      };

      const emailVerificationLink = await this.auth.generateEmailVerificationLink(
        uid,
        actionCodeSettings
      );

      logger.info('Email verification link generated', { uid });
      return emailVerificationLink;
    } catch (error) {
      logger.error('Failed to generate email verification link', error);
      throw error;
    }
  }

  // Şifre sıfırlama linki gönder
  async sendPasswordResetEmail(email) {
    try {
      const actionCodeSettings = {
        url: process.env.FRONTEND_URL + '/reset-password',
        handleCodeInApp: true
      };

      const passwordResetLink = await this.auth.generatePasswordResetLink(
        email,
        actionCodeSettings
      );

      logger.info('Password reset link generated', { email });
      return passwordResetLink;
    } catch (error) {
      logger.error('Failed to generate password reset link', error);
      throw error;
    }
  }

  // Action code'u doğrula
  async verifyActionCode(actionCode) {
    try {
      const info = await this.auth.checkActionCode(actionCode);
      logger.info('Action code verified', { email: info.data.email });
      return info;
    } catch (error) {
      logger.error('Failed to verify action code', error);
      throw error;
    }
  }

  // Action code'u uygula
  async applyActionCode(actionCode) {
    try {
      await this.auth.applyActionCode(actionCode);
      logger.info('Action code applied');
      return true;
    } catch (error) {
      logger.error('Failed to apply action code', error);
      throw error;
    }
  }

  // Session cookie oluştur
  async createSessionCookie(idToken, expiresIn) {
    try {
      const sessionCookie = await this.auth.createSessionCookie(idToken, {
        expiresIn: expiresIn || 60 * 60 * 24 * 5 * 1000 // 5 days
      });
      logger.info('Session cookie created');
      return sessionCookie;
    } catch (error) {
      logger.error('Failed to create session cookie', error);
      throw error;
    }
  }

  // Session cookie doğrula
  async verifySessionCookie(sessionCookie) {
    try {
      const decodedClaims = await this.auth.verifySessionCookie(sessionCookie, true);
      logger.info('Session cookie verified', { uid: decodedClaims.uid });
      return decodedClaims;
    } catch (error) {
      logger.error('Failed to verify session cookie', error);
      throw error;
    }
  }

  // Revoke refresh tokens
  async revokeRefreshTokens(uid) {
    try {
      await this.auth.revokeRefreshTokens(uid);
      logger.info('Refresh tokens revoked', { uid });
      return true;
    } catch (error) {
      logger.error('Failed to revoke refresh tokens', error);
      throw error;
    }
  }

  // Kullanıcı istatistikleri
  async getUserStats() {
    try {
      const stats = await this.auth.getUserStats();
      logger.info('User stats retrieved');
      return stats;
    } catch (error) {
      logger.error('Failed to get user stats', error);
      throw error;
    }
  }
}

module.exports = new FirebaseService(); 