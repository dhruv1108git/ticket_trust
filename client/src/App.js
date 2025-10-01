import React, { useState, useEffect } from "react";
import { ethers } from "ethers"; // Import ethers
import EventManagementContract from "./contracts/EventManagement.json";
import EventFundraising from "./contracts/EventFundraising.json";
import ethersSetup from "./utils/ethersSetup"; // Import new ethersSetup
import getDataFromBuffer from "./utils/getDataFromBuffer";
// import ipfs from "./utils/ipfs";
// import { Buffer } from "buffer";

import "./App.css";

import Events from "./Events.js";
import { EventInfo } from "./EventInfo.js";
import { EventForm } from "./EventForm.js";
import UserEvents from "./UserEvents.js";
import Campaigns from "./Campaigns.js";
import { CampaignForm } from "./CampaignForm.js";
import { CampaignInfo } from "./CampaignInfo.js";

// Constants for react state - view_mode for controlling display of different sections of apps
const VIEW_MODE_EVENTS_LIST = "events_list";
const VIEW_MODE_EVENT_INFO = "event_info";
const VIEW_MODE_EVENT_FORM = "event_form";
const VIEW_MODE_EVENT_USER = "event_user";
const VIEW_MODE_CAMPAIGNS_LIST = "campaigns_list";
const VIEW_MODE_CAMPAIGN_INFO = "campaign_info";
const VIEW_MODE_CAMPAIGN_FORM = "campaign_form";

// Field indices for event
const FIELD_ID = 0;
const FIELD_TITLE = 1;
const FIELD_DESCRIPTION = 2;
const FIELD_TICKETS_AVAILABLE = 3;
const FIELD_TICKET_PRICE = 4;
const FIELD_IS_OPEN = 5;

// Field indices for a participated event
const FIELD_USER_EVENT_ID = 0;
const FIELD_USER_EVENT_TICKET_COUNT = 1;

// Ethers.js based conversion helpers (assuming 18 decimals for general EVM, adjust if needed for Hedera values from contract)
// HBAR has 8 decimals, but for EVM 'value' fields, Hedera JSON-RPC might expect 18 decimal format.
// Let's assume contract returns values in their native smallest unit (e.g., tinybar)
// and for sending `msg.value` we might need to use 18 decimals if interacting via a generic EVM RPC.
// For displaying values from contract, use actual decimals if known (e.g. 8 for HBAR).
// For sending values *to* contract functions (not msg.value), use the format the contract expects.

const HEDERA_DECIMALS = 8; // For HBAR
const EVM_STANDARD_DECIMALS = 18; // For msg.value if RPC expects it

// Convert from smallest unit (e.g., tinybar) to a display string (e.g., HBAR)
const formatUnits = (amountInSmallestUnit, decimals = HEDERA_DECIMALS) => {
  if (amountInSmallestUnit === null || amountInSmallestUnit === undefined) return "0.0";
  return ethers.formatUnits(amountInSmallestUnit.toString(), decimals);
};

// Convert from display unit (e.g., HBAR) to smallest unit (e.g., tinybar) BigInt
const parseUnits = (amountInDisplayUnit, decimals = HEDERA_DECIMALS) => {
  if (amountInDisplayUnit === null || amountInDisplayUnit === undefined || amountInDisplayUnit === "" || isNaN(Number(amountInDisplayUnit))) return ethers.toBigInt("0");
  return ethers.parseUnits(amountInDisplayUnit.toString(), decimals);
};

// For dynamically styling activation button
const styleActivate = { background: "#008000" };
const styleDeactivate = { background: "#ff3300" };

