import React from "react";
import "./Events.css";

// For dynamically styling labels - OPEN/CLOSED of events
const styleOpen = { color: "#008000" };
const styleClosed = { color: "#ff3300" };

// Value of one gWei in wei
// const oneGWei = 1000000000;
const TINYBAR_TO_HBAR_CONVERSION_FACTOR = 100000000; // HBAR has 8 decimals

const Events = (props) => {
  const getEventStatusStyle = (isOpen) => {
    return isOpen ? styleOpen : styleClosed;
  };

  // const getIpfsUrl = (ipfsHash) => {
  //   return "https://ipfs.io/ipfs/" + ipfsHash;
  // };

  const getEventsArray = () => {
    if (props.eventsList === undefined) {
      return [];
    }

    return Object.keys(props.eventsList).map((key) => {
      return {
        id: key,
        title: props.eventsList[key]["title"],
        ticketPrice: props.eventsList[key]["ticketPrice"],
        ticketsAvailable: props.eventsList[key]["ticketsAvailable"],
        isOpen: props.eventsList[key]["isOpen"],
        // imageIpfsHash: props.eventsList[key]["imageIpfsHash"],
      };
    });
  };

  const events = getEventsArray().map((event) => {
    return (
      <div className="event" key={event.id}>
        <div className="upper" onClick={() => props.showEventInfo(event.id)}>
          {/* <img
            className="eventImage"
            src={getIpfsUrl(event.imageIpfsHash)}
            alt="event"
          /> */}
          <div className="eventId">Event Id: {event.id}</div>
          <div
            className="isEventOpen"
            style={getEventStatusStyle(event.isOpen)}
          >
            {event.isOpen ? "OPEN" : "CLOSED"}
          </div>
        </div>
        <div className="lower">
          <div className="eventTitle">{event.title}</div>
          <div className="ticketPrice">
            Price:{" "}
            {event.isOpen && Number(event.ticketPrice) > 0
              ? (Number(event.ticketPrice) / TINYBAR_TO_HBAR_CONVERSION_FACTOR).toFixed(8) + " HBAR"
              : "-"}
          </div>
          <div className="ticketsAvailable">
            Tickets Left: {event.ticketsAvailable}
          </div>
        </div>
      </div>
    );
  });

  return (
    <div className="eventsWrapper">
      <div id="eventsListHeader">
        <div id="eventsListLabel">EVENTS</div>
        <button id="showUserEventsBtn" onClick={props.showUserEvents}>
          Your Events
        </button>
        <button
          id="showAddEventFormBtn"
          onClick={props.showAddEventForm}
          disabled={!props.isLoginAddressOwner}
        >
          Add Event
        </button>
      </div>
      <div className="eventsList">{events}</div>
    </div>
  );
};

export default Events;
