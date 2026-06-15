# AuthApp

A production-ready full-stack authentication application built with Go (Gin), PostgreSQL, React, and JWT-based authentication with role-based access control (RBAC).

## Features

- **JWT Authentication**: Secure token-based authentication with configurable expiration
- **Role-Based Access Control (RBAC)**: Admin and User roles with middleware protection
- **Tasks CRUD**: Full task management with filtering, priorities, and status tracking
- **RESTful API**: Clean, well-documented API endpoints with versioning
- **Swagger Documentation**: Interactive API documentation at `/swagger/index.html`
- **PostgreSQL Database**: Persistent storage with automatic migrations
- **React Frontend**: Modern, responsive UI with protected routes
- **Docker Support**: Full containerization with Docker Compose
- **Soft Delete**: Data is soft-deleted, preserving data integrity
- **Input Validation**: Request body validation on all endpoints
- **API Versioning**: All endpoints prefixed with `/api/v1`

## Tech Stack

### Backend
- **Go 1.22**: Modern, performant backend
- **Gin**: High-performance HTTP web framework
- **GORM**: ORM library for Go
- **PostgreSQL**: Reliable, feature-rich database
- **JWT**: Secure token authentication
- **Swagger/OpenAPI**: API documentation

### Frontend
- **React 18**: Modern UI library
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **Vite**: Fast build tool and dev server
- **Lucide React**: Beautiful icons

## Project Structure

```
.
├── backend/
│   ├── main.go              # Application entry point
│   ├── models.go            # Database models (User, Task)
│   ├── auth.go              # Authentication handlers
│   ├── middleware.go        # Auth & RBAC middleware
│   ├── admin.go             # Admin routes
│   ├── tasks.go             # Tasks CRUD handlers
│   ├── docs/
│   │   └── swagger.json     # Swagger documentation
│   ├── Dockerfile           # Backend container
│   └── go.mod               # Go dependencies
├── src/
│   ├── components/
│   │   ├── LoginForm.tsx    # Login form component
│   │   ├── RegisterForm.tsx # Registration form component
│   │   ├── Dashboard.tsx    # User dashboard
│   │   ├── TasksList.tsx    # Task management UI
│   │   ├── UsersList.tsx    # Admin user management
│   │   ├── Profile.tsx      # Profile settings
│   │   └── Navigation.tsx   # Navigation bar
│   ├── hooks/
│   │   └── useAuth.tsx      # Authentication context/hook
│   ├── services/
│   │   └── api.ts           # API service layer
│   ├── types/
│   │   └── index.ts         # TypeScript types
│   ├── App.tsx              # Main application
│   └── main.tsx             # Entry point
├── frontend/
│   ├── Dockerfile           # Frontend container
│   └── nginx.conf           # Nginx configuration
├── docker-compose.yml       # Multi-container setup
├── package.json             # Frontend dependencies
└── README.md               # This file
```

## API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/health` | Health check |
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login user |

### Protected Endpoints (Authentication Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/profile` | Get current user profile |
| PUT | `/api/v1/profile` | Update current user profile |
| GET | `/api/v1/tasks` | Get all tasks (user: own, admin: all) |
| POST | `/api/v1/tasks` | Create a new task |
| GET | `/api/v1/tasks/:id` | Get task by ID |
| PUT | `/api/v1/tasks/:id` | Update task by ID |
| DELETE | `/api/v1/tasks/:id` | Delete task (soft delete) |

### Admin Endpoints (Admin Role Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/users` | Get all users |
| GET | `/api/v1/admin/users/:id` | Get user by ID |
| PUT | `/api/v1/admin/users/:id` | Update user by ID |
| DELETE | `/api/v1/admin/users/:id` | Delete user (soft delete) |

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Go 1.22+ (for local development)
- Node.js 18+ (for local development)

### Running with Docker Compose

1. Clone the repository:
```bash
git clone https://github.com/yourusername/authapp.git
cd authapp
```

2. Start the application:
```bash
docker-compose up -d
```

3. Access the application:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **Swagger Docs**: http://localhost:8080/swagger/index.html

### Local Development

#### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
go mod download
```

3. Set up environment variables:
```bash
export DATABASE_URL="host=localhost user=postgres password=postgres dbname=authapp port=5432 sslmode=disable"
export JWT_SECRET="your-secret-key"
export PORT="8080"
```

4. Run the server:
```bash
go run .
```

#### Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Set environment variables:
```bash
export VITE_API_URL="http://localhost:8080/api/v1"
```

3. Run development server:
```bash
npm run dev
```

## Environment Variables

### Backend

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Local PostgreSQL |
| `JWT_SECRET` | Secret key for JWT signing | `your-secret-key-change-in-production` |
| `PORT` | Server port | `8080` |
| `GIN_MODE` | Gin mode (debug/release) | `debug` |

### Frontend

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:8080/api/v1` |

