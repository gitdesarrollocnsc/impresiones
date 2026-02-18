using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace cnsc.pedidos.api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CatalogosController : ControllerBase
{
    private readonly string _cn;

    public CatalogosController(IConfiguration config)
    {
        _cn = config.GetConnectionString("AuthDb")
              ?? throw new Exception("Falta ConnectionStrings:AuthDb");
    }

    [HttpGet("insumos")]
    public async Task<IActionResult> Insumos()
    {
        const string sql = "SELECT Id, Nombre FROM Insumos WHERE Activo=1 ORDER BY Nombre;";
        var list = new List<object>();

        await using var conn = new SqlConnection(_cn);
        await conn.OpenAsync();
        await using var cmd = new SqlCommand(sql, conn);
        await using var rdr = await cmd.ExecuteReaderAsync();

        while (await rdr.ReadAsync())
        {
            list.Add(new { id = (int)rdr["Id"], nombre = rdr["Nombre"].ToString() ?? "" });
        }

        return Ok(list);
    }

    [HttpGet("presentaciones")]
    public async Task<IActionResult> Presentaciones()
    {
        const string sql = "SELECT Id, Nombre FROM Presentaciones WHERE Activo=1 ORDER BY Nombre;";
        var list = new List<object>();

        await using var conn = new SqlConnection(_cn);
        await conn.OpenAsync();
        await using var cmd = new SqlCommand(sql, conn);
        await using var rdr = await cmd.ExecuteReaderAsync();

        while (await rdr.ReadAsync())
        {
            list.Add(new { id = (int)rdr["Id"], nombre = rdr["Nombre"].ToString() ?? "" });
        }

        return Ok(list);
    }
}