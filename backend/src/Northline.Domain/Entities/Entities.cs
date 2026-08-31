using Northline.Domain.Common;
using Northline.Domain.Enums;

namespace Northline.Domain.Entities;

public class User : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Avatar { get; set; }
    public UserRole Role { get; set; }
    public Status Status { get; set; }
    public string Phone { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public DateTime JoinedAt { get; set; }
    public DateTime LastActive { get; set; }
    
    // Navigation properties
    public virtual ICollection<Order>? Orders { get; set; }
    public virtual ICollection<Ticket>? AssignedTickets { get; set; }
}

public class Customer : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Avatar { get; set; }
    public string Phone { get; set; } = string.Empty;
    public string? Company { get; set; }
    public Status Status { get; set; }
    public int TotalOrders { get; set; }
    public decimal TotalSpent { get; set; }
    public string Street { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string Zip { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public DateTime JoinedAt { get; set; }
    
    public virtual ICollection<Order>? Orders { get; set; }
}

public class Employee : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Avatar { get; set; }
    public string Role { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public Status Status { get; set; }
    public decimal Salary { get; set; }
    public DateTime HireDate { get; set; }
    public Guid? ManagerId { get; set; }
    
    public virtual Employee? Manager { get; set; }
    public virtual ICollection<Employee>? Subordinates { get; set; }
}

public class Category : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int ProductCount { get; set; }
    public string? Image { get; set; }
    
    public virtual ICollection<Product>? Products { get; set; }
}

public class Product : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Sku { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public decimal Cost { get; set; }
    public int Stock { get; set; }
    public ProductStatus Status { get; set; }
    public string? Image { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal Rating { get; set; }
    public int Sales { get; set; }
    
    public virtual ICollection<OrderItem>? OrderItems { get; set; }
}

public class Order : BaseEntity
{
    public string OrderNumber { get; set; } = string.Empty;
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string? CustomerAvatar { get; set; }
    public decimal Total { get; set; }
    public OrderStatus Status { get; set; }
    public PaymentStatus PaymentStatus { get; set; }
    public string ShippingStreet { get; set; } = string.Empty;
    public string ShippingCity { get; set; } = string.Empty;
    public string ShippingState { get; set; } = string.Empty;
    public string ShippingZip { get; set; } = string.Empty;
    public string ShippingCountry { get; set; } = string.Empty;
    
    public virtual Customer? Customer { get; set; }
    public virtual ICollection<OrderItem>? Items { get; set; }
}

public class OrderItem : BaseEntity
{
    public Guid OrderId { get; set; }
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal Price { get; set; }
    
    public virtual Order? Order { get; set; }
    public virtual Product? Product { get; set; }
}

public class Invoice : BaseEntity
{
    public string InvoiceNumber { get; set; } = string.Empty;
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal Tax { get; set; }
    public decimal Total { get; set; }
    public InvoiceStatus Status { get; set; }
    public DateTime IssueDate { get; set; }
    public DateTime DueDate { get; set; }
}

public class Ticket : BaseEntity
{
    public string Subject { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string? CustomerAvatar { get; set; }
    public TicketStatus Status { get; set; }
    public Priority Priority { get; set; }
    public Guid? AssignedToId { get; set; }
    public DateTime UpdatedAt { get; set; }
    public int MessageCount { get; set; }
    
    public virtual User? AssignedTo { get; set; }
}

public class Role : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int UserCount { get; set; }
    public bool IsSystem { get; set; }
    
    public virtual ICollection<RolePermission>? RolePermissions { get; set; }
}

public class Permission : BaseEntity
{
    public string Key { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Group { get; set; } = string.Empty;
    
    public virtual ICollection<RolePermission>? RolePermissions { get; set; }
}

public class RolePermission : BaseEntity
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }
    
    public virtual Role? Role { get; set; }
    public virtual Permission? Permission { get; set; }
}

public class AuditLog : BaseEntity
{
    public string Actor { get; set; } = string.Empty;
    public string? ActorAvatar { get; set; }
    public string Action { get; set; } = string.Empty;
    public string Resource { get; set; } = string.Empty;
    public string ResourceId { get; set; } = string.Empty;
    public string IpAddress { get; set; } = string.Empty;
    public bool Success { get; set; }
}

public class Automation : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool Enabled { get; set; }
    public string Trigger { get; set; } = string.Empty;
    public string ConditionLogic { get; set; } = "all";
    public DateTime? LastRunAt { get; set; }
    public int RunCount { get; set; }
    
    public virtual ICollection<AutomationCondition>? Conditions { get; set; }
    public virtual ICollection<AutomationAction>? Actions { get; set; }
}

public class AutomationCondition : BaseEntity
{
    public Guid AutomationId { get; set; }
    public string Field { get; set; } = string.Empty;
    public string Operator { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    
    public virtual Automation? Automation { get; set; }
}

public class AutomationAction : BaseEntity
{
    public Guid AutomationId { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Config { get; set; } = string.Empty;
    
    public virtual Automation? Automation { get; set; }
}
