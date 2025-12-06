const User = require('../models/User');
const Chat = require('../models/Chat');

module.exports = (io) => {
  // Store connected users
  const users = {};
  
  // Store user sockets
  const userSockets = new Map();

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // User joins
    socket.on('join', async (userId) => {
      try {
        users[socket.id] = userId;
        userSockets.set(userId, socket.id);
        
        // Update user status to online
        const user = await User.findByIdAndUpdate(
          userId,
          { isOnline: true },
          { new: true }
        );
        
        // Notify all users about status change
        socket.broadcast.emit('user-status-changed', {
          userId,
          isOnline: true
        });
        
        console.log(`User ${userId} joined`);
      } catch (error) {
        console.error('Error joining:', error);
      }
    });

    // Send message
    socket.on('send-message', async (data) => {
      try {
        const { senderId, content, participants } = data;
        
        // Create message in database
        const message = await Chat.create({
          sender: senderId,
          content,
          participants,
          chatType: participants.length > 2 ? 'group' : 'oneToOne',
          deliveredTo: [senderId]
        });
        
        // Populate sender info
        await message.populate('sender', 'name avatar isOnline');
        
        // Emit to all participants
        for (const participantId of participants) {
          const participantSocketId = userSockets.get(participantId);
          
          if (participantSocketId && io.sockets.sockets.get(participantSocketId)) {
            io.sockets.sockets.get(participantSocketId).emit('receive-message', message);
          }
        }
      } catch (error) {
        console.error('Error sending message:', error);
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      const { senderId, receiverId } = data;
      
      const receiverSocketId = userSockets.get(receiverId);
      
      if (receiverSocketId && io.sockets.sockets.get(receiverSocketId)) {
        io.sockets.sockets.get(receiverSocketId).emit('user-typing', {
          userId: senderId,
          typing: true
        });
      }
    });

    // Stop typing indicator
    socket.on('stop-typing', (data) => {
      const { senderId, receiverId } = data;
      
      const receiverSocketId = userSockets.get(receiverId);
      
      if (receiverSocketId && io.sockets.sockets.get(receiverSocketId)) {
        io.sockets.sockets.get(receiverSocketId).emit('user-typing', {
          userId: senderId,
          typing: false
        });
      }
    });

    // Mark message as read
    socket.on('mark-as-read', async (data) => {
      try {
        const { messageId, userId } = data;
        
        const message = await Chat.findById(messageId);
        if (message) {
          // Add user to readBy array if not already there
          const alreadyRead = message.readBy.some(
            reader => reader.user.toString() === userId
          );
          
          if (!alreadyRead) {
            message.readBy.push({ user: userId });
            await message.save();
            
            // Notify sender that message was read
            const senderSocketId = userSockets.get(message.sender.toString());
            
            if (senderSocketId && io.sockets.sockets.get(senderSocketId)) {
              io.sockets.sockets.get(senderSocketId).emit('message-read', {
                messageId,
                userId
              });
            }
          }
        }
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    });

    // User disconnects
    socket.on('disconnect', async () => {
      try {
        const userId = users[socket.id];
        if (userId) {
          // Remove from maps
          delete users[socket.id];
          userSockets.delete(userId);
          
          // Update user status to offline
          const user = await User.findByIdAndUpdate(
            userId,
            { 
              isOnline: false,
              lastSeen: Date.now()
            },
            { new: true }
          );
          
          // Notify all users about status change
          socket.broadcast.emit('user-status-changed', {
            userId,
            isOnline: false,
            lastSeen: user.lastSeen
          });
          
          console.log(`User ${userId} disconnected`);
        }
      } catch (error) {
        console.error('Error disconnecting:', error);
      }
    });
  });
};