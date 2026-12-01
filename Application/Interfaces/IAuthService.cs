

using Domain.Entities;

namespace Application
{
    public interface IAuthService
    {
        Task<(User? user, string? token)> LoginAsync(string email, string password);
    }
}
