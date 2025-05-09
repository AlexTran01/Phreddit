const jwt = require("jsonwebtoken");

function authenticateJWT() {
  const verify = function (req, res, next) {
    console.log("authenticateJWT is called");
    console.log("req.cookies",req.cookies)
    const token = req.cookies.token;
    console.log("token",token);

    if (!token) {
      console.log("no token")
      return res.status(403).json({ message: "Token is required" });
    }

    try {
      console.log("valid token")
      const verified = jwt.verify(token, process.env.JWT_SECRET);
      req.userId = verified.userId; // Store user info in request
      next(); // Proceed to the next middleware or controller

    } catch (err) {
      console.log("invalid token")
      return res.status(401).json({ message: "Invalid or expired token" });
    }
  };

  return verify; // Return the middleware function
}

const auth = authenticateJWT();
module.exports = auth;



// const jwt = require('jsonwebtoken');

// function authenticateJWT(req, res, next) {
//   const authHeader = req.headers.authorization;
//   if (!authHeader) {
//     return res.status(401).json({ error: 'No token provided' });
//   }

//   const parts = authHeader.split(' ');
//   if (parts.length !== 2) {
//     return res.status(401).json({ error: 'Malformed authorization header' });
//   }

//   const [scheme, token] = parts;
//   if (!/^Bearer$/i.test(scheme)) {
//     return res.status(401).json({ error: 'Malformed authorization header' });
//   }

//   try {
//     const payload = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = payload;
//     next();
//   } catch (err) {
//     return res.status(403).json({ error: 'Invalid or expired token' });
//   }
// }

// module.exports = authenticateJWT;

// const jwt = require('jsonwebtoken');

// function authenticateJWT(req, res, next) {
//   const token = req.cookies.token;

//   if (!token) {
//     return res.status(401).json({ error: 'No token provided' });
//   }

//   try {
//     const payload = jwt.verify(token, process.env.JWT_SECRET);
//     console.log("JWT payload:", payload)
//     req.user = payload;
//     next();
//   } catch (err) {
//     return res.status(403).json({ error: 'Invalid or expired token' });
//   }
// }

// module.exports = authenticateJWT;