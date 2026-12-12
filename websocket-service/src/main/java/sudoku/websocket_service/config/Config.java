package sudoku.websocket_service.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

import lombok.RequiredArgsConstructor;
import sudoku.websocket_service.handler.Handler;

@Configuration 
@EnableWebSocket 
@RequiredArgsConstructor 
public class Config implements WebSocketConfigurer
{
	private final Handler handler;

	@Override
	public void registerWebSocketHandlers(WebSocketHandlerRegistry registry)
	{
		registry.addHandler(handler, "/ws")
				.setAllowedOriginPatterns("http://localhost:[*]",
															 "https://localhost:[*]",
															 "https://moouhida.42.fr:[*]",
															"https://*.*:[*]");
	}
}
