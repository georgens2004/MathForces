import * as React from 'react';
import { useState, useEffect } from 'react'
import { useParams } from "react-router-dom";

import { RootState } from '../../redux/store';
import { useAppSelector } from '../../redux/hooks';

import { Problem, problemStatusColors } from "../../models/problem"
import Popup from "../general/Popup"
import User from "../../models/user"

export default function ProblemPage(): React.JSX.Element {
    const { id } = useParams();

    const [problem, setProblem] = useState<Problem>(null);
    const [answer, setAnswer] = useState<string>('');
    const [status, setStatus] = useState<number>(1);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        const fetchProblem = async () => {
            const {problem, err} = await Problem.loadProblem(id);
            if (err) {
                setError(err);
                return;
            }
            setProblem(problem);
            setStatus(problem.status);
        }
        fetchProblem();
    }, [id]);

    const handleAnswer = async (e) => {
        e.preventDefault();
        const { correct, err } = await Problem.checkAnswer(id, answer);
        setError(err);
        if (err) {
            return;
        }
        setStatus(correct ? 2 : 0);
    }

    if (problem) {
        return (
        <div className="problem">
            <h1>{problem.name}</h1>
            <div className='problem-status-line' style={{ backgroundColor: problemStatusColors[status] }}/>
            <div className="problem-description">
                <p>{problem.description}</p>
            </div>
            <div className="problem-format">
                <p>Format: {problem.format}</p>
            </div>
            <div className="problem-answer">
                <form onSubmit={handleAnswer} className="form-problem-answer">
                    <h2>Your answer:</h2>
                    <input
                        type="text"
                        placeholder="Answer"
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        required
                    />
                    <button type="submit">Submit</button>
                </form>
            </div>
            <Popup text={error} />
        </div>
        );
    }
    return (
        <Popup text={error} />
    )
};
