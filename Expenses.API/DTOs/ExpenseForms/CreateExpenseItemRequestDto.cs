using Expenses.Api.Data.Enums;
using System.ComponentModel.DataAnnotations;

namespace Expenses.API.DTOs.ExpenseForms
{
    public class CreateExpenseItemRequestDto
    {
        [Required(ErrorMessage = "Expense category is mandatory.")]
        [EnumDataType(
            typeof(ExpenseCategory),
            ErrorMessage = "Invalid expense category.")]
        public ExpenseCategory? Category { get; set; }

        [Required(ErrorMessage = "Expense date is mandatory.")]
        public DateTime? ExpenseDate { get; set; }

        [Required(ErrorMessage = "Expense description is mandatory.")]
        [MaxLength(
            500,
            ErrorMessage = "Expense description can be at most 500 characters.")]
        public string Description { get; set; } = string.Empty;

        [Range(
            typeof(decimal),
            "0.01",
            "5000",
            ParseLimitsInInvariantCulture = true,
            ConvertValueInInvariantCulture = true,
            ErrorMessage = "Amount must be between 0.01 and 5000.")]
        public decimal Amount { get; set; }
    }
}
