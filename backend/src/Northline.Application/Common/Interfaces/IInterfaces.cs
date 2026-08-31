using MediatR;

namespace Northline.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<User> Users { get; }
    DbSet<Customer> Customers { get; }
    DbSet<Employee> Employees { get; }
    DbSet<Category> Categories { get; }
    DbSet<Product> Products { get; }
    DbSet<Order> Orders { get; }
    DbSet<OrderItem> OrderItems { get; }
    DbSet<Invoice> Invoices { get; }
    DbSet<Ticket> Tickets { get; }
    DbSet<Role> Roles { get; }
    DbSet<Permission> Permissions { get; }
    DbSet<RolePermission> RolePermissions { get; }
    DbSet<AuditLog> AuditLogs { get; }
    DbSet<Automation> Automations { get; }
    DbSet<AutomationCondition> AutomationConditions { get; }
    DbSet<AutomationAction> AutomationActions { get; }
    
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}

public interface IAuthService
{
    Task<string> GenerateJwtToken(User user);
    Task<string> GenerateRefreshToken();
    Task<bool> ValidateToken(string token);
    Task<User?> GetUserByEmail(string email);
}

public interface IDateTimeService
{
    DateTime Now { get; }
    DateTime UtcNow { get; }
}

public interface IEmailService
{
    Task SendEmailAsync(string to, string subject, string body);
}
