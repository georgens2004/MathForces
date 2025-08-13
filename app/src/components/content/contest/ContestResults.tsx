import * as React from "react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import User from "../../../models/user";
import Rating from "../../../models/rating";
import Contest from "../../../models/contest";

interface IResult {
    username: string;
    rating: number;
    points: number;
    problems: { [key: string]: boolean };
}

export default function ContestResults(): React.JSX.Element {
    const { id } = useParams();
    const [results, setResults] = useState<IResult[]>([]);
    const [allProblems, setAllProblems] = useState<string[]>([]);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchResults = async () => {
            const { results, problems, err } = await Contest.loadResults(id);
            setError(err);
            if (err) {
                return;
            }
            setResults(results);
            setAllProblems(problems);
        };
        fetchResults();
    }, [id]);

    if (error) {
        return <div>{error}</div>;
    }

    if (!results.length) {
        return <div>Loading...</div>;
    }

    const problemLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    return (
        <div className="contest-results-outer">
            <h1>Contest Results</h1>
            <table>
                <thead>
                    <tr>
                        <th>Pos</th>
                        <th>Username</th>
                        {allProblems.map((_, index) => (
                            <th key={index}>{problemLetters[index]}</th>
                        ))}
                        <th>Points</th>
                    </tr>
                </thead>
                <tbody>
                    {results.map((result, index) => (
                        <tr key={result.username}>
                            <td>{index + 1}</td>
                            <td style={{ color: Rating.getRank(result.rating).color }}>{result.username}</td>
                            {allProblems.map((problemID, index) => (
                                <td key={index} style={{ backgroundColor: result.problems[problemID] === undefined ? 'transparent' : result.problems[problemID] ? 'rgba(0, 255, 0, 0.2)' : 'rgba(255, 0, 0, 0.2)' }}>
                                    {result.problems[problemID] === undefined ? '-' : result.problems[problemID] ? '1' : '0'}
                                </td>
                            ))}
                            <td>{result.points}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
