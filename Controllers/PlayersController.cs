using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PBCApp.DTOs;
using PBCApp.Services;

namespace PBCApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PlayersController(IPlayerService playerService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(ApiResponse<List<PlayerListResponse>>.Ok(await playerService.GetAllAsync()));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var player = await playerService.GetByIdAsync(id);
        return player == null
            ? NotFound(ApiResponse<string>.Fail("Player not found."))
            : Ok(ApiResponse<PlayerResponse>.Ok(player));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> Create([FromBody] CreatePlayerRequest request)
    {
        var player = await playerService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = player.Id },
            ApiResponse<PlayerResponse>.Ok(player, "Player created successfully."));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdatePlayerRequest request)
    {
        var player = await playerService.UpdateAsync(id, request);
        return player == null
            ? NotFound(ApiResponse<string>.Fail("Player not found."))
            : Ok(ApiResponse<PlayerResponse>.Ok(player, "Player updated successfully."));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var result = await playerService.DeleteAsync(id);
        return result
            ? Ok(ApiResponse<string>.Ok("ok", "Player deleted successfully."))
            : NotFound(ApiResponse<string>.Fail("Player not found."));
    }

    [HttpPost("{id:int}/photo")]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> UploadPhoto(int id, IFormFile photo)
    {
        if (photo.Length == 0)
            return BadRequest(ApiResponse<string>.Fail("No file uploaded."));

        var url = await playerService.UploadPhotoAsync(id, photo);
        return url == null
            ? NotFound(ApiResponse<string>.Fail("Player not found."))
            : Ok(ApiResponse<string>.Ok(url, "Photo uploaded successfully."));
    }
}