const App = () => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [isStopped, setIsStopped] = useState(false);
  const [loginAddress, setLoginAddress] = useState(
    "0x0000000000000000000000000000000000000000"
  );
  const [owner, setOwner] = useState(
    "0x0000000000000000000000000000000000000000"
  );
  const [loginAddressBalance, setLoginAddressBalance] = useState("0.0");
  const [feeData, setFeeData] = useState(null);
  const [inputNoOfTickets, setInputNoOfTickets] = useState("");
  const [inputEventTitle, setInputEventTitle] = useState("");
  const [inputEventTicketsCount, setInputEventTicketsCount] = useState("");
  const [inputEventTicketPrice, setInputEventTicketPrice] = useState("");
  const [inputEventDescription, setInputEventDescription] = useState("");
  const [viewMode, setViewMode] = useState(VIEW_MODE_EVENTS_LIST);
  const [selectedEventId, setSelectedEventId] = useState(0);
  const [events, setEvents] = useState({});
  const [participatedEvents, setParticipatedEvents] = useState({});
  const [isWorking, setIsWorking] = useState(false);
  
  // New state variables for fundraising campaigns
  const [campaigns, setCampaigns] = useState({});
  const [selectedCampaignId, setSelectedCampaignId] = useState(0);
  const [inputCampaignTitle, setInputCampaignTitle] = useState("");
  const [inputCampaignDescription, setInputCampaignDescription] = useState("");
  const [inputCampaignGoal, setInputCampaignGoal] = useState("");
  const [inputCampaignDuration, setInputCampaignDuration] = useState("");
  const [inputCampaignBeneficiary, setInputCampaignBeneficiary] = useState("");
  const [inputDonationAmount, setInputDonationAmount] = useState("");
  const [campaignEventId, setCampaignEventId] = useState("");

  useEffect(() => {
    const init = async () => {
      try {
        const { provider, signer, network, address } = await ethersSetup();
        
        const networkId = network.chainId;
        
        const hederaTestnetChainId = 296;

        const deployedNetwork = EventFundraising.networks[networkId.toString()]; 

        if (!deployedNetwork || !deployedNetwork.address) {
          alert(
            `Contract not deployed on the detected network (networkId: ${networkId}). Ensure MetaMask is connected to the correct network (e.g., Hedera Testnet Chain ID: ${hederaTestnetChainId}).`
          );
          throw new Error(
            `Contract not deployed on the detected network (networkId: ${networkId}).`
          );
        }

        console.log("Connected to network ID (Chain ID):", networkId);
        console.log("Contract address:", deployedNetwork.address);

        const instance = new ethers.Contract(
          deployedNetwork.address,
          EventFundraising.abi,
          signer
        );
        setContract(instance);

        let contractOwnerState;
        try {
          const fetchedOwner = await instance.owner();
          console.log("Contract owner:", fetchedOwner);
          setOwner(fetchedOwner);
          contractOwnerState = fetchedOwner;
        } catch (ownerError) {
          console.error("CRITICAL: Error fetching contract owner:", ownerError);
          console.error(ownerError);
          let detailedErrorMessage = ownerError.message;
          if (ownerError.data) detailedErrorMessage += ` Data: ${JSON.stringify(ownerError.data)}`;
          if (ownerError.reason) detailedErrorMessage += ` Reason: ${ownerError.reason}`;

          alert(
            `CRITICAL: Failed to fetch contract owner from address ${deployedNetwork.address} on network ${networkId}. The application may not function correctly. Please verify contract deployment and network. Error details: ${detailedErrorMessage}`
          );
        }

        const balanceInSmallestUnit = await provider.getBalance(address);
        console.log('User ' + address + ' balance (smallest unit):', balanceInSmallestUnit.toString());
        console.log("User balance (formatted):", formatUnits(balanceInSmallestUnit, HEDERA_DECIMALS)); 
        
        const currentFeeData = await provider.getFeeData();
        console.log("Current fee data (gasPrice, maxFeePerGas etc.):", currentFeeData);

        const eventsData = await instance.getEventsData();

        const eventIds = eventsData[FIELD_ID];
        const titles = getDataFromBuffer(eventsData[FIELD_TITLE]);
        const descriptions = getDataFromBuffer(eventsData[FIELD_DESCRIPTION]);
        const ticketsAvailabilities = eventsData[FIELD_TICKETS_AVAILABLE];
        const ticketsPrices = eventsData[FIELD_TICKET_PRICE];
        const areOpen = eventsData[FIELD_IS_OPEN];

        let loadedEvents = {};
        for (let i = 0; i < eventIds.length; i++) {
          loadedEvents[eventIds[i].toString()] = {
            title: titles[i],
            description: descriptions[i],
            ticketsAvailable: areOpen[i] ? ticketsAvailabilities[i] : ethers.toBigInt(0),
            ticketPrice: areOpen[i] ? ticketsPrices[i] : ethers.toBigInt(0),
            isOpen: areOpen[i],
          };
        }

        let userEvents = {};
        try {
          const buyerTicketsData = await instance.getBuyerPurchases(); 
          const userEventIds = buyerTicketsData[FIELD_USER_EVENT_ID];
          const userEventTicketCounts =
            buyerTicketsData[FIELD_USER_EVENT_TICKET_COUNT];

          for (let i = 0; i < userEventIds.length; i++) {
            const eventIdStr = userEventIds[i].toString();
            const event = loadedEvents[eventIdStr];
            if (event) { 
              userEvents[eventIdStr] = {
                title: event.title,
                description: event.description,
                isOpen: event.isOpen,
                ticketPurchaseCount: userEventTicketCounts[i],
              };
            }
          }
        } catch (purchaseError) {
          console.warn("Could not fetch buyer purchases (getBuyerPurchases reverted):", purchaseError);
          // App can continue, userEvents will be empty or partially filled if error happens mid-loop (though unlikely here)
          alert("Warning: Could not load your purchased ticket data. The contract might require specific conditions to be met, or this feature might be temporarily unavailable.");
        }

        const contractIsStopped = await instance.stopped();

        setProvider(provider);
        setSigner(signer);
        setIsStopped(contractIsStopped);
        setLoginAddress(address);
        setLoginAddressBalance(formatUnits(balanceInSmallestUnit, HEDERA_DECIMALS));
        setFeeData(currentFeeData);
        setEvents(loadedEvents);
        setParticipatedEvents(userEvents);

        const campaignIds = await instance.getAllCampaignIds();

        let campaignObjects = {};
        
        for (let i = 0; i < campaignIds.length; i++) {
          const campaignId = campaignIds[i];
          const campaignIdStr = campaignId.toString(); 
          const campaignDetails = await instance.getCampaignDetails(campaignId);
          
          const now = Math.floor(Date.now() / 1000);
          const deadlineTimestamp = Number(campaignDetails[4]); 
          const remainingTime = Math.max(0, deadlineTimestamp - now);
          const remainingDays = Math.ceil(remainingTime / (24 * 60 * 60));
          
          const progress = await instance.getCampaignProgress(campaignId);
            
          const userDonation = await instance.getDonationAmount(campaignId, address);
            
          campaignObjects[campaignIdStr] = {
            title: campaignDetails[0],
            description: campaignDetails[1],
            goal: formatUnits(campaignDetails[2], HEDERA_DECIMALS), 
            amountRaised: formatUnits(campaignDetails[3], HEDERA_DECIMALS),
            deadline: deadlineTimestamp, 
            beneficiary: campaignDetails[5],
            isActive: campaignDetails[6],
            isClaimed: campaignDetails[7],
            progress: Number(progress),
            remainingDays: remainingDays,
            userDonation: formatUnits(userDonation, HEDERA_DECIMALS)
          };
        }

        setCampaigns(campaignObjects);
      } catch (error) {
        alert(
          `Failed to initialize application. Check console for details. Ensure MetaMask is connected to the correct network and account.`
        );
        console.error("Initialization error:", error);
      }
    };

    init();
  }, []);

  const handleNoOfTicketsChange = (event) => {
    setInputNoOfTickets(event.target.value);
  };

  const buyTickets = async (event) => {
    event.preventDefault();
    if (!contract || !signer || !events[selectedEventId] || !inputNoOfTickets || !feeData || !feeData.gasPrice) {
      alert("Please ensure all fields are correct, you are connected, and fee data is loaded.");
      return;
    }
    if (isWorking) return;
    setIsWorking(true);

    try {
      const selectedEvent = events[selectedEventId];
      // Prevent buying if no tickets available
      if (selectedEvent.ticketsAvailable <= 0) { // Assuming ticketsAvailable is a BigInt or number
          alert("Sorry, this event is sold out.");
          setIsWorking(false);
          return;
      }
      const numberOfTickets = ethers.toBigInt(inputNoOfTickets);
      if (numberOfTickets <= 0) {
        alert("Number of tickets must be greater than zero.");
        setIsWorking(false);
        return;
      }
      if (numberOfTickets > selectedEvent.ticketsAvailable) {
          alert(`Only ${selectedEvent.ticketsAvailable.toString()} tickets available.`);
          setIsWorking(false);
          return;
      }

      // selectedEvent.ticketPrice is already in smallest units (e.g., tinybars, as BigInt)
      const singleTicketPriceSmallestUnit = selectedEvent.ticketPrice; 
      const totalCostInSmallestUnits = singleTicketPriceSmallestUnit * numberOfTickets; // BigInt multiplication

      console.log(`Single ticket price (smallest unit): ${singleTicketPriceSmallestUnit.toString()}`);
      console.log(`Single ticket price (formatted HBAR): ${formatUnits(singleTicketPriceSmallestUnit, HEDERA_DECIMALS)}`);
      console.log(`Number of tickets: ${numberOfTickets.toString()}`);
      console.log(`Total cost (smallest unit): ${totalCostInSmallestUnits.toString()}`);
      console.log(`Total cost (formatted HBAR): ${formatUnits(totalCostInSmallestUnits, HEDERA_DECIMALS)}`);

      const displayCost = formatUnits(totalCostInSmallestUnits, HEDERA_DECIMALS);
      const proceed = window.confirm(
        `You are about to purchase ${numberOfTickets.toString()} ticket(s) for a total of ${displayCost} (currency based on HEDERA_DECIMALS). Continue?`
      );

      if (proceed) {
        // Prepare value for transaction: Convert totalCostInSmallestUnits (e.g., tinybars, 8 decimals)
        // to the 18-decimal format if the JSON-RPC relay expects that for msg.value.
        const valueForTx = ethers.parseUnits(formatUnits(totalCostInSmallestUnits, HEDERA_DECIMALS), EVM_STANDARD_DECIMALS);
        console.log(`Sending transaction with value (18-decimal format for RPC): ${valueForTx.toString()}`);
        
        const tx = await contract.buyTickets(selectedEventId, numberOfTickets, { 
          value: valueForTx, 
          gasPrice: feeData.gasPrice,
          type: 0
        });
        console.log("Transaction sent! Hash:", tx.hash);
        const receipt = await tx.wait();
        console.log("Transaction confirmed! Receipt:", receipt);

        // Event processing from receipt.logs or receipt.events
        // Ethers v6 typically has events in receipt.logs. You might need to parse them.
        // If EventFundraising.abi is correctly loaded, ethers might populate receipt.events.
        // For now, let's try to access it as it was, but this might need adjustment:
        let eventIdFromLog, numTicketsFromLog;
        if (receipt.events && receipt.events.LogBuyTickets) { // Old way, might not work in Ethers v6 directly
            eventIdFromLog = receipt.events.LogBuyTickets.returnValues["id"];
            numTicketsFromLog = receipt.events.LogBuyTickets.returnValues["numTickets"];
        } else {
            // Fallback: try to find and parse from receipt.logs
            const eventSignature = contract.interface.getEvent("LogBuyTickets").topicHash;
            const log = receipt.logs.find(l => l.topics[0] === eventSignature);
            if (log) {
                const parsedLog = contract.interface.parseLog(log);
                eventIdFromLog = parsedLog.args.id;
                numTicketsFromLog = parsedLog.args.numTickets;
            }
        }

        if (eventIdFromLog === undefined || numTicketsFromLog === undefined) {
            console.error("Could not parse LogBuyTickets event from transaction receipt.");
            alert("Tickets purchased, but event data could not be verified from receipt. Please refresh manually.");
        } else {
            console.log(`LogBuyTickets event: id=${eventIdFromLog}, numTickets=${numTicketsFromLog}`);
            alert(`${numTicketsFromLog.toString()} ticket(s) successfully bought for event ${eventIdFromLog.toString()}!`);
        }

        await refreshEventsData(); // Refresh data
        const currentAddress = await signer.getAddress();
        const balance = await provider.getBalance(currentAddress);
        setLoginAddressBalance(formatUnits(balance, HEDERA_DECIMALS));
        setInputNoOfTickets(""); // Clear input
      }
    } catch (error) {
      console.error("Error buying tickets:", error);
      alert(`Error buying tickets: ${error.message || error}`);
    } finally {
      setIsWorking(false);
    }
  };

  const goBackToEvents = () => {
    setViewMode(VIEW_MODE_EVENTS_LIST);
    setInputNoOfTickets("");
    setInputEventTitle("");
    setInputEventTicketsCount("");
    setInputEventTicketPrice("");
    setInputEventDescription("");
    setIsWorking(false);
  };

  const showEventInfo = (id) => {
    setSelectedEventId(id);
    setViewMode(VIEW_MODE_EVENT_INFO);
  };

  const showAddEventForm = () => {
    setViewMode(VIEW_MODE_EVENT_FORM);
  };

  const handleEventTitleChange = (event) => {
    setInputEventTitle(event.target.value);
  };

  const handleEventTicketsCountChange = (event) => {
    setInputEventTicketsCount(event.target.value);
  };

  const handleEventTicketPriceChange = (event) => {
    setInputEventTicketPrice(event.target.value);
  };

  const handleEventDescriptionChange = (event) => {
    setInputEventDescription(event.target.value);
  };

  const addEvent = async (event) => {
    event.preventDefault();
    if (!contract || !signer || !feeData || !feeData.gasPrice) {
      alert("Not connected or fee data not loaded. Cannot add event.");
      return;
    }
    if (
      inputEventTitle === "" ||
      inputEventDescription === "" ||
      inputEventTicketPrice === "" ||
      inputEventTicketsCount === ""
    ) {
      alert("All fields for adding an event are required!");
      return;
    }
    if (isWorking) return;
    setIsWorking(true);

    try {
      console.log(`Adding event with price: ${inputEventTicketPrice} (display units)`);
      const ticketPriceInSmallestUnit = parseUnits(inputEventTicketPrice, HEDERA_DECIMALS);
      const ticketsCount = ethers.toBigInt(inputEventTicketsCount);

      console.log(`Converted ticket price to ${ticketPriceInSmallestUnit.toString()} (smallest units) for contract`);
      console.log(`Tickets count: ${ticketsCount.toString()}`);

      const tx = await contract.addEvent(
        inputEventTitle,
        inputEventDescription,
        ticketPriceInSmallestUnit, 
        ticketsCount, 
        {
          gasPrice: feeData.gasPrice,
          type: 0 
        }
      );
      console.log("Add event transaction sent! Hash:", tx.hash);
      const receipt = await tx.wait();
      console.log("Event added successfully! Receipt:", receipt);
      
      await refreshEventsData(); 
      
      setInputEventTitle("");
      setInputEventDescription("");
      setInputEventTicketPrice("");
      setInputEventTicketsCount("");
      goBackToEvents(); 
      
      const currentAddress = await signer.getAddress();
      const balance = await provider.getBalance(currentAddress);
      setLoginAddressBalance(formatUnits(balance, HEDERA_DECIMALS));
      alert("Event Added!");
    } catch (error) {
      console.error("Error adding event:", error);
      alert(`Failed to add event: ${error.message || error}`);
    } finally {
      setIsWorking(false);
    }
  };

  const endSale = async (eventId) => {
    if (!contract || !signer || !feeData || !feeData.gasPrice) {
      alert("Contract/signer not available or fee data not loaded. Cannot send transaction.");
      return;
    }
    if (typeof eventId === 'object' && eventId !== null) {
        console.error("endSale called with an object instead of an ID:", eventId);
        alert("Error: Invalid event ID passed to endSale function.");
        return;
    }

    if (isWorking) return;
    setIsWorking(true);

    try {
      console.log(`Ending sale for event ID: ${eventId}`);
      const tx = await contract.endSale(eventId, {
        gasPrice: feeData.gasPrice,
        type: 0
      });
      console.log("End sale transaction sent! Hash:", tx.hash);
      const receipt = await tx.wait();
      console.log("Sale ended! Receipt:", receipt);

      // Event parsing (LogEndSale)
      let eventIdFromLog, amountTotalFromLog;
      const eventSignature = contract.interface.getEvent("LogEndSale").topicHash;
      const log = receipt.logs.find(l => l.topics[0] === eventSignature && l.address.toLowerCase() === contract.target.toLowerCase());
      if (log) {
          const parsedLog = contract.interface.parseLog(log);
          eventIdFromLog = parsedLog.args.id;
          amountTotalFromLog = parsedLog.args.balance; // Assuming 'balance' is the name in event
          console.log(`LogEndSale event: id=${eventIdFromLog}, balance=${amountTotalFromLog}`);
      } else {
          console.warn("LogEndSale event not found in receipt. Update might be partial.");
      }

      // It's better to refresh all data from source if possible
      await refreshEventsData(); 
      // Or update local state carefully if refreshEventsData is too broad or slow
      // For immediate UI update, assuming eventIdFromLog is reliable:
      if (eventIdFromLog !== undefined) {
        setEvents(prevEvents => ({
          ...prevEvents,
          [eventIdFromLog.toString()]: {
            ...prevEvents[eventIdFromLog.toString()],
            ticketPrice: ethers.toBigInt(0),
            ticketsAvailable: ethers.toBigInt(0),
            isOpen: false,
          }
        }));
        setParticipatedEvents(prevUserEvents => {
          const updatedUserEvents = { ...prevUserEvents };
          if (updatedUserEvents[eventIdFromLog.toString()]) {
            updatedUserEvents[eventIdFromLog.toString()] = {
              ...updatedUserEvents[eventIdFromLog.toString()],
              isOpen: false,
            };
          }
          return updatedUserEvents;
        });
      }

      const currentAddress = await signer.getAddress();
      const newBalance = await provider.getBalance(currentAddress);
      setLoginAddressBalance(formatUnits(newBalance, HEDERA_DECIMALS));
      goBackToEvents();
      alert("Event sale closed!");

    } catch (error) {
      console.error("Error ending sale:", error);
      alert(`Failed to end sale: ${error.message || error}`);
    } finally {
      setIsWorking(false);
    }
  };

  const showUserEvents = () => {
    setViewMode(VIEW_MODE_EVENT_USER);
  };

  const toggleActivation = async () => {
    if (!contract || !signer || !feeData || !feeData.gasPrice) {
      alert("Contract/signer not available or fee data not loaded. Cannot toggle activation.");
      return;
    }
    if (isWorking) return;
    setIsWorking(true);

    try {
      console.log("Toggling contract activation state...");
      const tx = await contract.toggleActive({
        gasPrice: feeData.gasPrice,
        type: 0
      });
      console.log("Toggle activation transaction sent! Hash:", tx.hash);
      const receipt = await tx.wait();
      console.log("Activation state toggled! Receipt:", receipt);

      // Event parsing (LogActivationSwitched)
      let newIsStoppedState;
      const eventSignature = contract.interface.getEvent("LogActivationSwitched").topicHash;
      const log = receipt.logs.find(l => l.topics[0] === eventSignature && l.address.toLowerCase() === contract.target.toLowerCase());
      if (log) {
          const parsedLog = contract.interface.parseLog(log);
          newIsStoppedState = parsedLog.args.isStopped; // Assuming 'isStopped' is the arg name
          console.log(`LogActivationSwitched event: isStopped=${newIsStoppedState}`);
          setIsStopped(newIsStoppedState);
      } else {
          console.warn("LogActivationSwitched event not found. State may not reflect change.");
          // Optionally, try to re-fetch the state directly from contract if event is missed
          const currentStoppedState = await contract.stopped();
          setIsStopped(currentStoppedState);
      }

      const currentAddress = await signer.getAddress();
      const newBalance = await provider.getBalance(currentAddress);
      setLoginAddressBalance(formatUnits(newBalance, HEDERA_DECIMALS));
      // No navigation, just update state
      alert(`Contract activation state switched to: ${newIsStoppedState ? "STOPPED" : "ACTIVE"}`);

    } catch (error) {
      console.error("Error toggling activation:", error);
      alert(`Failed to toggle activation: ${error.message || error}`);
    } finally {
      setIsWorking(false);
    }
  };

  const showCampaigns = () => {
    setViewMode(VIEW_MODE_CAMPAIGNS_LIST);
  };

  const showCampaignInfo = (campaignId) => {
    setSelectedCampaignId(campaignId);
    setViewMode(VIEW_MODE_CAMPAIGN_INFO);
  };

  const showAddCampaignForm = () => {
    if (Object.keys(events).length === 0) {
      alert("You need to create an event first before creating a campaign!");
      return;
    }
    
    setCampaignEventId("");
    setInputCampaignBeneficiary(loginAddress);
    setViewMode(VIEW_MODE_CAMPAIGN_FORM);
  };

  const handleCampaignTitleChange = (event) => {
    setInputCampaignTitle(event.target.value);
  };

  const handleCampaignDescriptionChange = (event) => {
    setInputCampaignDescription(event.target.value);
  };

  const handleCampaignGoalChange = (event) => {
    setInputCampaignGoal(event.target.value);
  };

  const handleCampaignDurationChange = (event) => {
    setInputCampaignDuration(event.target.value);
  };

  const handleCampaignBeneficiaryChange = (event) => {
    setInputCampaignBeneficiary(event.target.value);
  };

  const handleDonationAmountChange = (event) => {
    setInputDonationAmount(event.target.value);
  };

  const handleCampaignEventChange = (event) => {
    setCampaignEventId(event.target.value);
  };

  const createCampaign = async (event) => {
    event.preventDefault();
    if (!contract || !signer || !feeData || !feeData.gasPrice) {
      alert("Contract/signer not available or fee data not loaded. Cannot create campaign.");
      return;
    }

    if (!campaignEventId) {
      alert("Please select an event for this campaign");
      return;
    }
    const selectedEventForCampaign = events[campaignEventId];
    if (!selectedEventForCampaign || !selectedEventForCampaign.isOpen) {
      alert("Please select a valid and open event for this campaign");
      return;
    }

    if (
      inputCampaignTitle === "" ||
      inputCampaignDescription === "" ||
      inputCampaignGoal === "" ||
      inputCampaignDuration === "" ||
      inputCampaignBeneficiary === ""
    ) {
      alert("Please provide all campaign details!");
      return;
    }
    if (Number(inputCampaignGoal) <= 0) {
      alert("Campaign goal must be greater than 0 (display units).");
      return;
    }
    const campaignDurationInSeconds = Number(inputCampaignDuration) * 24 * 60 * 60; 
    if (campaignDurationInSeconds <= 0) {
      alert("Campaign duration must be greater than 0 days.");
      return;
    }
    if (!ethers.isAddress(inputCampaignBeneficiary)) {
      alert("Invalid beneficiary address.");
      return;
    }
    if (isWorking) return;
    setIsWorking(true);

    const goalInSmallestUnit = parseUnits(inputCampaignGoal, HEDERA_DECIMALS);

    try {
      console.log("Creating campaign with goal:", goalInSmallestUnit.toString(), "(smallest units)");
      const tx = await contract.createCampaign(
        campaignEventId, 
        inputCampaignTitle,
        inputCampaignDescription,
        goalInSmallestUnit, 
        ethers.toBigInt(campaignDurationInSeconds), 
        inputCampaignBeneficiary,
        {
          gasPrice: feeData.gasPrice,
          type: 0
        }
      );
      console.log("Create campaign transaction sent! Hash:", tx.hash);
      const receipt = await tx.wait();
      console.log("Campaign created! Receipt:", receipt);

      let newCampaignIdFromLog;
      const eventSignature = contract.interface.getEvent("LogCampaignCreated").topicHash;
      const log = receipt.logs.find(l => l.topics[0] === eventSignature && l.address.toLowerCase() === contract.target.toLowerCase());
      if (log) {
          const parsedLog = contract.interface.parseLog(log);
          newCampaignIdFromLog = parsedLog.args.campaignId; 
          console.log(`LogCampaignCreated event: campaignId=${newCampaignIdFromLog}`);
      } else {
          console.error("LogCampaignCreated event not found. Cannot update UI for new campaign properly.");
          alert("Campaign created, but could not verify ID from receipt. Please refresh manually if it doesn't appear.");
      }

      if (newCampaignIdFromLog !== undefined) {
        const campaignDetails = await contract.getCampaignDetails(newCampaignIdFromLog);
        const now = Math.floor(Date.now() / 1000);
        const deadlineTimestamp = Number(campaignDetails[4]);
        const remainingTime = Math.max(0, deadlineTimestamp - now);
        const remainingDays = Math.ceil(remainingTime / (24 * 60 * 60));

        setCampaigns(prevCampaigns => ({
          ...prevCampaigns,
          [newCampaignIdFromLog.toString()]: {
            title: campaignDetails[0],
            description: campaignDetails[1],
            goal: formatUnits(campaignDetails[2], HEDERA_DECIMALS),
            amountRaised: formatUnits(campaignDetails[3], HEDERA_DECIMALS),
            deadline: deadlineTimestamp, 
            beneficiary: campaignDetails[5],
            isActive: campaignDetails[6],
            isClaimed: campaignDetails[7],
            progress: 0, 
            remainingDays: remainingDays,
            userDonation: formatUnits(ethers.toBigInt(0), HEDERA_DECIMALS) 
          }
        }));
        alert("Campaign created successfully!");
      }
      
      setInputCampaignTitle("");
      setInputCampaignDescription("");
      setInputCampaignGoal("");
      setInputCampaignDuration("");
      setInputCampaignBeneficiary("");
      setCampaignEventId("");
      setViewMode(VIEW_MODE_CAMPAIGNS_LIST);

    } catch (error) {
      console.error("Error creating campaign:", error);
      let errorMessage = "Failed to create campaign.";
      if (error.message) {
        errorMessage += " Error: " + error.message.split('\n')[0];
      }
      alert(errorMessage);
    } finally {
      setIsWorking(false);
    }
  };

  const donate = async (event) => {
    event.preventDefault();
    if (!contract || !signer || !feeData || !feeData.gasPrice || !selectedCampaignId) {
      alert("Cannot donate. Ensure connection, fee data, and selected campaign are available.");
      return;
    }

    const donationAmount = inputDonationAmount.trim();
    if (donationAmount === "" || Number(donationAmount) <= 0) {
      alert("Please enter a valid donation amount greater than 0 (display units).");
      return;
    }
    if (isWorking) return;
    setIsWorking(true);

    const donationInSmallestUnits = parseUnits(donationAmount, HEDERA_DECIMALS);
    const valueForTx = ethers.parseUnits(formatUnits(donationInSmallestUnits, HEDERA_DECIMALS), EVM_STANDARD_DECIMALS);

    try {
      console.log(`Donating to campaign ID ${selectedCampaignId} with value ${valueForTx.toString()} (18-decimal format for RPC)`);
      const tx = await contract.donate(selectedCampaignId, {
        value: valueForTx, 
        gasPrice: feeData.gasPrice,
        type: 0
      });
      console.log("Donation transaction sent! Hash:", tx.hash);
      const receipt = await tx.wait();
      console.log("Donation successful! Receipt:", receipt);

      const campaignDetails = await contract.getCampaignDetails(selectedCampaignId);
      const progress = await contract.getCampaignProgress(selectedCampaignId);
      const userDonation = await contract.getDonationAmount(selectedCampaignId, loginAddress); 
      
      setCampaigns(prevCampaigns => ({
        ...prevCampaigns,
        [selectedCampaignId.toString()]: {
          ...prevCampaigns[selectedCampaignId.toString()],
          amountRaised: formatUnits(campaignDetails[3], HEDERA_DECIMALS),
          progress: Number(progress),
          userDonation: formatUnits(userDonation, HEDERA_DECIMALS)
        }
      }));

      setInputDonationAmount(""); 
      
      const currentAddress = await signer.getAddress();
      const newBalance = await provider.getBalance(currentAddress);
      setLoginAddressBalance(formatUnits(newBalance, HEDERA_DECIMALS));
      
      alert("Donation successful!");

    } catch (error) {
      console.error("Error making donation:", error);
      alert(`Failed to donate: ${error.message || error}`);
    } finally {
      setIsWorking(false);
    }
  };

  const claimFunds = async (campaignId) => {
    if (!contract || !signer || !feeData || !feeData.gasPrice || !campaignId) {
      alert("Cannot claim funds. Ensure connection, fee data, and campaign ID are available.");
      return;
    }
    if (isWorking) return;
    setIsWorking(true);

    try {
      console.log(`Claiming funds for campaign ID: ${campaignId}`);
      const tx = await contract.claimFunds(campaignId, {
        gasPrice: feeData.gasPrice,
        type: 0
      });
      console.log("Claim funds transaction sent! Hash:", tx.hash);
      const receipt = await tx.wait();
      console.log("Funds claimed! Receipt:", receipt);

      const campaignDetails = await contract.getCampaignDetails(campaignId);
      
      setCampaigns(prevCampaigns => ({
        ...prevCampaigns,
        [campaignId.toString()]: {
          ...prevCampaigns[campaignId.toString()],
          isClaimed: campaignDetails[7], 
          isActive: campaignDetails[6],  
          amountRaised: formatUnits(campaignDetails[3], HEDERA_DECIMALS) 
        }
      }));
      
      const currentAddress = await signer.getAddress();
      const newBalance = await provider.getBalance(currentAddress);
      setLoginAddressBalance(formatUnits(newBalance, HEDERA_DECIMALS));
      
      alert("Funds claimed successfully!");

    } catch (error) {
      console.error("Error claiming funds:", error);
      alert(`Failed to claim funds: ${error.message || error}`);
    } finally {
      setIsWorking(false);
    }
  };

  const requestRefund = async (campaignId) => {
    if (!contract || !signer || !feeData || !feeData.gasPrice || !campaignId) {
      alert("Cannot request refund. Ensure connection, fee data, and campaign ID are available.");
      return;
    }
    if (isWorking) return;
    setIsWorking(true);

    try {
      console.log(`Requesting refund for campaign ID: ${campaignId}`);
      const tx = await contract.requestRefund(campaignId, {
        gasPrice: feeData.gasPrice,
        type: 0
      });
      console.log("Request refund transaction sent! Hash:", tx.hash);
      const receipt = await tx.wait();
      console.log("Refund processed! Receipt:", receipt);

      const userDonation = await contract.getDonationAmount(campaignId, loginAddress); 
      
      setCampaigns(prevCampaigns => ({
        ...prevCampaigns,
        [campaignId.toString()]: {
          ...prevCampaigns[campaignId.toString()],
          userDonation: formatUnits(userDonation, HEDERA_DECIMALS),
        }
      }));
      
      const currentAddress = await signer.getAddress();
      const newBalance = await provider.getBalance(currentAddress);
      setLoginAddressBalance(formatUnits(newBalance, HEDERA_DECIMALS));
      
      alert("Refund processed successfully!");

    } catch (error) {
      console.error("Error requesting refund:", error);
      alert(`Failed to process refund: ${error.message || error}`);
    } finally {
      setIsWorking(false);
    }
  };

  const endCampaign = async (campaignId) => {
    if (!contract || !signer || !feeData || !feeData.gasPrice || !campaignId) {
      alert("Cannot end campaign. Ensure connection, fee data, and campaign ID are available.");
      return;
    }
    if (isWorking) return;
    setIsWorking(true);

    try {
      console.log(`Ending campaign ID: ${campaignId}`);
      const tx = await contract.endCampaign(campaignId, {
        gasPrice: feeData.gasPrice,
        type: 0
      });
      console.log("End campaign transaction sent! Hash:", tx.hash);
      const receipt = await tx.wait();
      console.log("Campaign ended! Receipt:", receipt);

      // Event parsing (e.g., LogCampaignEnded)
      // ...

      // Refresh campaign details for the ended campaign
      const campaignDetails = await contract.getCampaignDetails(campaignId);
      
      setCampaigns(prevCampaigns => ({
        ...prevCampaigns,
        [campaignId.toString()]: {
          ...prevCampaigns[campaignId.toString()],
          isActive: campaignDetails[6], // Assuming index 6 is isActive
          // Potentially update other fields like amountRaised if they finalize here
        }
      }));
      
      // Balance update for owner/beneficiary might not be direct from this tx,
      // but from a separate claimFunds if not automatically transferred.
      // For simplicity, not updating balance here unless endCampaign also transfers funds.

      alert("Campaign ended successfully!");

    } catch (error) {
      console.error("Error ending campaign:", error);
      alert(`Failed to end campaign: ${error.message || error}`);
    } finally {
      setIsWorking(false);
    }
  };

  const refreshEventsData = async () => {
    try {
      console.log("Refreshing event data...");
      const eventsData = await contract.getEventsData();
      const eventIds = eventsData[FIELD_ID];
      const titles = getDataFromBuffer(eventsData[FIELD_TITLE]);
      const descriptions = getDataFromBuffer(eventsData[FIELD_DESCRIPTION]);
      const ticketsAvailabilities = eventsData[FIELD_TICKETS_AVAILABLE];
      const ticketsPrices = eventsData[FIELD_TICKET_PRICE];
      const areOpen = eventsData[FIELD_IS_OPEN];

      let updatedEvents = {};
      for (let i = 0; i < eventIds.length; i++) {
        const priceInTinybars = Number(ticketsPrices[i]);
        console.log(`Event ${eventIds[i]} price in tinybars: ${priceInTinybars}`);
        console.log(`Event ${eventIds[i]} price in HBAR: ${formatUnits(priceInTinybars, HEDERA_DECIMALS)}`);
        
        updatedEvents[eventIds[i].toString()] = {
          title: titles[i],
          description: descriptions[i],
          ticketsAvailable: areOpen[i] ? ticketsAvailabilities[i] : ethers.toBigInt(0),
          ticketPrice: ethers.toBigInt(priceInTinybars),
          isOpen: areOpen[i],
        };
      }
      
      setEvents(updatedEvents);
      console.log("Events refreshed:", updatedEvents);
      return updatedEvents;
    } catch (error) {
      console.error("Error refreshing events:", error);
      return null;
    }
  };

  if (!provider) {
    return <div>Loading Web3, accounts, and contract...</div>;
  }

  let renderComponent;
  if (viewMode === VIEW_MODE_EVENTS_LIST) {
    renderComponent = (
      <Events
        eventsList={events}
        isLoginAddressOwner={owner === loginAddress}
        showEventInfo={showEventInfo}
        showAddEventForm={showAddEventForm}
        showUserEvents={showUserEvents}
      />
    );
  } else if (viewMode === VIEW_MODE_EVENT_INFO) {
    renderComponent = (
      <EventInfo
        selectedEventId={selectedEventId}
        event={events[selectedEventId]}
        isLoginAddressOwner={owner === loginAddress}
        isStopped={isStopped}
        handleNoOfTicketsChange={handleNoOfTicketsChange}
        buyTickets={buyTickets}
        endSale={endSale}
        goBackToEvents={goBackToEvents}
      />
    );
  } else if (viewMode === VIEW_MODE_EVENT_FORM) {
    renderComponent = (
      <EventForm
        inputEventTitle={inputEventTitle}
        inputEventTicketsCount={inputEventTicketsCount}
        inputEventTicketPrice={inputEventTicketPrice}
        inputEventDescription={inputEventDescription}
        isStopped={isStopped}
        handleEventTitleChange={handleEventTitleChange}
        handleEventTicketsCountChange={handleEventTicketsCountChange}
        handleEventTicketPriceChange={handleEventTicketPriceChange}
        handleEventDescriptionChange={handleEventDescriptionChange}
        addEvent={addEvent}
        goBackToEvents={goBackToEvents}
        isWorking={isWorking}
      />
    );
  } else if (viewMode === VIEW_MODE_EVENT_USER) {
    renderComponent = (
      <UserEvents
        participatedEvents={participatedEvents}
        goBackToEvents={goBackToEvents}
      />
    );
  } else if (viewMode === VIEW_MODE_CAMPAIGNS_LIST) {
    renderComponent = (
      <Campaigns
        campaigns={campaigns}
        showCampaignInfo={showCampaignInfo}
        isOwner={owner === loginAddress}
        showAddCampaignForm={showAddCampaignForm}
      />
    );
  } else if (viewMode === VIEW_MODE_CAMPAIGN_INFO) {
    renderComponent = (
      <CampaignInfo
        campaign={campaigns[selectedCampaignId]}
        isOwner={owner === loginAddress}
        isBeneficiary={loginAddress === campaigns[selectedCampaignId]?.beneficiary}
        campaignId={selectedCampaignId}
        inputDonationAmount={inputDonationAmount}
        handleDonationAmountChange={handleDonationAmountChange}
        donate={donate}
        claimFunds={claimFunds}
        requestRefund={requestRefund}
        endCampaign={endCampaign}
        userDonation={parseFloat(campaigns[selectedCampaignId]?.userDonation || 0)}
        goalReached={parseInt(campaigns[selectedCampaignId]?.progress || 0) >= 100}
        goBack={showCampaigns}
      />
    );
  } else if (viewMode === VIEW_MODE_CAMPAIGN_FORM) {
    renderComponent = (
      <CampaignForm
        inputCampaignTitle={inputCampaignTitle}
        inputCampaignDescription={inputCampaignDescription}
        inputCampaignGoal={inputCampaignGoal}
        inputCampaignDuration={inputCampaignDuration}
        inputCampaignBeneficiary={inputCampaignBeneficiary}
        handleCampaignTitleChange={handleCampaignTitleChange}
        handleCampaignDescriptionChange={handleCampaignDescriptionChange}
        handleCampaignGoalChange={handleCampaignGoalChange}
        handleCampaignDurationChange={handleCampaignDurationChange}
        handleCampaignBeneficiaryChange={handleCampaignBeneficiaryChange}
        handleCampaignEventChange={handleCampaignEventChange}
        createCampaign={createCampaign}
        goBack={showCampaigns}
        selectedEvent={events[campaignEventId]}
        campaignEventId={campaignEventId}
        events={events}
      />
    );
  }

  return (
    <div className="wrapper">
      <div id="appTitle">Event Management</div>
      <div className="container">
        <div id="loginAddressInfo">
          <div id="userLoginAddress">
            <span id="loginAddressLabel">
              {owner === loginAddress ? "Owner " : "User "}
            </span>
            {loginAddress}
          </div>

          {owner === loginAddress ? (
            <button
              id="toggleActivationBtn"
              onClick={toggleActivation}
              style={isStopped ? styleActivate : styleDeactivate}
            >
              {isStopped ? "ACTIVATE" : "DEACTIVATE"}
            </button>
          ) : (
            ""
          )}
        </div>
        <div id="loginAddressBalance">
          Balance:&nbsp; {loginAddressBalance} smallest unit
        </div>
        <div className="navButtons">
          <button
            onClick={goBackToEvents}
            disabled={viewMode === VIEW_MODE_EVENTS_LIST}
          >
            Events
          </button>
          <button
            onClick={showUserEvents}
            disabled={viewMode === VIEW_MODE_EVENT_USER}
          >
            Your Events
          </button>
          <button 
            onClick={showCampaigns}
            disabled={viewMode === VIEW_MODE_CAMPAIGNS_LIST}
          >
            Fundraising
          </button>
        </div>
        {renderComponent}
      </div>
    </div>
  );
};

export default App;