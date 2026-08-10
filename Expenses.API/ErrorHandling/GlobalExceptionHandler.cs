using Microsoft.AspNetCore.Diagnostics;

namespace Expenses.API.ErrorHandling;

public sealed class GlobalExceptionHandler : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        httpContext.Response.StatusCode =
            StatusCodes.Status500InternalServerError;

        await httpContext.Response.WriteAsJsonAsync(
            new
            {
                message = "An unexpected error occurred.",
                traceId = httpContext.TraceIdentifier
            },
            cancellationToken);

        return true;
    }
}
