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
    [Authorize(Roles = RoleNames.Manager)]
    public class ManagerController : ControllerBase
    {
        private readonly ManagerService _managerService;

        public ManagerController(ManagerService managerService)
        {
            _managerService = managerService;
        }

        [HttpGet("expense-forms/awaiting-approval")]
        public async Task<ActionResult<List<ManagerExpenseFormResponseDto>>> GetExpensesAwaitingApproval()
        {
            var managerId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (string.IsNullOrWhiteSpace(managerId))
            {
                return Unauthorized(new
                {
                    message = "Manager identifier could not be found."
                });
            }

            var expenses = await _managerService
                .GetExpensesAwaitingApprovalAsync(managerId);

            return Ok(expenses);
        }
        [HttpPost("expense-forms/{id:int}/approve")]
        public async Task<IActionResult> ApproveExpense(int id)
        {
            var managerId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (string.IsNullOrWhiteSpace(managerId))
            {
                return Unauthorized(new
                {
                    message = "Manager identifier could not be found."
                });
            }

            var approved = await _managerService
                .ApproveExpenseAsync(id, managerId);

            if (!approved)
            {
                return Conflict(new
                {
                    message =
                        "Only an assigned pending expense form can be approved."
                });
            }

            return Ok(new
            {
                message = "Expense approved successfully."
            });
        }
        [HttpPost("expense-forms/{id:int}/request-changes")]
        public async Task<IActionResult> RequestExpenseChanges(
            int id,
            [FromBody] RequestExpenseChangesDto request)
        {
            var managerId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (string.IsNullOrWhiteSpace(managerId))
            {
                return Unauthorized(new
                {
                    message = "Manager identifier could not be found."
                });
            }

            var (succeeded, error) = await _managerService
                .RequestExpenseChangesAsync(
                    id,
                    managerId,
                    request.Reason);

            if (!succeeded)
            {
                return Conflict(new
                {
                    message = error ??
                        "Changes could not be requested for this expense."
                });
            }

            return Ok(new
            {
                message = "Changes requested successfully."
            });
        }





    }
}