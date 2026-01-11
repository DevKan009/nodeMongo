import { randomBytes, createHmac } from 'node:crypto';
import express from 'express';
import { User } from '../models/user.model.js';
import jwt from 'jsonwebtoken';
import { ensureAuthenticated } from '../middlewares/auth.middleware.js';

const Router = express.Router();

Router.patch('/', ensureAuthenticated, async (req, res) => {
    const { name } = req.body;
    const id = req.user.id;
    await User.findByIdAndUpdate(id, {
        name,
    })
    return res.status(204);
})

Router.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({
        email,
    });

    if (existingUser) {
        return res
            .status(401)
            .json({ error: ` User with email ${email} already exists!` });
    };

    const salt = randomBytes(256).toString('hex');
    const hashedPassword = createHmac('sha256', salt).update(password).digest('hex');

    const user = await User.insertOne({
        name,
        email,
        password: hashedPassword,
        salt
    });
    return res.status(201).json({
        status: "success",
        user: user._id
    });

})

Router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email) {
        res.status(401).json({ error: "Email is required" });
    };
    if (!password) {
        res.status(401).json({ error: "password is required" });
    };
    const existingUser = await User.findOne({
        email,
    });

    if (!existingUser) {
        return res.status(404).json({ error: "User with email does not exist" });
    };

    const data = createHmac('sha256', existingUser.salt).update(password).digest('hex');
    if (data !== existingUser.password) {
        return res.status(401).json({ error: 'Incorrect Password' });
    };

    const payload = {
        id: existingUser._id,
        name: existingUser.name,
        email: existingUser.email,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET);

    return res.status(200)
        .json({
            status: "success",
            token
        });
})

export default Router;