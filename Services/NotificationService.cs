using System.Net;
using System.Net.Http.Headers;
using System.Net.Mail;
using System.Text;
using System.Text.Json;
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
/// Sends e-mail. Provider is chosen from configuration (first one configured wins):
///   1. Brevo HTTPS API   — Email:BrevoApiKey   (recommended: works on hosts that block SMTP, e.g. Render free)
///   2. Resend HTTPS API  — Email:ResendApiKey
///   3. SMTP              — Email:Host / Port / User / Password / EnableSsl
/// Email:From is the sender (must be verified with the provider). Email:AdminNotify = admin recipients.
/// Never throws — failures are logged.
/// </summary>
public class NotificationService(
    IConfiguration config,
    UserManager<ApplicationUser> userManager,
    ILogger<NotificationService> logger) : INotificationService
{
    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(20) };

    public async Task SendAsync(string to, string subject, string body)
    {
        try
        {
            var from = config["Email:From"] ?? config["Email:User"] ?? "no-reply@pbc.local";

            if (!string.IsNullOrWhiteSpace(config["Email:BrevoApiKey"]))
            {
                using var req = new HttpRequestMessage(HttpMethod.Post, "https://api.brevo.com/v3/smtp/email");
                req.Headers.Add("api-key", config["Email:BrevoApiKey"]);
                req.Content = Json(new
                {
                    sender = new { name = "Pollachi Basketball Club", email = from },
                    to = new[] { new { email = to } },
                    subject,
                    textContent = body
                });
                await SendHttpAsync(req, "Brevo", to, subject);
                return;
            }

            if (!string.IsNullOrWhiteSpace(config["Email:ResendApiKey"]))
            {
                using var req = new HttpRequestMessage(HttpMethod.Post, "https://api.resend.com/emails");
                req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", config["Email:ResendApiKey"]);
                req.Content = Json(new { from = $"Pollachi Basketball Club <{from}>", to = new[] { to }, subject, text = body });
                await SendHttpAsync(req, "Resend", to, subject);
                return;
            }

            var host = config["Email:Host"];
            if (string.IsNullOrWhiteSpace(host) || string.IsNullOrWhiteSpace(config["Email:Password"]))
            {
                logger.LogWarning("Email not configured (set Email:BrevoApiKey, Email:ResendApiKey or Email:Host+Password). Not sent to {To}: {Subject}", to, subject);
                return;
            }

            using var client = new SmtpClient(host, int.TryParse(config["Email:Port"], out var p) ? p : 587)
            {
                EnableSsl = !string.Equals(config["Email:EnableSsl"], "false", StringComparison.OrdinalIgnoreCase),
                Timeout = 20000
            };
            if (!string.IsNullOrWhiteSpace(config["Email:User"]))
                client.Credentials = new NetworkCredential(config["Email:User"], config["Email:Password"]);

            using var msg = new MailMessage(from, to, subject, body);
            await client.SendMailAsync(msg);
            logger.LogInformation("Email sent via SMTP to {To}: {Subject}", to, subject);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to send email to {To}: {Subject}", to, subject);
        }
    }

    private static StringContent Json(object o) =>
        new(JsonSerializer.Serialize(o), Encoding.UTF8, "application/json");

    private async Task SendHttpAsync(HttpRequestMessage req, string provider, string to, string subject)
    {
        using var res = await Http.SendAsync(req);
        if (res.IsSuccessStatusCode)
            logger.LogInformation("Email sent via {Provider} to {To}: {Subject}", provider, to, subject);
        else
            logger.LogError("{Provider} rejected email to {To} ({Status}): {Body}", provider, to, (int)res.StatusCode, await res.Content.ReadAsStringAsync());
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

        // Send in the background so registration / user changes never wait on the mail server.
        _ = Task.Run(async () =>
        {
            foreach (var email in admins)
                await SendAsync(email, $"[PBC] {subject}", body);
        });
    }
}
