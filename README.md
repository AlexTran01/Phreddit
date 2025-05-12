[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/2tEDYwzN)
# Term Project

Add design docs in *images/*

## Instructions to setup and run project

1. Clone repo

bash
git clone https://github.com/ckane-sbu-s25-cse316/project-s25-ethan-alex-final-destination.git
cd project-s25-ethan-alex-final-destination

Setup & Run

2. Server
cd server 
npm install
npm install dotenv
    
    2.1 Create a .env file in server/:
    PORT=4000
    MONGODB_URI=mongodb://127.0.0.1:27017/phreddit
    JWT_SECRET=<YOUR_GENERATED_SECRET>
    2.2 Generate a secure JWT_SECRET:
    node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
    2.3 (Re)initialize your database (only once)
    node init.js mongodb://127.0.0.1:27017/phreddit
    Start the server
    nodemon server.js

3. Client
cd ../client
npm install
npm install react-router-dom react-toastify
npm start

+App will open at http://localhost:3000

## Team Member 1 Contribution
Alex Tran 
+Implemented use-cases: 1, 2, 3, 8, 9, 10, 15, 18, 19
+Designed UML diagrams, data models

## Team Member 2 Contribution
<Team Member 2 Name>
Minh Tri Do 
+Implemented use-cases: 4, 5, 6, 7, 11, 12, 13, 14, 17
+Coding and checking Exception Case