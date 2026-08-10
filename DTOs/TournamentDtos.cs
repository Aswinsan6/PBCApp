using PBCApp.Models;

namespace PBCApp.DTOs;

// ── Tournament ────────────────────────────────────────────────────────────────

public class CreateTournamentRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Venue { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string? Description { get; set; }
    public string? CoachNotes { get; set; }
}

public class UpdateTournamentRequest : CreateTournamentRequest
{
    public TournamentStatus Status { get; set; }
}

public class TournamentResponse
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Venue { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? CoachNotes { get; set; }
    public int FixturesCount { get; set; }
    public int WonCount { get; set; }
    public int LostCount { get; set; }
}

public class CreateFixtureRequest
{
    public int TournamentId { get; set; }
    public string Opponent { get; set; } = string.Empty;
    public DateOnly MatchDate { get; set; }
    public TimeOnly? MatchTime { get; set; }
    public string? Venue { get; set; }
    public string? Notes { get; set; }
}

public class UpdateFixtureResultRequest
{
    public int OurScore { get; set; }
    public int OpponentScore { get; set; }
    public int? BestPlayerId { get; set; }
    public string? YouTubeUrl { get; set; }
    public string? Notes { get; set; }
}

public class FixtureResponse
{
    public int Id { get; set; }
    public int TournamentId { get; set; }
    public string TournamentName { get; set; } = string.Empty;
    public string Opponent { get; set; } = string.Empty;
    public DateOnly MatchDate { get; set; }
    public TimeOnly? MatchTime { get; set; }
    public string? Venue { get; set; }
    public int? OurScore { get; set; }
    public int? OpponentScore { get; set; }
    public bool? IsWon { get; set; }
    public int? BestPlayerId { get; set; }
    public string? BestPlayerName { get; set; }
    public string? YouTubeUrl { get; set; }
    public string? Notes { get; set; }
}
