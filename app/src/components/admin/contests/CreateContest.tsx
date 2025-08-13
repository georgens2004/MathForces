import * as React from 'react';
import { useState } from 'react';
import axiosInstance from '../../../models/axiosConfig';

export default function CreateContest(): React.JSX.Element {
    const [contestName, setContestName] = useState('');
    const [contestDescription, setContestDescription] = useState('');
    const [contestMaxRating, setContestMaxRating] = useState('');
    const [contestStartTime, setContestStartTime] = useState('');
    const [contestDuration, setContestDuration] = useState('');
    const [problemIds, setProblemIds] = useState<string[]>(['']);

    const handleContestSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const resp = await axiosInstance.post('/admin/contest', {
            name: contestName,
            description: contestDescription,
            maxRating: parseInt(contestMaxRating),
            startTime: contestStartTime,
            duration: parseInt(contestDuration),
            problems: problemIds.filter(id => id.trim() !== ''),
        });
        if (resp.status == 400) {
            alert(resp.data.error);
            console.error(resp);
        }
        if (resp.status != 200) {
            alert('Failed to create contest');
            console.error(resp);
            return;
        }
        alert('Contest created successfully');
    };

    const handleAddProblem = () => {
        setProblemIds([...problemIds, '']);
    };

    const handleRemoveProblem = (index: number) => {
        setProblemIds(problemIds.filter((_, i) => i !== index));
    };

    const handleProblemChange = (index: number, value: string) => {
        const newProblemIds = [...problemIds];
        newProblemIds[index] = value;
        setProblemIds(newProblemIds);
    };

    return (
        <form onSubmit={handleContestSubmit} className="form-contest-creation">
            <h1>Create Contest</h1>
            <input
                type="text"
                placeholder="Contest Name"
                value={contestName}
                onChange={(e) => setContestName(e.target.value)}
                required
            />
            <textarea
                placeholder="Contest Description"
                value={contestDescription}
                onChange={(e) => setContestDescription(e.target.value)}
                required
            />
            <input
                type="number"
                placeholder="Max Rating"
                value={contestMaxRating}
                onChange={(e) => setContestMaxRating(e.target.value)}
                required
            />
            <input
                type="datetime-local"
                placeholder="Start Time"
                value={contestStartTime}
                onChange={(e) => setContestStartTime(e.target.value)}
                required
            />
            <input
                type="number"
                placeholder="Duration (minutes)"
                value={contestDuration}
                onChange={(e) => setContestDuration(e.target.value)}
                required
            />
            <h2>Problems</h2>
            {problemIds.map((problemId, index) => (
                <div key={index} className="form-items-group">
                    <input
                        type="text"
                        placeholder="Problem ID"
                        value={problemId}
                        onChange={(e) => handleProblemChange(index, e.target.value)}
                        required
                    />
                    <button type="button" onClick={() => handleRemoveProblem(index)}>X</button>
                </div>
            ))}
            <button type="button" onClick={handleAddProblem}>Add Problem</button>
            <button type="submit">Create Contest</button>
        </form>
    );
}