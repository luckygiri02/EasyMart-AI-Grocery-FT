import React from "react";

import "../styles/NotificationPopup.css";

const NotificationPopup = ({

  icon = "🔔",

  title,

  message,

  eta,

  onAccept,

  onReject,

  onClose,

  type = "success",

}) => {

  return (

    <div className="notification-popup-container">


      {/* HEADER */}

      <div className="popup-header">

        <div
          className={`popup-icon ${
            type === "error"
              ? "error-icon"
              : "success-icon"
          }`}
        >

          {icon}

        </div>


        <div className="popup-title">

          <h3>
            {title}
          </h3>

          <p>
            {message}
          </p>

        </div>

      </div>


      {/* ETA */}

      {
        eta && (

          <div className="popup-eta">

            🚚 ETA:
            {" "}
            {eta}
            mins

          </div>
        )
      }


      {/* ACTIONS */}

      {
        (onAccept || onReject) && (

          <div className="popup-actions">


            {
              onReject && (

                <button
                  className="popup-btn reject-btn"

                  onClick={onReject}
                >
                  Reject
                </button>
              )
            }


            {
              onAccept && (

                <button
                  className="popup-btn accept-btn"

                  onClick={onAccept}
                >
                  Accept
                </button>
              )
            }

          </div>
        )
      }


      {/* CLOSE */}

      {
        onClose && (

          <button
            className="popup-btn close-btn"

            onClick={onClose}
          >
            Close
          </button>
        )
      }

    </div>
  );
};

export default NotificationPopup;