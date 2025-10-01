import React from "react";
import "./Campaigns.css";

const Campaigns = ({ campaigns, showCampaignInfo, isOwner, showAddCampaignForm }) => {
  return (
    <div className="campaigns">
      <h2>Fundraising Campaigns</h2>
      <div className="campaigns-controls">
        {isOwner && (
          <button
            className="btn-add-campaign"
            onClick={showAddCampaignForm}
          >
            Create Campaign
          </button>
        )}
      </div>
      <div className="campaigns-grid">
        {Object.keys(campaigns).length === 0 ? (
          <p className="no-campaigns">No fundraising campaigns available.</p>
        ) : (
          Object.keys(campaigns).map((campaignId) => {
            const campaign = campaigns[campaignId];
            return (
              <div
                key={campaignId}
                className={`campaign-card ${!campaign.isActive ? "closed" : ""}`}
                onClick={() => showCampaignInfo(campaignId)}
              >
                <div className="campaign-header">
                  <h3>{campaign.title}</h3>
                  <span className={`campaign-status ${campaign.isActive ? "active" : "closed"}`}>
                    {campaign.isActive ? "ACTIVE" : "CLOSED"}
                  </span>
                </div>
                <div className="campaign-description">
                  <p>{campaign.description}</p>
                </div>
                <div className="campaign-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${campaign.progress}%` }}
                    ></div>
                  </div>
                  <div className="progress-text">
                    <span>{campaign.progress}% funded</span>
                    <span>{campaign.amountRaised} / {campaign.goal} HBAR</span>
                  </div>
                </div>
                <div className="campaign-footer">
                  <div className="campaign-deadline">
                    <span>{campaign.remainingDays} days left</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Campaigns; 