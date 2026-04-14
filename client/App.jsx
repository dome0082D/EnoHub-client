// client/src/App.jsx
import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';

// Colleghiamoci al server (cambieremo questo URL quando andremo su Render)
const socket = io.connect("http://localhost:3001");

function App() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("generale"); // "generale" per gruppo, o ID utente per privata
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  // Unisciti alla stanza appena l'app parte o cambia stanza
  useEffect(() => {
    socket.emit("join_room", room);
  }, [room]);

  // Ascolta i messaggi in arrivo
  useEffect(() => {
    socket.on("receive_message", (data) => {
      setChat((list) => [...list, data]);
    });
    return () => socket.off("receive_message");
  }, []);

  const sendMessage = async () => {
    if (message !== "" && username !== "") {
      const messageData = {
        room: room,
        author: username,
        message: message,
        time: new Date().getHours() + ":" + new Date().getMinutes(),
      };

      await socket.emit("send_message", messageData);
      setMessage("");
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>EnoHub Chat</h1>
      
      {!username ? (
        <div>
          <input type="text" placeholder="Tuo Nome..." onChange={(e) => setUsername(e.target.value)} />
          <p>Inserisci un nome per iniziare</p>
        </div>
      ) : (
        <div>
          <h3>Ciao, {username}! Stai scrivendo in: {room}</h3>
          <button onClick={() => setRoom("generale")}>Chat Gruppo</button>
          <button onClick={() => setRoom("privata")}>Chat Privata</button>
          
          <div style={{ border: "1px solid #ccc", height: "300px", margin: "20px 0", overflowY: "scroll", padding: "10px" }}>
            {chat.map((item, index) => (
              <div key={index}>
                <p><strong>{item.author}</strong>: {item.message} <small>{item.time}</small></p>
              </div>
            ))}
          </div>

          <input 
            type="text" 
            value={message}
            placeholder="Scrivi un messaggio..." 
            onChange={(e) => setMessage(e.target.value)} 
          />
          <button onClick={sendMessage}>Invia</button>
        </div>
      )}
    </div>
  );
}

export default App;
