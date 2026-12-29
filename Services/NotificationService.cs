using System.Net;
using System.Net.Mail;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PBCApp.Models;

namespace PBCApp.Services;

public interface INotificationService
{
    Task SendAsync(string to, string subject, string body);
    Task NotifyAdminsAsync(string subject, string body);
}

/// <summary>
/// Sends e-mail via SMTP. Configure the "Email" section (or Email__Host etc. env vars):
/// Host, Port, User, Password, From, EnableSsl. Never throws — failures are logged.
/// </summary>
public class NotificationService(
    IConfiguration config,
    UserManager<ApplicationUser> userManager,
    ILogger<NotificationService> logger) : INotificationService
{
    public async Task SendAsync(string to, string subject, string body)
    {
        var host = config["Email:Host"];
        if (string.IsNullOrWhiteSpace(host))
        {
            logger.LogWarning("Email not configured (Email:Host). Not sent to {To}: {Subject}", to, subject);
            return;
        }

        try
        {
            var from = config["Email:From"] ?? config["Email:User"] ?? "no-reply@pbc.local";
            using var client = new SmtpClient(host, int.TryParse(config["Email:Port"], out var p) ? p : 587)
            {
                EnableSsl = !string.Equals(config["Email:EnableSsl"], "false", StringComparison.OrdinalIgnoreCase)
            };
            if (!string.IsNullOrWhiteSpace(config["Email:User"]))
                client.Credentials = new NetworkCredential(config["Email:User"], config["Email:Password"]);

            using var msg = new MailMessage(from, to, subject, body);
            await client.SendMailAsync(msg);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to send email to {To}: {Subject}", to, subject);
        }
    }

    public async Task NotifyAdminsAsync(string subject, string body)
    {
        // Explicit recipient list (Email:AdminNotify, comma-separated) wins; otherwise all active admins.
        var admins = (config["Email:AdminNotify"] ?? "")
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .ToList();
        if (admins.Count == 0)
            admins = await userManager.Users
                .Where(u => u.Role == UserRole.Admin && u.IsActive && u.Email != null)
                .Select(u => u.Email!)
                .ToListAsync();

        logger.LogInformation("ADMIN NOTICE: {Subject} — {Body}", subject, body);
        foreach (var email in admins)
            await SendAsync(email, $"[PBC] {subject}", body);
    }
}
