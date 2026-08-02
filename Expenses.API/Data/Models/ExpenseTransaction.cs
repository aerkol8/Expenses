

using Expenses.Api.Data.Enums;
using System.ComponentModel.DataAnnotations;

namespace Expenses.API.Data.Models
{
    public class ExpenseTransaction
    {
        public int Id { get; set; }

        // owned by which expense form

        public int ExpenseFormId { get; set; }

        public ExpenseForm? ExpenseForm { get; set; }

        // who performed this action

        public string ActorUserId { get; set; } = string.Empty;

        public ApplicationUser? ActorUser { get; set; }

        public ExpenseAction Action { get; set; }

        public ExpenseFormStatus? OldStatus { get; set; }

        public ExpenseFormStatus? NewStatus { get; set; }

        [MaxLength(500)]
        public string? Comment { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
