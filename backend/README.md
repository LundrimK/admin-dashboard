# Northline Backend - .NET 9 Clean Architecture

This is the backend implementation for the Northline application using **.NET 9** with **Clean Architecture** principles and **SQL Server** as the database.

## Architecture Overview

The solution follows Clean Architecture with four main layers:

```
Northline.sln
├── Northline.Domain          # Enterprise logic (Entities, Enums, Value Objects)
├── Northline.Application     # Application business rules (Commands, Queries, Handlers)
├── Northline.Infrastructure  # Implementation details (EF Core, Identity, External Services)
└── Northline.API             # Entry point (Controllers, Middleware, Configuration)
```

### Layer Responsibilities

1. **Domain Layer** (`Northline.Domain`)
   - Contains enterprise entities (User, Customer, Employee, Order, Product, etc.)
   - Enums and value objects
   - No dependencies on other layers
   - Pure domain logic

2. **Application Layer** (`Northline.Application`)
   - CQRS pattern using MediatR
   - Commands and Queries for each entity
   - Request handlers implementing business logic
   - FluentValidation validators
   - Pipeline behaviors (validation, logging, error handling)
   - Interfaces for infrastructure services

3. **Infrastructure Layer** (`Northline.Infrastructure`)
   - Entity Framework Core DbContext
   - SQL Server database configuration
   - Entity configurations
   - Implementation of external services (IAuthService, IEmailService)
   - Migrations

4. **API Layer** (`Northline.API`)
   - ASP.NET Core Web API controllers
   - Dependency injection setup
   - Authentication & Authorization (JWT Bearer)
   - Swagger/OpenAPI documentation
   - Serilog logging
   - CORS configuration

## Technologies & Libraries

- **.NET 9** - Latest LTS version
- **ASP.NET Core Web API** - RESTful API framework
- **Entity Framework Core 9** - ORM with SQL Server provider
- **MediatR 12** - CQRS and mediator pattern
- **FluentValidation 11** - Validation library
- **Serilog** - Structured logging
- **JWT Bearer Authentication** - Token-based security
- **Swagger/Swashbuckle** - API documentation

## Getting Started

### Prerequisites

- .NET 9 SDK
- SQL Server (Express or higher) or LocalDB
- Visual Studio 2022 / VS Code / Rider

### Database Setup

1. Update the connection string in `appsettings.json`:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost;Database=NorthlineDb;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

2. Apply migrations:
```bash
cd backend/src/Northline.Infrastructure
dotnet ef migrations add InitialCreate --startup-project ../Northline.API
dotnet ef database update --startup-project ../Northline.API
```

### Running the API

```bash
cd backend/src/Northline.API
dotnet run
```

The API will be available at:
- HTTP: `http://localhost:5000`
- HTTPS: `https://localhost:5001`
- Swagger UI: `https://localhost:5001/swagger`

## API Endpoints

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/{id}` - Get customer by ID
- `POST /api/customers` - Create new customer
- `PUT /api/customers/{id}` - Update customer
- `DELETE /api/customers/{id}` - Delete customer

### Employees
- `GET /api/employees` - Get all employees
- `GET /api/employees/{id}` - Get employee by ID
- `POST /api/employees` - Create new employee
- `PUT /api/employees/{id}` - Update employee
- `DELETE /api/employees/{id}` - Delete employee

### Users
- `GET /api/users` - Get all users
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

## Authentication

The API uses JWT Bearer token authentication. To access protected endpoints:

1. Include the `Authorization` header in your requests:
```
Authorization: Bearer <your_jwt_token>
```

2. Configure JWT settings in `appsettings.json`:
```json
"JwtSettings": {
  "SecretKey": "YourSuperSecretKeyThatIsLongEnoughForHS256!",
  "Issuer": "Northline.API",
  "Audience": "Northline.Frontend",
  "ExpirationInMinutes": 60
}
```

## Frontend Integration

Update your frontend API client to connect to the backend:

```typescript
// src/lib/api.ts
const API_BASE_URL = 'http://localhost:5000/api';

export const api = {
  async getCustomers() {
    const response = await fetch(`${API_BASE_URL}/customers`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  },
  // ... other methods
};
```

## Project Structure Details

### Application Layer Pattern

Each feature follows this structure:
```
Features/
├── Customers/
│   ├── CustomerCommands.cs    (DTOs, Commands, Queries)
│   ├── CustomerHandlers.cs    (Request Handlers)
│   └── Validators/
│       └── CustomerValidators.cs (FluentValidation)
```

### Common Patterns Used

1. **Soft Delete**: All entities have `IsDeleted` flag
2. **Audit Tracking**: `CreatedAt`, `UpdatedAt` timestamps
3. **Async/Await**: All I/O operations are asynchronous
4. **CancellationToken**: Support for request cancellation
5. **DTOs**: Separate DTOs from domain entities

## Next Steps

To complete the implementation:

1. ✅ Add Program.cs with dependency injection setup
2. ✅ Add Controllers for Customers and Employees
3. ✅ Add Entity configurations for SQL Server
4. ✅ Add appsettings.json with connection strings
5. ⏳ Implement AuthController for login/register
6. ⏳ Add remaining entity handlers (Products, Orders, Invoices, etc.)
7. ⏳ Implement IAuthService with JWT token generation
8. ⏳ Add seed data for development
9. ⏳ Create initial migration
10. ⏳ Add integration tests

## License

MIT
