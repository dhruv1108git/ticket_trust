import React from "react";
import "./EventForm.css";

export  const EventForm = (props) => {
  // Get Ipfs URL string given ipfs hash
  // const getIpfsUrl = () => {
  //   return "https://ipfs.io/ipfs/" + props.ipfsHash;
  // };

  return (
    <div className="eventFormContainer">
      <div id="goBackToEvents" onClick={props.goBackToEvents}>
        &lt;Go Back
      </div>
      <div id="eventFormLabel">Add an Event</div>
      <form id="addEventForm">
        <label>
          Event Title:
          <br />
          <input
            id="formEventTitle"
            type="text"
            value={props.inputEventTitle}
            onChange={props.handleEventTitleChange}
            disabled={props.isStopped}
          />
        </label>

        <label>
          Number of Tickets:
          <br />
          <input
            id="formEventTicketsCount"
            type="number"
            value={props.inputEventTicketsCount}
            onChange={props.handleEventTicketsCountChange}
            disabled={props.isStopped}
          />
        </label>

        <label>
          Ticket Price:
          <br />
          <input
            id="formEventTicketPrice"
            type="number"
            value={props.inputEventTicketPrice}
            onChange={props.handleEventTicketPriceChange}
            disabled={props.isStopped}
          />
          &nbsp;gWei
        </label>

        {/* <label>
          Upload Event Image:
          <br />
          <input
            id="formEventImage"
            type="file"
            onChange={props.captureFile}
            disabled={props.isStopped}
          />
        </label> */}

        <label>
          Description:
          <br />
          <textarea
            id="formEventDescription"
            rows="10"
            cols="80"
            value={props.inputEventDescription}
            onChange={props.handleEventDescriptionChange}
            disabled={props.isStopped}
          />
        </label>

        {props.isWorking ? <p>Uploading image to Ipfs. Please Wait...</p> : ""}

        <input
          id="formEventSubmitBtn"
          type="submit"
          onClick={props.addEvent}
          disabled={props.isWorking || props.isStopped}
        />
      </form>
    </div>
  );
};
