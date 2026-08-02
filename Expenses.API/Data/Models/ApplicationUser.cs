using Microsoft.AspNetCore.Identity;

namespace Expenses.API.Data.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string FirstName { get; set; } = string.Empty;

        public string LastName { get; set; } = string.Empty;

        // if user is not an employee, this will be null
        public string? ManagerId { get; set; }

        public ApplicationUser? Manager { get; set; }

        // if user is a manager, this will contain the list of employees under this manager
        public List<ApplicationUser> Employees { get; set; } = new List<ApplicationUser>();

        // employee can have multiple expense forms, this will contain the list of expense forms created by this employee
        public List<ExpenseForm> CreatedExpenseForms { get; set; } = new List<ExpenseForm>();
        // manager can have multiple expense forms to approve, this will contain the list of expense forms that this manager needs to approve
        public List<ExpenseForm> FormsToApprove { get; set; } = new List<ExpenseForm>();
        // user can have multiple expense transactions, this will contain the list of expense transactions that this user has performed
        public List<ExpenseTransaction> ExpenseTransactions { get; set; } = new List<ExpenseTransaction>();
    }
}
