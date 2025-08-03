# Codeway Configuration Backend API

A Node.js REST API for managing application configuration parameters with Firebase authentication and Firestore database.

## Features

- 🔐 Firebase Authentication for admin panel users
- 🔑 API Token authentication for mobile clients
- 📊 Configuration management with conflict prevention
- 🌍 Country-based configuration overrides (Bonus feature)
- 🚀 Bulk operations support
- 📝 Comprehensive logging and error handling
- 🛡️ Security middleware (Helmet, CORS, Rate limiting)
- 📦 Environment-based configuration

## API Endpoints

### Public Endpoints (Mobile Clients)
- `GET /api/config/public` - Get configuration data (requires API token)
- `GET /health` - Health check endpoint

### Admin Endpoints (Panel Users)
- `GET /api/config/admin` - Get all configuration data
- `POST /api/config` - Create new configuration parameter
- `PUT /api/config/:key` - Update configuration parameter
- `DELETE /api/config/:key` - Delete configuration parameter
- `GET /api/config/:key` - Get specific configuration parameter
- `GET /api/config/:key/conflict-check` - Check for conflicts before update
- `POST /api/config/bulk` - Bulk create configuration parameters

### Country Override Endpoints (Bonus)
- `PUT /api/config/:key/country/:country` - Add/update country override
- `DELETE /api/config/:key/country/:country` - Delete country override

### Authentication Endpoints
- `GET /api/auth/me` - Get current user information
- `POST /api/auth/users` - Create new user (Admin only)
- `PUT /api/auth/users/:uid` - Update user (Admin only)
- `DELETE /api/auth/users/:uid` - Delete user (Admin only)
- `GET /api/auth/users` - List all users (Admin only)
- `POST /api/auth/custom-token` - Create custom token (Admin only)

## Prerequisites

- Node.js (v14 or higher)
- Firebase project with Firestore database
- Firebase Admin SDK service account

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd codeway-config-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp env.example .env
```

4. Configure environment variables in `.env`:
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:8080

# API Token for mobile clients
API_TOKEN=your-secure-api-token-here

# Firebase Configuration
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
```

## Firebase Setup

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore Database
3. Enable Authentication (Email/Password)
4. Create a service account:
   - Go to Project Settings > Service Accounts
   - Click "Generate new private key"
   - Download the JSON file
   - Use the values in your `.env` file

## Firestore Index Setup

### Important: Required Index for Revision History

The revision history feature requires a composite index in Firestore. If you encounter a "FAILED_PRECONDITION" error when accessing revision history, you need to create this index:

#### Option 1: Use the Direct Link
Click this link to create the required index:
```
https://console.firebase.google.com/v1/r/project/codeway-cabd2/firestore/indexes?create_composite=Ck9wcm9qZWN0cy9jb2Rld2F5LWNhYmQyL2RhdGFiYXNlcy8oZGVmYXVsdCkvY29sbGVjdGlvbkdyb3Vwcy9yZXZpc2lvbnMvaW5kZXhlcy9fEAEaDQoJY29uZmlnS2V5EAEaCwoHdmVyc2lvbhACGgwKCF9fbmFtZV9fEAI
```

#### Option 2: Manual Creation
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `codeway-cabd2`
3. Navigate to Firestore Database > Indexes
4. Click "Create Index"
5. Set Collection ID: `revisions`
6. Add fields:
   - `configKey` (Ascending)
   - `version` (Descending)
7. Click "Create"

#### Option 3: Run the Helper Script
```bash
node create-firestore-index.js
```

**Note:** After creating the index, it may take a few minutes to build. Once built, the revision history feature will work properly.

## Usage

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Seed Database
```bash
npm run seed
```

## API Usage Examples

### Get Public Configuration (Mobile Client)
```bash
curl -X GET "http://localhost:3000/api/config/public" \
  -H "Authorization: Bearer your-api-token"
```

### Get Admin Configuration (Panel User)
```bash
curl -X GET "http://localhost:3000/api/config/admin" \
  -H "Authorization: Bearer your-firebase-id-token"
```

