using Expenses.API.Data.Models;
using Microsoft.AspNetCore.Identity;

namespace Expenses.API.Data
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(IServiceProvider services)
        {
            var roleManager =
                services.GetRequiredService<RoleManager<IdentityRole>>();

            var userManager =
                services.GetRequiredService<UserManager<ApplicationUser>>();

            string[] roles =
            {
            "Employee",
            "Manager",
            "Accountant",
            "Admin"
        };

            foreach (var role in roles)
            {
                if (!await roleManager.RoleExistsAsync(role))
                {
                    await roleManager.CreateAsync(
                        new IdentityRole(role));
                }
            }

            const string email = "employee@expenses.com";
            const string password = "Employee123!";

            var user = await userManager.FindByEmailAsync(email);

            if (user is null)
            {
                user = new ApplicationUser
                {
                    UserName = "employee1",
                    Email = email,
                    EmailConfirmed = true
                };

                var result = await userManager.CreateAsync(
                    user,
                    password);

                if (result.Succeeded)
                {
                    await userManager.AddToRoleAsync(
                        user,
                        "Employee");
                }
            }
            const string managerEmail = "manager@expenses.com";
            const string managerPassword = "Manager123!";

            var manager = await userManager.FindByEmailAsync(managerEmail);

            if (manager is null)
            {
                manager = new ApplicationUser
                {
                    UserName = "manager1",
                    Email = managerEmail,
                    EmailConfirmed = true
                };

                var createResult = await userManager.CreateAsync(
                    manager,
                    managerPassword);

                if (!createResult.Succeeded)
                {
                    var errors = string.Join(
                        " | ",
                        createResult.Errors.Select(error =>
                            $"{error.Code}: {error.Description}"));

                    throw new Exception($"Manager cannot created: {errors}");
                }
            }

            // even if user exists
            if (!await userManager.IsInRoleAsync(manager, "Manager"))
            {
                var roleResult = await userManager.AddToRoleAsync(
                    manager,
                    "Manager");

                if (!roleResult.Succeeded)
                {
                    throw new Exception("Manager role cannot be assigned.");
                }
            }
            if (user.ManagerId != manager.Id)
            {
                user.ManagerId = manager.Id;

                var employeeUpdateResult =
                    await userManager.UpdateAsync(user);

                if (!employeeUpdateResult.Succeeded)
                {
                    var errors = string.Join(
                        " | ",
                        employeeUpdateResult.Errors.Select(error =>
                            $"{error.Code}: {error.Description}"));

                    throw new Exception(
                        $"Employee manager cannot be assigned: {errors}");
                }
            }
        }
    }
}
