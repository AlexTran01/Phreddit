[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/2tEDYwzN)
# Term Project

Add design docs in *images/*

<div style="display:flex; gap:1rem; flex-wrap:wrap; justify-content:center;">
  <img
    src="images/Class.png"
    alt="Class diagram"
    style="width:330px; height:auto;"
  />
  <img
    src="images/sequenceDiagram.png"
    alt="sequence Diagram"
    style="width:330px; height:auto;"
  />
  <img
    src="images/stateDiagram.png"
    alt="State diagram"
    style="width:330px; height:auto;"
  />
</div>

## Instructions to setup and run project

### Clone Repository

```bash
git clone https://github.com/ckane-sbu-s25-cse316/project-s25-ethan-alex-final-destination.git
cd project-s25-ethan-alex-final-destination
```

### Setup & Run

### Server
```bash
cd server
``` 
```bash
npm install
```
```bash
npm install dotenv
```
    
### Create a .env file in server/:
```    
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/phreddit
JWT_SECRET=<YOUR_GENERATED_SECRET>
```

5. Start the server:
```bash
nodemon server.js
```

### Client
```bash
cd ../client
```
```bash
npm install
```
```bash
npm install react-router-dom react-toastify
```
```bash
npm start
```

### Initializaiton Database
Initialize data by running:
```bash
node init.js mongodb://127.0.0.1:27017/phreddit
```

+App will open at http://localhost:3000

## Team Member 1 Contribution
Alex Tran 
+Implemented use-cases: 1, 2, 3, 8, 9, 10, 15, 18, 19
+Designed UML diagrams, data models

## Team Member 2 Contribution
Minh Tri Do 
+Implemented use-cases: 4, 5, 6, 7, 11, 12, 13, 14, 17
+Coding and checking Exception Case