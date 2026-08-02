using Expenses.API.Data.Models;
using Expenses.API.DTOs.Auth;
using Microsoft.AspNetCore.Identity;

namespace Expenses.API.Data.Services
{
    public class AuthService
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly JwtTokenService _jwtTokenService;

        public AuthService(
            UserManager<ApplicationUser> userManager,
            JwtTokenService jwtTokenService)
        {
            _userManager = userManager;
            _jwtTokenService = jwtTokenService;
        }

        public async Task<LoginResponseDto?> LoginAsync(
            LoginRequestDto request)
        {
            var normalizedEmail = request.Email.Trim();

            var user = await _userManager.FindByEmailAsync(
                normalizedEmail);

            if (user is null)
            {
                return null;
            }

            var passwordIsCorrect =
                await _userManager.CheckPasswordAsync(
                    user,
                    request.Password);

            if (!passwordIsCorrect)
            {
                return null;
            }

            var roles = await _userManager.GetRolesAsync(user);

            return _jwtTokenService.CreateToken(user, roles);
        }
    }
}
