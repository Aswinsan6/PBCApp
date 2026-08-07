using System.ComponentModel.DataAnnotations;

namespace PBCApp.Models;

public class Attendance
{
    public int Id { get; set; }
    public int PlayerId { get; set; }
    public Player Player { get; set; } = null!;

    public DateOnly Date { get; set; }
    public AttendanceStatus Status { get; set; }

    [MaxLength(200)]
    public string? Notes { get; set; }

    public string? MarkedByUserId { get; set; }
    public ApplicationUser? MarkedBy { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
