using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PBCApp.DTOs;
using PBCApp.Middleware;
using PBCApp.Services;

namespace PBCApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ExpensesController(IExpenseService expenseService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] DateOnly? from, [FromQuery] DateOnly? to)
    {
        var expenses = await expenseService.GetAllAsync(from, to);
        return Ok(ApiResponse<List<ExpenseResponse>>.Ok(expenses));
    }

    [HttpGet("summary/{year:int}")]
    public async Task<IActionResult> GetSummary(int year)
    {
        var summary = await expenseService.GetSummaryAsync(year);
        return Ok(ApiResponse<ExpenseSummaryResponse>.Ok(summary));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> Create([FromBody] CreateExpenseRequest request)
    {
        var expense = await expenseService.CreateAsync(request, User.GetUserId());
        return CreatedAtAction(nameof(GetAll),
            ApiResponse<ExpenseResponse>.Ok(expense, "Expense recorded successfully."));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateExpenseRequest request)
    {
        var expense = await expenseService.UpdateAsync(id, request);
        return expense != null
            ? Ok(ApiResponse<ExpenseResponse>.Ok(expense, "Expense updated successfully."))
            : NotFound(ApiResponse<string>.Fail("Expense not found."));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> Delete(int id)
        => await expenseService.DeleteAsync(id)
            ? Ok(ApiResponse<string>.Ok("ok", "Expense deleted."))
            : NotFound(ApiResponse<string>.Fail("Expense not found."));

    [HttpPost("claim")]
    public async Task<IActionResult> Claim([FromBody] ClaimExpenseRequest request)
    {
        var expense = await expenseService.ClaimAsync(request, User.GetUserId());
        return CreatedAtAction(nameof(GetAll),
            ApiResponse<ExpenseResponse>.Ok(expense, "Expense claim submitted successfully."));
    }

    [HttpPut("{id:int}/claim-status")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> UpdateClaimStatus(int id, [FromBody] UpdateClaimStatusRequest request)
    {
        var expense = await expenseService.UpdateClaimStatusAsync(id, request, User.GetUserId());
        return expense != null
            ? Ok(ApiResponse<ExpenseResponse>.Ok(expense, "Claim status updated."))
            : NotFound(ApiResponse<string>.Fail("Claim not found."));
    }

    [HttpPost("{id:int}/bill")]
    [Authorize(Roles = "Admin,Manager,Player")]
    public async Task<IActionResult> UploadBill(int id, IFormFile bill)
    {
        if (bill.Length == 0)
            return BadRequest(ApiResponse<string>.Fail("No file uploaded."));

        var result = await expenseService.UploadBillAsync(id, bill);
        return result
            ? Ok(ApiResponse<string>.Ok("ok", "Bill uploaded successfully."))
            : NotFound(ApiResponse<string>.Fail("Expense not found."));
    }
}
