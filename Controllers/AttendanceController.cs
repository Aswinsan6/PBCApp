using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PBCApp.DTOs;
using PBCApp.Middleware;
using PBCApp.Services;

namespace PBCApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AttendanceController(IAttendanceService attendanceService) : ControllerBase
{
    [HttpPost]
    [Authorize(Roles = "Admin,Coach")]
    public async Task<IActionResult> Mark([FromBody] MarkAttendanceRequest request)
    {
        await attendanceService.MarkAttendanceAsync(request, User.GetUserId());
        return Ok(ApiResponse<string>.Ok("ok", "Attendance marked successfully."));
    }

    [HttpGet("date/{date}")]
    public async Task<IActionResult> GetByDate(DateOnly date)
    {
        var records = await attendanceService.GetByDateAsync(date);
        return Ok(ApiResponse<List<AttendanceResponse>>.Ok(records));
    }

    [HttpGet("summary/{date}")]
    public async Task<IActionResult> GetSummary(DateOnly date)
    {
        var summary = await attendanceService.GetSummaryAsync(date);
        return Ok(ApiResponse<AttendanceSummaryResponse>.Ok(summary));
    }

    [HttpGet("player/{playerId:int}/monthly")]
    public async Task<IActionResult> GetPlayerMonthly(int playerId, [FromQuery] int month, [FromQuery] int year)
    {
        var result = await attendanceService.GetPlayerMonthlyAsync(playerId, month, year);
        return Ok(ApiResponse<PlayerMonthlyAttendanceResponse>.Ok(result));
    }

    [HttpGet("monthly-overview")]
    public async Task<IActionResult> GetMonthlyOverview([FromQuery] int month, [FromQuery] int year)
    {
        var result = await attendanceService.GetMonthlyOverviewAsync(month, year);
        return Ok(ApiResponse<List<AttendanceSummaryResponse>>.Ok(result));
    }
}
