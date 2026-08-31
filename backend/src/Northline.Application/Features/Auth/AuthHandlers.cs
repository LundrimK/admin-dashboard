using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace Northline.Application.Features.Auth;

public class LoginHandler : IRequestHandler<LoginCommand, AuthResult>
{
    private readonly IApplicationDbContext _context;
    private readonly IAuthService _authService;
    private readonly IConfiguration _configuration;

    public LoginHandler(IApplicationDbContext context, IAuthService authService, IConfiguration configuration)
    {
        _context = context;
        _authService = authService;
        _configuration = configuration;
    }

    public async Task<AuthResult> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var user = await _authService.GetUserByEmail(request.Email);
        
        if (user == null)
        {
            return new AuthResult { Success = false, Error = "Invalid credentials" };
        }

        // In production, verify password hash here
        // For now, accept any password with 6+ chars
        if (request.Password.Length < 6)
        {
            return new AuthResult { Success = false, Error = "Invalid credentials" };
        }

        var accessToken = _authService.GenerateJwtToken(user);
        var refreshToken = _authService.GenerateRefreshToken();

        return new AuthResult
        {
            Success = true,
            AccessToken = accessToken,
            RefreshToken = refreshToken
        };
    }
}

public class RegisterHandler : IRequestHandler<RegisterCommand, AuthResult>
{
    private readonly IApplicationDbContext _context;
    private readonly IAuthService _authService;
    private readonly IConfiguration _configuration;

    public RegisterHandler(IApplicationDbContext context, IAuthService authService, IConfiguration configuration)
    {
        _context = context;
        _authService = authService;
        _configuration = configuration;
    }

    public async Task<AuthResult> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        // Check if user already exists
        var existingUser = await _authService.GetUserByEmail(request.Email);
        if (existingUser != null)
        {
            return new AuthResult { Success = false, Error = "User already exists" };
        }

        // Create new user
        var user = new User
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Email = request.Email,
            Role = Domain.Enums.UserRole.Admin,
            Status = Domain.Enums.Status.Active,
            Phone = "",
            Location = "",
            Department = "Default",
            JoinedAt = DateTime.UtcNow,
            LastActive = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync(cancellationToken);

        var accessToken = _authService.GenerateJwtToken(user);
        var refreshToken = _authService.GenerateRefreshToken();

        return new AuthResult
        {
            Success = true,
            AccessToken = accessToken,
            RefreshToken = refreshToken
        };
    }
}
