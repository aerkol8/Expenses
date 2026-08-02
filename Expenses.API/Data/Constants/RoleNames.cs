namespace Expenses.API.Data.Constants
{
    public static class RoleNames
    {
        public const string Employee = "Employee";
        public const string Manager = "Manager";
        public const string Accountant = "Accountant";
        public const string Admin = "Admin";

        public static readonly string[] All =
        {
            Employee,
            Manager,
            Accountant,
            Admin
        };
        
    }
}
