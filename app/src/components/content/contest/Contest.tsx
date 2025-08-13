import * as React from "react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { BrowserRouter as Router, Route, Routes, Navigate, Link } from 'react-router-dom';

import { RootState } from '../../../redux/store';
import { useAppSelector } from '../../../redux/hooks';
import Contest from "../../../models/contest";
import User from "../../../models/user"
import Popup from "../../general/Popup";

import ContestInfo from "./ContestInfo"
import ContestProblems from "./ContestProblems"
import ContestProblem from "./ContestProblem"
import ContestResults from "./ContestResults";

export default function ContestPage(): React.JSX.Element {
    const { id } = useParams();

    const [contest, setContest] = useState<Contest>();
    const [error, setError] = useState('');
    const [registered, setRegistered] = useState(false);

    useEffect(() => {
        const fetchContest = async () => {
            const {contest, err} = await Contest.loadContest(id)
            if (err) {
                setError(err);
            }
            setContest(contest);
            setRegistered(await Contest.checkRegistration(id));
        };
        fetchContest();
    }, [id]);

    if (error) {
        return (
            <Popup text={error} />
        );
    }
    if (!contest) {
        return;
    }

    return (
    <div className="contest-outer">
        <div className="contest-navbar-outer">
            <div className="contest-navbar">
                <Link to={`/contest/${id}/info`}>Information</Link>
                <Link to={`/contest/${id}/problems`}>Problems</Link>
                <Link to={`/contest/${id}/results`}>Results</Link>
            </div>
        </div>
        <div className="contest-content-outer">
            <div className="contest-content">
                <Routes>
                    <Route path="info" element={<ContestInfo id={contest.id}/>} />
                    <Route path="problems" element={<ContestProblems />} />
                    <Route path="problem/:problemId" element={<ContestProblem />} />
                    <Route path="results" element={<ContestResults />} />
                </Routes>
                <br />
                {registered ? null : 
                <Link to={`/contest/${id}/register`} className="a-btn" style={{ display: 'block',width: '75px', margin: '0 auto' }}>Register</Link>
                }
            </div>
        </div>
    </div>
    );
}
