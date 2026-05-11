using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace EnterpriseApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LogsController : ControllerBase
    {
        private readonly ILogger<LogsController> _logger;

        public LogsController(ILogger<LogsController> logger)
        {
            _logger = logger;
        }

        [HttpPost("log-event")]
        public IActionResult LogEvent([FromBody] LogMessage model)
        {
            // This will be captured by New Relic Logs if APM agent is configured
            // Or via standard .NET logging integration with New Relic
            _logger.LogInformation("Enterprise App Log: {Message} Level: {Level}", model.Message, model.Level);
            
            if (model.Level == "Error")
            {
                _logger.LogError("Enterprise App Error: {Message}", model.Message);
            }

            return Ok(new { status = "Logged successfully" });
        }
    }

    public class LogMessage
    {
        public string Message { get; set; } = string.Empty;
        public string Level { get; set; } = "Info";
    }
}
