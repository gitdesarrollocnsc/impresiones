using cnsc.pedidos.api.DTOs;
using cnsc.pedidos.api.Service;
using Microsoft.AspNetCore.Mvc;

namespace cnsc.pedidos.api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PedidoController : ControllerBase
{
    private readonly IPedidoService _service;

    public PedidoController(IPedidoService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> Listar([FromQuery] int userId)
    {
        var data = await _service.ListarAsync(userId);
        return Ok(data);
    }

    [HttpPost]
    public async Task<IActionResult> Crear([FromBody] PedidoCreateDto dto)
    {
        var pedidoId = await _service.CrearAsync(dto);
        return Ok(new { ok = true, pedidoId });
    }
}