let jwt = require('jsonwebtoken')
let userController = require("../controllers/users");
module.exports = {
    checkLogin: function (req, res, next) {
        try {
            let token;
            if (req.cookies.token) {
                token = req.cookies.token
            }
            else {
                let authorizationToken = req.headers.authorization;
                if (!authorizationToken || !authorizationToken.startsWith("Bearer")) {
                    res.status(403).send({
                        message: "You are not logged in."
                    });
                    return;
                }
                token = authorizationToken.split(' ')[1];
            }
            let result = jwt.verify(token, 'HUTECH');
            if (result.exp > Date.now()) {
                req.userId = result.id;
                next();
            } else {
                res.status(403).send({
                    message: "Session expired. Please log in again."
                });
            }
        } catch (error) {
            res.status(403).send({
                message: "Invalid token. Please log in."
            });
        }
    },

    checkRole: function (...requiredRoles) {
        return async function (req, res, next) {
            try {
                let userId = req.userId;
                let getUser = await userController.FindByID(userId);
                let roleName = getUser.role.name;

                if (requiredRoles.includes(roleName)) {
                    next();
                } else {
                    res.status(403).send({
                        message: "You do not have the required permissions."
                    });
                }
            } catch (error) {
                res.status(500).send({
                    message: "Error checking roles."
                });
            }
        };
    }
};