# Project-Based Configuration System

Bu dokümantasyon, proje bazlı konfigürasyon sisteminin nasıl çalıştığını açıklar.

## Genel Bakış

Artık tüm konfigürasyon parametreleri bir `projectId` alanı taşır ve Firestore'da proje bazlı saklanır. Bu sayede farklı projeler için aynı parametre anahtarları kullanılabilir.

## Veri Yapısı

### Firestore Koleksiyonları

#### `configurations` Koleksiyonu
```javascript
{
  id: "auto-generated",
  key: "parameter_key",
  value: "parameter_value",
  description: "Parameter description",
  projectId: "project-1", // YENİ ALAN
  version: 1,
  createdBy: "user_id",
  createdAt: Timestamp,
  updatedAt: Timestamp,
  countryOverrides: {
    "TR": "turkish_value",
    "US": "english_value"
  }
}
```

#### `revisions` Koleksiyonu
```javascript
{
  id: "auto-generated",
  configKey: "parameter_key",
  configId: "config_document_id",
  projectId: "project-1", // YENİ ALAN
  version: 1,
  value: "parameter_value",
  description: "Parameter description",
  updatedBy: "user_id",
  updatedAt: Timestamp,
  createdAt: Timestamp,
  reverted: false,
  isCurrent: false
}
```

## Backend API Değişiklikleri

### Endpoint'ler

Tüm endpoint'ler artık `projectId` parametresini destekler:

#### 1. Konfigürasyon Oluşturma
```http
POST /api/config
Content-Type: application/json
x-project-id: project-1

{
  "key": "parameter_key",
  "value": "parameter_value",
  "description": "Description",
  "projectId": "project-1"
}
```

#### 2. Konfigürasyonları Listeleme
```http
GET /api/config/admin?projectId=project-1
```

#### 3. Konfigürasyon Güncelleme
```http
PUT /api/config/parameter_key
Content-Type: application/json
x-project-id: project-1

{
  "value": "new_value",
  "description": "Updated description",
  "version": 1,
  "projectId": "project-1"
}
```

#### 4. Konfigürasyon Silme
```http
DELETE /api/config/parameter_key?projectId=project-1
```

#### 5. Konfigürasyon Varlık Kontrolü
```http
GET /api/config/parameter_key/exists?projectId=project-1
```

#### 6. Revizyon Geçmişi
```http
GET /api/config/parameter_key/revisions?projectId=project-1
```

#### 7. Versiyona Geri Alma
```http
POST /api/config/parameter_key/revert
Content-Type: application/json
x-project-id: project-1

{
  "version": 2,
  "projectId": "project-1"
}
```

#### 8. Export/Import
```http
GET /api/config/export?projectId=project-1
POST /api/config/import
Content-Type: application/json
x-project-id: project-1

{
  "configs": [...],
  "options": {...},
  "projectId": "project-1"
}
```

### ProjectId Kaynakları

`projectId` aşağıdaki kaynaklardan sırasıyla alınır:

1. **Request Body** - POST/PUT isteklerinde
2. **Query Parameters** - GET/DELETE isteklerinde
3. **Header** - `x-project-id` header'ında
4. **Fallback** - Eğer hiçbiri yoksa hata döner

## Frontend Değişiklikleri

### Yeni Bileşenler

#### ProjectSelector.vue
- Proje seçimi için dropdown
- Mevcut proje bilgisi gösterimi
- Proje değişikliğinde otomatik config yenileme

### Store Güncellemeleri

#### config.ts
- `currentProjectId` state'i eklendi
- Tüm API çağrıları `projectId` parametresi alır
- Proje değişikliğinde otomatik veri yenileme

### API Service Güncellemeleri

#### api.ts
- Tüm endpoint'ler `projectId` parametresi alır
- Header'larda `x-project-id` gönderilir
- Query parametrelerinde `projectId` kullanılır

## Kullanım Senaryoları

### 1. Yeni Proje Oluşturma
1. ProjectSelector'dan proje seç
2. Konfigürasyonları ekle
3. Tüm işlemler seçili proje için yapılır

### 2. Proje Değiştirme
1. ProjectSelector'dan farklı proje seç
2. Otomatik olarak yeni projenin konfigürasyonları yüklenir
3. Form'lar temizlenir

### 3. Aynı Parametre Farklı Projelerde
```javascript
// Proje 1
{
  "key": "api_url",
  "value": "https://api.project1.com",
  "projectId": "project-1"
}

// Proje 2
{
  "key": "api_url", 
  "value": "https://api.project2.com",
  "projectId": "project-2"
}
```

## Güvenlik ve Doğrulama

### Backend Doğrulamaları
- Tüm endpoint'ler `projectId` gerektirir
- Eksik `projectId` durumunda 400 hatası döner
- Konfigürasyon işlemleri sadece ilgili proje için yapılır

### Frontend Doğrulamaları
- Proje seçilmeden işlem yapılamaz
- Proje değişikliğinde form'lar temizlenir
- Hata durumlarında kullanıcı bilgilendirilir

## Test Etme

### Backend Test
```bash
cd codeway-config-backend
node test-project-config.js
```

### Frontend Test
1. Uygulamayı başlat
2. ProjectSelector'dan proje seç
3. Konfigürasyon ekle/güncelle/sil
4. Proje değiştir ve farklı konfigürasyonların yüklendiğini doğrula

## Migration Notları

### Mevcut Veriler
- Mevcut konfigürasyonlar `projectId: null` ile işaretlenir
- Geriye uyumluluk için `projectId` null olabilir
- Yeni konfigürasyonlar için `projectId` zorunludur

### Firestore Index'leri
Aşağıdaki composite index'ler gerekebilir:

```
configurations: projectId (Ascending), createdAt (Descending)
configurations: projectId (Ascending), key (Ascending)
revisions: projectId (Ascending), configKey (Ascending), version (Descending)
```

## Gelecek Geliştirmeler

1. **Proje Yönetimi API'si** - Proje CRUD işlemleri
2. **Proje İzinleri** - Kullanıcı bazlı proje erişimi
3. **Proje Şablonları** - Hazır konfigürasyon şablonları
4. **Proje Kopyalama** - Bir projeden diğerine konfigürasyon kopyalama
5. **Proje İstatistikleri** - Proje bazlı kullanım istatistikleri 