using System.ComponentModel.DataAnnotations.Schema;

namespace PBCApp.Models;

public class MatchStatistic
{
    public int Id { get; set; }
    public int MatchId { get; set; }
    public Match Match { get; set; } = null!;

    public int PlayerId { get; set; }
    public Player Player { get; set; } = null!;

    public int Points { get; set; }
    public int Rebounds { get; set; }
    public int Assists { get; set; }
    public int Steals { get; set; }
    public int Blocks { get; set; }
    public int Turnovers { get; set; }
    public int MinutesPlayed { get; set; }

    public int FieldGoalsMade { get; set; }
    public int FieldGoalsAttempted { get; set; }
    public int ThreePointersMade { get; set; }
    public int ThreePointersAttempted { get; set; }
    public int FreeThrowsMade { get; set; }
    public int FreeThrowsAttempted { get; set; }

    [Column(TypeName = "decimal(5,2)")]
    public decimal FieldGoalPercentage =>
        FieldGoalsAttempted > 0 ? Math.Round((decimal)FieldGoalsMade / FieldGoalsAttempted * 100, 2) : 0;

    [Column(TypeName = "decimal(5,2)")]
    public decimal ThreePointPercentage =>
        ThreePointersAttempted > 0 ? Math.Round((decimal)ThreePointersMade / ThreePointersAttempted * 100, 2) : 0;

    [Column(TypeName = "decimal(5,2)")]
    public decimal FreeThrowPercentage =>
        FreeThrowsAttempted > 0 ? Math.Round((decimal)FreeThrowsMade / FreeThrowsAttempted * 100, 2) : 0;

    public bool IsMvp { get; set; }
}
