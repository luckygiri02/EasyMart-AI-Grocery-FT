import React, {
  useEffect,
  useRef,
  useState
} from "react";

import axios from "axios";


export default function ChatbotPage() {

  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);


  // =========================================
  // PRODUCTION BACKEND URL
  // =========================================

  const API_URL =
    `${import.meta.env.VITE_API_URL}/api/chatbot`;


  // =========================================
  // SESSION ID
  // =========================================

  const [sessionId, setSessionId] = useState(
    localStorage.getItem("chatSessionId") || null
  );


  // =========================================
  // AUTO SCROLL
  // =========================================

  useEffect(() => {

    chatEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });

  }, [chat, loading]);


  // =========================================
  // LOAD CHAT HISTORY
  // =========================================

  useEffect(() => {

    const loadHistory = async () => {

      if (!sessionId) {

        setChat([
          {
            sender: "bot",
            text:
              "👋 Welcome to Grocery Mart Assistant!\n\n" +
              "You can ask:\n" +
              "- Milk price\n" +
              "- Rice available\n" +
              "- Today deals\n" +
              "- Discount products\n" +
              "- Delivery time\n" +
              "- Payment options"
          }
        ]);

        return;
      }


      try {

        const res = await axios.get(
          `${API_URL}/history/${sessionId}`
        );


        if (
          res.data?.messages?.length > 0
        ) {

          setChat(
            res.data.messages
          );

        } else {

          setChat([
            {
              sender: "bot",
              text:
                "👋 Welcome back! Ask me about products, deals, discounts or delivery."
            }
          ]);

        }

      } catch (error) {

        console.log(
          "No history found or error:",
          error.message
        );


        setChat([
          {
            sender: "bot",
            text:
              "👋 Welcome to Grocery Mart Assistant!\nAsk me about any product 😊"
          }
        ]);

      }

    };


    loadHistory();

  }, [sessionId]);


  // =========================================
  // SEND MESSAGE
  // =========================================

  const sendMessage = async () => {

    if (!message.trim()) return;


    const userText =
      message.trim();


    // Show user message immediately
    setChat(prev => [
      ...prev,
      {
        sender: "user",
        text: userText
      }
    ]);


    setMessage("");
    setLoading(true);


    try {

      const res = await axios.post(
        `${API_URL}/ask`,
        {
          message: userText,
          sessionId: sessionId
        }
      );


      // =====================================
      // SAVE NEW SESSION
      // =====================================

      if (
        res.data.sessionId &&
        !sessionId
      ) {

        setSessionId(
          res.data.sessionId
        );


        localStorage.setItem(
          "chatSessionId",
          res.data.sessionId
        );

      }


      // =====================================
      // BOT RESPONSE
      // =====================================

      setChat(prev => [
        ...prev,
        {
          sender: "bot",
          text: res.data.reply
        }
      ]);

    } catch (error) {

      console.error(
        "Chatbot error:",
        error
      );


      setChat(prev => [
        ...prev,
        {
          sender: "bot",
          text:
            "⚠️ Server error. Please try again later."
        }
      ]);

    } finally {

      setLoading(false);

    }

  };


  // =========================================
  // ENTER KEY
  // =========================================

  const handleKeyPress = (e) => {

    if (
      e.key === "Enter" &&
      !e.shiftKey
    ) {

      e.preventDefault();

      sendMessage();

    }

  };


  // =========================================
  // CLEAR CHAT
  // =========================================

  const clearChat = () => {

    localStorage.removeItem(
      "chatSessionId"
    );


    setSessionId(null);


    setChat([
      {
        sender: "bot",
        text:
          "✅ New chat started!\nAsk me about products like 'Milk price' or type 'Today deals'."
      }
    ]);

  };


  return (

    <div style={styles.page}>

      <div style={styles.chatContainer}>

        {/* =================================
            HEADER
        ================================= */}

        <div style={styles.header}>

          <div>

            <h2 style={styles.title}>
              🛒 Grocery Mart Chatbot
            </h2>

            <p style={styles.subtitle}>
              Product info • Deals • Discounts • Stock
            </p>

          </div>


          <button
            style={styles.clearBtn}
            onClick={clearChat}
          >
            New Chat
          </button>

        </div>


        {/* =================================
            MESSAGES
        ================================= */}

        <div style={styles.messagesBox}>

          {chat.map(
            (msg, index) => (

              <div
                key={index}
                style={{
                  ...styles.message,

                  alignSelf:
                    msg.sender === "user"
                      ? "flex-end"
                      : "flex-start",

                  backgroundColor:
                    msg.sender === "user"
                      ? "#DCF8C6"
                      : "#FFFFFF"
                }}
              >

                <pre
                  style={styles.messageText}
                >
                  {msg.text}
                </pre>

              </div>

            )
          )}


          {/* TYPING */}

          {loading && (

            <div
              style={{
                ...styles.message,
                alignSelf: "flex-start",
                backgroundColor: "#FFFFFF"
              }}
            >

              <pre
                style={styles.messageText}
              >
                ✍️ Typing...
              </pre>

            </div>

          )}


          <div
            ref={chatEndRef}
          />

        </div>


        {/* =================================
            INPUT
        ================================= */}

        <div style={styles.inputBox}>

          <input
            style={styles.input}
            type="text"
            placeholder="Type message... (example: today deals)"
            value={message}
            onChange={(e) =>
              setMessage(e.target.value)
            }
            onKeyDown={handleKeyPress}
            disabled={loading}
          />


          <button
            style={styles.sendBtn}
            onClick={sendMessage}
            disabled={
              loading ||
              !message.trim()
            }
          >
            Send
          </button>

        </div>

      </div>

    </div>

  );

}


