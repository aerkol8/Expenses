using Expenses.Api.Data.Enums;

namespace Expenses.API.DTOs.ExpenseForms
{
    public class ExpenseItemResponseDto
    {
        public int Id { get; set; }

        public int ExpenseFormId { get; set; }

        public ExpenseCategory Category { get; set; }

        public DateTime ExpenseDate { get; set; }

        public string Description { get; set; } = string.Empty;

        public decimal Amount { get; set; }
    }
}
