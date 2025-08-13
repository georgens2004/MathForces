import * as React from "react";
import { useState, useEffect } from "react"
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';

import { RootState } from '../redux/store';
import { logOut } from "../redux/user"
import axiosInstance from "../models/axiosConfig";

import User from "../models/user"

export default function Navbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const authedUser = useSelector((state: RootState) => state.user.authedUser);
    const [user, setUser] = useState<User>(null);

    useEffect(() => {
        const loadUser = async () => {
            setUser(await User.loadUser(authedUser));
        }
        loadUser();
    }, [authedUser]);

    const handleLogOut = async (e) => {
        e.preventDefault()
        const resp = await axiosInstance.post(`/api/user/logout`);
        if (resp.status != 200) {
            alert("Failed to log out");
            console.error(resp);
            return;
        }
        dispatch(logOut());
        setUser(null);
        navigate("/");
    }

    return (
        <div className="navbar">
            <Link to="/help" className="nav-item-left">Help</Link>
            {user ? 
            <div>
            <Link to="/" className="nav-item-right" onClick={handleLogOut}>Log out</Link>
            <Link to="/" className="nav-item-right">{user.username}</Link>
            </div>
            : 
            <div>
            <Link to="/login" className="nav-item-right">Log in</Link>
            <Link to="/signup" className="nav-item-right">Sign Up</Link>
            </div>}
        </div>
    )
};
