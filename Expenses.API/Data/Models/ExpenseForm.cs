using Expenses.Api.Data.Enums;


using System.ComponentModel.DataAnnotations;

namespace Expenses.API.Data.Models
{
    public class ExpenseForm
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string? Description { get; set; }

        public CurrencyType Currency { get; set; }

        // who created this expense form
        public string EmployeeId { get; set; } = string.Empty;

        public ApplicationUser? Employee { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime? UpdatedAt { get; set; }

        public ExpenseFormStatus Status { get; set; }

        // who is the manager of the employee who created this expense form
        public string? ManagerId { get; set; }

        public ApplicationUser? Manager { get; set; }


        public List<ExpenseItem> ExpenseItems { get; set; } = new List<ExpenseItem>();

        public List<ExpenseTransaction> ExpenseTransactions { get; set; } = new List<ExpenseTransaction>();
    }
}
