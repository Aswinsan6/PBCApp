using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PBCApp.Models;

/// <summary>A club photo shown in the Gallery. The image bytes live in the database so they survive redeploys.</summary>
public class GalleryPhoto
{
    public int Id { get; set; }

    [MaxLength(200)]
    public string? Caption { get; set; }

    [Required, MaxLength(260)]
    public string FileName { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string ContentType { get; set; } = "image/jpeg";

    public long SizeBytes { get; set; }

    public byte[] Data { get; set; } = [];

    public int? TournamentId { get; set; }
    public Tournament? Tournament { get; set; }

    public string? UploadedByUserId { get; set; }
    [ForeignKey(nameof(UploadedByUserId))]
    public ApplicationUser? UploadedBy { get; set; }

    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>A club document (PDF, Word, Excel, ...). The file bytes live in the database.</summary>
public class DocumentFile
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Category { get; set; } = "General";

    [MaxLength(500)]
    public string? Description { get; set; }

    [Required, MaxLength(260)]
    public string FileName { get; set; } = string.Empty;

    [Required, MaxLength(150)]
    public string ContentType { get; set; } = "application/octet-stream";

    public long SizeBytes { get; set; }

    public byte[] Data { get; set; } = [];

    public string? UploadedByUserId { get; set; }
    [ForeignKey(nameof(UploadedByUserId))]
    public ApplicationUser? UploadedBy { get; set; }

    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
}
