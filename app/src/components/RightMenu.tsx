import * as React from "react";
import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom'

import { RootState } from '../redux/store';
import { useAppSelector } from '../redux/hooks';

import Rating from "../models/rating"
import User from "../models/user"

import logoPng from "../media/logo.png"

export default function RightMenu() {
    const authedUser = useAppSelector((state: RootState) => state.user.authedUser);
    const [user, setUser] = useState<User>(null);

    useEffect(() => {
        const loadUser = async () => {
            setUser(await User.loadUser(authedUser));
        }
        loadUser();
    }, [authedUser]);

    return (
    <div className="right-menu-outer">
        <div className="right-menu">
            {user ? 
            <div className="right-menu-profile">
                <img className="right-menu-profile-picture" src={logoPng} alt="Profile" />
                <h2 className="right-menu-profile-username">{user.username}</h2>
                <div className="right-menu-profile-rating-outer">
                    <img className="right-menu-profile-badge" src={Rating.getRank(user.rating).src} alt="Badge" />
                    <p className="right-menu-profile-rating" style={{ color: Rating.getRank(user.rating).color }}>{user.rating} | {Rating.getRank(user.rating).name}</p>
                </div>
            </div>
            :
            <div className="right-menu-greeting">
                <Link to="/signup">Join us today</Link>
                <p>Solve problems, compete in contests and learn more</p>
                {Rating.rankBadges.map((badge) => (
                    <img key={badge.name} className="right-menu-greeting-badge" src={badge.src} alt={badge.name}/>
                ))}
            </div>
            }
        </div>
    </div>
    );
};
