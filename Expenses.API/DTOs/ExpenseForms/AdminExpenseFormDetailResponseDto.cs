namespace Expenses.API.DTOs.ExpenseForms
{
    public class AdminExpenseFormDetailResponseDto
        : AdminExpenseFormResponseDto
    {
        public List<AdminExpenseTransactionResponseDto> Transactions
            { get; set; } = new();
    }
}