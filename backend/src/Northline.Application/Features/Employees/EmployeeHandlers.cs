using Microsoft.EntityFrameworkCore;
using Northline.Domain.Entities;
using Northline.Domain.Enums;

namespace Northline.Application.Features.Employees;

public class GetEmployeesQueryHandler : IRequestHandler<GetEmployeesQuery, List<EmployeeDto>>
{
    private readonly IApplicationDbContext _context;

    public GetEmployeesQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<EmployeeDto>> Handle(GetEmployeesQuery request, CancellationToken cancellationToken)
    {
        return await _context.Employees
            .Where(e => !e.IsDeleted)
            .Select(e => new EmployeeDto
            {
                Id = e.Id,
                Name = e.Name,
                Email = e.Email,
                Avatar = e.Avatar,
                Role = e.Role,
                Department = e.Department,
                Status = e.Status.ToString(),
                Salary = e.Salary,
                HireDate = e.HireDate,
                ManagerId = e.ManagerId,
                ManagerName = e.Manager != null ? e.Manager.Name : null
            })
            .ToListAsync(cancellationToken);
    }
}

public class GetEmployeeByIdQueryHandler : IRequestHandler<GetEmployeeByIdQuery, EmployeeDto?>
{
    private readonly IApplicationDbContext _context;

    public GetEmployeeByIdQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<EmployeeDto?> Handle(GetEmployeeByIdQuery request, CancellationToken cancellationToken)
    {
        return await _context.Employees
            .Where(e => e.Id == request.Id && !e.IsDeleted)
            .Select(e => new EmployeeDto
            {
                Id = e.Id,
                Name = e.Name,
                Email = e.Email,
                Avatar = e.Avatar,
                Role = e.Role,
                Department = e.Department,
                Status = e.Status.ToString(),
                Salary = e.Salary,
                HireDate = e.HireDate,
                ManagerId = e.ManagerId,
                ManagerName = e.Manager != null ? e.Manager.Name : null
            })
            .FirstOrDefaultAsync(cancellationToken);
    }
}

public class CreateEmployeeCommandHandler : IRequestHandler<CreateEmployeeCommand, EmployeeDto>
{
    private readonly IApplicationDbContext _context;

    public CreateEmployeeCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<EmployeeDto> Handle(CreateEmployeeCommand request, CancellationToken cancellationToken)
    {
        var employee = new Employee
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Email = request.Email,
            Role = request.Role,
            Department = request.Department,
            Status = Status.Active,
            Salary = request.Salary,
            HireDate = request.HireDate,
            ManagerId = request.ManagerId,
            Avatar = $"https://api.dicebear.com/9.x/avataaars/svg?seed={Uri.EscapeDataString(request.Name)}"
        };

        _context.Employees.Add(employee);
        await _context.SaveChangesAsync(cancellationToken);

        return new EmployeeDto
        {
            Id = employee.Id,
            Name = employee.Name,
            Email = employee.Email,
            Avatar = employee.Avatar,
            Role = employee.Role,
            Department = employee.Department,
            Status = employee.Status.ToString(),
            Salary = employee.Salary,
            HireDate = employee.HireDate,
            ManagerId = employee.ManagerId
        };
    }
}

public class UpdateEmployeeCommandHandler : IRequestHandler<UpdateEmployeeCommand, EmployeeDto>
{
    private readonly IApplicationDbContext _context;

    public UpdateEmployeeCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<EmployeeDto> Handle(UpdateEmployeeCommand request, CancellationToken cancellationToken)
    {
        var employee = await _context.Employees.FindAsync(new object[] { request.Id }, cancellationToken);
        if (employee == null || employee.IsDeleted)
            throw new NotFoundException("Employee not found");

        employee.Name = request.Name;
        employee.Email = request.Email;
        employee.Role = request.Role;
        employee.Department = request.Department;
        employee.Salary = request.Salary;
        employee.ManagerId = request.ManagerId;
        employee.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return new EmployeeDto
        {
            Id = employee.Id,
            Name = employee.Name,
            Email = employee.Email,
            Avatar = employee.Avatar,
            Role = employee.Role,
            Department = employee.Department,
            Status = employee.Status.ToString(),
            Salary = employee.Salary,
            HireDate = employee.HireDate,
            ManagerId = employee.ManagerId
        };
    }
}

public class DeleteEmployeeCommandHandler : IRequestHandler<DeleteEmployeeCommand, bool>
{
    private readonly IApplicationDbContext _context;

    public DeleteEmployeeCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<bool> Handle(DeleteEmployeeCommand request, CancellationToken cancellationToken)
    {
        var employee = await _context.Employees.FindAsync(new object[] { request.Id }, cancellationToken);
        if (employee == null || employee.IsDeleted)
            return false;

        employee.IsDeleted = true;
        employee.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}
