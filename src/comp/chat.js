import React, { useEffect, useState, useRef } from 'react';
import { CometChat } from '@cometchat-pro/chat';
import './chat.css'; 

const appID = "16775565da8ee708c";
const region = "US";
const authKey = "0d3344c41cc251430ba7ba9290d1af8c81fd0695";
const GROUP_ID = "testgroup1"; 
const UID = "testuser1";

const Chat = () => {
  const [loggedIn, setLoggedIn] = useState(false);
  const [error, setError] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    CometChat.getLoggedinUser().then(
      user => {
        if (!user) {
          CometChat.login(UID, authKey).then(
            user => setLoggedIn(true),
            err => setError("Login failed: " + err.message)
          );
        } else {
          setLoggedIn(true);
        }
      },
      err => setError("Get user failed: " + err.message)
    );
  }, []);

  useEffect(() => {
    if (!loggedIn) return;
    const limit = 30;
    const messagesRequest = new CometChat.MessagesRequestBuilder()
      .setGUID(GROUP_ID)
      .setLimit(limit)
      .build();
    messagesRequest.fetchPrevious().then(
      msgList => setMessages(msgList),
      err => setError("Failed to fetch messages: " + err.message)
    );

    const listenerID = "chat-listener";
    CometChat.addMessageListener(
      listenerID,
      new CometChat.MessageListener({
        onTextMessageReceived: msg => {
          setMessages(prev => [...prev, msg]);
        }
      })
    );
    return () => CometChat.removeMessageListener(listenerID);
  }, [loggedIn]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const sendMessage = async () => {
  if (!newMsg.trim()) return;

  const receiverID = GROUP_ID;
  const messageText = newMsg;
  const receiverType = CometChat.RECEIVER_TYPE.GROUP; 

  const textMessage = new CometChat.TextMessage(
    receiverID,
    messageText,
    receiverType
  );

  try {
    const sentMessage = await CometChat.sendMessage(textMessage);
    console.log("Message sent successfully:", sentMessage);
    setNewMsg("");
    setMessages(prev => [...prev, sentMessage]);
  } catch (err) {
    console.error("Message sending failed with error:", err);
    setError("Send failed: " + err.message);
  }
};

  if (error) return <div className="chat-error">{error}</div>;
  if (!loggedIn) return <div className="chat-loading">Loading Bookstore Chat...</div>;

  return (
    <div className="chat-container">
      <div className="chat-header">
          <h2>Bookaholics Community</h2>
          <p>Logged in as: {UID}</p>
      </div>
      
      <div className="messages-window">
        {messages.length === 0 && <div className="empty-chat">No conversations yet. Start the chat!</div>}
        {messages.map((msg, idx) => (
          <div 
            key={msg.id || idx} 
            className={`message-wrapper ${msg.sender?.uid === UID ? 'sent' : 'received'}`}
          >
            <div className="message-bubble">
              <span className="sender-name">{msg.sender?.name || msg.sender?.uid}</span>
              <p className="message-text">{msg.text}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="input-area">
        <input
          type="text"
          value={newMsg}
          onChange={e => setNewMsg(e.target.value)}
          placeholder="Share a thought about a book..."
          onKeyDown={e => { if (e.key === 'Enter') sendMessage(); }}
        />
        <button className="send-btn" onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
};

export default Chat;