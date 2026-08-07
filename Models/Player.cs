using System.ComponentModel.DataAnnotations;

namespace PBCApp.Models;

public class Player
{
    public int Id { get; set; }

    [Required, MaxLength(100)]
    public string FullName { get; set; } = string.Empty;

    public int JerseyNumber { get; set; }
    public DateTime DateOfBirth { get; set; }
    public int Age => DateTime.Today.Year - DateOfBirth.Year - (DateTime.Today.DayOfYear < DateOfBirth.DayOfYear ? 1 : 0);

    [MaxLength(10)]
    public string? Height { get; set; }

    [MaxLength(10)]
    public string? Weight { get; set; }

    public PlayerPosition Position { get; set; }
    public BloodGroup BloodGroup { get; set; }

    [MaxLength(15)]
    public string Mobile { get; set; } = string.Empty;

    [MaxLength(15)]
    public string? ParentContact { get; set; }

    [MaxLength(15)]
    public string? EmergencyContact { get; set; }

    [MaxLength(300)]
    public string? Address { get; set; }

    public DateTime JoiningDate { get; set; } = DateTime.Today;
    public PlayerStatus Status { get; set; } = PlayerStatus.Active;

    [MaxLength(500)]
    public string? MedicalNotes { get; set; }

    [MaxLength(10)]
    public string? JerseySize { get; set; }

    public string? PhotoPath { get; set; }
    public string? PhotoDriveId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    // Navigation
    public ICollection<Attendance> Attendances { get; set; } = [];
    public ICollection<Fee> Fees { get; set; } = [];
    public ICollection<MatchStatistic> MatchStatistics { get; set; } = [];
    public ICollection<Jersey> Jerseys { get; set; } = [];
    public PlayerStatistic? Statistics { get; set; }
}
