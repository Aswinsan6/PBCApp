using System.Security.Claims;

namespace PBCApp.Middleware;

public static class ClaimsPrincipalExtensions
{
    public static string GetUserId(this ClaimsPrincipal principal) =>
        principal.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;

    public static string GetUserRole(this ClaimsPrincipal principal) =>
        principal.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

    public static string GetUserName(this ClaimsPrincipal principal) =>
        principal.FindFirstValue(ClaimTypes.Name) ?? string.Empty;

    public static int? GetPlayerId(this ClaimsPrincipal principal)
    {
        var val = principal.FindFirstValue("PlayerId");
        return int.TryParse(val, out var id) ? id : null;
    }

    public static bool IsAdmin(this ClaimsPrincipal principal) =>
        principal.IsInRole("Admin");

    public static bool IsCoach(this ClaimsPrincipal principal) =>
        principal.IsInRole("Coach");

    public static bool IsManager(this ClaimsPrincipal principal) =>
        principal.IsInRole("Manager");

    public static bool IsPlayer(this ClaimsPrincipal principal) =>
        principal.IsInRole("Player");

    public static bool IsAdminOrCoach(this ClaimsPrincipal principal) =>
        principal.IsAdmin() || principal.IsCoach();

    public static bool IsAdminOrManager(this ClaimsPrincipal principal) =>
        principal.IsAdmin() || principal.IsManager();
}
