using Microsoft.EntityFrameworkCore;

namespace Northline.Application.Features.Customers;

public class GetCustomersQueryHandler : IRequestHandler<GetCustomersQuery, List<CustomerDto>>
{
    private readonly IApplicationDbContext _context;

    public GetCustomersQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<CustomerDto>> Handle(GetCustomersQuery request, CancellationToken cancellationToken)
    {
        return await _context.Customers
            .Where(c => !c.IsDeleted)
            .Select(c => new CustomerDto
            {
                Id = c.Id,
                Name = c.Name,
                Email = c.Email,
                Avatar = c.Avatar,
                Phone = c.Phone,
                Company = c.Company,
                Status = c.Status.ToString(),
                TotalOrders = c.TotalOrders,
                TotalSpent = c.TotalSpent,
                Street = c.Street,
                City = c.City,
                State = c.State,
                Zip = c.Zip,
                Country = c.Country,
                JoinedAt = c.JoinedAt
            })
            .ToListAsync(cancellationToken);
    }
}

public class CreateCustomerCommandHandler : IRequestHandler<CreateCustomerCommand, CustomerDto>
{
    private readonly IApplicationDbContext _context;

    public CreateCustomerCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<CustomerDto> Handle(CreateCustomerCommand request, CancellationToken cancellationToken)
    {
        var customer = new Customer
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Email = request.Email,
            Phone = request.Phone,
            Company = request.Company,
            Status = Domain.Enums.Status.Active,
            TotalOrders = 0,
            TotalSpent = 0,
            Street = request.Street,
            City = request.City,
            State = request.State,
            Zip = request.Zip,
            Country = request.Country,
            JoinedAt = DateTime.UtcNow,
            Avatar = $"https://api.dicebear.com/9.x/avataaars/svg?seed={Uri.EscapeDataString(request.Name)}"
        };

        _context.Customers.Add(customer);
        await _context.SaveChangesAsync(cancellationToken);

        return new CustomerDto
        {
            Id = customer.Id,
            Name = customer.Name,
            Email = customer.Email,
            Avatar = customer.Avatar,
            Phone = customer.Phone,
            Company = customer.Company,
            Status = customer.Status.ToString(),
            TotalOrders = customer.TotalOrders,
            TotalSpent = customer.TotalSpent,
            Street = customer.Street,
            City = customer.City,
            State = customer.State,
            Zip = customer.Zip,
            Country = customer.Country,
            JoinedAt = customer.JoinedAt
        };
    }
}

public class UpdateCustomerCommandHandler : IRequestHandler<UpdateCustomerCommand, CustomerDto>
{
    private readonly IApplicationDbContext _context;

    public UpdateCustomerCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<CustomerDto> Handle(UpdateCustomerCommand request, CancellationToken cancellationToken)
    {
        var customer = await _context.Customers.FindAsync(new object[] { request.Id }, cancellationToken);
        if (customer == null || customer.IsDeleted)
            throw new NotFoundException("Customer not found");

        customer.Name = request.Name;
        customer.Email = request.Email;
        customer.Phone = request.Phone;
        customer.Company = request.Company;
        customer.Street = request.Street;
        customer.City = request.City;
        customer.State = request.State;
        customer.Zip = request.Zip;
        customer.Country = request.Country;
        customer.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return new CustomerDto
        {
            Id = customer.Id,
            Name = customer.Name,
            Email = customer.Email,
            Avatar = customer.Avatar,
            Phone = customer.Phone,
            Company = customer.Company,
            Status = customer.Status.ToString(),
            TotalOrders = customer.TotalOrders,
            TotalSpent = customer.TotalSpent,
            Street = customer.Street,
            City = customer.City,
            State = customer.State,
            Zip = customer.Zip,
            Country = customer.Country,
            JoinedAt = customer.JoinedAt
        };
    }
}

public class DeleteCustomerCommandHandler : IRequestHandler<DeleteCustomerCommand, bool>
{
    private readonly IApplicationDbContext _context;

    public DeleteCustomerCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<bool> Handle(DeleteCustomerCommand request, CancellationToken cancellationToken)
    {
        var customer = await _context.Customers.FindAsync(new object[] { request.Id }, cancellationToken);
        if (customer == null || customer.IsDeleted)
            return false;

        customer.IsDeleted = true;
        customer.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}

public class GetCustomerByIdQueryHandler : IRequestHandler<GetCustomerByIdQuery, CustomerDto?>
{
    private readonly IApplicationDbContext _context;

    public GetCustomerByIdQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<CustomerDto?> Handle(GetCustomerByIdQuery request, CancellationToken cancellationToken)
    {
        return await _context.Customers
            .Where(c => c.Id == request.Id && !c.IsDeleted)
            .Select(c => new CustomerDto
            {
                Id = c.Id,
                Name = c.Name,
                Email = c.Email,
                Avatar = c.Avatar,
                Phone = c.Phone,
                Company = c.Company,
                Status = c.Status.ToString(),
                TotalOrders = c.TotalOrders,
                TotalSpent = c.TotalSpent,
                Street = c.Street,
                City = c.City,
                State = c.State,
                Zip = c.Zip,
                Country = c.Country,
                JoinedAt = c.JoinedAt
            })
            .FirstOrDefaultAsync(cancellationToken);
    }
}
