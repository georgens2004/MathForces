import * as React from "react";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BrowserRouter as Router, Route, Routes, Navigate, Link } from 'react-router-dom';

import { RootState } from '../../../redux/store';
import { useAppSelector } from '../../../redux/hooks';
import { Problem, problemStatusColors } from "../../../models/problem"
import Contest from "../../../models/contest";
import User from "../../../models/user"
import Popup from "../../general/Popup"

export default function ContestProblems(): React.JSX.Element {
    const { id } = useParams();

    const authedUser = useAppSelector((state: RootState) => state.user.authedUser);

    const [contest, setContest] = useState<Contest>();
    const [problems, setProblems] = useState<Problem[]>();
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchContest = async () => {
            const user = await User.loadUser(authedUser);
            const {contest, err} = await Contest.loadContest(id);
            setError(err);
            if (err) {
                return;
            }
            setContest(contest);
            setProblems(await Contest.loadProblems(id));
        };
        fetchContest();
    }, [id]);

    if (error) {
        return (
            <Popup text={error} />
        )
    }
    if (!contest || !problems) {
        return null;
    }

    const problemLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    return (
    <div className="problems-list-outer">
        {problems.map((problem, index) => (
            <div key={problem.id} className='problems-problem-outer'>
                <div className="problems-problem">
                    <Link to={`/contest/${id}/problem/${problem.id}`} className='problems-problem-id'>{problemLetters[index]}</Link>
                    <div className="problems-problem-dash" style={{ backgroundColor: problemStatusColors[problem.status] }} />
                    <Link to={`/contest/${id}/problem/${problem.id}`} className='problems-problem-name'>{problem.name}</Link>
                </div>
            </div>
        ))}
    </div>
    );
}
