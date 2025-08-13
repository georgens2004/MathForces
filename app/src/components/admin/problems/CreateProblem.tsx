import * as React from 'react';
import { useState } from 'react';
import axiosInstance from '../../../models/axiosConfig';

export default function CreateProblem(): React.JSX.Element {
    const [problemName, setProblemName] = useState('');
    const [problemDescription, setProblemDescription] = useState('');
    const [problemFormat, setProblemFormat] = useState('');
    const [problemAnswer, setProblemAnswer] = useState('');
    const [problemHidden, setProblemHidden] = useState(false);

    const handleProblemSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const resp = await axiosInstance.post('/admin/problem', {
            name: problemName,
            description: problemDescription,
            format: problemFormat,
            answer: problemAnswer,
            hidden: problemHidden,
        });
        if (resp.status != 200) {
            alert('Failed to create problem');
            console.error(resp);
            return;
        }
        alert('Problem created successfully');
    };

    return (
        <form onSubmit={handleProblemSubmit} className="form-problem-creation">
            <h1>Create Problem</h1>
            <input
                type="text"
                placeholder="Problem Name"
                value={problemName}
                onChange={(e) => setProblemName(e.target.value)}
                required
            />
            <textarea
                placeholder="Problem Description"
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                required
            />
            <input
                type="text"
                placeholder="Problem Format"
                value={problemFormat}
                onChange={(e) => setProblemFormat(e.target.value)}
                required
            />
            <input
                type="text"
                placeholder="Problem Answer"
                value={problemAnswer}
                onChange={(e) => setProblemAnswer(e.target.value)}
                required
            />
            <h3>Hidden:</h3>
            <input
                type="checkbox"
                checked={problemHidden}
                onChange={(e) => setProblemHidden(e.target.checked)}
            />
            <button type="submit">Create Problem</button>
        </form>
    );
}
