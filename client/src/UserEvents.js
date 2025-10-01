import React from "react";
import "./UserEvents.css";

// For dynamically styling labels - OPEN/CLOSED of events
const styleOpen = { color: "#008000" };
const styleClosed = { color: "#ff3300" };

const UserEvents = (props) => {
  // Get Ipfs url string given ipfs hash
  // const getIpfsUrl = (ipfsHash) => {
  //   return "https://ipfs.io/ipfs/" + ipfsHash;
  // };

  // Get event status style
  const getEventStatusStyle = (isOpen) => {
    return isOpen ? styleOpen : styleClosed;
  };

  // Convert Events Object to array type and return
  const getParticipatedEventsArray = () => {
    return Object.keys(props.participatedEvents).map((key) => {
      return {
        id: key,
        title: props.participatedEvents[key]["title"],
        description: props.participatedEvents[key]["description"],
        isOpen: props.participatedEvents[key]["isOpen"],
        ticketPurchaseCount:
          props.participatedEvents[key]["ticketPurchaseCount"],
        // imageIpfsHash: props.participatedEvents[key]["imageIpfsHash"],
      };
    });
  };

  const participatedEvents = getParticipatedEventsArray().map((event) => {
    return (
      <div className="userEvent" key={event.id}>
        <div className="upper">
          {/* <img
            className="userEventImage"
            // src={getIpfsUrl(event.imageIpfsHash)}
            alt="event"
          /> */}
          <div className="userEventId">Event Id: {event.id}</div>
          <div
            className="isUserEventOpen"
            style={getEventStatusStyle(event.isOpen)}
          >
            {event.isOpen ? "OPEN" : "CLOSED"}
          </div>
        </div>
        <div className="lower">
          <div className="userEventTitle">{event.title}</div>
          <div className="tickerPurchaseCount">
            No. of tickets purchased:&nbsp; {event.ticketPurchaseCount}
          </div>
        </div>
      </div>
    );
  });

  return (
    <div className="userEventsContainer">
      <div id="goBackToEvents" onClick={props.goBackToEvents}>
        &lt;Go Back
      </div>
      <div id="participatedEventsLabel">Participated Events</div>
      <div id="participatedEventsList">{participatedEvents}</div>
    </div>
  );
};

export default UserEvents;
