const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session')
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();

app.use(express.json());

app.use("/customer", session({ secret: "fingerprint_customer", resave: true, saveUninitialized: true }))

app.use("/customer/auth/*", function auth(req, res, next) {
    // Check if the user has a session with an access token
    if (req.session && req.session.authorization && req.session.authorization.accessToken) {
        // Optional: You can also verify the JWT token if needed
        const token = req.session.authorization.accessToken;
        jwt.verify(token, "your_jwt_secret_key", (err, decoded) => {
            if (err) {
                return res.status(401).json({ message: "Invalid token, access denied" });
            } else {
                // Token is valid, proceed to the next middleware/route
                req.user = decoded; // store decoded info for later use
                next();
            }
        });
    } else {
        // No valid session/token found
        return res.status(401).json({ message: "Unauthorized access, please login" });
    }
});


const PORT = 5000;

app.use("/customer", customer_routes);
app.use("/", genl_routes);

app.listen(PORT, () => console.log("Server is running"));