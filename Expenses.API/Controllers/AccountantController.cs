using Expenses.API.Data.Constants;
using Expenses.API.Data.Services;
using Expenses.API.DTOs.ExpenseForms;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Expenses.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = RoleNames.Accountant)]
    public class AccountantController : ControllerBase
    {
        private readonly AccountantService _accountantService;

        public AccountantController(AccountantService accountantService)
        {
            _accountantService = accountantService;
        }

        [HttpGet("expense-forms/awaiting-payment")]
        public async Task<
            ActionResult<List<AccountantExpenseFormResponseDto>>>
            GetExpensesAwaitingPayment(
                [FromQuery] ExpenseListFilterRequestDto filter)
        {
            var expenses = await _accountantService
                .GetExpensesAwaitingPaymentAsync(filter);

            return Ok(expenses);
        }
        [HttpGet("expense-forms/{id:int}")]
        public async Task<
            ActionResult<AccountantExpenseFormResponseDto>>
            GetExpenseById(int id)
        {
            var expenseForm = await _accountantService
                .GetExpenseByIdAsync(id);

            if (expenseForm is null)
            {
                return NotFound(new
                {
                    message = "Expense form could not be found."
                });
            }

            return Ok(expenseForm);
        }
        
        [HttpPost("expense-forms/{id:int}/mark-as-paid")]
        public async Task<IActionResult> MarkExpenseAsPaid(int id)
        {
            var accountantId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (string.IsNullOrWhiteSpace(accountantId))
            {
                return Unauthorized(new
                {
                    message = "Accountant identifier could not be found."
                });
            }

            var markedAsPaid = await _accountantService
                .MarkExpenseAsPaidAsync(id, accountantId);

            if (!markedAsPaid)
            {
                return Conflict(new
                {
                    message =
                        "Only an approved expense form can be marked as paid."
                });
            }

            return Ok(new
            {
                message = "Expense marked as paid successfully."
            });
        }
    }
}
