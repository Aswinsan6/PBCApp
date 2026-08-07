namespace PBCApp.DTOs;

// ── Match ─────────────────────────────────────────────────────────────────────

public class CreateMatchRequest
{
    public string Opponent { get; set; } = string.Empty;
    public DateOnly MatchDate { get; set; }
    public string? Venue { get; set; }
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
    public int? MvpPlayerId { get; set; }
    public string? CoachNotes { get; set; }
    public int? TournamentId { get; set; }
    public List<PlayerMatchStatRequest> PlayerStats { get; set; } = [];
}

public class PlayerMatchStatRequest
{
    public int PlayerId { get; set; }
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
    public bool IsMvp { get; set; }
}

public class MatchResponse
{
    public int Id { get; set; }
    public string Opponent { get; set; } = string.Empty;
    public DateOnly MatchDate { get; set; }
    public string? Venue { get; set; }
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
    public int FinalScore { get; set; }
    public int OpponentFinalScore { get; set; }
    public bool IsWon { get; set; }
    public string? MvpPlayerName { get; set; }
    public string? CoachNotes { get; set; }
    public string? TournamentName { get; set; }
    public List<MatchStatResponse> PlayerStats { get; set; } = [];
}

public class MatchStatResponse
{
    public int PlayerId { get; set; }
    public string PlayerName { get; set; } = string.Empty;
    public int JerseyNumber { get; set; }
    public int Points { get; set; }
    public int Rebounds { get; set; }
    public int Assists { get; set; }
    public int Steals { get; set; }
    public int Blocks { get; set; }
    public int Turnovers { get; set; }
    public int MinutesPlayed { get; set; }
    public decimal FieldGoalPercentage { get; set; }
    public decimal ThreePointPercentage { get; set; }
    public decimal FreeThrowPercentage { get; set; }
    public bool IsMvp { get; set; }
}
