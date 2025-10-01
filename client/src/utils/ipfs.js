// // filepath: d:\Semester 8\CS6858_Distributed Trust\Term Project\Project1\event_management_dapp\client_interface\src\utils\ipfs.js
// import { create } from "ipfs-http-client";

// // Connect to your local IPFS node running via IPFS Desktop
// // const ipfs = create({ url: 'https://ipfs.infura.io:5001/api/v0' });
// const ipfs = create({ url: "http://127.0.0.1:5001" });

// export default ipfs;

// import { create } from "ipfs-http-client";
// import { Buffer } from "buffer";

// Use environment variables or replace these values with your Filebase credentials
// const projectId = process.env.REACT_APP_FILEBASE_PROJECT_ID || "your_project_id";
// const projectSecret = process.env.REACT_APP_FILEBASE_PROJECT_SECRET || "your_project_secret";

// const auth =
//   "Basic " + Buffer.from(projectId + ":" + projectSecret).toString("base64");

// const ipfs = create({
//   url: "https://ipfs.filebase.io", // Filebase endpoint
//   headers: {
//     authorization: auth,
//   },
// });

// export default ipfs;

import { create } from "ipfs-http-client";
import { Buffer } from "buffer";

const projectId = process.env.REACT_APP_FILEBASE_PROJECT_ID || "your_project_id";
const projectSecret = process.env.REACT_APP_FILEBASE_PROJECT_SECRET || "your_project_secret";

const auth = "Basic " + Buffer.from(projectId + ":" + projectSecret).toString("base64");

const ipfs = create({
    url: 'https://api.filebase.io/v1/ipfs', // Updated to use the new pinning service URL
    headers: {
        authorization: auth,
    },
});

export default ipfs;
