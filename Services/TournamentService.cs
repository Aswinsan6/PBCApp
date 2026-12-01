using Microsoft.EntityFrameworkCore;
using PBCApp.Data;
using PBCApp.DTOs;
using PBCApp.Models;

namespace PBCApp.Services;

public class TournamentService(ApplicationDbContext db) : ITournamentService
{
    public async Task<List<TournamentResponse>> GetAllAsync() =>
        await db.Tournaments
            .Include(t => t.Fixtures)
            .OrderByDescending(t => t.StartDate)
            .Select(t => new TournamentResponse
            {
                Id = t.Id,
                Name = t.Name,
                Venue = t.Venue,
                StartDate = t.StartDate,
                EndDate = t.EndDate,
                Status = t.Status.ToString(),
                Description = t.Description,
                CoachNotes = t.CoachNotes,
                FixturesCount = t.Fixtures.Count,
                WonCount = t.Fixtures.Count(f => f.IsWon == true),
                LostCount = t.Fixtures.Count(f => f.IsWon == false)
            }).ToListAsync();

    public async Task<TournamentResponse?> GetByIdAsync(int id)
    {
        var t = await db.Tournaments.Include(t => t.Fixtures).FirstOrDefaultAsync(t => t.Id == id);
        return t == null ? null : MapToResponse(t);
    }

    public async Task<TournamentResponse> CreateAsync(CreateTournamentRequest request)
    {
        var tournament = new Tournament
        {
            Name = request.Name,
            Venue = request.Venue,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            Description = request.Description,
            CoachNotes = request.CoachNotes
        };
        db.Tournaments.Add(tournament);
        await db.SaveChangesAsync();
        return MapToResponse(tournament);
    }

