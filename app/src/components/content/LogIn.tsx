import * as React from 'react';
import { useState, useEffect } from 'react'
import { useNavigate } from "react-router-dom";
import { Navigate } from 'react-router-dom';

import { RootState } from '../../redux/store';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { logIn } from '../../redux/user';

import User from "../../models/user"
import Popup from "../general/Popup"

export default function Login(): React.JSX.Element {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const authedUser = useAppSelector((state: RootState) => state.user.authedUser);

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        const {user, err} = await User.logIn(username, password);
        if (err) {
            setError('Invalid username or password');
        } else {
            dispatch(logIn(user));
            navigate("/");
        }
    };

    if (authedUser) {
        return <Navigate to="/" />;
    }

    return (
    <div className="log-in">
        <form onSubmit={handleLogin}>
            <h1>Log In</h1>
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
            <button type="submit">Log In</button>
        </form>
        <Popup text={error} />
    </div>
    );
};
