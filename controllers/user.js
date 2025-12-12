/*****************
USER CONTROLLER
******************/
const bcrypt = require("bcrypt");

const User = require("../models/User");

const auth = require("../auth");

const { errorHandler } = require("../auth.js");

module.exports.registerUser = (req, res) => {

	const {email, username, password} = req.body;

	if(!email.includes('@')){
		return res.status(400).send({ error: "Email invalid" });
	} else if (password < 8) {
		return res.status(400).send({ error: "Password must be atleast 8 characters" });
	} else { 
		let newUser = new User({
			email: email,
			username: username,
			password: bcrypt.hashSync(password, 10)
		})

		return newUser.save()
		.then((result) => res.status(201).send({
            message: "Registered Successfully"
        }))
		.catch(error => errorHandler(error, req, res))
	}
}

module.exports.loginUser = (req, res) => {

	const {email, password} = req.body;

	if(email.includes("@")) {
		return User.findOne({email: email})
		.then(result => {
			if(result == null) {
				return res.status(404).send({ error: "No Email Found" });
			} else {
				const isPasswordCorrect = bcrypt.compareSync(password, result.password);

				if(isPasswordCorrect) {
					return res.status(200).send({ 
                        access : auth.createAccessToken(result)
                        })
				} else {
					return res.status(401).send({ error: "Email and password do not match" });
				}
			}
		})
		.catch(error => errorHandler(error, req, res));
	} else {
		return res.status(400).send({ error: "Invalid Email" });
	}
}

module.exports.getProfile = (req, res) => {
    return User.findById(req.user.id).select("-password")
    .then(user => {
        if(!user){
            return res.status(404).send({ error: "User not found" })
        } else {
            return res.status(200).send({ user: user });
        }  
    })
    .catch(error => errorHandler(error, req, res));
};

module.exports.getAllUsers = (req, res) => {
    return User.find({}).select("-password")
    .then(users => {
        if(!users){
            return res.status(404).send({ error: "User not found" })
        } else {
            return res.status(200).send({ users: users });
        }  
    })
    .catch(error => errorHandler(error, req, res));
};