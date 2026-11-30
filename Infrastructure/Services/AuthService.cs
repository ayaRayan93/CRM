using BCrypt.Net;
using Application.Interfaces;
using Dapper;
using Domian.Entities;
using Microsoft.Extensions.Configuration;
using System.Security.Claims;
using System.Text;
using Application;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;

namespace Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly IDbConnectionFactory _factory;
    private readonly IConfiguration _config;

    public AuthService(IDbConnectionFactory factory, IConfiguration config)
    {
        _factory = factory;
        _config = config;
    }

    public async Task<(User? user, string? token)> LoginAsync(string email, string password)
    {
        using var db = _factory.CreateConnection();
        const string sql = @"
            SELECT u.UserID, u.Username, u.Email, u.FullName, u.Phone,
                   u.PasswordHash, u.PasswordSalt, u.RoleID, r.RoleName,
                   u.ManagerID, u.IsActive, u.LastLoginAt, u.CreatedAt
            FROM core.Users u
            JOIN core.Roles r ON r.RoleID = u.RoleID
            WHERE u.Email = @email AND u.IsActive = 1";

        var row = await db.QuerySingleOrDefaultAsync<dynamic>(sql, new { email });
        if (row is null) return (null, null);

        var hash = (byte[])row.PasswordHash;
        // ⚠️ مثال مبسّط: هنا نفترض أن BCrypt يُستخدم للتخزين (بدلاً من Salt اليدوي)
        // استبدلها بمنطقك الحقيقي
        if (!BCrypt.Verify(password, Encoding.UTF8.GetString(hash)))
            return (null, null);

        var user = new User
        {
            UserID = (int)row.UserID,
            Username = (string)row.Username,
            Email = (string)row.Email,
            FullName = (string)row.FullName,
            Phone = (string?)row.Phone,
            RoleID = (int)row.RoleID,
            RoleName = (string)row.RoleName,
            ManagerID = (int?)row.ManagerID,
            IsActive = (bool)row.IsActive,
            LastLoginAt = (DateTime?)row.LastLoginAt,
            CreatedAt = (DateTime)row.CreatedAt
        };

        // تحديث LastLoginAt
        await db.ExecuteAsync(
            "UPDATE core.Users SET LastLoginAt = SYSUTCDATETIME() WHERE UserID = @id",
            new { id = user.UserID });

        var token = GenerateToken(user);
        return (user, token);
    }

    private string GenerateToken(User user)
    {
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.UserID.ToString()),
            new Claim(ClaimTypes.NameIdentifier, user.UserID.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Role, user.RoleName),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var expires = DateTime.UtcNow.AddHours(
            double.Parse(_config["Jwt:ExpireHours"] ?? "8"));

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: expires,
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}