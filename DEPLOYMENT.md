# Deployment Guide - Children & Family Services Funding Portal

## Prerequisites

- Node.js 16+ installed
- PostgreSQL database access
- Git

## Backend Setup

1. **Install Backend Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   - Copy `.env.example` to `.env`
   - Update the database connection string (already configured)
   - Generate a secure JWT secret:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - Update `JWT_SECRET` in `.env` with the generated value

3. **Run Database Migrations**
   ```bash
   npm run migrate
   ```

4. **Seed Database (Optional)**
   ```bash
   npm run seed
   ```
   This creates:
   - Admin user: admin@example.com / admin123
   - Sample user: user@example.com / user123

5. **Start Backend Server**
   ```bash
   npm run server
   ```
   Server runs on http://localhost:3000

## Frontend Setup

1. **Install Frontend Dependencies**
   ```bash
   cd client
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```
   Frontend runs on http://localhost:5173

## Running Full Application

From the root directory:
```bash
npm run dev
```
This starts both backend and frontend concurrently.

## Building for Production

1. **Build Frontend**
   ```bash
   cd client
   npm run build
   ```
   This creates optimized files in `client/dist/`

2. **Start Production Server**
   ```bash
   NODE_ENV=production npm start
   ```

## Database Connection

The application is configured to use:
```
postgresql://database_database_jw74_user:3Liis4aLyfmUYIH6ORKRrSyRm0hY67hg@dpg-d62ftg7pm1nc73dv42a0-a/database_database_jw74
```

This connection string is already set in `.env` file.

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login
- GET `/api/auth/me` - Get current user
- PUT `/api/auth/profile` - Update profile
- PUT `/api/auth/change-password` - Change password

### Shelters
- GET `/api/shelters` - Get all shelters (admin)
- GET `/api/shelters/my-shelter` - Get user's shelter
- POST `/api/shelters` - Create shelter
- PUT `/api/shelters/:id` - Update shelter
- DELETE `/api/shelters/:id` - Delete shelter

### Funding Requests
- GET `/api/funding-requests/my-requests` - Get user's requests
- GET `/api/funding-requests` - Get all requests (admin)
- GET `/api/funding-requests/:id` - Get specific request
- POST `/api/funding-requests` - Create request
- PUT `/api/funding-requests/:id` - Update request
- POST `/api/funding-requests/:id/submit` - Submit for review
- POST `/api/funding-requests/:id/documents` - Upload documents
- DELETE `/api/funding-requests/:id` - Delete request

### Admin
- GET `/api/admin/dashboard` - Dashboard statistics
- PUT `/api/admin/funding-requests/:id/review` - Review request
- PUT `/api/admin/shelters/:id/verify` - Verify shelter
- GET `/api/admin/users` - Get all users
- PUT `/api/admin/users/:id/role` - Update user role
- PUT `/api/admin/users/:id/status` - Toggle user status

## Default Users

After running `npm run seed`:

**Admin Account:**
- Email: admin@example.com
- Password: admin123
- Role: admin

**User Account:**
- Email: user@example.com
- Password: user123
- Role: user

## Features

### For Shelter Organizations
1. Register shelter information
2. Create funding requests (initial or additional)
3. Upload supporting documents
4. Track request status
5. View reviewer feedback
6. Edit and resubmit requests

### For Administrators/Reviewers
1. View all shelters and requests
2. Review and approve/reject requests
3. Verify shelter registrations
4. Manage users and roles
5. View dashboard statistics

## Troubleshooting

### Database Connection Issues
- Verify the database connection string in `.env`
- Ensure PostgreSQL server is running
- Check network connectivity to database server

### Port Conflicts
- Backend default: 3000
- Frontend default: 5173
- Change ports in `.env` (backend) or `vite.config.js` (frontend)

### Migration Errors
- Drop all tables and re-run: `npm run migrate`
- Check database permissions

## Security Notes

1. **Change Default Credentials** - Update admin password after first login
2. **JWT Secret** - Use a strong, unique secret in production
3. **Environment Variables** - Never commit `.env` to version control
4. **File Uploads** - Files are stored in `uploads/` directory
5. **CORS** - Configure `CLIENT_URL` for production domain

## Support

For issues or questions:
1. Check application logs in console
2. Review API responses for error messages
3. Verify database connectivity
4. Ensure all dependencies are installed
