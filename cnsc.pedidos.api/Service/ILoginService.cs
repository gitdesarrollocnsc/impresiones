using cnsc.pedidos.api.DTOs;

namespace cnsc.pedidos.api.Service;

public interface ILoginService
{
    Task<LoginResponseDto> LoginAsync(LoginRequestDto req);
}