    public async Task<TournamentResponse?> UpdateAsync(int id, UpdateTournamentRequest request)
    {
        var tournament = await db.Tournaments.Include(t => t.Fixtures).FirstOrDefaultAsync(t => t.Id == id);
        if (tournament == null) return null;

        tournament.Name = request.Name;
        tournament.Venue = request.Venue;
        tournament.StartDate = request.StartDate;
        tournament.EndDate = request.EndDate;
        tournament.Status = request.Status;
        tournament.Description = request.Description;
        tournament.CoachNotes = request.CoachNotes;

        await db.SaveChangesAsync();
        return MapToResponse(tournament);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var tournament = await db.Tournaments.FindAsync(id);
        if (tournament == null) return false;
        db.Tournaments.Remove(tournament);
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<FixtureResponse> AddFixtureAsync(CreateFixtureRequest request)
    {
        var fixture = new TournamentFixture
        {
            TournamentId = request.TournamentId,
            Opponent = request.Opponent,
            MatchDate = request.MatchDate,
            MatchTime = request.MatchTime,
            Venue = request.Venue,
            Notes = request.Notes
        };
        db.TournamentFixtures.Add(fixture);
        await db.SaveChangesAsync();

        var tournament = await db.Tournaments.FindAsync(request.TournamentId);
        return new FixtureResponse
        {
            Id = fixture.Id,
            TournamentId = fixture.TournamentId,
            TournamentName = tournament?.Name ?? string.Empty,
            Opponent = fixture.Opponent,
            MatchDate = fixture.MatchDate,
            MatchTime = fixture.MatchTime,
            Venue = fixture.Venue,
            Notes = fixture.Notes
        };
    }

    public async Task<FixtureResponse?> UpdateFixtureAsync(int fixtureId, CreateFixtureRequest request)
    {
        var fixture = await db.TournamentFixtures
            .Include(f => f.Tournament)
            .Include(f => f.BestPlayer)
            .FirstOrDefaultAsync(f => f.Id == fixtureId);
        if (fixture == null) return null;

        fixture.Opponent = request.Opponent;
        fixture.MatchDate = request.MatchDate;
        fixture.MatchTime = request.MatchTime;
        fixture.Venue = request.Venue;
        await db.SaveChangesAsync();

        return new FixtureResponse
        {
            Id = fixture.Id,
            TournamentId = fixture.TournamentId,
            TournamentName = fixture.Tournament?.Name ?? string.Empty,
            Opponent = fixture.Opponent,
            MatchDate = fixture.MatchDate,
            MatchTime = fixture.MatchTime,
            Venue = fixture.Venue,
            OurScore = fixture.OurScore,
            OpponentScore = fixture.OpponentScore,
            IsWon = fixture.IsWon,
            BestPlayerId = fixture.BestPlayerId,
            BestPlayerName = fixture.BestPlayer?.FullName,
            YouTubeUrl = fixture.YouTubeUrl,
            Notes = fixture.Notes
        };
    }

    public async Task<bool> DeleteFixtureAsync(int fixtureId)
    {
        var fixture = await db.TournamentFixtures.FindAsync(fixtureId);
        if (fixture == null) return false;
        db.TournamentFixtures.Remove(fixture);
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<FixtureResponse?> UpdateFixtureResultAsync(int fixtureId, UpdateFixtureResultRequest request)
    {
        var fixture = await db.TournamentFixtures
            .Include(f => f.Tournament)
            .Include(f => f.BestPlayer)
            .FirstOrDefaultAsync(f => f.Id == fixtureId);
        if (fixture == null) return null;

        fixture.OurScore = request.OurScore;
        fixture.OpponentScore = request.OpponentScore;
        fixture.IsWon = request.OurScore > request.OpponentScore;
        fixture.BestPlayerId = request.BestPlayerId;
        fixture.YouTubeUrl = request.YouTubeUrl;
        fixture.Notes = request.Notes ?? fixture.Notes;

        await db.SaveChangesAsync();

        // Reload best player if set
        if (fixture.BestPlayerId.HasValue && fixture.BestPlayer == null)
            fixture.BestPlayer = await db.Players.FindAsync(fixture.BestPlayerId.Value);

        return new FixtureResponse
        {
            Id = fixture.Id,
            TournamentId = fixture.TournamentId,
            TournamentName = fixture.Tournament?.Name ?? string.Empty,
            Opponent = fixture.Opponent,
            MatchDate = fixture.MatchDate,
            MatchTime = fixture.MatchTime,
            Venue = fixture.Venue,
            OurScore = fixture.OurScore,
            OpponentScore = fixture.OpponentScore,
            IsWon = fixture.IsWon,
            BestPlayerId = fixture.BestPlayerId,
            BestPlayerName = fixture.BestPlayer?.FullName,
            YouTubeUrl = fixture.YouTubeUrl,
            Notes = fixture.Notes
        };
    }

    public async Task<List<FixtureResponse>> GetFixturesByTournamentAsync(int tournamentId) =>
        await db.TournamentFixtures
            .Include(f => f.BestPlayer)
            .Where(f => f.TournamentId == tournamentId)
            .OrderBy(f => f.MatchDate)
            .Select(f => new FixtureResponse
            {
                Id = f.Id,
                TournamentId = f.TournamentId,
                TournamentName = f.Tournament != null ? f.Tournament.Name : string.Empty,
                Opponent = f.Opponent,
                MatchDate = f.MatchDate,
                MatchTime = f.MatchTime,
                Venue = f.Venue,
                OurScore = f.OurScore,
                OpponentScore = f.OpponentScore,
                IsWon = f.IsWon,
                BestPlayerId = f.BestPlayerId,
                BestPlayerName = f.BestPlayer != null ? f.BestPlayer.FullName : null,
                YouTubeUrl = f.YouTubeUrl,
                Notes = f.Notes
            }).ToListAsync();

    private static TournamentResponse MapToResponse(Tournament t) => new()
    {
        Id = t.Id,
        Name = t.Name,
        Venue = t.Venue,
        StartDate = t.StartDate,
        EndDate = t.EndDate,
        Status = t.Status.ToString(),
        Description = t.Description,
        CoachNotes = t.CoachNotes,
        FixturesCount = t.Fixtures.Count,
        WonCount = t.Fixtures.Count(f => f.IsWon == true),
        LostCount = t.Fixtures.Count(f => f.IsWon == false)
    };
}
