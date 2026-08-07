using System.ComponentModel.DataAnnotations;

namespace PBCApp.Models;

public class Jersey
{
    public int Id { get; set; }

    public int JerseyNumber { get; set; }

    [MaxLength(10)]
    public string? Size { get; set; }

    public int? AssignedToPlayerId { get; set; }
    public Player? AssignedToPlayer { get; set; }

    public DateOnly? AssignedDate { get; set; }
    public DateOnly? ReturnedDate { get; set; }

    public JerseyCondition Condition { get; set; } = JerseyCondition.New;

    [MaxLength(300)]
    public string? Notes { get; set; }

    public bool IsAvailable => AssignedToPlayerId == null;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
