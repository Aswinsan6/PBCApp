namespace PBCApp.DTOs;

// ── Sponsor ────────────────────────────────────────────────────────────────────

public class CreateSponsorRequest
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string? ContactPerson { get; set; }
    public string? ContactMobile { get; set; }
    public string? Email { get; set; }
    public DateOnly? ExpiryDate { get; set; }
    public string? Notes { get; set; }
}

public class SponsorResponse
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string? LogoUrl { get; set; }
    public string? ContactPerson { get; set; }
    public string? ContactMobile { get; set; }
    public string? Email { get; set; }
    public DateOnly? ExpiryDate { get; set; }
    public bool IsActive { get; set; }
    public string? Notes { get; set; }
}

// ── Report ─────────────────────────────────────────────────────────────────────

public class GenerateReportRequest
{
    public string Type { get; set; } = string.Empty;
    public DateOnly FromDate { get; set; }
    public DateOnly ToDate { get; set; }
    public string Format { get; set; } = "pdf";
}

public class ReportResponse
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public DateOnly FromDate { get; set; }
    public DateOnly ToDate { get; set; }
    public string Format { get; set; } = string.Empty;
    public string? DownloadUrl { get; set; }
    public string? DriveUrl { get; set; }
    public string? GeneratedByName { get; set; }
    public DateTime GeneratedAt { get; set; }
}
