using Expenses.Api.Data.Enums;
using System.ComponentModel.DataAnnotations;

namespace Expenses.API.DTOs.Reports
{
    public class AdminExpenseReportRequestDto
        : IValidatableObject
    {
        [Required]
        public DateTime? SubmissionDateFrom { get; set; }

        [Required]
        public DateTime? SubmissionDateTo { get; set; }

        [Required]
        [EnumDataType(typeof(CurrencyType))]
        public CurrencyType? Currency { get; set; }

        public IEnumerable<ValidationResult> Validate(
            ValidationContext validationContext)
        {
            if (
                SubmissionDateFrom.HasValue &&
                SubmissionDateTo.HasValue &&
                SubmissionDateFrom.Value.Date >
                    SubmissionDateTo.Value.Date
            )
            {
                yield return new ValidationResult(
                    "Submission date from cannot be later than submission date to.",
                    new[]
                    {
                        nameof(SubmissionDateFrom),
                        nameof(SubmissionDateTo)
                    });
            }
        }
    }
}