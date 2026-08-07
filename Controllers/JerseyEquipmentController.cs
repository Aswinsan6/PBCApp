using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PBCApp.DTOs;
using PBCApp.Services;

namespace PBCApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class JerseysController(IJerseyService jerseyService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(ApiResponse<List<JerseyResponse>>.Ok(await jerseyService.GetAllAsync()));

    [HttpPost]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> Create([FromBody] CreateJerseyRequest request)
    {
        var jersey = await jerseyService.CreateAsync(request);
        return CreatedAtAction(nameof(GetAll),
            ApiResponse<JerseyResponse>.Ok(jersey, "Jersey created successfully."));
    }

    [HttpPost("{jerseyId:int}/assign")]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> Assign(int jerseyId, [FromBody] AssignJerseyRequest request)
    {
        var jersey = await jerseyService.AssignAsync(jerseyId, request);
        return jersey == null
            ? NotFound(ApiResponse<string>.Fail("Jersey not found."))
            : Ok(ApiResponse<JerseyResponse>.Ok(jersey, "Jersey assigned successfully."));
    }

    [HttpPost("{jerseyId:int}/return")]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> Return(int jerseyId, [FromBody] ReturnJerseyRequest request)
    {
        var jersey = await jerseyService.ReturnAsync(jerseyId, request);
        return jersey == null
            ? NotFound(ApiResponse<string>.Fail("Jersey not found."))
            : Ok(ApiResponse<JerseyResponse>.Ok(jersey, "Jersey returned successfully."));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var result = await jerseyService.DeleteAsync(id);
        return result
            ? Ok(ApiResponse<string>.Ok("ok", "Jersey deleted."))
            : NotFound(ApiResponse<string>.Fail("Jersey not found."));
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EquipmentController(IEquipmentService equipmentService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(ApiResponse<List<EquipmentResponse>>.Ok(await equipmentService.GetAllAsync()));

    [HttpPost]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> Create([FromBody] CreateEquipmentRequest request)
    {
        var eq = await equipmentService.CreateAsync(request);
        return CreatedAtAction(nameof(GetAll),
            ApiResponse<EquipmentResponse>.Ok(eq, "Equipment added successfully."));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> Update(int id, [FromBody] CreateEquipmentRequest request)
    {
        var eq = await equipmentService.UpdateAsync(id, request);
        return eq == null
            ? NotFound(ApiResponse<string>.Fail("Equipment not found."))
            : Ok(ApiResponse<EquipmentResponse>.Ok(eq, "Equipment updated."));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var result = await equipmentService.DeleteAsync(id);
        return result
            ? Ok(ApiResponse<string>.Ok("ok", "Equipment deleted."))
            : NotFound(ApiResponse<string>.Fail("Equipment not found."));
    }
}
