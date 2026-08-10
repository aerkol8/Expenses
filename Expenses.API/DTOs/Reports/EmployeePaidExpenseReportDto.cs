namespace Expenses.API.DTOs.Reports
{
    public class EmployeePaidExpenseReportDto
    {
        public string EmployeeId { get; set; } = string.Empty;

        public string EmployeeName { get; set; } = string.Empty;

        public decimal PaidAmount { get; set; }
    }
}