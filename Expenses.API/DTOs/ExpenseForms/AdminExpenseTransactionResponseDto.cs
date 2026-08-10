using Expenses.Api.Data.Enums;

namespace Expenses.API.DTOs.ExpenseForms
{
    public class AdminExpenseTransactionResponseDto
    {
        public int Id { get; set; }

        public string ActorUserId { get; set; } = string.Empty;

        public string ActorName { get; set; } = string.Empty;

        public ExpenseAction Action { get; set; }

        public ExpenseFormStatus? OldStatus { get; set; }

        public ExpenseFormStatus? NewStatus { get; set; }

        public string? Comment { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}