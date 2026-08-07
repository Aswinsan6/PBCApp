using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PBCApp.DTOs;
using PBCApp.Middleware;
using PBCApp.Services;

namespace PBCApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SponsorsController(ISponsorService sponsorService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(ApiResponse<List<SponsorResponse>>.Ok(await sponsorService.GetAllAsync()));

    [HttpPost]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> Create([FromBody] CreateSponsorRequest request)
    {
        var sponsor = await sponsorService.CreateAsync(request, User.GetUserId());
        return CreatedAtAction(nameof(GetAll),
            ApiResponse<SponsorResponse>.Ok(sponsor, "Sponsor added successfully."));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> Update(int id, [FromBody] CreateSponsorRequest request)
    {
        var sponsor = await sponsorService.UpdateAsync(id, request);
        return sponsor == null
            ? NotFound(ApiResponse<string>.Fail("Sponsor not found."))
            : Ok(ApiResponse<SponsorResponse>.Ok(sponsor, "Sponsor updated."));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var result = await sponsorService.DeleteAsync(id);
        return result
            ? Ok(ApiResponse<string>.Ok("ok", "Sponsor deleted."))
            : NotFound(ApiResponse<string>.Fail("Sponsor not found."));
    }

    [HttpPost("{id:int}/logo")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> UploadLogo(int id, IFormFile logo)
    {
        if (logo.Length == 0)
            return BadRequest(ApiResponse<string>.Fail("No file uploaded."));

        var url = await sponsorService.UploadLogoAsync(id, logo);
        return url == null
            ? NotFound(ApiResponse<string>.Fail("Sponsor not found."))
            : Ok(ApiResponse<string>.Ok(url, "Logo uploaded."));
    }
}
