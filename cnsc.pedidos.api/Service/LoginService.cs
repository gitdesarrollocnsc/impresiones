using cnsc.pedidos.api.DTOs;
using Microsoft.Data.SqlClient;

namespace cnsc.pedidos.api.Service;

public class LoginService : ILoginService
{
    private readonly string _cn;

    public LoginService(IConfiguration config)
    {
        _cn = config.GetConnectionString("AuthDb")
              ?? throw new Exception("Falta ConnectionStrings:AuthDb en appsettings.json");
    }

    public async Task<LoginResponseDto> LoginAsync(LoginRequestDto req)
    {
        const string sql = @"
            SELECT TOP 1 Id, Usuario, Nombre, Rol, Local
            FROM Usuarios
            WHERE Usuario = @usuario
              AND Clave   = @clave
              AND Activo  = 1;
        ";

        await using var conn = new SqlConnection(_cn);
        await conn.OpenAsync();

        await using var cmd = new SqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@usuario", req.Usuario);
        cmd.Parameters.AddWithValue("@clave", req.Clave);

        await using var rdr = await cmd.ExecuteReaderAsync();

        if (!await rdr.ReadAsync())
        {
            return new LoginResponseDto
            {
                Ok = false,
                Message = "Usuario o clave incorrectos, o usuario inactivo."
            };
        }

        var user = new UserDto
        {
            Id = (int)rdr["Id"],
            Usuario = rdr["Usuario"].ToString() ?? "",
            Nombre = rdr["Nombre"].ToString() ?? "",
            Rol = rdr["Rol"].ToString() ?? "",
            Local = rdr["Local"].ToString() ?? ""
        };

        return new LoginResponseDto { Ok = true, User = user };
    }
}