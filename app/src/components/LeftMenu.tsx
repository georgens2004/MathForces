import * as React from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import User from "../models/user"
import Rating from "../models/rating"

export default function LeftMenu() {

    const [topUsers, setTopUsers] = useState<User[]>([]);

    useEffect(() => {
        const fetchMostRatedUsers = async () => {
            const topUsers = await User.getMostRatedUsers();
            setTopUsers(topUsers);
        };
        fetchMostRatedUsers();
    }, []);

    return (
    <div className="left-menu-outer">
        <div className="left-menu">
            <Link to={"/contests"} className="left-menu-btn">Contests</Link>
            <Link to={"/problems"} className="left-menu-btn">Problems</Link>
            <Link to={"/leaderboard"} className="left-menu-btn">Leaderboard</Link>
            <div className="left-menu-leaderboard">
                <h2>Most Rated Users</h2>
                <table>
                    <thead>
                    <tr>
                        <th>Pos</th>
                        <th>Username</th>
                        <th>Rating</th>
                    </tr>
                    </thead>
                    <tbody>
                    {topUsers.map((user, index) => (
                        <tr key={user.id}>
                        <td>{index + 1}</td>
                        <td>{user.username}</td>
                        <td style={{ color: Rating.getRank(user.rating).color }}>
                            {user.rating} 
                            <img src={Rating.getRank(user.rating).src}/>
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    )
};
