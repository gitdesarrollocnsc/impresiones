namespace cnsc.pedidos.api.DTOs;

public class PedidoListDto
{
    public int Id { get; set; }
    public string Local { get; set; } = "";
    public DateTime Fecha { get; set; }
    public string SolicitadoPor { get; set; } = "";
    public bool SwActivo { get; set; }
    public List<PedidoDetalleListDto> Detalles { get; set; } = new();
}

public class PedidoDetalleListDto
{
    public int Id { get; set; }
    public int PedidoId { get; set; }
    public int InsumoId { get; set; }
    public string Insumo { get; set; } = "";
    public int PresentacionId { get; set; }
    public string Presentacion { get; set; } = "";
    public int Cantidad { get; set; }
}