using Expenses.API.Data.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Expenses.API.Data
{

    public class AppDbContext : IdentityDbContext<ApplicationUser>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        // AspNetUsers AspNetRoles AspNetUserRoles AspNetUserClaims tis tables created by framework core identity


        public DbSet<ExpenseTransaction> ExpenseTransactions { get; set; }
        public DbSet<ExpenseItem> ExpenseItems { get; set; }
        public DbSet<ExpenseForm> ExpenseForms { get; set; }


        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Manager - Employee relation
            builder.Entity<ApplicationUser>()
                .HasOne(user => user.Manager)
                .WithMany(manager => manager.Employees)
                .HasForeignKey(user => user.ManagerId)
                .OnDelete(DeleteBehavior.Restrict);

            // Employee - created forms
            builder.Entity<ExpenseForm>()
                .HasOne(form => form.Employee)
                .WithMany(user => user.CreatedExpenseForms)
                .HasForeignKey(form => form.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);

            // Manager - accepted forms
            builder.Entity<ExpenseForm>()
                .HasOne(form => form.Manager)
                .WithMany(user => user.FormsToApprove)
                .HasForeignKey(form => form.ManagerId)
                .OnDelete(DeleteBehavior.Restrict);

            // Form - expense items
            builder.Entity<ExpenseItem>()
                .HasOne(item => item.ExpenseForm)
                .WithMany(form => form.ExpenseItems)
                .HasForeignKey(item => item.ExpenseFormId)
                .OnDelete(DeleteBehavior.Cascade);

            // Form - transasctions
            builder.Entity<ExpenseTransaction>()
                .HasOne(transaction => transaction.ExpenseForm)
                .WithMany(form => form.ExpenseTransactions)
                .HasForeignKey(transaction => transaction.ExpenseFormId)
                .OnDelete(DeleteBehavior.Cascade);

            // user -  transactions made by this user
            builder.Entity<ExpenseTransaction>()
                .HasOne(transaction => transaction.ActorUser)
                .WithMany(user => user.ExpenseTransactions)
                .HasForeignKey(transaction => transaction.ActorUserId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<ExpenseItem>()
               .ToTable("ExpenseItems", table =>
               {
                   table.HasCheckConstraint(
                       "CK_ExpenseItems_Amount",
                       "[Amount] > 0 AND [Amount] <= 5000");
               });
        }

    }
}
