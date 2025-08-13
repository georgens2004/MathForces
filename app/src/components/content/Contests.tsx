import * as React from "react";
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

import Contest from "../../models/contest";

export default function Contests(): React.JSX.Element {
    const { page } = useParams();
    const pageNum = (page ? parseInt(page) : 1);

    const navigate = useNavigate();

    const [ongoingContests, setOngoingContests] = useState([]);
    const [upcomingContests, setUpcomingContests] = useState([]);
    const [finishedContests, setFinishedContests] = useState([]);

    useEffect(() => {
        const fetchContests = async () => {
            const ongoing = await Contest.loadOngoingContests();
            const upcoming = await Contest.loadUpcomingContests();
            const finished = await Contest.loadFinishedContests(pageNum);
            setOngoingContests(ongoing);
            setUpcomingContests(upcoming);
            setFinishedContests(finished);
        };
        fetchContests();
    }, [pageNum]);

    const goToNextPage = () => {
        navigate(`/contests/${pageNum + 1}`);
    };

    const goToPreviousPage = () => {
        if (pageNum > 1) {
            navigate(`/contests/${pageNum - 1}`);
        }
    };

    return (
        <div className="contests-outer">
            <div className="contests">
                <h1>Ongoing</h1>
                <div className="contests-list-outer">
                    {ongoingContests.map((contest) => (
                        <div key={contest.id} className='contests-contest-outer'>
                            <div className="contests-contest">
                                <div className="contests-contest-left">
                                    <Link to={`/contest/${contest.id}`} className="contests-contest-id">{contest.id}</Link>
                                    <Link to={`/contest/${contest.id}`} className="contests-contest-date">{Contest.formatDate(contest.startTime)}</Link>
                                    <Link to={`/contest/${contest.id}`}>{contest.name}</Link>
                                </div>
                                <div className="contests-contest-right">
                                    <Link to={`/contest/${contest.id}`} className="contests-contest-right">Join</Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <h1>Upcoming</h1>
                <div className="contests-list-outer">
                    {upcomingContests.map((contest) => (
                        <div key={contest.id} className='contests-contest-outer'>
                            <div className="contests-contest">
                                <div className="contests-contest-left">
                                    <Link to={`/contest/${contest.id}`} className="contests-contest-id">{contest.id}</Link>
                                    <Link to={`/contest/${contest.id}`} className="contests-contest-date">{Contest.formatDate(contest.startTime)}</Link>
                                    <Link to={`/contest/${contest.id}`}>{contest.name}</Link>
                                </div>
                                <div className="contests-contest-right">
                                    <Link to={`/contest/${contest.id}/register`} className="contests-contest-right">Register</Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <h1>Finished</h1>
                <div className="contests-list-finished-outer">
                    {finishedContests.map((contest) => (
                        <div key={contest.id} className='contests-contest-outer'>
                            <div className="contests-contest">
                                <div className="contests-contest-left">
                                    <Link to={`/contest/${contest.id}`} className="contests-contest-id">{contest.id}</Link>
                                    <Link to={`/contest/${contest.id}`} className="contests-contest-date">{Contest.formatDate(contest.startTime)}</Link>
                                    <Link to={`/contest/${contest.id}`}>{contest.name}</Link>
                                </div>
                                <div className="contests-contest-right">
                                    <Link to={`/contest/${contest.id}/results`} className="contests-contest-right">Results</Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className='navigation-outer'>
                <div className='navigation'>
                    <button onClick={goToPreviousPage} disabled={pageNum <= 1}>prev</button>
                    <p>{pageNum}</p>
                    <button onClick={goToNextPage}>next</button>
                </div>
            </div>
        </div>
    );
}
