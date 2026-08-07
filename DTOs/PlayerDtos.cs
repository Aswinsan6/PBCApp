using PBCApp.Models;

namespace PBCApp.DTOs;

// ── Player ────────────────────────────────────────────────────────────────────

public class CreatePlayerRequest
{
    public string FullName { get; set; } = string.Empty;
    public int JerseyNumber { get; set; }
    public DateTime DateOfBirth { get; set; }
    public string? Height { get; set; }
    public string? Weight { get; set; }
    public PlayerPosition Position { get; set; }
    public BloodGroup BloodGroup { get; set; }
    public string Mobile { get; set; } = string.Empty;
    public string? ParentContact { get; set; }
    public string? EmergencyContact { get; set; }
    public string? Address { get; set; }
    public DateTime JoiningDate { get; set; }
    public PlayerStatus Status { get; set; } = PlayerStatus.Active;
    public string? MedicalNotes { get; set; }
    public string? JerseySize { get; set; }
}

public class UpdatePlayerRequest : CreatePlayerRequest { }

public class PlayerResponse
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public int JerseyNumber { get; set; }
    public DateTime DateOfBirth { get; set; }
    public int Age { get; set; }
    public string? Height { get; set; }
    public string? Weight { get; set; }
    public string Position { get; set; } = string.Empty;
    public string BloodGroup { get; set; } = string.Empty;
    public string Mobile { get; set; } = string.Empty;
    public string? ParentContact { get; set; }
    public string? EmergencyContact { get; set; }
    public string? Address { get; set; }
    public DateTime JoiningDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? MedicalNotes { get; set; }
    public string? JerseySize { get; set; }
    public string? PhotoUrl { get; set; }
    public PlayerStatisticResponse? Statistics { get; set; }
}

public class PlayerStatisticResponse
{
    public int TotalMatches { get; set; }
    public int TotalPoints { get; set; }
    public int TotalRebounds { get; set; }
    public int TotalAssists { get; set; }
    public int TotalSteals { get; set; }
    public int TotalBlocks { get; set; }
    public int TotalTurnovers { get; set; }
    public int TotalMinutes { get; set; }
    public int MvpAwards { get; set; }
    public decimal FieldGoalPercentage { get; set; }
    public decimal ThreePointPercentage { get; set; }
    public decimal FreeThrowPercentage { get; set; }
}

public class PlayerListResponse
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public int JerseyNumber { get; set; }
    public string Position { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? PhotoUrl { get; set; }
    public int Age { get; set; }
}
