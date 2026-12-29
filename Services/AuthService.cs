using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public class AuthService(
    UserManager<ApplicationUser> userManager,
    IConfiguration configuration,
    INotificationService notifier) : IAuthService
{
    public async Task<AuthResponse?> LoginAsync(LoginRequest request)
    {
        var user = await userManager.FindByEmailAsync(request.Email);
        if (user == null || !user.IsActive) return null;
        if (!await userManager.CheckPasswordAsync(user, request.Password)) return null;

        return await GenerateTokensAsync(user);
    }

    public async Task<AuthResponse?> RegisterAsync(RegisterRequest request)
    {
        if (!Enum.TryParse<UserRole>(request.Role, true, out var role)) return null;

        var user = new ApplicationUser
        {
            FullName = request.FullName,
            Email = request.Email,
            UserName = request.Email,
            Role = role,
            PlayerId = request.PlayerId,
            IsActive = true
        };

        var result = await userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded) return null;

        await userManager.AddToRoleAsync(user, role.ToString());
        await notifier.NotifyAdminsAsync("New user added",
            $"{user.FullName} ({user.Email}) was added with role {role} by an administrator.");
        return await GenerateTokensAsync(user);
    }

    public async Task<AuthResponse?> RefreshTokenAsync(RefreshTokenRequest request)
    {
        var principal = GetPrincipalFromExpiredToken(request.AccessToken);
        if (principal == null) return null;

        var userId = principal.FindFirstValue(ClaimTypes.NameIdentifier);
        var user = await userManager.FindByIdAsync(userId ?? string.Empty);

        if (user == null || user.RefreshToken != request.RefreshToken
            || user.RefreshTokenExpiry < DateTime.UtcNow) return null;

        return await GenerateTokensAsync(user);
    }

    public async Task<bool> ForgotPasswordAsync(string email)
    {
        var user = await userManager.FindByEmailAsync(email);
        if (user == null) return false;

        if (!user.IsActive) return false;

        var token = await userManager.GeneratePasswordResetTokenAsync(user);
        await notifier.SendAsync(user.Email!, "PBC password reset",
            $"Hi {user.FullName},\n\nUse this reset code to set a new password (valid for a limited time):\n\n{token}\n\n" +
            "If you did not request this, ignore this email.");
        return true;
    }

    public async Task<bool> ResetPasswordAsync(ResetPasswordRequest request)
    {
        // The reset code (emailed to the account owner) is mandatory — Otp carries the Identity token.
        if (string.IsNullOrWhiteSpace(request.Otp)) return false;

        var user = await userManager.FindByEmailAsync(request.Email);
        if (user == null || !user.IsActive) return false;

        var result = await userManager.ResetPasswordAsync(user, request.Otp.Trim(), request.NewPassword);
        if (result.Succeeded)
        {
            user.RefreshToken = null;
            user.RefreshTokenExpiry = null;
            await userManager.UpdateAsync(user);
        }
        return result.Succeeded;
    }

    public async Task<bool> ChangePasswordAsync(string userId, ChangePasswordRequest request)
    {
        var user = await userManager.FindByIdAsync(userId);
        if (user == null) return false;

        var result = await userManager.ChangePasswordAsync(user, request.CurrentPassword, request.NewPassword);
        return result.Succeeded;
    }

    public async Task<bool> RevokeRefreshTokenAsync(string userId)
    {
        var user = await userManager.FindByIdAsync(userId);
        if (user == null) return false;

        user.RefreshToken = null;
        user.RefreshTokenExpiry = null;
        await userManager.UpdateAsync(user);
        return true;
    }

    private async Task<AuthResponse> GenerateTokensAsync(ApplicationUser user)
    {
        var jwtSettings = configuration.GetSection("JwtSettings");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["SecretKey"]!));
        var expiry = DateTime.UtcNow.AddMinutes(double.Parse(jwtSettings["ExpiryMinutes"]!));

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id),
            new(ClaimTypes.Email, user.Email!),
            new(ClaimTypes.Name, user.FullName),
            new(ClaimTypes.Role, user.Role.ToString()),
            new("PlayerId", user.PlayerId?.ToString() ?? string.Empty)
        };

        var token = new JwtSecurityToken(
            issuer: jwtSettings["Issuer"],
            audience: jwtSettings["Audience"],
            claims: claims,
            expires: expiry,
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));

        var refreshToken = GenerateRefreshToken();
        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
        await userManager.UpdateAsync(user);

        return new AuthResponse(
            new JwtSecurityTokenHandler().WriteToken(token),
            refreshToken,
            expiry,
            user.Id,
            user.FullName,
            user.Email!,
            user.Role.ToString());
    }

    public async Task<AuthResponse?> RegisterPlayerAsync(PlayerSelfRegisterRequest request)
    {
        var existing = await userManager.FindByEmailAsync(request.Email);
        if (existing != null) return null;

        var user = new ApplicationUser
        {
            FullName = request.FullName,
            Email = request.Email,
            UserName = request.Email,
            Role = UserRole.Player,
            IsActive = true
        };

        var result = await userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded) return null;

        await userManager.AddToRoleAsync(user, UserRole.Player.ToString());
        await notifier.NotifyAdminsAsync("New user self-registered",
            $"{user.FullName} ({user.Email}) registered as a Player on {DateTime.UtcNow:dd MMM yyyy HH:mm} UTC.");
        return await GenerateTokensAsync(user);
    }

    private static string GenerateRefreshToken()
    {
        var bytes = new byte[64];
        RandomNumberGenerator.Fill(bytes);
        return Convert.ToBase64String(bytes);
    }

    private ClaimsPrincipal? GetPrincipalFromExpiredToken(string token)
    {
        var jwtSettings = configuration.GetSection("JwtSettings");
        var tokenValidationParams = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = false,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtSettings["SecretKey"]!))
        };

        try
        {
            var principal = new JwtSecurityTokenHandler()
                .ValidateToken(token, tokenValidationParams, out var securityToken);
            if (securityToken is not JwtSecurityToken jwt ||
                !jwt.Header.Alg.Equals(SecurityAlgorithms.HmacSha256,
                    StringComparison.OrdinalIgnoreCase))
                return null;
            return principal;
        }
        catch { return null; }
    }
}
