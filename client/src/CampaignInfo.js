import React from "react";
import "./CampaignInfo.css";

export const CampaignInfo = ({
  campaign,
  isOwner,
  isBeneficiary,
  campaignId,
  inputDonationAmount,
  handleDonationAmountChange,
  donate,
  claimFunds,
  requestRefund,
  endCampaign,
  userDonation,
  goalReached,
  goBack,
}) => {
  const deadlineDate = new Date(campaign.deadline * 1000).toLocaleDateString();
  
  return (
    <div className="campaign-info">
      <div className="campaign-info-header">
        <h2>{campaign.title}</h2>
        <span className={`campaign-status ${campaign.isActive ? "active" : "closed"}`}>
          {campaign.isActive ? "ACTIVE" : "CLOSED"}
        </span>
      </div>

      <div className="campaign-info-body">
        <div className="campaign-info-description">
          <h3>Description</h3>
          <p>{campaign.description}</p>
        </div>

        <div className="campaign-info-stats">
          <div className="campaign-progress">
            <h3>Progress</h3>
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

          <div className="campaign-details">
            <div className="detail-item">
              <span className="detail-label">Deadline:</span>
              <span className="detail-value">{deadlineDate}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Days Remaining:</span>
              <span className="detail-value">{campaign.remainingDays}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Beneficiary:</span>
              <span className="detail-value">{campaign.beneficiary}</span>
            </div>
            {userDonation > 0 && (
              <div className="detail-item">
                <span className="detail-label">Your Contribution:</span>
                <span className="detail-value highlight">{userDonation} HBAR</span>
              </div>
            )}
          </div>
        </div>

        {campaign.isActive && (
          <div className="donation-form">
            <h3>Make a Donation</h3>
            <form onSubmit={donate}>
              <div className="form-group">
                <label>Amount (HBAR):</label>
                <input
                  type="number"
                  step="0.00000001"
                  value={inputDonationAmount}
                  onChange={handleDonationAmountChange}
                  placeholder="Donation Amount in HBAR"
                  required
                />
              </div>
              <button type="submit" className="btn-donate">
                Donate
              </button>
            </form>
          </div>
        )}

        <div className="campaign-actions">
          {isOwner && campaign.isActive && (
            <button className="btn-end-campaign" onClick={() => endCampaign(campaignId)}>
              End Campaign
            </button>
          )}
          
          {isBeneficiary && goalReached && !campaign.isClaimed && (
            <button className="btn-claim" onClick={() => claimFunds(campaignId)}>
              Claim Funds
            </button>
          )}
          
          {userDonation > 0 && !campaign.isActive && !goalReached && (
            <button className="btn-refund" onClick={() => requestRefund(campaignId)}>
              Request Refund
            </button>
          )}
          
          <button className="btn-back" onClick={goBack}>
            Back to Campaigns
          </button>
        </div>
      </div>
    </div>
  );
};

export default CampaignInfo; 