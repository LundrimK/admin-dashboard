using Northline.Domain.Entities;

namespace Northline.Application.Features.Employees;

public class EmployeeDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Avatar { get; set; }
    public string Role { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal Salary { get; set; }
    public DateTime HireDate { get; set; }
    public Guid? ManagerId { get; set; }
    public string? ManagerName { get; set; }
}

public class GetEmployeesQuery : IRequest<List<EmployeeDto>> { }

public class GetEmployeeByIdQuery : IRequest<EmployeeDto?>
{
    public Guid Id { get; set; }
}

public class CreateEmployeeCommand : IRequest<EmployeeDto>
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public decimal Salary { get; set; }
    public DateTime HireDate { get; set; }
    public Guid? ManagerId { get; set; }
}

public class UpdateEmployeeCommand : IRequest<EmployeeDto>
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public decimal Salary { get; set; }
    public Guid? ManagerId { get; set; }
}

public class DeleteEmployeeCommand : IRequest<bool>
{
    public Guid Id { get; set; }
}
