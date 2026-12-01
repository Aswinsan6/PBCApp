using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PBCApp.DTOs;
using PBCApp.Services;

namespace PBCApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TournamentsController(ITournamentService tournamentService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(ApiResponse<List<TournamentResponse>>.Ok(await tournamentService.GetAllAsync()));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var tournament = await tournamentService.GetByIdAsync(id);
        return tournament == null
            ? NotFound(ApiResponse<string>.Fail("Tournament not found."))
            : Ok(ApiResponse<TournamentResponse>.Ok(tournament));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> Create([FromBody] CreateTournamentRequest request)
    {
        var tournament = await tournamentService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = tournament.Id },
            ApiResponse<TournamentResponse>.Ok(tournament, "Tournament created successfully."));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateTournamentRequest request)
    {
        var tournament = await tournamentService.UpdateAsync(id, request);
        return tournament == null
            ? NotFound(ApiResponse<string>.Fail("Tournament not found."))
            : Ok(ApiResponse<TournamentResponse>.Ok(tournament, "Tournament updated successfully."));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var result = await tournamentService.DeleteAsync(id);
        return result
            ? Ok(ApiResponse<string>.Ok("ok", "Tournament deleted."))
            : NotFound(ApiResponse<string>.Fail("Tournament not found."));
    }

    [HttpPost("fixtures")]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> AddFixture([FromBody] CreateFixtureRequest request)
    {
        var fixture = await tournamentService.AddFixtureAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = request.TournamentId },
            ApiResponse<FixtureResponse>.Ok(fixture, "Fixture added successfully."));
    }

    [HttpPut("fixtures/{fixtureId:int}")]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> UpdateFixture(int fixtureId, [FromBody] CreateFixtureRequest request)
    {
        var fixture = await tournamentService.UpdateFixtureAsync(fixtureId, request);
        return fixture == null
            ? NotFound(ApiResponse<string>.Fail("Fixture not found."))
            : Ok(ApiResponse<FixtureResponse>.Ok(fixture, "Fixture updated successfully."));
    }

    [HttpDelete("fixtures/{fixtureId:int}")]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> DeleteFixture(int fixtureId)
    {
        var result = await tournamentService.DeleteFixtureAsync(fixtureId);
        return result
            ? Ok(ApiResponse<string>.Ok("ok", "Fixture deleted."))
            : NotFound(ApiResponse<string>.Fail("Fixture not found."));
    }

    [HttpPut("fixtures/{fixtureId:int}/result")]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> UpdateFixtureResult(int fixtureId, [FromBody] UpdateFixtureResultRequest request)
    {
        var fixture = await tournamentService.UpdateFixtureResultAsync(fixtureId, request);
        return fixture == null
            ? NotFound(ApiResponse<string>.Fail("Fixture not found."))
            : Ok(ApiResponse<FixtureResponse>.Ok(fixture, "Result updated successfully."));
    }

    [HttpGet("{id:int}/fixtures")]
    public async Task<IActionResult> GetFixtures(int id) =>
        Ok(ApiResponse<List<FixtureResponse>>.Ok(await tournamentService.GetFixturesByTournamentAsync(id)));
}
