import * as React from 'react';
import { useState, useEffect } from 'react'
import { useNavigate } from "react-router-dom";
import { Navigate } from 'react-router-dom';

import { RootState } from '../../redux/store';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { logIn } from '../../redux/user';

import User from "../../models/user"
import Popup from "../general/Popup"

export default function SignUp(): React.JSX.Element {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const authedUser = useAppSelector((state: RootState) => state.user.authedUser);

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [passwordAgain, setPasswordAgain] = useState('');
    const [error, setError] = useState('');

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (password != passwordAgain) {
                setError('Passwords differ')
                return
            }
            const {user, err} = await User.registerAccount(username, password);
            if (err) {
                setError(err);
                return;
            }
            dispatch(logIn(user));
            navigate("/");
        } catch (error) {
            console.error(error);
            setError('An unexpected error occurred. Please try again.');
        }
    };

    if (authedUser) {
        return <Navigate to="/" />;
    }

    return (
    <form onSubmit={handleRegister}>
        <h1>Sign Up</h1>
        <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
        />
        <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
        />
        <input
            type="password"
            placeholder="Password again"
            value={passwordAgain}
            onChange={(e) => setPasswordAgain(e.target.value)}
            required
        />
        <button type="submit">Sign Up</button>
        <Popup text={error} />
    </form>
    );
};
