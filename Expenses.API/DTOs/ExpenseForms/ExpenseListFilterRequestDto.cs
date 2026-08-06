using Expenses.Api.Data.Enums;
using System.ComponentModel.DataAnnotations;

namespace Expenses.API.DTOs.ExpenseForms
{
    public class ExpenseListFilterRequestDto : IValidatableObject
    {
        [MaxLength(150)]
        public string? SearchTerm { get; set; }

        [EnumDataType(typeof(ExpenseCategory))]
        public ExpenseCategory? Category { get; set; }

        [DataType(DataType.Date)]
        public DateTime? ExpenseDateFrom { get; set; }

        [DataType(DataType.Date)]
        public DateTime? ExpenseDateTo { get; set; }

        public IEnumerable<ValidationResult> Validate(
            ValidationContext validationContext)
        {
            if (
                ExpenseDateFrom.HasValue &&
                ExpenseDateTo.HasValue &&
                ExpenseDateFrom.Value.Date >
                    ExpenseDateTo.Value.Date
            )
            {
                yield return new ValidationResult(
                    "Expense date from cannot be later than expense date to.",
                    new[]
                    {
                        nameof(ExpenseDateFrom),
                        nameof(ExpenseDateTo)
                    });
            }
        }
    }
}