package sudoku.websocket_service;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.io.IOException;

@Component 
public class WebSocketContext 
{
	private final Map<String, WebSocketSession> sessions = new ConcurrentHashMap<>();
	private final Map<String, String> userBySession = new ConcurrentHashMap<>();
	private final Map<String, String> typeBySession = new ConcurrentHashMap<>();

	public void addSession(WebSocketSession session)
	{
		sessions.put(session.getId(), session);
	}

	public void removeSession(String sessionId)
	{
		sessions.remove(sessionId);
		userBySession.remove(sessionId);
		typeBySession.remove(sessionId);
	}

	public int sessionCount()
	{
		return sessions.size();
	}

	public void setSesionUser(String sessionId, String userId)
	{
		userBySession.put(sessionId, userId);
	}

	public long onlineUserCount()
	{
		return userBySession.values().stream().distinct().count();
	}

	public void broadcastOnlineCount()
	{
		for (WebSocketSession session: sessions.values())
		{
			if (!userBySession.containsKey(session.getId()) || !session.isOpen())
				continue;
			try
			{
				sendToSession(session, new TextMessage("{\"type\":\"ONLINE_COUNT\",\"count\":"+onlineUserCount()+"}"));
			} catch (IOException | IllegalStateException e)
			{
				System.out.println("can not send online cont to: " + session.getId());
			}
		}
	}

	public String getUserIdBySessionId(String sessionId)
	{
		return userBySession.get(sessionId);
	}

	public boolean isUserStillConnected(String userId)
	{
		return userBySession.containsValue(userId);
	}

	public void sendToPlayers(Collection<String> playersIds, TextMessage message)
	{
		for (WebSocketSession target : sessions.values())
		{
			String targetUserId = userBySession.get(target.getId());
			if (targetUserId == null || !playersIds.contains(targetUserId) || !target.isOpen()) 
				continue;
			try {
				sendToSession(target, message);
			} catch (IOException | IllegalStateException e) {
				System.out.println("could not send message to " + targetUserId);
			}
		}
	}

	public void sendToSession(WebSocketSession session, TextMessage message) throws IOException
	{
		synchronized (session)
		{
			if (session.isOpen())
				session.sendMessage(message);
		}
	}

	public void setIdentityType(String sessionId, String type)
	{
		typeBySession.put(sessionId, type);
	}

	public String getIdentityType(String sessionId)
	{
		return typeBySession.get(sessionId);
	}
}