### Create Configuration Parameter
```bash
curl -X POST "http://localhost:3000/api/config" \
  -H "Authorization: Bearer your-firebase-id-token" \
  -H "Content-Type: application/json" \
  -d '{
    "key": "newParameter",
    "value": "newValue",
    "description": "Description of the parameter"
  }'
```

### Update Configuration Parameter
```bash
curl -X PUT "http://localhost:3000/api/config/newParameter" \
  -H "Authorization: Bearer your-firebase-id-token" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "updatedValue",
    "description": "Updated description",
    "version": 1
  }'
```

### Add Country Override
```bash
curl -X PUT "http://localhost:3000/api/config/latestVersion/country/TR" \
  -H "Authorization: Bearer your-firebase-id-token" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "2.2"
  }'
```

## Configuration Data Structure

### Sample Configuration Response
```json
{
  "freeUsageLimit": 5,
  "supportEmail": "support@codeway.co",
  "privacyPage": "https://codeway.com/privacy_en.html",
  "minimumVersion": "1.0",
  "latestVersion": "2.1",
  "compressionQuality": 0.7,
  "btnText": "Try now!"
}
```

### Configuration with Country Overrides
```json
{
  "latestVersion": "2.2",
  "btnText": "Hemen Dene!"
}
```

## Conflict Prevention

The API implements optimistic locking to prevent conflicts when multiple users edit the same configuration:

1. Each configuration has a `version` field
2. When updating, include the current version in the request
3. If the server version is higher, the update fails with a conflict error
4. Use the conflict check endpoint to verify before updating

## Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS Protection**: Configurable origins
- **Helmet**: Security headers
- **Input Validation**: Joi schema validation
- **Authentication**: Firebase ID tokens and API tokens
- **Error Handling**: Comprehensive error responses

## Deployment

### Heroku
1. Create a Heroku app
2. Set environment variables in Heroku dashboard
3. Deploy using Git:
```bash
heroku git:remote -a your-app-name
git push heroku main
```

### Google Cloud Platform
1. Create a GCP project
2. Enable Cloud Run
3. Build and deploy:
```bash
gcloud run deploy codeway-config-api \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

### Docker
1. Build the image:
```bash
docker build -t codeway-config-backend .
```

2. Run the container:
```bash
docker run -p 3000:3000 --env-file .env codeway-config-backend
```

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment | No | development |
| `FRONTEND_URL` | CORS origin | No | * |
| `API_TOKEN` | Mobile client token | Yes | - |
| `FIREBASE_PROJECT_ID` | Firebase project ID | Yes | - |
| `FIREBASE_PRIVATE_KEY_ID` | Firebase private key ID | Yes | - |
| `FIREBASE_PRIVATE_KEY` | Firebase private key | Yes | - |
| `FIREBASE_CLIENT_EMAIL` | Firebase client email | Yes | - |
| `FIREBASE_CLIENT_ID` | Firebase client ID | Yes | - |
| `FIREBASE_AUTH_URI` | Firebase auth URI | Yes | - |
| `FIREBASE_TOKEN_URI` | Firebase token URI | Yes | - |

## Project Structure

```
src/
├── app.js                 # Express app configuration
├── server.js              # Server entry point
├── config/
│   └── firebase.js        # Firebase configuration
├── controllers/
│   ├── authController.js   # Authentication controller
│   └── configController.js # Configuration controller
├── middlewares/
│   ├── auth.js            # Authentication middleware
│   ├── errorHandler.js    # Error handling middleware
│   └── validation.js      # Input validation middleware
├── routes/
│   ├── index.js           # Main router
│   ├── auth.js            # Auth routes
│   └── config.js          # Config routes
├── services/
│   ├── configService.js   # Configuration service
│   └── firebaseService.js # Firebase service
└── utils/
    ├── constants.js        # Application constants
    ├── helpers.js          # Helper functions
    ├── logger.js           # Logging utility
    └── seedData.js         # Database seeding
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

ISC License

## Support

For support, email support@codeway.co or create an issue in the repository.
