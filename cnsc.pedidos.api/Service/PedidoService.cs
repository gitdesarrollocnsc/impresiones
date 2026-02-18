using cnsc.pedidos.api.DTOs;
using Microsoft.Data.SqlClient;

namespace cnsc.pedidos.api.Service;

public class PedidoService : IPedidoService
{
    private readonly string _cn;

    public PedidoService(IConfiguration config)
    {
        _cn = config.GetConnectionString("AuthDb")
              ?? throw new Exception("Falta ConnectionStrings:AuthDb");
    }

    private async Task<(int id, string nombre, string rol, string local)> GetUserAsync(int userId, SqlConnection conn, SqlTransaction? tx = null)
    {
        const string sql = @"SELECT TOP 1 Id, Nombre, Rol, Local FROM Usuarios WHERE Id=@id AND Activo=1;";
        await using var cmd = new SqlCommand(sql, conn, tx);
        cmd.Parameters.AddWithValue("@id", userId);

        await using var rdr = await cmd.ExecuteReaderAsync();
        if (!await rdr.ReadAsync()) throw new Exception("Usuario no válido o inactivo.");

        return (
            (int)rdr["Id"],
            rdr["Nombre"].ToString() ?? "",
            rdr["Rol"].ToString() ?? "",
            rdr["Local"].ToString() ?? ""
        );
    }

    public async Task<int> CrearAsync(PedidoCreateDto dto)
    {
        if (dto.UserId <= 0) throw new Exception("UserId es obligatorio.");
        if (dto.Detalles == null || dto.Detalles.Count == 0) throw new Exception("Debe agregar al menos 1 item.");

        await using var conn = new SqlConnection(_cn);
        await conn.OpenAsync();

        await using var tx = await conn.BeginTransactionAsync();

        try
        {
            var (id, nombre, rol, localUsuario) = await GetUserAsync(dto.UserId, conn, (SqlTransaction)tx);

            // Local del pedido:
            // - AUX: su local fijo
            // - ADMIN: debe venir dto.Local (PRIMARIA/SECUNDARIA)
            string localPedido;
            if (rol.ToUpper() == "ADMIN")
            {
                if (string.IsNullOrWhiteSpace(dto.Local)) throw new Exception("ADMIN debe elegir Local.");
                localPedido = dto.Local!.ToUpper();
            }
            else
            {
                localPedido = localUsuario.ToUpper();
            }

            // Insert cabecera
            const string sqlPedido = @"
                INSERT INTO Pedidos(Local, SolicitadoPor)
                VALUES(@local, @solicitadoPor);
                SELECT CAST(SCOPE_IDENTITY() AS INT);
            ";

            int pedidoId;
            await using (var cmd = new SqlCommand(sqlPedido, conn, (SqlTransaction)tx))
            {
                cmd.Parameters.AddWithValue("@local", localPedido);
                cmd.Parameters.AddWithValue("@solicitadoPor", nombre);
                pedidoId = (int)(await cmd.ExecuteScalarAsync() ?? 0);
            }

            // Insert detalle con IDs
            const string sqlDetalle = @"
                INSERT INTO PedidoDetalle(PedidoId, InsumoId, PresentacionId, Cantidad)
                VALUES(@pedidoId, @insumoId, @presentacionId, @cantidad);
            ";

            foreach (var it in dto.Detalles)
            {
                if (it.InsumoId <= 0) throw new Exception("Item sin InsumoId.");
                if (it.PresentacionId <= 0) throw new Exception("Item sin PresentacionId.");
                if (it.Cantidad <= 0) throw new Exception("Cantidad debe ser mayor a 0.");

                await using var cmdD = new SqlCommand(sqlDetalle, conn, (SqlTransaction)tx);
                cmdD.Parameters.AddWithValue("@pedidoId", pedidoId);
                cmdD.Parameters.AddWithValue("@insumoId", it.InsumoId);
                cmdD.Parameters.AddWithValue("@presentacionId", it.PresentacionId);
                cmdD.Parameters.AddWithValue("@cantidad", it.Cantidad);
                await cmdD.ExecuteNonQueryAsync();
            }

            await tx.CommitAsync();
            return pedidoId;
        }
        catch
        {
            await tx.RollbackAsync();
            throw;
        }
    }

    public async Task<List<PedidoListDto>> ListarAsync(int userId)
    {
        await using var conn = new SqlConnection(_cn);
        await conn.OpenAsync();

        var (_, _, rol, localUsuario) = await GetUserAsync(userId, conn);

        // filtro:
        // ADMIN -> todos
        // AUX -> solo su local
        var where = rol.ToUpper() == "ADMIN" ? "" : "AND p.Local = @localUsuario";

        var sql = $@"
            SELECT 
                p.Id, p.Local, p.Fecha, p.SolicitadoPor, p.SwActivo,
                d.Id AS DetId, d.PedidoId, d.InsumoId, i.Nombre AS Insumo,
                d.PresentacionId, pr.Nombre AS Presentacion,
                d.Cantidad
            FROM Pedidos p
            LEFT JOIN PedidoDetalle d ON d.PedidoId = p.Id AND d.SwActivo=1
            LEFT JOIN Insumos i ON i.Id = d.InsumoId
            LEFT JOIN Presentaciones pr ON pr.Id = d.PresentacionId
            WHERE p.SwActivo=1 {where}
            ORDER BY p.Id DESC, d.Id ASC;
        ";

        var map = new Dictionary<int, PedidoListDto>();

        await using var cmd = new SqlCommand(sql, conn);
        if (rol.ToUpper() != "ADMIN")
            cmd.Parameters.AddWithValue("@localUsuario", localUsuario.ToUpper());

        await using var rdr = await cmd.ExecuteReaderAsync();
        while (await rdr.ReadAsync())
        {
            var pid = (int)rdr["Id"];

            if (!map.TryGetValue(pid, out var pedido))
            {
                pedido = new PedidoListDto
                {
                    Id = pid,
                    Local = rdr["Local"].ToString() ?? "",
                    Fecha = (DateTime)rdr["Fecha"],
                    SolicitadoPor = rdr["SolicitadoPor"].ToString() ?? "",
                    SwActivo = (bool)rdr["SwActivo"],
                };
                map[pid] = pedido;
            }

            if (rdr["DetId"] != DBNull.Value)
            {
                pedido.Detalles.Add(new PedidoDetalleListDto
                {
                    Id = (int)rdr["DetId"],
                    PedidoId = (int)rdr["PedidoId"],
                    InsumoId = (int)rdr["InsumoId"],
                    Insumo = rdr["Insumo"].ToString() ?? "",
                    PresentacionId = (int)rdr["PresentacionId"],
                    Presentacion = rdr["Presentacion"].ToString() ?? "",
                    Cantidad = (int)rdr["Cantidad"],
                });
            }
        }

        return map.Values.ToList();
    }
}