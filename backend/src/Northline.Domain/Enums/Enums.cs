namespace Northline.Domain.Enums;

public enum UserRole
{
    Admin = 0,
    Manager = 1,
    Editor = 2,
    Viewer = 3
}

public enum Status
{
    Active = 0,
    Inactive = 1,
    Pending = 2,
    Suspended = 3
}

public enum Priority
{
    Low = 0,
    Medium = 1,
    High = 2,
    Urgent = 3
}

public enum OrderStatus
{
    Pending = 0,
    Processing = 1,
    Shipped = 2,
    Delivered = 3,
    Cancelled = 4,
    Refunded = 5
}

public enum PaymentStatus
{
    Paid = 0,
    Unpaid = 1,
    Refunded = 2,
    Partial = 3
}

public enum InvoiceStatus
{
    Draft = 0,
    Sent = 1,
    Paid = 2,
    Overdue = 3,
    Cancelled = 4
}

public enum TicketStatus
{
    Open = 0,
    InProgress = 1,
    Resolved = 2,
    Closed = 3
}

public enum ProductStatus
{
    InStock = 0,
    LowStock = 1,
    OutOfStock = 2,
    Discontinued = 3
}
