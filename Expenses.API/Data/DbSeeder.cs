using Expenses.API.Data.Constants;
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

            foreach (var role in RoleNames.All)
            {
                if (!await roleManager.RoleExistsAsync(role))
                {
                    var roleResult = await roleManager.CreateAsync(
                        new IdentityRole(role));

                    EnsureSucceeded(
                        roleResult,
                        $"Role '{role}' could not be created");
                }
            }

            var managerOne = await EnsureUserAsync(
                userManager,
                email: "manager@expenses.com",
                password: "Manager123!",
                userName: "manager1",
                firstName: "Manager",
                lastName: "One",
                role: RoleNames.Manager,
                managerId: null);

            var managerTwo = await EnsureUserAsync(
                userManager,
                email: "manager2@expenses.com",
                password: "Manager123!",
                userName: "manager2",
                firstName: "Manager",
                lastName: "Two",
                role: RoleNames.Manager,
                managerId: null
            );

            await EnsureUserAsync(
                userManager,
                email: "admin@expenses.com",
                password: "Admin123!",
                userName: "admin1",
                firstName: "Admin",
                lastName: "One",
                role: RoleNames.Admin,
                managerId: null
            );

            await EnsureUserAsync(
                userManager,
                email: "accountant@expenses.com",
                password: "Accountant123!",
                userName: "accountant1",
                firstName: "Accountant",
                lastName: "One",
                role: RoleNames.Accountant,
                managerId: null
            );
            
            await EnsureUserAsync(
                userManager,
                email: "employee@expenses.com",
                password: "Employee123!",
                userName: "employee1",
                firstName: "Employee",
                lastName: "One",
                role: RoleNames.Employee,
                managerId: managerOne.Id);

            await EnsureUserAsync(
                userManager,
                email: "employee2@expenses.com",
                password: "Employee123!",
                userName: "employee2",
                firstName: "Employee",
                lastName: "Two",
                role: RoleNames.Employee,
                managerId: managerTwo.Id);
        }

        private static async Task<ApplicationUser> EnsureUserAsync(
            UserManager<ApplicationUser> userManager,
            string email,
            string password,
            string userName,
            string firstName,
            string lastName,
            string role,
            string? managerId)
        {
            var user = await userManager.FindByEmailAsync(email);

            if (user is null)
            {
                user = new ApplicationUser
                {
                    UserName = userName,
                    Email = email,
                    EmailConfirmed = true,
                    FirstName = firstName,
                    LastName = lastName,
                    ManagerId = managerId
                };

                var createResult = await userManager.CreateAsync(
                    user,
                    password);

                EnsureSucceeded(
                    createResult,
                    $"User '{email}' could not be created");
            }
            else
            {
                var needsUpdate =
                    user.UserName != userName ||
                    user.FirstName != firstName ||
                    user.LastName != lastName ||
                    user.ManagerId != managerId ||
                    !user.EmailConfirmed;

                if (needsUpdate)
                {
                    user.UserName = userName;
                    user.FirstName = firstName;
                    user.LastName = lastName;
                    user.ManagerId = managerId;
                    user.EmailConfirmed = true;

                    var updateResult = await userManager.UpdateAsync(user);

                    EnsureSucceeded(
                        updateResult,
                        $"User '{email}' could not be updated");
                }
            }
            if (!await userManager.CheckPasswordAsync(user, password))
            {
                var resetToken =
                    await userManager.GeneratePasswordResetTokenAsync(user);

                var passwordResult = await userManager.ResetPasswordAsync(
                    user,
                    resetToken,
                    password);

                EnsureSucceeded(
                    passwordResult,
                    $"Password for '{email}' could not be reset");
            }

            if (!await userManager.IsInRoleAsync(user, role))
            {
                var roleResult = await userManager.AddToRoleAsync(
                    user,
                    role);

                EnsureSucceeded(
                    roleResult,
                    $"Role '{role}' could not be assigned to '{email}'");
            }

            return user;
        }

        private static void EnsureSucceeded(
            IdentityResult result,
            string operation)
        {
            if (result.Succeeded)
            {
                return;
            }

            var errors = string.Join(
                " | ",
                result.Errors.Select(error =>
                    $"{error.Code}: {error.Description}"));

            throw new InvalidOperationException(
                $"{operation}: {errors}");
        }
    }
}
