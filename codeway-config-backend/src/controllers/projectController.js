const projectService = require('../services/projectService');

class ProjectController {
  // Tüm projeleri listele
  async getAllProjects(req, res, next) {
    try {
      console.log('🔍 Get All Projects Request:', {
        user: req.user?.uid
      });
      
      const projects = await projectService.getAllProjects();
      
      res.json({
        success: true,
        data: projects
      });
    } catch (error) {
      next(error);
    }
  }

  // Yeni proje oluştur
  async createProject(req, res, next) {
    try {
      console.log('🔍 Create Project Request:', {
        body: req.body,
        user: req.user?.uid
      });
      
      const { name, description } = req.body;
      const userId = req.user.uid;

      if (!name || !name.trim()) {
        return res.status(400).json({
          error: 'Project name is required',
          message: 'Please provide a project name'
        });
      }

      if (!userId) {
        return res.status(401).json({
          error: 'Authentication required',
          message: 'User must be authenticated'
        });
      }

      // Proje adının benzersiz olup olmadığını kontrol et
      const existingProject = await projectService.getProjectByName(name.trim());
      if (existingProject) {
        return res.status(409).json({
          error: 'Project name already exists',
          message: 'A project with this name already exists',
          existingProject: {
            id: existingProject.id,
            name: existingProject.name,
            description: existingProject.description
          }
        });
      }

      const newProject = await projectService.createProject({
        name: name.trim(),
        description: description?.trim() || '',
        createdBy: userId
      });

      console.log('✅ Project created successfully:', newProject.id);

      res.status(201).json({
        success: true,
        data: newProject
      });
    } catch (error) {
      next(error);
    }
  }

  // Proje detayını getir
  async getProjectById(req, res, next) {
    try {
      const { projectId } = req.params;
      
      const project = await projectService.getProjectById(projectId);
      
      if (!project) {
        return res.status(404).json({
          error: 'Project not found',
          message: 'The requested project does not exist'
        });
      }

      res.json({
        success: true,
        data: project
      });
    } catch (error) {
      next(error);
    }
  }

  // Proje güncelle
  async updateProject(req, res, next) {
    try {
      console.log('🔍 Update Project Request:', {
        projectId: req.params.projectId,
        body: req.body,
        user: req.user?.uid
      });
      
      const { projectId } = req.params;
      const { name, description } = req.body;
      const userId = req.user.uid;

      if (!userId) {
        return res.status(401).json({
          error: 'Authentication required',
          message: 'User must be authenticated'
        });
      }

      // Projenin var olup olmadığını kontrol et
      const existingProject = await projectService.getProjectById(projectId);
      if (!existingProject) {
        return res.status(404).json({
          error: 'Project not found',
          message: 'The requested project does not exist'
        });
      }

      // Eğer isim değiştiriliyorsa, benzersizlik kontrolü yap
      if (name && name.trim() !== existingProject.name) {
        const projectWithSameName = await projectService.getProjectByName(name.trim());
        if (projectWithSameName && projectWithSameName.id !== projectId) {
          return res.status(409).json({
            error: 'Project name already exists',
            message: 'A project with this name already exists'
          });
        }
      }

      const updatedProject = await projectService.updateProject(projectId, {
        name: name?.trim(),
        description: description?.trim(),
        updatedBy: userId
      });

      console.log('✅ Project updated successfully:', projectId);

      res.json({
        success: true,
        data: updatedProject
      });
    } catch (error) {
      next(error);
    }
  }

  // Proje sil
  async deleteProject(req, res, next) {
    try {
      console.log('🔍 Delete Project Request:', {
        projectId: req.params.projectId,
        user: req.user?.uid
      });
      
      const { projectId } = req.params;
      const userId = req.user.uid;

      if (!userId) {
        return res.status(401).json({
          error: 'Authentication required',
          message: 'User must be authenticated'
        });
      }

      // Projenin var olup olmadığını kontrol et
      const existingProject = await projectService.getProjectById(projectId);
      if (!existingProject) {
        return res.status(404).json({
          error: 'Project not found',
          message: 'The requested project does not exist'
        });
      }

      // Projeye ait konfigürasyonları da sil
      await projectService.deleteProjectWithConfigs(projectId, userId);

      console.log('✅ Project deleted successfully:', projectId);

      res.json({
        success: true,
        message: 'Project and all its configurations deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  // Proje istatistikleri
  async getProjectStats(req, res, next) {
    try {
      const { projectId } = req.params;
      
      const stats = await projectService.getProjectStats(projectId);
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProjectController(); 