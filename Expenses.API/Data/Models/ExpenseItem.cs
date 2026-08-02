using Expenses.Api.Data.Enums;

using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Expenses.API.Data.Models
{
    public class ExpenseItem
    {
        public int Id { get; set; }

        public int ExpenseFormId { get; set; }

        public ExpenseForm? ExpenseForm { get; set; }

        public ExpenseCategory Category { get; set; }


        public DateTime ExpenseDate { get; set; }

        [Required]
        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;


        [Range(typeof(decimal), "0.01", "5000")]
        [Column(TypeName = "decimal(18,2)")]
        public decimal Amount { get; set; }

    }
}
