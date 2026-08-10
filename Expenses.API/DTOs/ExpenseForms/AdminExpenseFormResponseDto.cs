using Expenses.Api.Data.Enums;

namespace Expenses.API.DTOs.ExpenseForms
{
    public class AdminExpenseFormResponseDto
    {
        public int Id { get; set; }

        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        public CurrencyType Currency { get; set; }

        public string EmployeeId { get; set; } = string.Empty;

        public string EmployeeName { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public DateTime? UpdatedAt { get; set; }

        public ExpenseFormStatus Status { get; set; }

        public string? ManagerId { get; set; }

        public string? ManagerName { get; set; }

        public string? ChangeRequestReason { get; set; }

        public List<ExpenseItemResponseDto> ExpenseItems { get; set; }
            = new List<ExpenseItemResponseDto>();
    }
}