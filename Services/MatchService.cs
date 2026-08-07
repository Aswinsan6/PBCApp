using Microsoft.EntityFrameworkCore;
using PBCApp.Data;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public class MatchService(ApplicationDbContext db) : IMatchService
{
    public async Task<List<MatchResponse>> GetAllAsync() =>
        await db.Matches
            .Include(m => m.MvpPlayer)
            .Include(m => m.Tournament)
            .OrderByDescending(m => m.MatchDate)
            .Select(m => new MatchResponse
            {
                Id = m.Id,
                Opponent = m.Opponent,
                MatchDate = m.MatchDate,
                Venue = m.Venue,
                Q1Score = m.Q1Score, Q2Score = m.Q2Score,
                Q3Score = m.Q3Score, Q4Score = m.Q4Score,
                OvertimeScore = m.OvertimeScore,
                OpponentQ1Score = m.OpponentQ1Score, OpponentQ2Score = m.OpponentQ2Score,
                OpponentQ3Score = m.OpponentQ3Score, OpponentQ4Score = m.OpponentQ4Score,
                OpponentOvertimeScore = m.OpponentOvertimeScore,
                FinalScore = m.Q1Score + m.Q2Score + m.Q3Score + m.Q4Score + m.OvertimeScore,
                OpponentFinalScore = m.OpponentQ1Score + m.OpponentQ2Score + m.OpponentQ3Score + m.OpponentQ4Score + m.OpponentOvertimeScore,
                IsWon = (m.Q1Score + m.Q2Score + m.Q3Score + m.Q4Score + m.OvertimeScore) >
                        (m.OpponentQ1Score + m.OpponentQ2Score + m.OpponentQ3Score + m.OpponentQ4Score + m.OpponentOvertimeScore),
                MvpPlayerName = m.MvpPlayer != null ? m.MvpPlayer.FullName : null,
                CoachNotes = m.CoachNotes,
                TournamentName = m.Tournament != null ? m.Tournament.Name : null,
                PlayerStats = new List<MatchStatResponse>()
            }).ToListAsync();

    public async Task<MatchResponse?> GetByIdAsync(int id)
    {
        var match = await db.Matches
            .Include(m => m.MvpPlayer)
            .Include(m => m.Tournament)
            .Include(m => m.PlayerStatistics).ThenInclude(ms => ms.Player)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (match == null) return null;
        return MapToResponse(match);
    }

    public async Task<MatchResponse> CreateAsync(CreateMatchRequest request)
    {
        var match = new Match
        {
            Opponent = request.Opponent,
            MatchDate = request.MatchDate,
            Venue = request.Venue,
            Q1Score = request.Q1Score, Q2Score = request.Q2Score,
            Q3Score = request.Q3Score, Q4Score = request.Q4Score,
            OvertimeScore = request.OvertimeScore,
            OpponentQ1Score = request.OpponentQ1Score, OpponentQ2Score = request.OpponentQ2Score,
            OpponentQ3Score = request.OpponentQ3Score, OpponentQ4Score = request.OpponentQ4Score,
            OpponentOvertimeScore = request.OpponentOvertimeScore,
            MvpPlayerId = request.MvpPlayerId,
            CoachNotes = request.CoachNotes,
            TournamentId = request.TournamentId
        };

        db.Matches.Add(match);
        await db.SaveChangesAsync();

        foreach (var ps in request.PlayerStats)
        {
            db.MatchStatistics.Add(new MatchStatistic
            {
                MatchId = match.Id,
                PlayerId = ps.PlayerId,
                Points = ps.Points, Rebounds = ps.Rebounds, Assists = ps.Assists,
                Steals = ps.Steals, Blocks = ps.Blocks, Turnovers = ps.Turnovers,
                MinutesPlayed = ps.MinutesPlayed,
                FieldGoalsMade = ps.FieldGoalsMade, FieldGoalsAttempted = ps.FieldGoalsAttempted,
                ThreePointersMade = ps.ThreePointersMade, ThreePointersAttempted = ps.ThreePointersAttempted,
                FreeThrowsMade = ps.FreeThrowsMade, FreeThrowsAttempted = ps.FreeThrowsAttempted,
                IsMvp = ps.IsMvp
            });
        }
        await db.SaveChangesAsync();

        // Update aggregate player statistics
        await UpdatePlayerAggregatesAsync(request.PlayerStats, request.MvpPlayerId);

        return (await GetByIdAsync(match.Id))!;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var match = await db.Matches.FindAsync(id);
        if (match == null) return false;
        db.Matches.Remove(match);
        await db.SaveChangesAsync();
        return true;
    }

    private async Task UpdatePlayerAggregatesAsync(List<PlayerMatchStatRequest> stats, int? mvpPlayerId)
    {
        foreach (var ps in stats)
        {
            var agg = await db.PlayerStatistics.FirstOrDefaultAsync(s => s.PlayerId == ps.PlayerId);
            if (agg == null) continue;

            agg.TotalMatches++;
            agg.TotalPoints += ps.Points;
            agg.TotalRebounds += ps.Rebounds;
            agg.TotalAssists += ps.Assists;
            agg.TotalSteals += ps.Steals;
            agg.TotalBlocks += ps.Blocks;
            agg.TotalTurnovers += ps.Turnovers;
            agg.TotalMinutes += ps.MinutesPlayed;
            if (ps.IsMvp || ps.PlayerId == mvpPlayerId) agg.MvpAwards++;
            agg.UpdatedAt = DateTime.UtcNow;
        }
        await db.SaveChangesAsync();
    }

    private static MatchResponse MapToResponse(Match m) => new()
    {
        Id = m.Id,
        Opponent = m.Opponent,
        MatchDate = m.MatchDate,
        Venue = m.Venue,
        Q1Score = m.Q1Score, Q2Score = m.Q2Score,
        Q3Score = m.Q3Score, Q4Score = m.Q4Score,
        OvertimeScore = m.OvertimeScore,
        OpponentQ1Score = m.OpponentQ1Score, OpponentQ2Score = m.OpponentQ2Score,
        OpponentQ3Score = m.OpponentQ3Score, OpponentQ4Score = m.OpponentQ4Score,
        OpponentOvertimeScore = m.OpponentOvertimeScore,
        FinalScore = m.FinalScore,
        OpponentFinalScore = m.OpponentFinalScore,
        IsWon = m.FinalScore > m.OpponentFinalScore,
        MvpPlayerName = m.MvpPlayer?.FullName,
        CoachNotes = m.CoachNotes,
        TournamentName = m.Tournament?.Name,
        PlayerStats = m.PlayerStatistics.Select(ms => new MatchStatResponse
        {
            PlayerId = ms.PlayerId,
            PlayerName = ms.Player.FullName,
            JerseyNumber = ms.Player.JerseyNumber,
            Points = ms.Points, Rebounds = ms.Rebounds, Assists = ms.Assists,
            Steals = ms.Steals, Blocks = ms.Blocks, Turnovers = ms.Turnovers,
            MinutesPlayed = ms.MinutesPlayed,
            FieldGoalPercentage = ms.FieldGoalsAttempted > 0
                ? Math.Round((decimal)ms.FieldGoalsMade / ms.FieldGoalsAttempted * 100, 2) : 0,
            ThreePointPercentage = ms.ThreePointersAttempted > 0
                ? Math.Round((decimal)ms.ThreePointersMade / ms.ThreePointersAttempted * 100, 2) : 0,
            FreeThrowPercentage = ms.FreeThrowsAttempted > 0
                ? Math.Round((decimal)ms.FreeThrowsMade / ms.FreeThrowsAttempted * 100, 2) : 0,
            IsMvp = ms.IsMvp
        }).ToList()
    };
}