## User Roles

### User
- Can register and login
- Can view and update own profile
- Can access dashboard

### Admin
- All User permissions, plus:
- Can view all users
- Can update any user
- Can delete users (soft delete)
- Can change user roles

## Database Schema

### Users Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | SERIAL | Primary key |
| `email` | VARCHAR(255) | Unique email address |
| `password` | VARCHAR(255) | Bcrypt hashed password |
| `first_name` | VARCHAR(100) | First name |
| `last_name` | VARCHAR(100) | Last name |
| `role` | VARCHAR(20) | Role (admin/user) |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |
| `deleted_at` | TIMESTAMP | Soft delete timestamp |

### Tasks Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | SERIAL | Primary key |
| `title` | VARCHAR(200) | Task title |
| `description` | TEXT | Task description |
| `status` | VARCHAR(20) | Status (pending/in_progress/completed) |
| `priority` | VARCHAR(20) | Priority (low/medium/high) |
| `user_id` | INTEGER | Foreign key to users |
| `due_date` | TIMESTAMP | Due date (optional) |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |
| `deleted_at` | TIMESTAMP | Soft delete timestamp |

## Security

- **Password Hashing**: Bcrypt with default cost
- **JWT Tokens**: HS256 signing algorithm, 24-hour expiration
- **CORS**: Configured for cross-origin requests
- **RBAC**: Role-based middleware protects admin endpoints
- **Input Validation**: Request body validation on all endpoints
- **Soft Delete**: Prevents accidental data loss

## Production Deployment

### Building for Production

1. Build the Docker images:
```bash
docker-compose build
```

2. Update environment variables for production:
   - Set a strong `JWT_SECRET`
   - Configure production database connection
   - Set `GIN_MODE=release`

3. Deploy with Docker Compose:
```bash
docker-compose up -d
```

### Recommended Stack

- **Reverse Proxy**: Nginx or Traefik
- **SSL/TLS**: Let's Encrypt certificates
- **Database**: Managed PostgreSQL (AWS RDS, Google Cloud SQL, etc.)
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack or similar

## Development

### Running Tests

```bash
# Backend tests
cd backend
go test ./...

# Frontend tests
npm test
```

### Building

```bash
# Backend
cd backend
go build -o authapp

# Frontend
npm run build
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Scalability Note

This application is designed with scalability in mind. Here are the key architectural decisions and recommendations for scaling:

### Current Architecture
- **Stateless API**: The backend is stateless, using JWT tokens for authentication. This allows horizontal scaling without session affinity.
- **Database Connection Pooling**: GORM manages database connections efficiently.
- **Soft Deletes**: Data integrity is maintained even with deletations, supporting audit trails.

### Scaling Strategies

#### Horizontal Scaling
- **Load Balancing**: Deploy multiple API instances behind a load balancer (nginx, HAProxy, or cloud L4/L7 balancers)
- **Container Orchestration**: Use Kubernetes for auto-scaling based on CPU/memory metrics or request rate
- **API Versioning**: The `/api/v1` prefix allows future API versions to coexist

#### Database Scaling
- **Read Replicas**: Offload read operations to read replicas for improved read performance
- **Connection Pooling**: Use PgBouncer for efficient database connection management
- **Sharding**: For large-scale deployments, shard by user_id or tenant_id

#### Caching (Optional: Redis)
```
Recommended caching strategies:
- Session tokens blacklist (for logout)
- Rate limiting counters
- Frequently accessed user profiles
- Task lists with filter results
```

#### Microservices Architecture (Future)
The current modular structure supports future migration to microservices:
- `auth.go` → Auth Service (handles authentication)
- `tasks.go` → Task Service (handles task management)
- `admin.go` → Admin Service (handles user management)

#### Performance Optimizations
- **Redis Caching**: Cache frequently accessed data (user profiles, task lists)
- **CDN**: Serve static frontend assets via CDN
- **Connection Pooling**: PgBouncer for efficient database connections
- **Logging**: Structured logging (JSON) for centralized log aggregation (ELK Stack)

#### Recommended Infrastructure
- **Small Scale**: Docker Compose on a single VM
- **Medium Scale**: Kubernetes cluster with 3-5 nodes + managed PostgreSQL
- **Large Scale**: Multi-region Kubernetes + read replicas + Redis cluster

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email support@example.com or open an issue in this repository.
