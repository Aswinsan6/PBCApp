using System.ComponentModel.DataAnnotations;

namespace PBCApp.Models;

public class Report
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    public ReportType Type { get; set; }

    public DateOnly FromDate { get; set; }
    public DateOnly ToDate { get; set; }

    public string? FilePath { get; set; }
    public string? DriveFileId { get; set; }

    [MaxLength(10)]
    public string Format { get; set; } = "pdf";

    public string? GeneratedByUserId { get; set; }
    public ApplicationUser? GeneratedBy { get; set; }

    public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;
}
