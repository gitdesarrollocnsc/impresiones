namespace cnsc.pedidos.api.DTOs;

public class PedidoCreateDto
{
    public int UserId { get; set; }              
    public string? Local { get; set; }         
    public List<PedidoInsumoDetalleDto> Detalles { get; set; } = new();
}