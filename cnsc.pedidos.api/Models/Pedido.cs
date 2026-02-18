namespace cnsc.pedidos.api.Models;

public class Pedido
{
    public int Id { get; set; }
    public string Local { get; set; } = "";
    public DateTime Fecha { get; set; }
    public string SolicitadoPor { get; set; } = "";
    public bool SwActivo { get; set; }
}