using cnsc.pedidos.api.DTOs;

namespace cnsc.pedidos.api.Service;

public interface IPedidoService
{
    Task<int> CrearAsync(PedidoCreateDto dto);
    Task<List<PedidoListDto>> ListarAsync(int userId);
}