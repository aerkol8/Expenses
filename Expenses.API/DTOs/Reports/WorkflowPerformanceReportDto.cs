namespace Expenses.API.DTOs.Reports
{
    public class WorkflowPerformanceReportDto
    {
        public double? AverageManagerApprovalHours { get; set; }

        public double? AverageAccountantPaymentHours { get; set; }

        public double ChangeRequestRate { get; set; }
    }
}