using System.ComponentModel.DataAnnotations;

namespace PBCApp.Models;

public class TournamentFixture
{
    public int Id { get; set; }
    public int TournamentId { get; set; }
    public Tournament Tournament { get; set; } = null!;

    [Required, MaxLength(200)]
    public string Opponent { get; set; } = string.Empty;

    public DateOnly MatchDate { get; set; }
    public TimeOnly? MatchTime { get; set; }

    [MaxLength(200)]
    public string? Venue { get; set; }

    public int? OurScore { get; set; }
    public int? OpponentScore { get; set; }

    public bool? IsWon { get; set; }

    public int? BestPlayerId { get; set; }
    public Player? BestPlayer { get; set; }

    [MaxLength(500)]
    public string? YouTubeUrl { get; set; }

    [MaxLength(500)]
    public string? Notes { get; set; }

    public int? MatchId { get; set; }
    public Match? Match { get; set; }
}
