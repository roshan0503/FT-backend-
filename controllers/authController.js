import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

// Register new user (max 5 users)
export const signup = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
        res.status(400);
        throw new Error('User already exists');
    }

    const userCount = await User.countDocuments();
    if (userCount >= 5) {
        res.status(403);
        throw new Error('Maximum number of founders (5) reached. Signup disabled.');
    }

    const user = await User.create({ name, email, password });

    if (user) {
        generateToken(res, user.id);
        res.status(201).json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        });
    } else {
        res.status(400);
        throw new Error('Invalid user data');
    }
});

// Login user
export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        generateToken(res, user.id);
        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        });
    } else {
        res.status(401);
        throw new Error('Invalid email or password');
    }
});

// Get current user
export const getMe = asyncHandler(async (req, res) => {
    res.json(req.user);
});

// Logout user
export const logout = asyncHandler(async (req, res) => {
    res.cookie('jwt', '', {
        httpOnly: true,
        expires: new Date(0)
    });
    res.json({ message: 'Logged out successfully' });
});
