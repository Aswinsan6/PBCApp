using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PBCApp.DTOs;
using PBCApp.Models;
using PBCApp.Services;

namespace PBCApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FeesController(IFeeService feeService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int? playerId,
        [FromQuery] PaymentStatus? status)
    {
        var fees = await feeService.GetAllAsync(playerId, status);
        return Ok(ApiResponse<List<FeeResponse>>.Ok(fees));
    }

    [HttpGet("summary")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> GetSummary()
    {
        var summary = await feeService.GetSummaryAsync();
        return Ok(ApiResponse<FeeSummaryResponse>.Ok(summary));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> Create([FromBody] CreateFeeRequest request)
    {
        var fee = await feeService.CreateAsync(request);
        return CreatedAtAction(nameof(GetAll), ApiResponse<FeeResponse>.Ok(fee, "Fee created successfully."));
    }

    [HttpPost("payment")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> RecordPayment([FromBody] RecordPaymentRequest request)
    {
        var fee = await feeService.RecordPaymentAsync(request);
        return fee == null
            ? NotFound(ApiResponse<string>.Fail("Fee not found."))
            : Ok(ApiResponse<FeeResponse>.Ok(fee, "Payment recorded successfully."));
    }

    [HttpGet("{id:int}/receipt")]
    public async Task<IActionResult> DownloadReceipt(int id)
    {
        var bytes = await feeService.GenerateReceiptAsync(id);
        if (bytes.Length == 0)
            return NotFound(ApiResponse<string>.Fail("Receipt not found."));
        return File(bytes, "application/pdf", $"receipt_{id}.pdf");
    }
}