// =========================================
// STYLES
// =========================================

const styles = {

  page: {

    display: "flex",

    justifyContent: "center",

    padding: "30px 10px",

    background: "#f4f4f4",

    minHeight: "100vh"

  },


  chatContainer: {

    width: "550px",

    height: "700px",

    display: "flex",

    flexDirection: "column",

    borderRadius: "15px",

    overflow: "hidden",

    border: "1px solid #ddd",

    background: "#fff",

    boxShadow:
      "0px 5px 20px rgba(0,0,0,0.12)"

  },


  header: {

    background: "#28a745",

    color: "white",

    padding: "15px",

    display: "flex",

    justifyContent: "space-between",

    alignItems: "center"

  },


  title: {

    margin: 0,

    fontSize: "20px",

    fontWeight: "bold"

  },


  subtitle: {

    margin: 0,

    fontSize: "13px",

    opacity: 0.9

  },


  clearBtn: {

    background: "white",

    color: "#28a745",

    border: "none",

    padding: "8px 14px",

    borderRadius: "8px",

    cursor: "pointer",

    fontWeight: "bold"

  },


  messagesBox: {

    flex: 1,

    padding: "15px",

    display: "flex",

    flexDirection: "column",

    gap: "12px",

    overflowY: "auto",

    background: "#ece5dd"

  },


  message: {

    maxWidth: "80%",

    padding: "10px 14px",

    borderRadius: "12px",

    boxShadow:
      "0px 2px 5px rgba(0,0,0,0.12)"

  },


  messageText: {

    margin: 0,

    fontFamily: "Arial, sans-serif",

    fontSize: "15px",

    whiteSpace: "pre-wrap"

  },


  inputBox: {

    display: "flex",

    padding: "12px",

    borderTop: "1px solid #ddd",

    background: "#fff"

  },


  input: {

    flex: 1,

    padding: "12px",

    fontSize: "15px",

    borderRadius: "8px",

    border: "1px solid #ccc",

    outline: "none"

  },


  sendBtn: {

    marginLeft: "10px",

    padding: "12px 18px",

    background: "#28a745",

    border: "none",

    color: "white",

    borderRadius: "8px",

    cursor: "pointer",

    fontWeight: "bold"

  }

};