namespace cnsc.pedidos.api.DTOs;

public class PedidoDto
{
    public int Id { get; set; }
    public string Numero { get; set; } = "";
    public decimal Total { get; set; }
    public DateTime Fecha { get; set; }
}