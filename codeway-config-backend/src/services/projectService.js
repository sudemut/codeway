const { db } = require('../config/firebase');

class ProjectService {
  constructor() {
    this.projectsCollection = db.collection('projects');
    this.configsCollection = db.collection('configurations');
    this.revisionsCollection = db.collection('revisions');
  }

  // Tüm projeleri getir
  async getAllProjects() {
    try {
      const snapshot = await this.projectsCollection
        .orderBy('createdAt', 'desc')
        .get();

      const projects = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        projects.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate()
        });
      });

      return projects;
    } catch (error) {
      throw new Error(`Failed to fetch projects: ${error.message}`);
    }
  }

  // ID'ye göre proje getir
  async getProjectById(projectId) {
    try {
      const doc = await this.projectsCollection.doc(projectId).get();
      
      if (!doc.exists) {
        return null;
      }

      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate()
      };
    } catch (error) {
      throw new Error(`Failed to fetch project by ID: ${error.message}`);
    }
  }

  // İsme göre proje getir
  async getProjectByName(name) {
    try {
      const snapshot = await this.projectsCollection
        .where('name', '==', name)
        .limit(1)
        .get();

      if (snapshot.empty) {
        return null;
      }

      const doc = snapshot.docs[0];
      const data = doc.data();
      
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate()
      };
    } catch (error) {
      throw new Error(`Failed to fetch project by name: ${error.message}`);
    }
  }

  // Yeni proje oluştur
  async createProject(projectData) {
    try {
      const now = new Date();
      const projectDoc = {
        name: projectData.name,
        description: projectData.description || '',
        createdBy: projectData.createdBy,
        createdAt: now,
        updatedAt: now,
        isActive: true
      };

      const docRef = await this.projectsCollection.add(projectDoc);
      
      return {
        id: docRef.id,
        ...projectDoc,
        createdAt: now,
        updatedAt: now
      };
    } catch (error) {
      throw new Error(`Failed to create project: ${error.message}`);
    }
  }

  // Proje güncelle
  async updateProject(projectId, updateData) {
    try {
      const now = new Date();
      const updateDoc = {
        updatedAt: now
      };

      if (updateData.name !== undefined) {
        updateDoc.name = updateData.name;
      }
      if (updateData.description !== undefined) {
        updateDoc.description = updateData.description;
      }
      if (updateData.updatedBy) {
        updateDoc.updatedBy = updateData.updatedBy;
      }

      await this.projectsCollection.doc(projectId).update(updateDoc);

      // Güncellenmiş projeyi getir
      return await this.getProjectById(projectId);
    } catch (error) {
      throw new Error(`Failed to update project: ${error.message}`);
    }
  }

  // Proje ve tüm konfigürasyonlarını sil
  async deleteProjectWithConfigs(projectId, userId) {
    try {
      const batch = db.batch();

      // 1. Projeye ait tüm konfigürasyonları sil
      const configsSnapshot = await this.configsCollection
        .where('projectId', '==', projectId)
        .get();

      configsSnapshot.forEach(doc => {
        batch.delete(doc.ref);
      });

      // 2. Projeye ait tüm revizyonları sil
      const revisionsSnapshot = await this.revisionsCollection
        .where('projectId', '==', projectId)
        .get();

      revisionsSnapshot.forEach(doc => {
        batch.delete(doc.ref);
      });

      // 3. Projeyi sil
      batch.delete(this.projectsCollection.doc(projectId));

      // Batch işlemini gerçekleştir
      await batch.commit();

      console.log(`✅ Deleted project ${projectId} with ${configsSnapshot.size} configs and ${revisionsSnapshot.size} revisions`);
    } catch (error) {
      throw new Error(`Failed to delete project with configs: ${error.message}`);
    }
  }

  // Proje istatistikleri
  async getProjectStats(projectId) {
    try {
      // Konfigürasyon sayısı
      const configsSnapshot = await this.configsCollection
        .where('projectId', '==', projectId)
        .get();

      // Revizyon sayısı
      const revisionsSnapshot = await this.revisionsCollection
        .where('projectId', '==', projectId)
        .get();

      // Son güncelleme tarihi
      const latestConfig = await this.configsCollection
        .where('projectId', '==', projectId)
        .orderBy('updatedAt', 'desc')
        .limit(1)
        .get();

      const stats = {
        totalConfigs: configsSnapshot.size,
        totalRevisions: revisionsSnapshot.size,
        lastUpdated: latestConfig.empty ? null : latestConfig.docs[0].data().updatedAt?.toDate()
      };

      return stats;
    } catch (error) {
      throw new Error(`Failed to get project stats: ${error.message}`);
    }
  }

  // Proje varlık kontrolü
  async projectExists(projectId) {
    try {
      const doc = await this.projectsCollection.doc(projectId).get();
      return doc.exists;
    } catch (error) {
      throw new Error(`Failed to check project existence: ${error.message}`);
    }
  }
}

module.exports = new ProjectService(); 