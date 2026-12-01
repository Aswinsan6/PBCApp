using Microsoft.AspNetCore.Http;

namespace PBCApp.DTOs;

// ── Gallery ───────────────────────────────────────────────────────────────────

public class GalleryPhotoResponse
{
    public int Id { get; set; }
    public string? Caption { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public int? TournamentId { get; set; }
    public string? TournamentName { get; set; }
    public string? UploadedByName { get; set; }
    public DateTime UploadedAt { get; set; }
}

public class UploadGalleryRequest
{
    public List<IFormFile> Files { get; set; } = [];
    public string? Caption { get; set; }
    public int? TournamentId { get; set; }
}

// ── Documents ─────────────────────────────────────────────────────────────────

public class DocumentResponse
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public string? UploadedByName { get; set; }
    public DateTime UploadedAt { get; set; }
}

public class UploadDocumentRequest
{
    public IFormFile? File { get; set; }
    public string? Title { get; set; }
    public string? Category { get; set; }
    public string? Description { get; set; }
}
