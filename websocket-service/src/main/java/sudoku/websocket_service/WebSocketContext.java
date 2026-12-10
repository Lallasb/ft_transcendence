package sudoku.websocket_service;

import java.util.Collection;
import java.util.Map;
import java.util.Set;

import java.util.concurrent.ConcurrentHashMap;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.PingMessage;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.ConcurrentWebSocketSessionDecorator;

import java.io.IOException;

@Component 
public class WebSocketContext 
{
	private record SessionInfo(WebSocketSession session, String playerId){};
	private final Map<String, SessionInfo> sessions = new ConcurrentHashMap<>();
	private final Map<String, Set<String>> sessionsByUser = new ConcurrentHashMap<>();



	private static final int SEND_TIME_LIMIT_MS = 10_000;
	private static final int BUFFER_SIZE_LIMIT = 512*1024;


	public void addSession(WebSocketSession session, String playerId)
	{
		WebSocketSession safe = new ConcurrentWebSocketSessionDecorator(session, SEND_TIME_LIMIT_MS, BUFFER_SIZE_LIMIT);
		sessions.put(session.getId(), new SessionInfo(safe, playerId));
		sessionsByUser.compute(playerId, (player, mySessions) -> 
										{
											if (mySessions == null)
												mySessions = ConcurrentHashMap.newKeySet();
											mySessions.add(session.getId());
											return  mySessions;
										});
		
	}

	public void removeSession(String sessionId)
	{
		SessionInfo info = sessions.remove(sessionId);
		if (info == null)
			return ;
		sessionsByUser.computeIfPresent(info.playerId, (player, mySessions) ->
													{
														mySessions.remove(sessionId);
														return mySessions.isEmpty()?null:mySessions;
													});
	}

	public int sessionCount()
	{
		return sessions.size();
	}


	public long onlineUserCount()
	{
		return sessionsByUser.size();
	}

	public void broadcastOnlineCount()
	{
		TextMessage message = new TextMessage("{\"type\":\"ONLINE_COUNT\",\"count\":"+onlineUserCount()+"}");
		for (SessionInfo info: sessions.values())
		{
			WebSocketSession session = info.session;
			if (!session.isOpen())
				continue;
			try
			{
				sendToSession(session, message);
			} catch (IOException | IllegalStateException e)
			{
				System.out.println("can not send online cont to: " + session.getId());
				removeSession(session.getId());
			}
		}
	}

	public String getUserIdBySessionId(String sessionId)
	{
		SessionInfo info = sessions.get(sessionId);
		return info == null ? null : info.playerId;
	}

	public boolean isUserStillConnected(String playerId)
	{
		return playerId != null && sessionsByUser.containsKey(playerId);
	}

	public void sendToPlayers(Collection<String> playersIds, TextMessage message)
	{
		for (String playerId : playersIds)
		{
			Set<String> mySessions = sessionsByUser.get(playerId);

			if (mySessions == null ) 
				continue;
			
			for (String sessionId : mySessions)
			{
				SessionInfo info =  sessions.get(sessionId);
				if (info == null || !info.session.isOpen())
					continue;

				try {
					sendToSession(info.session, message);
				} catch (IOException | IllegalStateException e) {
					System.out.println("could not send message to " + playerId);
					removeSession(info.session.getId());
				}
			}
		}
	}

	public void sendToSession(WebSocketSession session, TextMessage message) throws IOException
	{
		SessionInfo info = sessions.get(session.getId());
		WebSocketSession safeSession = session;
		if (info != null)
			safeSession = info.session;
		if (safeSession.isOpen())
			safeSession.sendMessage(message);
	}

	@Scheduled (fixedRate = 30000)
	public void pingAll()
	{
		for (SessionInfo info : sessions.values())
		{
			try {
				if (info.session.isOpen())
					info.session.sendMessage(new PingMessage());
			} catch (Exception e) {
				System.out.println("ping faild: " + e.getMessage());
			}
		}
	}
}
