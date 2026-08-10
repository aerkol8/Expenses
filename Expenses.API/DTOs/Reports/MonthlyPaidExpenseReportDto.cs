namespace Expenses.API.DTOs.Reports
{
    public class MonthlyPaidExpenseReportDto
    {
        public int Year { get; set; }

        public int Month { get; set; }

        public decimal PaidAmount { get; set; }
    }
}