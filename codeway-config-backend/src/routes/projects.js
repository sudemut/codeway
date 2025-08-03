const express = require('express');
const projectController = require('../controllers/projectController');
const { verifyFirebaseToken } = require('../middlewares/auth');
const { validateProject, validateProjectUpdate } = require('../middlewares/validation');

const router = express.Router();

// Tüm projeleri listele - Firebase token ile
router.get('/', verifyFirebaseToken, projectController.getAllProjects);

// Yeni proje oluştur - Firebase token ile
router.post('/', verifyFirebaseToken, validateProject, projectController.createProject);

// Proje detayını getir - Firebase token ile
router.get('/:projectId', verifyFirebaseToken, projectController.getProjectById);

// Proje güncelle - Firebase token ile
router.put('/:projectId', verifyFirebaseToken, validateProjectUpdate, projectController.updateProject);

// Proje sil - Firebase token ile
router.delete('/:projectId', verifyFirebaseToken, projectController.deleteProject);

// Proje istatistikleri - Firebase token ile
router.get('/:projectId/stats', verifyFirebaseToken, projectController.getProjectStats);

module.exports = router; 