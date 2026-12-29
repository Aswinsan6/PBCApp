using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PBCApp.DTOs;
using PBCApp.Middleware;
using PBCApp.Models;
using PBCApp.Services;

namespace PBCApp.Controllers;

public record UserResponse(string Id, string FullName, string Email, string Role, bool IsActive, int? PlayerId, DateTime CreatedAt);
public record CreateUserRequest(string FullName, string Email, string Password, string Role, int? PlayerId);
public record UpdateUserRequest(string FullName, string Role, bool IsActive, string? NewPassword);

/// <summary>User management — Admin only.</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class UsersController(UserManager<ApplicationUser> userManager, INotificationService notifier) : ControllerBase
{
    private static UserResponse Map(ApplicationUser u) =>
        new(u.Id, u.FullName, u.Email ?? string.Empty, u.Role.ToString(), u.IsActive, u.PlayerId, u.CreatedAt);

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var users = await userManager.Users.OrderBy(u => u.FullName).ToListAsync();
        return Ok(ApiResponse<List<UserResponse>>.Ok(users.Select(Map).ToList()));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest request)
    {
        if (!Enum.TryParse<UserRole>(request.Role, true, out var role))
            return BadRequest(ApiResponse<string>.Fail("Invalid role."));
        if (string.IsNullOrWhiteSpace(request.FullName) || string.IsNullOrWhiteSpace(request.Email))
            return BadRequest(ApiResponse<string>.Fail("Name and email are required."));

        var user = new ApplicationUser
        {
            FullName = request.FullName.Trim(),
            Email = request.Email.Trim(),
            UserName = request.Email.Trim(),
            Role = role,
            PlayerId = request.PlayerId,
            IsActive = true
        };

        var result = await userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
            return BadRequest(ApiResponse<string>.Fail(string.Join(" ", result.Errors.Select(e => e.Description))));

        await userManager.AddToRoleAsync(user, role.ToString());
        await notifier.NotifyAdminsAsync("New user added",
            $"{user.FullName} ({user.Email}) was added with role {role} by {User.GetUserName()}.");
        return Ok(ApiResponse<UserResponse>.Ok(Map(user), "User created."));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] UpdateUserRequest request)
    {
        var user = await userManager.FindByIdAsync(id);
        if (user == null) return NotFound(ApiResponse<string>.Fail("User not found."));
        if (!Enum.TryParse<UserRole>(request.Role, true, out var role))
            return BadRequest(ApiResponse<string>.Fail("Invalid role."));

        var isSelf = id == User.GetUserId();
        if (isSelf && (role != UserRole.Admin || !request.IsActive))
            return BadRequest(ApiResponse<string>.Fail("You cannot demote or deactivate your own account."));

        if (user.Role == UserRole.Admin && (role != UserRole.Admin || !request.IsActive)
            && await IsLastActiveAdmin(user))
            return BadRequest(ApiResponse<string>.Fail("At least one active Admin is required."));

        var oldRoles = await userManager.GetRolesAsync(user);
        if (oldRoles.Count > 0) await userManager.RemoveFromRolesAsync(user, oldRoles);
        await userManager.AddToRoleAsync(user, role.ToString());

        user.FullName = request.FullName.Trim();
        user.Role = role;
        user.IsActive = request.IsActive;
        if (!request.IsActive) { user.RefreshToken = null; user.RefreshTokenExpiry = null; }
        await userManager.UpdateAsync(user);

        if (!string.IsNullOrWhiteSpace(request.NewPassword))
        {
            var token = await userManager.GeneratePasswordResetTokenAsync(user);
            var pw = await userManager.ResetPasswordAsync(user, token, request.NewPassword);
            if (!pw.Succeeded)
                return BadRequest(ApiResponse<string>.Fail(string.Join(" ", pw.Errors.Select(e => e.Description))));
        }

        return Ok(ApiResponse<UserResponse>.Ok(Map(user), "User updated."));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        if (id == User.GetUserId())
            return BadRequest(ApiResponse<string>.Fail("You cannot delete your own account."));

        var user = await userManager.FindByIdAsync(id);
        if (user == null) return NotFound(ApiResponse<string>.Fail("User not found."));

        if (user.Role == UserRole.Admin && await IsLastActiveAdmin(user))
            return BadRequest(ApiResponse<string>.Fail("At least one active Admin is required."));

        var result = await userManager.DeleteAsync(user);
        if (result.Succeeded)
            await notifier.NotifyAdminsAsync("User removed",
                $"{user.FullName} ({user.Email}, {user.Role}) was deleted by {User.GetUserName()}.");
        return result.Succeeded
            ? Ok(ApiResponse<string>.Ok("ok", "User deleted."))
            : BadRequest(ApiResponse<string>.Fail(string.Join(" ", result.Errors.Select(e => e.Description))));
    }

    private async Task<bool> IsLastActiveAdmin(ApplicationUser user) =>
        !await userManager.Users.AnyAsync(u => u.Id != user.Id && u.Role == UserRole.Admin && u.IsActive);
}
