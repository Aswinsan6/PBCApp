namespace PBCApp.Models;

public class ExpenseBill
{
    public int Id { get; set; }
    public int ExpenseId { get; set; }
    public Expense Expense { get; set; } = null!;

    public string FileName { get; set; } = string.Empty;
    public string? DriveId { get; set; }
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
}
