using System.ComponentModel.DataAnnotations;

namespace PBCApp.Models;

public class Match
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Opponent { get; set; } = string.Empty;

    public DateOnly MatchDate { get; set; }

    [MaxLength(200)]
    public string? Venue { get; set; }

    // Quarter scores
    public int Q1Score { get; set; }
    public int Q2Score { get; set; }
    public int Q3Score { get; set; }
    public int Q4Score { get; set; }
    public int OvertimeScore { get; set; }

    public int OpponentQ1Score { get; set; }
    public int OpponentQ2Score { get; set; }
    public int OpponentQ3Score { get; set; }
    public int OpponentQ4Score { get; set; }
    public int OpponentOvertimeScore { get; set; }

    public int FinalScore => Q1Score + Q2Score + Q3Score + Q4Score + OvertimeScore;
    public int OpponentFinalScore => OpponentQ1Score + OpponentQ2Score + OpponentQ3Score + OpponentQ4Score + OpponentOvertimeScore;

    public int? MvpPlayerId { get; set; }
    public Player? MvpPlayer { get; set; }

    [MaxLength(500)]
    public string? CoachNotes { get; set; }

    public int? TournamentId { get; set; }
    public Tournament? Tournament { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<MatchStatistic> PlayerStatistics { get; set; } = [];
}
