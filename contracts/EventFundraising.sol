pragma solidity ^0.5.0;

import "./EventManagement.sol";

/// @title Contract that extends EventManagement with fundraising capabilities
/// @notice Create campaigns, donate funds, and track progress transparently
contract EventFundraising is EventManagement {

    struct Campaign {
        string title;
        string description;
        uint256 goal;
        uint256 amountRaised;
        uint256 deadline;
        address payable beneficiary;
        bool isActive;
        bool isClaimed;
        mapping(address => uint256) donations;
    }

    // Mapping from eventId to campaignId
    mapping(uint => uint) public eventCampaigns;
    
    // Mapping from campaignId to Campaign
    mapping(uint => Campaign) public campaigns;
    
    // Array of campaign ids
    uint[] public campaignIds;
    
    // Campaign id generator
    uint campaignIdGenerator;
    
    // Events
    event LogCampaignCreated(uint campaignId, string title, uint256 goal, uint256 deadline);
    event LogDonation(uint campaignId, address donor, uint256 amount);
    event LogFundsClaimed(uint campaignId, address beneficiary, uint256 amount);
    event LogRefundIssued(uint campaignId, address donor, uint256 amount);
    
    /// @notice Creates a new fundraising campaign for an event
    /// @param eventId ID of the event this campaign is associated with
    /// @param title Title of the fundraising campaign
    /// @param description Description of the campaign
    /// @param goal Funding goal in wei
    /// @param durationInDays Duration of the campaign in days
    /// @param beneficiary Address that will receive the funds if the goal is met
    /// @return Id of the created campaign
    function createCampaign(
        uint eventId,
        string memory title, 
        string memory description,
        uint256 goal,
        uint256 durationInDays,
        address payable beneficiary
    )
        public
        isOwner
        onlyIfActive
        returns (uint)
    {
        require(events[eventId].isOpen, "Event must be open to create a campaign");
        require(goal > 0, "Goal must be greater than 0");
        require(durationInDays > 0, "Duration must be greater than 0");
        require(beneficiary != address(0), "Beneficiary address cannot be zero");
        
        Campaign memory campaign;
        campaign.title = title;
        campaign.description = description;
        campaign.goal = goal;
        campaign.amountRaised = 0;
        campaign.deadline = now + (durationInDays * 1 days);
        campaign.beneficiary = beneficiary;
        campaign.isActive = true;
        campaign.isClaimed = false;
        
        uint campaignId = campaignIdGenerator;
        campaigns[campaignId] = campaign;
        eventCampaigns[eventId] = campaignId;
        
        campaignIds.push(campaignId);
        campaignIdGenerator++;
        
        emit LogCampaignCreated(campaignId, title, goal, campaign.deadline);
        
        return campaignId;
    }
    
    /// @notice Donate funds to a campaign
    /// @param campaignId ID of the campaign to donate to
    function donate(uint campaignId) 
        public 
        payable
        onlyIfActive 
    {
        Campaign storage campaign = campaigns[campaignId];
        
        require(campaign.isActive, "Campaign must be active");
        require(now <= campaign.deadline, "Campaign deadline has passed");
        require(msg.value > 0, "Donation amount must be greater than 0");
        
        campaign.donations[msg.sender] += msg.value;
        campaign.amountRaised += msg.value;
        
        emit LogDonation(campaignId, msg.sender, msg.value);
    }
    
    /// @notice Claim funds from a successful campaign
    /// @param campaignId ID of the campaign to claim funds from
    function claimFunds(uint campaignId) 
        public 
    {
        Campaign storage campaign = campaigns[campaignId];
        
        require(!campaign.isClaimed, "Funds have already been claimed");
        require(campaign.amountRaised >= campaign.goal, "Funding goal not reached");
        require(now > campaign.deadline || !campaign.isActive, "Campaign must be ended or deadline passed");
        require(msg.sender == campaign.beneficiary, "Only beneficiary can claim funds");
        
        campaign.isClaimed = true;
        campaign.isActive = false;
        
        uint256 amount = campaign.amountRaised;
        campaign.beneficiary.transfer(amount);
        
        emit LogFundsClaimed(campaignId, campaign.beneficiary, amount);
    }
    
    /// @notice Refund donations if campaign failed to reach goal after deadline
    /// @param campaignId ID of the campaign to request refund from
    function requestRefund(uint campaignId) 
        public 
    {
        Campaign storage campaign = campaigns[campaignId];
        
        require(now > campaign.deadline, "Campaign deadline not passed yet");
        require(campaign.amountRaised < campaign.goal, "Cannot refund a successful campaign");
        require(campaign.donations[msg.sender] > 0, "No donations to refund");
        
        uint256 refundAmount = campaign.donations[msg.sender];
        campaign.donations[msg.sender] = 0;
        
        msg.sender.transfer(refundAmount);
        
        emit LogRefundIssued(campaignId, msg.sender, refundAmount);
    }
    
    /// @notice End a campaign before deadline
    /// @param campaignId ID of the campaign to end
    function endCampaign(uint campaignId) 
        public 
        isOwner 
    {
        Campaign storage campaign = campaigns[campaignId];
        
        require(campaign.isActive, "Campaign already ended");
        
        campaign.isActive = false;
        
        // If goal wasn't reached, allow refunds
        if (campaign.amountRaised < campaign.goal) {
            // Do nothing, users can requestRefund themselves
        } else {
            // If goal was reached, funds can be claimed
            // Do nothing, beneficiary can claimFunds
        }
    }
    
    /// @notice Get campaign details
    /// @param campaignId ID of the campaign
    /// @return Campaign details as individual values
    function getCampaignDetails(uint campaignId)
        public
        view
        returns (
            string memory title,
            string memory description,
            uint256 goal,
            uint256 amountRaised,
            uint256 deadline,
            address beneficiary,
            bool isActive,
            bool isClaimed
        )
    {
        Campaign storage campaign = campaigns[campaignId];
        
        return (
            campaign.title,
            campaign.description,
            campaign.goal,
            campaign.amountRaised,
            campaign.deadline,
            campaign.beneficiary,
            campaign.isActive,
            campaign.isClaimed
        );
    }
    
    /// @notice Get all campaign IDs
    /// @return Array of campaign IDs
    function getAllCampaignIds()
        public
        view
        returns (uint[] memory)
    {
        return campaignIds;
    }
    
    /// @notice Get donation amount for a specific donor
    /// @param campaignId ID of the campaign
    /// @param donor Address of the donor
    /// @return Donation amount
    function getDonationAmount(uint campaignId, address donor)
        public
        view
        returns (uint256)
    {
        return campaigns[campaignId].donations[donor];
    }
    
    /// @notice Get campaign ID associated with an event
    /// @param eventId ID of the event
    /// @return Campaign ID
    function getEventCampaign(uint eventId)
        public
        view
        returns (uint)
    {
        return eventCampaigns[eventId];
    }
    
    /// @notice Check if a campaign has reached its goal
    /// @param campaignId ID of the campaign
    /// @return True if goal is reached, false otherwise
    function isGoalReached(uint campaignId)
        public
        view
        returns (bool)
    {
        return campaigns[campaignId].amountRaised >= campaigns[campaignId].goal;
    }
    
    /// @notice Calculate campaign progress percentage
    /// @param campaignId ID of the campaign
    /// @return Progress percentage (0-100)
    function getCampaignProgress(uint campaignId)
        public
        view
        returns (uint)
    {
        Campaign storage campaign = campaigns[campaignId];
        
        if (campaign.goal == 0) return 0;
        
        return (campaign.amountRaised * 100) / campaign.goal;
    }
} 