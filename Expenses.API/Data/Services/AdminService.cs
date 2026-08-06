using Expenses.API.DTOs.ExpenseForms;
using Microsoft.EntityFrameworkCore;
using Expenses.Api.Data.Enums;

namespace Expenses.API.Data.Services
{
    public class AdminService
    {
        private readonly AppDbContext _context;

        public AdminService(AppDbContext context)
        {
            _context = context;
        }
        public async Task<List<AdminExpenseFormResponseDto>>
        GetAllExpenseFormsAsync(
            AdminExpenseListFilterRequestDto filter)
        {
            var query = _context.ExpenseForms
                .AsNoTracking();

            if (filter.Status.HasValue)
            {
                query = query.Where(form =>
                    form.Status == filter.Status.Value);
            }

            if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
            {
                var searchTerm = filter.SearchTerm.Trim();

                query = query.Where(form =>
                    form.Title.Contains(searchTerm) ||
                    (
                        form.Description != null &&
                        form.Description.Contains(searchTerm)
                    ) ||
                    form.ExpenseItems.Any(item =>
                        item.Description.Contains(searchTerm)) ||
                    (
                        form.Employee != null &&
                        (
                            form.Employee.FirstName.Contains(searchTerm) ||
                            form.Employee.LastName.Contains(searchTerm) ||
                            (
                                form.Employee.Email != null &&
                                form.Employee.Email.Contains(searchTerm)
                            )
                        )
                    ) ||
                    (
                        form.Manager != null &&
                        (
                            form.Manager.FirstName.Contains(searchTerm) ||
                            form.Manager.LastName.Contains(searchTerm) ||
                            (
                                form.Manager.Email != null &&
                                form.Manager.Email.Contains(searchTerm)
                            )
                        )
                    )
                );
            }
            if (
                filter.Category.HasValue ||
                filter.ExpenseDateFrom.HasValue ||
                filter.ExpenseDateTo.HasValue
            )
            {
                var category = filter.Category;
                var expenseDateFrom = filter.ExpenseDateFrom?.Date;
                var expenseDateTo = filter.ExpenseDateTo?.Date;

                query = query.Where(form =>
                    form.ExpenseItems.Any(item =>
                        (
                            !category.HasValue ||
                            item.Category == category.Value
                        ) &&
                        (
                            !expenseDateFrom.HasValue ||
                            item.ExpenseDate >= expenseDateFrom.Value
                        ) &&
                        (
                            !expenseDateTo.HasValue ||
                            item.ExpenseDate <= expenseDateTo.Value
                        )
                    )
                );
            }
            return await query
                .OrderByDescending(form => form.CreatedAt)
                .Select(form => new AdminExpenseFormResponseDto
                {
                    Id = form.Id,
                    Title = form.Title,
                    Description = form.Description,
                    Currency = form.Currency,
                    EmployeeId = form.EmployeeId,
                    EmployeeName = form.Employee == null
                        ? form.EmployeeId
                        : form.Employee.FirstName == string.Empty &&
                            form.Employee.LastName == string.Empty
                                ? form.Employee.UserName ??
                                    form.Employee.Email ??
                                    form.EmployeeId
                                : (form.Employee.FirstName + " " +
                                    form.Employee.LastName).Trim(),
                    CreatedAt = form.CreatedAt,
                    UpdatedAt = form.UpdatedAt,
                    Status = form.Status,
                    ManagerId = form.ManagerId,
                    ManagerName = form.Manager == null
                        ? form.ManagerId
                        : form.Manager.FirstName == string.Empty &&
                            form.Manager.LastName == string.Empty
                                ? form.Manager.UserName ??
                                    form.Manager.Email ??
                                    form.ManagerId
                                : (form.Manager.FirstName + " " +
                                    form.Manager.LastName).Trim(),
                    ChangeRequestReason =
                        form.Status == ExpenseFormStatus.ChangeRequested
                            ? form.ExpenseTransactions
                                .Where(transaction =>
                                    transaction.Action ==
                                        ExpenseAction.ChangeRequested)
                                .OrderByDescending(transaction =>
                                    transaction.CreatedAt)
                                .ThenByDescending(transaction =>
                                    transaction.Id)
                                .Select(transaction => transaction.Comment)
                                .FirstOrDefault()
                            : null,
                    ExpenseItems = form.ExpenseItems
                        .Select(item => new ExpenseItemResponseDto
                        {
                            Id = item.Id,
                            ExpenseFormId = item.ExpenseFormId,
                            Category = item.Category,
                            ExpenseDate = item.ExpenseDate,
                            Description = item.Description,
                            Amount = item.Amount
                        })
                        .ToList()
                })
                .ToListAsync();
        }

        public async Task<AdminExpenseFormResponseDto?>
            GetExpenseByIdAsync(int expenseFormId)
        {
            return await _context.ExpenseForms
                .AsNoTracking()
                .Where(form => form.Id == expenseFormId)
                .Select(form => new AdminExpenseFormResponseDto
                {
                    Id = form.Id,
                    Title = form.Title,
                    Description = form.Description,
                    Currency = form.Currency,
                    EmployeeId = form.EmployeeId,
                    EmployeeName = form.Employee == null
                        ? form.EmployeeId
                        : form.Employee.FirstName == string.Empty &&
                            form.Employee.LastName == string.Empty
                                ? form.Employee.UserName ??
                                    form.Employee.Email ??
                                    form.EmployeeId
                                : (form.Employee.FirstName + " " +
                                    form.Employee.LastName).Trim(),
                    CreatedAt = form.CreatedAt,
                    UpdatedAt = form.UpdatedAt,
                    Status = form.Status,
                    ManagerId = form.ManagerId,
                    ManagerName = form.Manager == null
                        ? form.ManagerId
                        : form.Manager.FirstName == string.Empty &&
                            form.Manager.LastName == string.Empty
                                ? form.Manager.UserName ??
                                    form.Manager.Email ??
                                    form.ManagerId
                                : (form.Manager.FirstName + " " +
                                    form.Manager.LastName).Trim(),
                    ChangeRequestReason =
                        form.Status == ExpenseFormStatus.ChangeRequested
                            ? form.ExpenseTransactions
                                .Where(transaction =>
                                    transaction.Action ==
                                        ExpenseAction.ChangeRequested)
                                .OrderByDescending(transaction =>
                                    transaction.CreatedAt)
                                .ThenByDescending(transaction =>
                                    transaction.Id)
                                .Select(transaction => transaction.Comment)
                                .FirstOrDefault()
                            : null,
                    ExpenseItems = form.ExpenseItems
                        .Select(item => new ExpenseItemResponseDto
                        {
                            Id = item.Id,
                            ExpenseFormId = item.ExpenseFormId,
                            Category = item.Category,
                            ExpenseDate = item.ExpenseDate,
                            Description = item.Description,
                            Amount = item.Amount
                        })
                        .ToList()
                })
                .SingleOrDefaultAsync();
        }
    }
}
