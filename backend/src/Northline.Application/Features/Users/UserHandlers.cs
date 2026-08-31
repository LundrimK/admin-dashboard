using Microsoft.EntityFrameworkCore;

namespace Northline.Application.Features.Users;

public class GetUsersQueryHandler : IRequestHandler<GetUsersQuery, List<UserDto>>
{
    private readonly IApplicationDbContext _context;

    public GetUsersQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<UserDto>> Handle(GetUsersQuery request, CancellationToken cancellationToken)
    {
        return await _context.Users
            .Where(u => !u.IsDeleted)
            .Select(u => new UserDto
            {
                Id = u.Id,
                Name = u.Name,
                Email = u.Email,
                Avatar = u.Avatar,
                Role = u.Role.ToString(),
                Status = u.Status.ToString(),
                Phone = u.Phone,
                Location = u.Location,
                Department = u.Department,
                JoinedAt = u.JoinedAt,
                LastActive = u.LastActive
            })
            .ToListAsync(cancellationToken);
    }
}

public class GetUserByIdQueryHandler : IRequestHandler<GetUserByIdQuery, UserDto?>
{
    private readonly IApplicationDbContext _context;

    public GetUserByIdQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<UserDto?> Handle(GetUserByIdQuery request, CancellationToken cancellationToken)
    {
        return await _context.Users
            .Where(u => u.Id == request.Id && !u.IsDeleted)
            .Select(u => new UserDto
            {
                Id = u.Id,
                Name = u.Name,
                Email = u.Email,
                Avatar = u.Avatar,
                Role = u.Role.ToString(),
                Status = u.Status.ToString(),
                Phone = u.Phone,
                Location = u.Location,
                Department = u.Department,
                JoinedAt = u.JoinedAt,
                LastActive = u.LastActive
            })
            .FirstOrDefaultAsync(cancellationToken);
    }
}

public class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, UserDto>
{
    private readonly IApplicationDbContext _context;

    public CreateUserCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<UserDto> Handle(CreateUserCommand request, CancellationToken cancellationToken)
    {
        var user = new User
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Email = request.Email,
            Role = Enum.Parse<Domain.Enums.UserRole>(request.Role, true),
            Status = Domain.Enums.Status.Active,
            Phone = request.Phone,
            Location = request.Location,
            Department = request.Department,
            JoinedAt = DateTime.UtcNow,
            LastActive = DateTime.UtcNow,
            Avatar = $"https://api.dicebear.com/9.x/avataaars/svg?seed={Uri.EscapeDataString(request.Name)}"
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync(cancellationToken);

        return new UserDto
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Avatar = user.Avatar,
            Role = user.Role.ToString(),
            Status = user.Status.ToString(),
            Phone = user.Phone,
            Location = user.Location,
            Department = user.Department,
            JoinedAt = user.JoinedAt,
            LastActive = user.LastActive
        };
    }
}

public class UpdateUserCommandHandler : IRequestHandler<UpdateUserCommand, UserDto>
{
    private readonly IApplicationDbContext _context;

    public UpdateUserCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<UserDto> Handle(UpdateUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _context.Users.FindAsync(new object[] { request.Id }, cancellationToken);
        if (user == null || user.IsDeleted)
            throw new NotFoundException("User not found");

        user.Name = request.Name;
        user.Email = request.Email;
        user.Role = Enum.Parse<Domain.Enums.UserRole>(request.Role, true);
        user.Phone = request.Phone;
        user.Location = request.Location;
        user.Department = request.Department;
        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return new UserDto
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Avatar = user.Avatar,
            Role = user.Role.ToString(),
            Status = user.Status.ToString(),
            Phone = user.Phone,
            Location = user.Location,
            Department = user.Department,
            JoinedAt = user.JoinedAt,
            LastActive = user.LastActive
        };
    }
}

public class DeleteUserCommandHandler : IRequestHandler<DeleteUserCommand, bool>
{
    private readonly IApplicationDbContext _context;

    public DeleteUserCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<bool> Handle(DeleteUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _context.Users.FindAsync(new object[] { request.Id }, cancellationToken);
        if (user == null || user.IsDeleted)
            return false;

        user.IsDeleted = true;
        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}

public class NotFoundException : Exception
{
    public NotFoundException(string message) : base(message) { }
}
