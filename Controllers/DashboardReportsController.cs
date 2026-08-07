using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PBCApp.DTOs;
using PBCApp.Middleware;
using PBCApp.Services;

namespace PBCApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportsController(IReportService reportService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(ApiResponse<List<ReportResponse>>.Ok(await reportService.GetAllAsync()));

    [HttpPost("generate")]
    [Authorize(Roles = "Admin,Manager,Coach")]
    public async Task<IActionResult> Generate([FromBody] GenerateReportRequest request)
    {
        var report = await reportService.GenerateAsync(request, User.GetUserId());
        return Ok(ApiResponse<ReportResponse>.Ok(report, "Report generated successfully."));
    }

    [HttpGet("{id:int}/download")]
    public async Task<IActionResult> Download(int id)
    {
        var (data, contentType, fileName) = await reportService.DownloadAsync(id);
        if (data.Length == 0)
            return NotFound(ApiResponse<string>.Fail("Report file not found."));
        return File(data, contentType, fileName);
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController(IDashboardService dashboardService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var dashboard = await dashboardService.GetDashboardAsync();
        return Ok(ApiResponse<DashboardResponse>.Ok(dashboard));
    }
}
