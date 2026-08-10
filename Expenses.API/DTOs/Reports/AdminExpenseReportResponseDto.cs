using Expenses.Api.Data.Enums;

namespace Expenses.API.DTOs.Reports
{
    public class AdminExpenseReportResponseDto
    {
        public DateTime SubmissionDateFrom { get; set; }

        public DateTime SubmissionDateTo { get; set; }

        public CurrencyType Currency { get; set; }

        public decimal TotalPaidAmount { get; set; }

        public int TotalExpenseForms { get; set; }

        public double? AverageProcessingHours { get; set; }

        public List<EmployeePaidExpenseReportDto>
            EmployeesByPaidExpense { get; set; } = new();

        public List<MonthlyPaidExpenseReportDto>
            MonthlyPaidTrend { get; set; } = new();

        public WorkflowPerformanceReportDto WorkflowPerformance
            { get; set; } = new();
    }
}