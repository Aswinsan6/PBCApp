using System.ComponentModel.DataAnnotations;

namespace PBCApp.Models;

public class DriveBackup
{
    public int Id { get; set; }

    public DriveBackupType Type { get; set; }

    [MaxLength(300)]
    public string LocalPath { get; set; } = string.Empty;

    [MaxLength(200)]
    public string DriveFileId { get; set; } = string.Empty;

    [MaxLength(300)]
    public string DriveFileName { get; set; } = string.Empty;

    public bool IsSuccess { get; set; }

    [MaxLength(500)]
    public string? ErrorMessage { get; set; }

    public int? RelatedEntityId { get; set; }

    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
}
