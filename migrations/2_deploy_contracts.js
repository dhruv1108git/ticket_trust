var EventFundraising = artifacts.require("./EventFundraising.sol");

module.exports = function(deployer) {
  deployer.deploy(EventFundraising);
};
