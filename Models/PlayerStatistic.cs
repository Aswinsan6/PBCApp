using System.ComponentModel.DataAnnotations.Schema;

namespace PBCApp.Models;

public class PlayerStatistic
{
    public int Id { get; set; }
    public int PlayerId { get; set; }
    public Player Player { get; set; } = null!;

    public int TotalMatches { get; set; }
    public int TotalPoints { get; set; }
    public int TotalRebounds { get; set; }
    public int TotalAssists { get; set; }
    public int TotalSteals { get; set; }
    public int TotalBlocks { get; set; }
    public int TotalTurnovers { get; set; }
    public int TotalMinutes { get; set; }
    public int MvpAwards { get; set; }

    [Column(TypeName = "decimal(5,2)")]
    public decimal FieldGoalPercentage { get; set; }

    [Column(TypeName = "decimal(5,2)")]
    public decimal ThreePointPercentage { get; set; }

    [Column(TypeName = "decimal(5,2)")]
    public decimal FreeThrowPercentage { get; set; }

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
