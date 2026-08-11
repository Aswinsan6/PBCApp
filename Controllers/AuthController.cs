using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PBCApp.DTOs;
using PBCApp.Middleware;
using PBCApp.Services;

namespace PBCApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(IAuthService authService) : ControllerBase
{
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await authService.LoginAsync(request);
        if (result == null)
            return Unauthorized(ApiResponse<string>.Fail("Invalid email or password."));
        return Ok(ApiResponse<AuthResponse>.Ok(result));
    }

    [HttpPost("register")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        var result = await authService.RegisterAsync(request);
        if (result == null)
            return BadRequest(ApiResponse<string>.Fail("Registration failed. Email may already be in use or role is invalid."));
        return Ok(ApiResponse<AuthResponse>.Ok(result, "User registered successfully."));
    }

    [HttpPost("register-player")]
    [AllowAnonymous]
    public async Task<IActionResult> RegisterPlayer([FromBody] PlayerSelfRegisterRequest request)
    {
        var result = await authService.RegisterPlayerAsync(request);
        if (result == null)
            return BadRequest(ApiResponse<string>.Fail("Registration failed. Email may already be in use."));
        return Ok(ApiResponse<AuthResponse>.Ok(result, "Welcome to PBC! You are now registered."));
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequest request)
    {
        var result = await authService.RefreshTokenAsync(request);
        if (result == null)
            return Unauthorized(ApiResponse<string>.Fail("Invalid or expired refresh token."));
        return Ok(ApiResponse<AuthResponse>.Ok(result));
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
    {
        await authService.ForgotPasswordAsync(request.Email);
        return Ok(ApiResponse<string>.Ok("ok", "If the email exists, a reset link will be sent."));
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
    {
        var result = await authService.ResetPasswordAsync(request);
        if (!result)
            return BadRequest(ApiResponse<string>.Fail("Password reset failed."));
        return Ok(ApiResponse<string>.Ok("ok", "Password reset successful."));
    }

    [HttpPost("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        var result = await authService.ChangePasswordAsync(User.GetUserId(), request);
        if (!result)
            return BadRequest(ApiResponse<string>.Fail("Current password is incorrect."));
        return Ok(ApiResponse<string>.Ok("ok", "Password changed successfully."));
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        await authService.RevokeRefreshTokenAsync(User.GetUserId());
        return Ok(ApiResponse<string>.Ok("ok", "Logged out successfully."));
    }
}
