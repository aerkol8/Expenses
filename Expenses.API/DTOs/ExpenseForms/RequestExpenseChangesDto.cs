using System.ComponentModel.DataAnnotations;

namespace Expenses.API.DTOs.ExpenseForms
{
    public class RequestExpenseChangesDto
    {
        [Required(
            ErrorMessage = "Change reason is required.")]
        [MaxLength(
            500,
            ErrorMessage =
                "Change reason can be at most 500 characters.")]
        public string Reason { get; set; } = string.Empty;
    }
}