using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{

    public record LoginRequest(string Email, string Password);

    public record LoginResponse(string Token, int UserID, string FullName, string RoleName, DateTime ExpiresAt);
}
