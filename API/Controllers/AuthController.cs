using Application;
using Application.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;
    public AuthController(IAuthService auth) => _auth = auth;

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        var (user, token) = await _auth.LoginAsync(req.Email, req.Password);
        if (user is null || token is null)
            return Unauthorized(new { message = "بيانات الدخول غير صحيحة" });

        return Ok(new LoginResponse(
            token, user.UserID, user.FullName, user.RoleName,
            DateTime.UtcNow.AddHours(8)));
    }
}