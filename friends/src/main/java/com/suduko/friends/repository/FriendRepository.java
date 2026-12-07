package com.suduko.friends.repository;

import java.util.List;

import suduko.userService.entity.User;
public class FriendRepository extends JpaRepository<Friends, Long>{
   
    List<Friends> findByStatus(String status);

    // get all friends == accepted
    List<Friends> findFriends(Long friendId, String status)
    {
        List<Friends> friends = findByStatus(status);
        if (friends.isEmpty()) {
            return Optional.empty();
        }
         ArrayList<Friends> friendList = new ArrayList<>();
        for (Friends friend : friends) {
            if(friend.getSenderId().equals(friendId) || friend.getReceiverId().equals(friendId)) {
               friendList.add(friend);  
            }
        }
        if (friendList.isEmpty())
        {
            return(null);
        }
        return(friendList);
    }
    // get all  user friends request ==  binding friends request for the user
    List<Friends> findFriendRequests(Long UserId, String Status)
    {
        ArrayList<Friends> friendsRequests = new ArrayList<>();
        List<Friends> friendRequests = findByStatus(Status);
        for (Friends friendRequest  : friendRequests )
        {
            if (friendRequest.getReceiverId().equals(UserId) )
            {
                friendsRequests.add(friendRequest);
            }
        }
        if (friendsRequests.isEmpty())
        {
            return(null);
        }
        return friendsRequests;
    }

    //remove friend
    void removeFriend(Long removeId, Long UserId)
    {
        
        List<Friens> friends = findbyStatus("ACCEPTED");
        for (Friends friend : friends)
        {
            if ((friend.getSenderId().equals(UserId) && friend.getRecieverId().equals(removeId))
            || (friend.getSenderId().equals(removeId) && friend.getRecieverId().equals(UserId)))
            {
                delete(friend);
            }
        }
        
    }
   
    // add to binding friends == request to be friends
    void addBindingFriend(Long senderId, Long receiverId)
    {
        Friends friend = new Friends();
        friend.setSenderId(senderId);
        friend.setReceiverId(receiverId);
        friend.setStatus("PENDING");
        save(friend);
    }
    // accept friend request
    void acceptFriendRequest(Long senderId, Long receiverId)
    {
        List<Friends> friends = findByStatus("PENDING");
        for (Friends friend : friends)
        {
            if (friend.getSenderId().equals(senderId) && friend.getReceiverId().equals(receiverId))
            {
                friend.setStatus("ACCEPTED");
                save(friend);
            }
        }
    }
    // reject friend request
    void rejectFriendRequest(Long senderId, Long receiverId)
    {
        List<Friends> friends = findByStatus("PENDING");
        for (Friends friend : friends)
        {
            if (friend.getSenderId().equals(senderId) && friend.getReceiverId().equals(receiverId))
            {
                delete(friend);
            }
        }
    }
}
