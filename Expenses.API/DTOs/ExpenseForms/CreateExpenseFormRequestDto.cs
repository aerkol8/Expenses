using Expenses.Api.Data.Enums;
using System.ComponentModel.DataAnnotations;

namespace Expenses.API.DTOs.ExpenseForms
{
    public class CreateExpenseFormRequestDto
    {
        [Required(ErrorMessage = "Form title is mandatory.")]
        [MaxLength(
            150,
            ErrorMessage = "Form title can be at most 150 characters.")]
        public string Title { get; set; } = string.Empty;

        [MaxLength(
            1000,
            ErrorMessage = "Form description can be at most 1000 characters.")]
        public string? Description { get; set; }

        [Required(ErrorMessage = "Currency type is mandatory.")]
        [EnumDataType(
            typeof(CurrencyType),
            ErrorMessage = "Invalid Currency.")]
        public CurrencyType? Currency { get; set; }

        [Required(ErrorMessage = "At least one expense item is required.")]
        [MinLength(
            1,
            ErrorMessage = "At least one expense item is required.")]
        public List<CreateExpenseItemRequestDto> ExpenseItems { get; set; }
            = new List<CreateExpenseItemRequestDto>();
    }
}
