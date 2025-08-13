import * as React from 'react';
import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from "react-router-dom";

import { RootState } from '../../redux/store';
import { useAppSelector } from '../../redux/hooks';

import { Problem, problemStatusColors } from "../../models/problem"

import User from "../../models/user"

export default function Problems(): React.JSX.Element {
    const { page } = useParams();
    const pageNum = (page ? parseInt(page) : 1);

    const navigate = useNavigate();
    const [problems, setProblems] = useState<Problem[]>();

    useEffect(() => {
        const fetchProblems = async () => {
            setProblems(await Problem.loadProblems(pageNum));
            problems;
        }
        fetchProblems();
    }, [pageNum]);

    if (pageNum < 1) {
        return (
            <div className='problems-outer'>
                <p>Invalid page number</p>
            </div>
        );
    }

    const goToNextPage = () => {
        navigate(`/problems/${pageNum + 1}`);
    };

    const goToPreviousPage = () => {
        if (pageNum > 1) {
            navigate(`/problems/${pageNum - 1}`);
        }
    };

    if (!problems) {
        return;
    }

    return (
    <div className="problems-outer">
        <h1>Problems</h1>
        <div className="problems-list-outer">
            {problems.map(problem => (
                <div key={problem.id} className='problems-problem-outer'>
                    <div className="problems-problem">
                        <Link to={`/problem/${problem.id}`} className='problems-problem-id'>{problem.id}</Link>
                        <div className="problems-problem-dash" style={{ backgroundColor: problemStatusColors[problem.status] }} />
                        <Link to={`/problem/${problem.id}`} className='problems-problem-name'>{problem.name}</Link>
                    </div>
                </div>
            ))}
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
};
