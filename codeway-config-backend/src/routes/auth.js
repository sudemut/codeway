const express = require('express');
const authController = require('../controllers/authController');
const { verifyFirebaseToken } = require('../middlewares/auth');
const { validateUser, validateUserUpdate } = require('../middlewares/validation');

const router = express.Router();

// Kullanıcı bilgilerini getir - Firebase token ile
router.get('/me', verifyFirebaseToken, authController.getUserInfo);

// Kullanıcı oluştur - Admin only
router.post('/users', verifyFirebaseToken, validateUser, authController.createUser);

// Kullanıcı güncelle - Admin only
router.put('/users/:uid', verifyFirebaseToken, validateUserUpdate, authController.updateUser);

// Kullanıcı sil - Admin only
router.delete('/users/:uid', verifyFirebaseToken, authController.deleteUser);

// Kullanıcı listesi - Admin only
router.get('/users', verifyFirebaseToken, authController.listUsers);

// Custom token oluştur - Admin only
router.post('/custom-token', verifyFirebaseToken, authController.createCustomToken);

module.exports = router; 