using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PBCApp.DTOs;
using PBCApp.Services;

namespace PBCApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MatchesController(IMatchService matchService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(ApiResponse<List<MatchResponse>>.Ok(await matchService.GetAllAsync()));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var match = await matchService.GetByIdAsync(id);
        return match == null
            ? NotFound(ApiResponse<string>.Fail("Match not found."))
            : Ok(ApiResponse<MatchResponse>.Ok(match));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> Create([FromBody] CreateMatchRequest request)
    {
        var match = await matchService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = match.Id },
            ApiResponse<MatchResponse>.Ok(match, "Match recorded successfully."));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var result = await matchService.DeleteAsync(id);
        return result
            ? Ok(ApiResponse<string>.Ok("ok", "Match deleted."))
            : NotFound(ApiResponse<string>.Fail("Match not found."));
    }
}
