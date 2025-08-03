# Firebase Konfigürasyon Rehberi

## 🔥 Firebase Authentication Setup

Bu rehber, performance testlerinin Firebase authentication ile çalışması için gerekli konfigürasyonu açıklar.

### 1. Firebase Console'dan API Key Alma

1. [Firebase Console](https://console.firebase.google.com/)'a gidin
2. Projenizi seçin
3. **Project Settings** (⚙️) > **General** sekmesine gidin
4. **Web API Key**'i kopyalayın

### 2. Test Kullanıcısı Oluşturma

1. Firebase Console'da **Authentication** > **Users** sekmesine gidin
2. **Add User** butonuna tıklayın
3. Test kullanıcısı oluşturun:
   - Email: `test@example.com` (veya istediğiniz email)
   - Password: `testpassword123` (veya istediğiniz şifre)

### 3. Environment Değişkenlerini Ayarlama

Backend klasöründe `.env` dosyası oluşturun:

```bash
# Server Configuration
PORT=3000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:8080

# API Token for mobile clients
API_TOKEN=your-secure-api-token-here

# Test Configuration
TEST_URL=http://localhost:3001
TEST_EMAIL=test@example.com  # Firebase'de oluşturduğunuz test kullanıcısı
TEST_PASSWORD=testpassword123  # Firebase'de oluşturduğunuz test şifresi

# Firebase Configuration
FIREBASE_API_KEY=AIzaSy...  # Firebase Console'dan aldığınız Web API Key
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
```

### 4. Test Etme

Konfigürasyonu test etmek için:

```bash
cd codeway-config-backend
npm run test:performance
```

### 5. Hata Giderme

#### "Firebase token alınamadı" Hatası

Bu hata şu sebeplerden olabilir:

1. **FIREBASE_API_KEY eksik**: `.env` dosyasında `FIREBASE_API_KEY` tanımlı değil
2. **Test kullanıcısı yok**: Firebase Authentication'da test kullanıcısı oluşturulmamış
3. **Yanlış email/şifre**: TEST_EMAIL ve TEST_PASSWORD yanlış
4. **API Key yanlış**: Firebase Console'dan yanlış API key kopyalanmış

#### Kontrol Listesi

- [ ] Firebase Console'dan Web API Key alındı
- [ ] `.env` dosyasında `FIREBASE_API_KEY` tanımlı
- [ ] Firebase Authentication'da test kullanıcısı oluşturuldu
- [ ] `.env` dosyasında `TEST_EMAIL` ve `TEST_PASSWORD` doğru
- [ ] Backend sunucusu çalışıyor (`npm start`)

### 6. Güvenlik Notları

- Test kullanıcısı sadece test amaçlı kullanılmalı
- Production'da gerçek kullanıcı bilgileri kullanmayın
- API Key'i güvenli tutun ve version control'e eklemeyin

### 7. Firebase Admin SDK vs Firebase Auth REST API

Bu projede iki farklı Firebase servisi kullanılıyor:

1. **Firebase Admin SDK**: Backend'de kullanıcı doğrulama ve database işlemleri için
2. **Firebase Auth REST API**: Performance testlerinde token almak için

Her ikisi için de ayrı konfigürasyon gerekli:
- Admin SDK: Service Account JSON dosyası veya environment variables
- Auth REST API: Web API Key 