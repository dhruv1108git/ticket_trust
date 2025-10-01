import React from "react";
import "./EventInfo.css";

// For dynamically styling labels - OPEN/CLOSED of events
const styleOpen = { color: "#008000" };
const styleClosed = { color: "#ff3300" };

// Value of one gWei in wei
// const oneGWei = 1000000000;
const TINYBAR_TO_HBAR_CONVERSION_FACTOR = 100000000; // HBAR has 8 decimals

export const EventInfo = (props) => {
  const getEventStatusStyle = (isOpen) => {
    return isOpen ? styleOpen : styleClosed;
  };

  // const getIpfsUrl = (ipfsHash) => {
  //   return "https://ipfs.io/ipfs/" + ipfsHash;
  // };

  return (
    <div className="eventInfoContainer">
      <div id="goBackToEvents" onClick={props.goBackToEvents}>
        &lt;Go Back
      </div>
      <div id="infoEventTitle">{props.event.title}</div>
      <div id="infoEventIsOpen">
        Status:{" "}
        <div style={getEventStatusStyle(props.event.isOpen)}>
          {" "}
          {props.event.isOpen ? "OPEN" : "CLOSED"}
        </div>
      </div>
      {/* <img
        id="infoEventImage"
        src={getIpfsUrl(props.event.imageIpfsHash)}
        alt="event"
      /> */}
      <div id="infoEventDescription">
        <div>Description</div> <br /> {props.event.description}{" "}
      </div>
      <div id="infoTicketInfo">
        <div id="infoTicketInfoLabel">Get Tickets Here</div>
        {/* <div id="infoTicketPrice">
          Ticket Price:{" "}
          {isNaN(props.event.ticketPrice)
            ? "-"
            : props.event.ticketPrice / oneGWei + " gWei"}{" "}
        </div> */}

        <div id="infoTicketPrice">
          Ticket Price:{" "}
          {props.event.isOpen && Number(props.event.ticketPrice) > 0
            ? (Number(props.event.ticketPrice) / TINYBAR_TO_HBAR_CONVERSION_FACTOR).toFixed(8) + " HBAR"
            : "-"}{" "}
        </div>
        <div id="infoTicketsAvailable">
          Tickets Left: {props.event.ticketsAvailable}{" "}
        </div>
        <form id="infoFormBuyTickets">
          <div>Enter ticket count: </div>
          <input
            id="infoNoOfTicketsToBuy"
            type="number"
            min={1}
            max={props.event.ticketsAvailable}
            value={props.inputNoOfTickets}
            onChange={props.handleNoOfTicketsChange}
            disabled={!props.event.isOpen || props.isStopped}
          />
          <input
            type="submit"
            value="Buy"
            onClick={props.buyTickets}
            disabled={!props.event.isOpen || props.isStopped}
          />
        </form>
      </div>
      {props.isLoginAddressOwner ? (
        <button
          id="endSaleBtn"
          onClick={() => props.endSale(props.selectedEventId)}
          disabled={!props.event.isOpen}
        >
          {props.event.isOpen
            ? "CLOSE EVENT & WITHDRAW AMOUNT"
            : "EVENT CLOSED"}
        </button>
      ) : (
        ""
      )}
    </div>
  );
};
