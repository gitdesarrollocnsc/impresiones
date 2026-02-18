using Microsoft.AspNetCore.Mvc;
using cnsc.pedidos.api.DTOs;
using cnsc.pedidos.api.Service;

namespace cnsc.pedidos.api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ILoginService _service;

    public AuthController(ILoginService service)
    {
        _service = service;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto req)
    {
        var result = await _service.LoginAsync(req);
        return result.Ok ? Ok(result) : Unauthorized(result);
    }
}