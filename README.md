# Golden Touch Fabrics

E-commerce website for fabric store built with React and TypeScript.

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **UI**: shadcn-ui + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: SQLite (sql.js)
- **Authentication**: JWT (jose)

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install
```

### Development

Run both frontend and backend servers:

**Option 1 - Using batch file:**
```bash
start.bat
```

**Option 2 - Manual:**
```bash
# Terminal 1 - Backend Server
cd server
npm install
npm run dev

# Terminal 2 - Frontend Server
npm run dev
```

- Frontend: http://localhost:8080
- Backend API: http://localhost:3001/api

### Create Admin User

Before logging in, create the admin user:

```bash
cd server
npm run create-admin
```

**Default Admin Credentials:**
- **Email:** `admin@goldentouch.com`
- **Password:** `admin123`

Login page: http://localhost:8080/auth

### Build

```bash
npm run build
```

### Preview

```bash
npm run preview
```

## Project Structure

```
├── src/              # React application source
│   ├── components/   # React components
│   ├── pages/        # Page components
│   ├── lib/          # Utilities and API client
│   └── hooks/        # Custom React hooks
├── server/           # Express.js backend server
│   ├── index.js      # Main server file
│   ├── db-wrapper.js # SQLite database wrapper
│   └── init-db.sql   # Database schema
├── public/           # Static assets
└── dist/             # Build output
```

## API Endpoints

- `/api/auth/*` - Authentication endpoints
- `/api/banners/*` - Banner management
- `/api/branches/*` - Branch management
- `/api/phone-numbers/*` - Phone number management
- `/api/about-sections/*` - About sections management
- `/api/gallery/images/*` - Gallery image management
- `/api/inquiries/*` - Inquiry management
- `/api/site-settings/*` - Site settings management
- `/api/users/*` - User management (admin only)

## Environment Variables

Create a `.env` file in the root directory (optional):

```env
VITE_API_URL=http://localhost:3001/api
```

Create a `.env` file in the `server` directory (optional):

```env
PORT=3001
JWT_SECRET=your-secret-key-change-in-production
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

Private project
