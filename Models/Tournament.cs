using System.ComponentModel.DataAnnotations;

namespace PBCApp.Models;

public class Tournament
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? Venue { get; set; }

    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }

    public TournamentStatus Status { get; set; } = TournamentStatus.Upcoming;

    [MaxLength(500)]
    public string? Description { get; set; }

    [MaxLength(500)]
    public string? CoachNotes { get; set; }

    public string? PhotosFolderDriveId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<TournamentFixture> Fixtures { get; set; } = [];
    public ICollection<Fee> Fees { get; set; } = [];
    public ICollection<Expense> Expenses { get; set; } = [];
}
