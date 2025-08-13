import * as React from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import User, { LEADERBOARD_PER_PAGE } from "../../models/user"
import Rating from "../../models/rating"

export default function Leaderboard() {
    const { page } = useParams();
    const pageNum = (page ? parseInt(page) : 1);
    const [topUsers, setTopUsers] = useState<User[]>([]);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchMostRatedUsers = async () => {
            const topUsers = await User.getLeaderboard(pageNum);
            setTopUsers(topUsers);
        };
        fetchMostRatedUsers();
    }, [pageNum]);

    const goToNextPage = () => {
        navigate(`/leaderboard/${pageNum + 1}`);
    };

    const goToPreviousPage = () => {
        if (pageNum > 1) {
            navigate(`/leaderboard/${pageNum - 1}`);
        }
    };

    if (pageNum < 1) {
        return (
            <div className='leaderboard-outer'>
                <p>Invalid page number</p>
            </div>
        );
    }

    return (
    <div className="leaderboard-outer">
        <div className="leaderboard">
            <h1>Leaderboard</h1>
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
                    <td>{(pageNum - 1) * LEADERBOARD_PER_PAGE + index + 1}</td>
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
        <div className='navigation-outer'>
            <div className='navigation'>
                <button onClick={goToPreviousPage} disabled={pageNum <= 1}>prev</button>
                <p>{pageNum}</p>
                <button onClick={goToNextPage}>next</button>
            </div>
        </div>
    </div>
    )
};
