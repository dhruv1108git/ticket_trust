import React from "react";
import "./CampaignForm.css";

export const CampaignForm = ({
  inputCampaignTitle,
  inputCampaignDescription,
  inputCampaignGoal,
  inputCampaignDuration,
  inputCampaignBeneficiary,
  handleCampaignTitleChange,
  handleCampaignDescriptionChange,
  handleCampaignGoalChange,
  handleCampaignDurationChange,
  handleCampaignBeneficiaryChange,
  handleCampaignEventChange,
  createCampaign,
  goBack,
  selectedEvent,
  campaignEventId,
  events
}) => {
  return (
    <div className="campaign-form">
      <h2>Create a Fundraising Campaign</h2>
      {selectedEvent && (
        <div className="selected-event-info">
          <p>Creating campaign for event: <strong>{selectedEvent.title}</strong></p>
        </div>
      )}
      <form onSubmit={createCampaign}>
        <div className="form-group">
          <label>Select Event:</label>
          <select
            value={campaignEventId}
            onChange={handleCampaignEventChange}
            required
          >
            <option value="">-- Select an Event --</option>
            {Object.keys(events).map((eventId) => (
              events[eventId].isOpen ? (
                <option key={eventId} value={eventId}>
                  {events[eventId].title}
                </option>
              ) : null
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Title:</label>
          <input
            id="title"
            type="text"
            value={inputCampaignTitle}
            onChange={handleCampaignTitleChange}
            placeholder="Campaign Title"
            required
          />
        </div>
        <div className="form-group">
          <label>Description:</label>
          <textarea
            id="description"
            value={inputCampaignDescription}
            onChange={handleCampaignDescriptionChange}
            placeholder="Campaign Description"
            rows="4"
            required
          />
        </div>
        <div className="form-group">
          <label>Funding Goal (HBAR):</label>
          <input
            id="goal"
            type="number"
            step="0.00000001"
            value={inputCampaignGoal}
            onChange={handleCampaignGoalChange}
            placeholder="Funding Goal in HBAR"
            required
          />
        </div>
        <div className="form-group">
          <label>Duration (Days):</label>
          <input
            id="duration"
            type="number"
            value={inputCampaignDuration}
            onChange={handleCampaignDurationChange}
            placeholder="Campaign Duration in Days"
            required
          />
        </div>
        <div className="form-group">
          <label>Beneficiary Address:</label>
          <input
            id="beneficiary"
            type="text"
            value={inputCampaignBeneficiary}
            onChange={handleCampaignBeneficiaryChange}
            placeholder="0x..."
            required
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-create">
            Create Campaign
          </button>
          <button type="button" className="btn-back" onClick={goBack}>
            Go Back
          </button>
        </div>
      </form>
    </div>
  );
};

export default CampaignForm; 