namespace cnsc.pedidos.api.DTOs;

public class LoginResponseDto
{
    public bool Ok { get; set; }
    public string? Message { get; set; }
    public UserDto? User { get; set; }
}

public class UserDto
{
    public int Id { get; set; }
    public string Usuario { get; set; } = "";
    public string Nombre { get; set; } = "";
    public string Rol { get; set; } = "";
    public string Local { get; set; } = "";
}