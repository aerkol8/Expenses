using Expenses.API.Data.Constants;
using Expenses.API.Data.Services;
using Expenses.API.DTOs.ExpenseForms;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Expenses.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = RoleNames.Employee)]
    public class ExpenseFormsController : ControllerBase
    {
        private readonly ExpenseFormsService _expenseFormsService;

        public ExpenseFormsController(
            ExpenseFormsService expenseFormsService)
        {
            _expenseFormsService = expenseFormsService;
        }

        [HttpGet]
        public async Task<ActionResult<List<ExpenseFormResponseDto>>>
            GetSubmittedExpenses()
        {
            var employeeId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (string.IsNullOrWhiteSpace(employeeId))
            {
                return Unauthorized(new
                {
                    message = "User identifier could not be found."
                });
            }

            var forms = await _expenseFormsService
                .GetForEmployeeAsync(employeeId);

            return Ok(forms);
        }

        [HttpPost]
        public async Task<ActionResult<ExpenseFormResponseDto>> Create(
            [FromBody] CreateExpenseFormRequestDto request)
        {
            var employeeId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (string.IsNullOrWhiteSpace(employeeId))
            {
                return Unauthorized(new
                {
                    message = "User identifier could not be found."
                });
            }

            var (form, error) =
                await _expenseFormsService.CreateAsync(
                    employeeId,
                    request);

            if (form is null)
            {
                return BadRequest(new
                {
                    message = error ??
                        "Expense form could not be created."
                });
            }

            return StatusCode(
                StatusCodes.Status201Created,
                form);
        }

        [HttpPut("{id:int}")]
        public async Task<ActionResult<ExpenseFormResponseDto>>
            Update(
            int id,
            [FromBody] CreateExpenseFormRequestDto request)
        {
            var employeeId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (string.IsNullOrWhiteSpace(employeeId))
            {
                return Unauthorized(new
                {
                    message = "User identifier could not be found."
                });
            }

            var (form, error) =
                await _expenseFormsService.UpdateAsync(
                    id,
                    employeeId,
                    request);

            if (form is null)
            {
                return BadRequest(new
                {
                    message = error ??
                        "Expense form could not be updated."
                });
            }

            return Ok(form);
        }
    }
}
