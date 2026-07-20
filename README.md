
# Team Project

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
