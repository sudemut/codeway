const { db } = require('../config/firebase');

class ConfigService {
  constructor() {
    this.collection = db.collection('configurations');
    this.revisionsCollection = db.collection('revisions');
  }

  // Public config - mobile clients için
  async getPublicConfig(country = null, projectId = null) {
    try {
      let query = this.collection;
      
      // Filter by projectId if provided
      if (projectId) {
        query = query.where('projectId', '==', projectId);
      }
      
      const snapshot = await query.get();
      const config = {};

      snapshot.forEach(doc => {
        const data = doc.data();
        const key = data.key;
        
        // Bonus feature: Country-based configuration
        if (country && data.countryOverrides && data.countryOverrides[country]) {
          config[key] = data.countryOverrides[country];
        } else {
          config[key] = data.value;
        }
      });

      return config;
    } catch (error) {
      throw new Error(`Failed to fetch public config: ${error.message}`);
    }
  }

  // Admin panel için tüm config data
  async getAllConfigs(projectId = null) {
    try {
      let query = this.collection.orderBy('createdAt', 'desc');
      
      // Filter by projectId if provided
      if (projectId) {
        query = query.where('projectId', '==', projectId);
      }
      
      const snapshot = await query.get();

      const configs = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        configs.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate()
        });
      });

      return configs;
    } catch (error) {
      throw new Error(`Failed to fetch admin configs: ${error.message}`);
    }
  }

  // Key'e göre config getir
  async getConfigByKey(key, projectId = null) {
    try {
      let query = this.collection.where('key', '==', key);
      
      // Filter by projectId if provided
      if (projectId) {
        query = query.where('projectId', '==', projectId);
      }
      
      const snapshot = await query.limit(1).get();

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
      throw new Error(`Failed to fetch config by key: ${error.message}`);
    }
  }

  // Yeni config oluştur
  async createConfig(configData) {
    try {
      // Aynı key'e sahip config var mı kontrol et (aynı project içinde)
      const existingConfig = await this.getConfigByKey(configData.key, configData.projectId);
      
      if (existingConfig) {
        console.warn(`⚠️ WARNING: Config with key '${configData.key}' already exists in project '${configData.projectId}'!`);
        console.warn(`📋 Existing config details:`, {
          id: existingConfig.id,
          value: existingConfig.value,
          description: existingConfig.description,
          version: existingConfig.version,
          updatedAt: existingConfig.updatedAt
        });
        
        // Warning mesajı döndür ama işlemi durdurma
        const warning = {
          type: 'DUPLICATE_KEY_WARNING',
          message: `Config with key '${configData.key}' already exists in project '${configData.projectId}'`,
          existingConfig: {
            id: existingConfig.id,
            value: existingConfig.value,
            description: existingConfig.description,
            version: existingConfig.version
          }
        };
        
        // Eğer forceCreate parametresi true ise devam et, değilse hata fırlat
        if (!configData.forceCreate) {
          throw new Error(`Config with key '${configData.key}' already exists in project '${configData.projectId}'. Use forceCreate: true to override.`);
        }
        
        console.log('🔄 Force creating config despite existing key...');
      }

      const now = new Date();
      const docData = {
        key: configData.key,
        value: configData.value,
        description: configData.description || '',
        projectId: configData.projectId,
        version: 1,
        createdBy: configData.createdBy,
        createdAt: now,
        updatedAt: now,
        // Bonus feature için country overrides
        countryOverrides: {}
      };

      const docRef = await this.collection.add(docData);
      
      // İlk versiyonu revision olarak kaydet
      try {
        await this.saveRevision({
          configKey: configData.key,
          configId: docRef.id,
          projectId: configData.projectId,
          version: 1,
          value: configData.value,
          description: configData.description || '',
          updatedBy: configData.createdBy,
          updatedAt: now,
          createdAt: now,
          reverted: false
        });
        console.log('✅ Initial version saved as revision');
      } catch (revisionError) {
        console.error('⚠️ Failed to save initial revision:', revisionError.message);
      }
      
      const result = {
        id: docRef.id,
        ...docData
      };
      
      // Eğer duplicate key uyarısı varsa, result'a ekle
      if (existingConfig) {
        result.warning = {
          type: 'DUPLICATE_KEY_WARNING',
          message: `Config with key '${configData.key}' already existed in project '${configData.projectId}' but was created anyway`,
          existingConfig: {
            id: existingConfig.id,
            value: existingConfig.value,
            description: existingConfig.description,
            version: existingConfig.version
          }
        };
      }
      
      return result;
    } catch (error) {
      throw new Error(`Failed to create config: ${error.message}`);
    }
  }

  // Config güncelle (revision history ile)
  async updateConfig(key, updateData, projectId = null) {
    try {
      let query = this.collection.where('key', '==', key);
      
      // Filter by projectId if provided
      if (projectId) {
        query = query.where('projectId', '==', projectId);
      }
      
      const snapshot = await query.limit(1).get();

      if (snapshot.empty) {
        return null;
      }

      const doc = snapshot.docs[0];
      const currentData = doc.data();

      // Version kontrolü (conflict prevention)
      if (updateData.version && currentData.version !== updateData.version) {
        throw new Error('CONFLICT');
      }

      const now = new Date();
      const newVersion = (currentData.version || 0) + 1;
      
      console.log('🔄 Updating config:', {
        key: key,
        projectId: currentData.projectId,
        currentVersion: currentData.version || 0,
        newVersion: newVersion,
        currentValue: currentData.value,
        newValue: updateData.value
      });
      
      // Eski versiyonu revisions koleksiyonuna kaydet (eğer henüz kaydedilmemişse)
      try {
        let revisionQuery = this.revisionsCollection
          .where('configKey', '==', key)
          .where('version', '==', currentData.version);
          
        if (currentData.projectId) {
          revisionQuery = revisionQuery.where('projectId', '==', currentData.projectId);
        }
        
        const existingRevisionSnapshot = await revisionQuery.limit(1).get();

        if (existingRevisionSnapshot.empty) {
          await this.saveRevision({
            configKey: key,
            configId: doc.id,
            projectId: currentData.projectId,
            version: currentData.version || 0,
            value: currentData.value,
            description: currentData.description,
            updatedBy: currentData.updatedBy,
            updatedAt: currentData.updatedAt || currentData.createdAt,
            reverted: false
          });
          console.log('✅ Previous version saved as revision');
        } else {
          console.log('✅ Previous version already exists in revisions');
        }
      } catch (revisionError) {
        console.error('⚠️ Failed to save revision, but continuing with update:', revisionError.message);
        // Revision kaydetme hatası ana işlemi etkilemesin
      }

      const newData = {
        value: updateData.value,
        description: updateData.description || currentData.description,
        version: newVersion,
        updatedBy: updateData.updatedBy,
        updatedAt: now
      };

      await doc.ref.update(newData);
      console.log('✅ Config updated successfully');

      // Yeni versiyonu da revisions koleksiyonuna kaydet (current version history'de görünsün)
      try {
        await this.saveRevision({
          configKey: key,
          configId: doc.id,
          projectId: currentData.projectId,
          version: newVersion,
          value: updateData.value,
          description: updateData.description || currentData.description,
          updatedBy: updateData.updatedBy,
          updatedAt: now,
          reverted: false
        });
        console.log('✅ Current version saved as revision');
      } catch (revisionError) {
        console.error('⚠️ Failed to save current version as revision:', revisionError.message);
      }

      return {
        id: doc.id,
        key: currentData.key,
        projectId: currentData.projectId,
        ...newData,
        createdAt: currentData.createdAt?.toDate(),
        createdBy: currentData.createdBy
      };
    } catch (error) {
      if (error.message === 'CONFLICT') {
        throw error;
      }
      throw new Error(`Failed to update config: ${error.message}`);
    }
  }

  // Config sil
  async deleteConfig(key, userId, projectId = null) {
    try {
      console.log('🗑️ Deleting config:', { key, userId, projectId });
      
      let query = this.collection.where('key', '==', key);
      
      // Filter by projectId if provided
      if (projectId) {
        query = query.where('projectId', '==', projectId);
      }
      
      const snapshot = await query.get();

      console.log('📊 Found', snapshot.size, 'documents to delete');

      if (snapshot.empty) {
        console.log('✅ Document already deleted or not found');
        return true; // Return true for idempotency
      }

      const doc = snapshot.docs[0];
      console.log('🗑️ Deleting document:', doc.id);
      
      // Delete the main config document
      await doc.ref.delete();
      console.log('✅ Main document deleted successfully');

      // Delete all related revisions
      try {
        let revisionsQuery = this.revisionsCollection.where('configKey', '==', key);
        
        if (projectId) {
          revisionsQuery = revisionsQuery.where('projectId', '==', projectId);
        }
        
        const revisionsSnapshot = await revisionsQuery.get();

        console.log('🗑️ Found', revisionsSnapshot.size, 'revisions to delete');

        if (!revisionsSnapshot.empty) {
          const batch = this.revisionsCollection.firestore.batch();
          revisionsSnapshot.docs.forEach(revisionDoc => {
            batch.delete(revisionDoc.ref);
          });
          await batch.commit();
          console.log('✅ All revisions deleted successfully');
        } else {
          console.log('✅ No revisions found to delete');
        }
      } catch (revisionError) {
        console.error('⚠️ Failed to delete revisions:', revisionError.message);
        // Don't throw error here, main deletion was successful
      }

      return true;
    } catch (error) {
      console.error('❌ Delete error:', error.message);
      throw new Error(`Failed to delete config: ${error.message}`);
    }
  }

  // Bonus: Country override ekle/güncelle
  async updateCountryOverride(key, country, value, userId, projectId = null) {
    try {
      let query = this.collection.where('key', '==', key);
      
      // Filter by projectId if provided
      if (projectId) {
        query = query.where('projectId', '==', projectId);
      }
      
      const snapshot = await query.limit(1).get();

      if (snapshot.empty) {
        return null;
      }

      const doc = snapshot.docs[0];
      const currentData = doc.data();

      const countryOverrides = currentData.countryOverrides || {};
      countryOverrides[country] = value;

      await doc.ref.update({
        countryOverrides,
        updatedAt: new Date(),
        updatedBy: userId,
        version: (currentData.version || 0) + 1
      });

      return true;
    } catch (error) {
      throw new Error(`Failed to update country override: ${error.message}`);
    }
  }

  // Bulk config operations
  async bulkCreateConfig(configs, userId, projectId = null) {
    try {
      const batch = this.collection.firestore.batch();
      const revisionBatch = this.revisionsCollection.firestore.batch();
      const results = [];
      const warnings = [];
      const now = new Date();

      for (const configData of configs) {
        // Aynı key'e sahip config var mı kontrol et (aynı project içinde)
        const existingConfig = await this.getConfigByKey(configData.key, projectId);
        
        if (existingConfig) {
          console.warn(`⚠️ WARNING: Config with key '${configData.key}' already exists in project '${projectId}' in bulk operation!`);
          console.warn(`📋 Existing config details:`, {
            id: existingConfig.id,
            value: existingConfig.value,
            description: existingConfig.description,
            version: existingConfig.version
          });
          
          // Eğer forceCreate parametresi true ise devam et, değilse bu config'i atla
          if (!configData.forceCreate) {
            warnings.push({
              key: configData.key,
              type: 'DUPLICATE_KEY_SKIPPED',
              message: `Config with key '${configData.key}' already exists in project '${projectId}' and was skipped`,
              existingConfig: {
                id: existingConfig.id,
                value: existingConfig.value,
                description: existingConfig.description,
                version: existingConfig.version
              }
            });
            continue; // Bu config'i atla
          }
          
          console.log('🔄 Force creating config despite existing key in bulk operation...');
        }

        const docRef = this.collection.doc();
        const docData = {
          key: configData.key,
          value: configData.value,
          description: configData.description || '',
          projectId: projectId,
          version: 1,
          createdBy: userId,
          createdAt: now,
          updatedAt: now,
          countryOverrides: {}
        };

        batch.set(docRef, docData);
        
        // İlk versiyonu revision olarak kaydet
        const revisionRef = this.revisionsCollection.doc();
        const revisionData = {
          configKey: configData.key,
          configId: docRef.id,
          projectId: projectId,
          version: 1,
          value: configData.value,
          description: configData.description || '',
          updatedBy: userId,
          updatedAt: now,
          createdAt: now,
          reverted: false
        };
        
        revisionBatch.set(revisionRef, revisionData);
        
        const result = {
          id: docRef.id,
          ...docData
        };
        
        // Eğer duplicate key uyarısı varsa, result'a ekle
        if (existingConfig) {
          result.warning = {
            type: 'DUPLICATE_KEY_WARNING',
            message: `Config with key '${configData.key}' already existed in project '${projectId}' but was created anyway`,
            existingConfig: {
              id: existingConfig.id,
              value: existingConfig.value,
              description: existingConfig.description,
              version: existingConfig.version
            }
          };
        }
        
        results.push(result);
      }

      await batch.commit();
      await revisionBatch.commit();
      
      console.log('✅ Bulk created', results.length, 'configs with revisions');
      
      // Eğer warnings varsa, bunları da döndür
      if (warnings.length > 0) {
        console.log('⚠️ Bulk operation warnings:', warnings.length, 'skipped configs');
        return {
          results,
          warnings,
          summary: {
            created: results.length,
            skipped: warnings.length,
            total: configs.length
          }
        };
      }
      
      return results;
    } catch (error) {
      throw new Error(`Failed to bulk create configs: ${error.message}`);
    }
  }

  // Config conflict check
  async checkConfigConflict(key, clientVersion, projectId = null) {
    try {
      let query = this.collection.where('key', '==', key);
      
      // Filter by projectId if provided
      if (projectId) {
        query = query.where('projectId', '==', projectId);
      }
      
      const snapshot = await query.limit(1).get();

      if (snapshot.empty) {
        return null;
      }

      const doc = snapshot.docs[0];
      const currentData = doc.data();
      const serverVersion = currentData.version || 0;

      return serverVersion > clientVersion ? currentData : null;
    } catch (error) {
      throw new Error(`Failed to check config conflict: ${error.message}`);
    }
  }

  // Bonus: Country override sil
  async deleteCountryOverride(key, country, userId, projectId = null) {
    try {
      let query = this.collection.where('key', '==', key);
      
      // Filter by projectId if provided
      if (projectId) {
        query = query.where('projectId', '==', projectId);
      }
      
      const snapshot = await query.limit(1).get();

      if (snapshot.empty) {
        return false;
      }

      const doc = snapshot.docs[0];
      const currentData = doc.data();

      if (!currentData.countryOverrides || !currentData.countryOverrides[country]) {
        return false;
      }

      const countryOverrides = { ...currentData.countryOverrides };
      delete countryOverrides[country];

      await doc.ref.update({
        countryOverrides,
        updatedAt: new Date(),
        updatedBy: userId,
        version: (currentData.version || 0) + 1
      });

      return true;
    } catch (error) {
      throw new Error(`Failed to delete country override: ${error.message}`);
    }
  }

  // Revision kaydet
  async saveRevision(revisionData) {
    try {
      const now = new Date();
      const docData = {
        ...revisionData,
        createdAt: now
      };

      console.log('💾 Saving revision:', {
        configKey: revisionData.configKey,
        projectId: revisionData.projectId,
        version: revisionData.version,
        value: revisionData.value
      });

      const docRef = await this.revisionsCollection.add(docData);
      console.log('✅ Revision saved successfully with ID:', docRef.id);
      
      return docRef.id;
    } catch (error) {
      console.error('❌ Failed to save revision:', error);
      console.error('📋 Revision data that failed to save:', revisionData);
      // Revision kaydetme hatası ana işlemi etkilemesin
      throw new Error(`Failed to save revision: ${error.message}`);
    }
  }

  // Config'in revision geçmişini getir
  async getConfigRevisions(key, projectId = null) {
    try {
      console.log('🔍 Fetching revisions for config key:', key, 'projectId:', projectId);
      
      let query = this.revisionsCollection.where('configKey', '==', key);
      
      // Filter by projectId if provided
      if (projectId) {
        query = query.where('projectId', '==', projectId);
      }
      
      const snapshot = await query.orderBy('version', 'desc').get();

      console.log('📊 Found', snapshot.size, 'revisions for config:', key);

      const revisions = [];
      const seenVersions = new Set(); // Duplicate kontrolü için

      snapshot.forEach(doc => {
        const data = doc.data();
        if (!seenVersions.has(data.version)) {
          seenVersions.add(data.version);
          revisions.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate(),
            updatedAt: data.updatedAt?.toDate(),
            isReverted: data.reverted || false
          });
        } else {
          console.log('⚠️ Skipping duplicate version:', data.version);
        }
      });

      // Mevcut config'i al ve current version'ı belirle
      try {
        let configQuery = this.collection.where('key', '==', key);
        
        if (projectId) {
          configQuery = configQuery.where('projectId', '==', projectId);
        }
        
        const configSnapshot = await configQuery.limit(1).get();

        if (!configSnapshot.empty) {
          const configDoc = configSnapshot.docs[0];
          const configData = configDoc.data();
          
          console.log('📋 Current config data:', {
            version: configData.version,
            value: configData.value,
            description: configData.description,
            updatedAt: configData.updatedAt
          });
          
          // Önce tüm revision'lardan isCurrent flag'ini kaldır
          revisions.forEach(rev => {
            rev.isCurrent = false;
          });
          
          // Mevcut config'in değeri ile eşleşen revision'ı bul
          const currentRevision = revisions.find(rev => 
            rev.value === configData.value && 
            rev.description === configData.description
          );
          
          if (currentRevision) {
            // Eşleşen revision'ı current olarak işaretle
            currentRevision.isCurrent = true;
            console.log('✅ Marked matching revision as current:', {
              version: currentRevision.version,
              value: currentRevision.value,
              description: currentRevision.description
            });
          } else {
            // Eşleşen revision yoksa, yeni bir current entry ekle
            const newCurrentEntry = {
              id: 'current',
              configKey: key,
              configId: configDoc.id,
              projectId: configData.projectId,
              version: configData.version,
              value: configData.value,
              description: configData.description,
              updatedBy: configData.updatedBy,
              updatedAt: configData.updatedAt?.toDate(),
              createdAt: configData.createdAt?.toDate(),
              reverted: false,
              isCurrent: true
            };
            revisions.unshift(newCurrentEntry);
            console.log('✅ Added current version to revision history:', {
              version: newCurrentEntry.version,
              value: newCurrentEntry.value,
              description: newCurrentEntry.description
            });
          }
        }
      } catch (configError) {
        console.error('⚠️ Failed to add current version to history:', configError.message);
      }

      // Versiyonlara göre sırala (en yeni en üstte)
      revisions.sort((a, b) => b.version - a.version);

      console.log('✅ Returning', revisions.length, 'unique revisions');
      return revisions;
    } catch (error) {
      // Check if it's a missing index error
      if (error.message && error.message.includes('FAILED_PRECONDITION') && error.message.includes('index')) {
        console.error('❌ Missing Firestore index for config revisions query');
        console.error('📋 Please create the required index by visiting:');
        console.error('https://console.firebase.google.com/v1/r/project/codeway-cabd2/firestore/indexes?create_composite=Ck9wcm9qZWN0cy9jb2Rld2F5LWNhYmQyL2RhdGFiYXNlcy8oZGVmYXVsdCkvY29sbGVjdGlvbkdyb3Vwcy9yZXZpc2lvbnMvaW5kZXhlcy9fEAEaDQoJY29uZmlnS2V5EAEaCwoHdmVyc2lvbhACGgwKCF9fbmFtZV9fEAI');
        console.error('🔧 Or manually create an index on collection "revisions" with fields: configKey (Ascending), version (Descending)');
        
        // Return empty array as fallback instead of throwing error
        console.warn('⚠️ Returning empty revisions array due to missing index');
        return [];
      }
      
      console.error('❌ Error fetching revisions:', error.message);
      throw new Error(`Failed to fetch config revisions: ${error.message}`);
    }
  }

  // Belirli bir versiyona geri al
  async revertToVersion(key, targetVersion, userId, projectId = null) {
    try {
      console.log('🔄 Reverting config:', { key, targetVersion, userId, projectId });
      
      // Hedef versiyonu bul
      let revisionQuery = this.revisionsCollection
        .where('configKey', '==', key)
        .where('version', '==', targetVersion);
        
      if (projectId) {
        revisionQuery = revisionQuery.where('projectId', '==', projectId);
      }
      
      const revisionSnapshot = await revisionQuery.limit(1).get();

      if (revisionSnapshot.empty) {
        throw new Error('Target version not found');
      }

      const revisionDoc = revisionSnapshot.docs[0];
      const revisionData = revisionDoc.data();

      // Mevcut config'i al
      let configQuery = this.collection.where('key', '==', key);
      
      if (projectId) {
        configQuery = configQuery.where('projectId', '==', projectId);
      }
      
      const configSnapshot = await configQuery.limit(1).get();

      if (configSnapshot.empty) {
        throw new Error('Config not found');
      }

      const configDoc = configSnapshot.docs[0];
      const currentData = configDoc.data();

      console.log('📊 Revert details:', {
        currentVersion: currentData.version,
        targetVersion: targetVersion,
        currentValue: currentData.value,
        targetValue: revisionData.value
      });

      // Mevcut versiyonu revision olarak kaydet (eğer henüz kaydedilmemişse)
      try {
        let existingRevisionQuery = this.revisionsCollection
          .where('configKey', '==', key)
          .where('version', '==', currentData.version);
          
        if (projectId) {
          existingRevisionQuery = existingRevisionQuery.where('projectId', '==', projectId);
        }
        
        const existingRevisionSnapshot = await existingRevisionQuery.limit(1).get();

        if (existingRevisionSnapshot.empty) {
          await this.saveRevision({
            configKey: key,
            configId: configDoc.id,
            projectId: currentData.projectId,
            version: currentData.version || 0,
            value: currentData.value,
            description: currentData.description,
            updatedBy: currentData.updatedBy,
            updatedAt: currentData.updatedAt,
            reverted: false
          });
          console.log('✅ Current version saved as revision before revert');
        } else {
          console.log('✅ Current version already exists in revisions');
        }
      } catch (revisionError) {
        console.error('⚠️ Failed to save current version as revision:', revisionError.message);
      }

      // Hedef versiyona geri al (yeni versiyon oluşturmadan)
      const revertData = {
        value: revisionData.value,
        description: revisionData.description,
        updatedBy: userId,
        updatedAt: new Date()
      };

      await configDoc.ref.update(revertData);
      console.log('✅ Config reverted successfully to version', targetVersion, 'with value:', revisionData.value);

      // Tüm revision'lardan isCurrent flag'ini kaldır
      try {
        let allRevisionsQuery = this.revisionsCollection.where('configKey', '==', key);
        
        if (projectId) {
          allRevisionsQuery = allRevisionsQuery.where('projectId', '==', projectId);
        }
        
        const allRevisionsSnapshot = await allRevisionsQuery.get();

        const batch = this.revisionsCollection.firestore.batch();
        allRevisionsSnapshot.docs.forEach(doc => {
          batch.update(doc.ref, { isCurrent: false });
        });
        await batch.commit();
        console.log('✅ Cleared isCurrent flag from all revisions');
      } catch (clearError) {
        console.error('⚠️ Failed to clear isCurrent flags:', clearError.message);
      }

      // Revert edilen versiyonu current olarak işaretle
      try {
        await revisionDoc.ref.update({ 
          reverted: true,
          isCurrent: true 
        });
        console.log('✅ Reverted version marked as current:', {
          version: targetVersion,
          value: revisionData.value,
          description: revisionData.description
        });
      } catch (markError) {
        console.error('⚠️ Failed to mark reverted version as current:', markError.message);
      }

      return {
        id: configDoc.id,
        key: currentData.key,
        projectId: currentData.projectId,
        version: targetVersion, // Versiyon değişmiyor
        ...revertData,
        createdAt: currentData.createdAt?.toDate(),
        createdBy: currentData.createdBy
      };
    } catch (error) {
      throw new Error(`Failed to revert config: ${error.message}`);
    }
  }

  // Export all configs as JSON
  async exportConfigs(projectId = null) {
    try {
      console.log('📤 Exporting all configurations for projectId:', projectId);
      
      let query = this.collection.orderBy('createdAt', 'desc');
      
      if (projectId) {
        query = query.where('projectId', '==', projectId);
      }
      
      const snapshot = await query.get();

      const configs = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        const config = {
          key: data.key,
          value: data.value,
          description: data.description || '',
          projectId: data.projectId,
          countryOverrides: data.countryOverrides || {}
        };
        configs.push(config);
      });

      console.log('✅ Exported', configs.length, 'configurations');
      return configs;
    } catch (error) {
      throw new Error(`Failed to export configs: ${error.message}`);
    }
  }

  // Import configs from JSON
  async importConfigs(configsData, userId, options = {}, projectId = null) {
    try {
      console.log('📥 Importing configurations for projectId:', projectId, {
        configCount: configsData.length,
        options: options
      });

      if (!projectId) {
        throw new Error('Project ID is required for import');
      }

      const results = {
        created: 0,
        updated: 0,
        errors: [],
        total: configsData.length
      };

      for (const configData of configsData) {
        try {
          // Validate required fields
          if (!configData.key || !configData.value) {
            results.errors.push({
              key: configData.key || 'unknown',
              error: 'Missing required fields: key and value'
            });
            continue;
          }

          // Check if config already exists (in the same project)
          // Use projectId from imported data if it exists, otherwise use the current projectId
          const configProjectId = configData.projectId || projectId;
          
          if (configData.projectId && configData.projectId !== projectId) {
            console.log('🔍 Preserving projectId from imported data:', configData.projectId, 'instead of current projectId:', projectId);
          }
          
          const existingConfig = await this.getConfigByKey(configData.key, configProjectId);
          
          if (existingConfig) {
            if (options.updateExisting === false) {
              // Skip existing configs
              results.errors.push({
                key: configData.key,
                error: 'Configuration already exists and updateExisting is false'
              });
              continue;
            }

            // Update existing config
            const updateData = {
              value: configData.value,
              description: configData.description || existingConfig.description,
              updatedBy: userId
            };

            await this.updateConfig(configData.key, updateData, configProjectId);
            results.updated++;
            console.log('✅ Updated existing config:', configData.key);
          } else {
            // Create new config
            // Preserve projectId from imported data if it exists, otherwise use the current projectId
            const configProjectId = configData.projectId || projectId;
            const newConfigData = {
              key: configData.key,
              value: configData.value,
              description: configData.description || '',
              projectId: configProjectId,
              createdBy: userId,
              forceCreate: options.forceCreate || false
            };

            console.log('🔍 Creating config with data:', newConfigData);

            try {
              const createdConfig = await this.createConfig(newConfigData);
              
              // Eğer warning varsa, bunu results'a ekle
              if (createdConfig.warning) {
                results.warnings = results.warnings || [];
                results.warnings.push({
                  key: configData.key,
                  ...createdConfig.warning
                });
                console.log('⚠️ Created config with duplicate key warning:', configData.key);
              }
              
              results.created++;
              console.log('✅ Created new config:', configData.key);
            } catch (createError) {
              if (createError.message.includes('already exists')) {
                // Duplicate key hatası - skip et
                results.errors.push({
                  key: configData.key,
                  error: createError.message
                });
                continue;
              } else {
                throw createError;
              }
            }
          }

          // Handle country overrides if they exist
          if (configData.countryOverrides && Object.keys(configData.countryOverrides).length > 0) {
            for (const [country, value] of Object.entries(configData.countryOverrides)) {
              try {
                await this.updateCountryOverride(configData.key, country, value, userId, configProjectId);
                console.log('✅ Updated country override:', configData.key, country, value);
              } catch (overrideError) {
                console.error('⚠️ Failed to update country override:', configData.key, country, overrideError.message);
                results.errors.push({
                  key: configData.key,
                  country: country,
                  error: `Failed to update country override: ${overrideError.message}`
                });
              }
            }
          }

        } catch (configError) {
          console.error('❌ Error processing config:', configData.key, configError.message);
          results.errors.push({
            key: configData.key,
            error: configError.message
          });
        }
      }

      console.log('✅ Import completed:', {
        created: results.created,
        updated: results.updated,
        errors: results.errors.length,
        total: results.total
      });

      return results;
    } catch (error) {
      throw new Error(`Failed to import configs: ${error.message}`);
    }
  }

  // Validate import data
  validateImportData(configsData) {
    const errors = [];
    
    if (!Array.isArray(configsData)) {
      errors.push('Import data must be an array');
      return errors;
    }

    configsData.forEach((config, index) => {
      if (!config || typeof config !== 'object') {
        errors.push(`Config at index ${index} is not a valid object`);
        return;
      }

      if (!config.key || typeof config.key !== 'string') {
        errors.push(`Config at index ${index} has invalid or missing key`);
      }

      if (!config.value || typeof config.value !== 'string') {
        errors.push(`Config at index ${index} has invalid or missing value`);
      }

      if (config.countryOverrides && typeof config.countryOverrides !== 'object') {
        errors.push(`Config at index ${index} has invalid countryOverrides format`);
      }

      if (config.description && typeof config.description !== 'string') {
        errors.push(`Config at index ${index} has invalid description format`);
      }

      // Validate projectId if present
      if (config.projectId && typeof config.projectId !== 'string') {
        errors.push(`Config at index ${index} has invalid projectId format`);
      }
    });

    return errors;
  }

  // Check for duplicate keys in config data
  async checkDuplicateKeys(configsData, projectId = null) {
    try {
      const duplicates = [];
      const checkedKeys = new Set();

      for (const configData of configsData) {
        if (!configData.key) continue;

        // Check for duplicates within the provided data
        if (checkedKeys.has(configData.key)) {
          duplicates.push({
            key: configData.key,
            type: 'INTERNAL_DUPLICATE',
            message: `Duplicate key '${configData.key}' found within the provided data`
          });
          continue;
        }
        checkedKeys.add(configData.key);

        // Check for existing configs in database (in the same project)
        const existingConfig = await this.getConfigByKey(configData.key, projectId);
        if (existingConfig) {
          duplicates.push({
            key: configData.key,
            type: 'EXISTING_DUPLICATE',
            message: `Config with key '${configData.key}' already exists in project '${projectId}'`,
            existingConfig: {
              id: existingConfig.id,
              value: existingConfig.value,
              description: existingConfig.description,
              version: existingConfig.version
            }
          });
        }
      }

      return duplicates;
    } catch (error) {
      throw new Error(`Failed to check duplicate keys: ${error.message}`);
    }
  }
}

module.exports = new ConfigService();