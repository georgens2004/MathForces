import * as React from 'react';
import { useState } from 'react';
import axiosInstance from '../../../models/axiosConfig';

export default function EditContest(): React.JSX.Element {
    const [contestId, setContestId] = useState('');
    const [contestName, setContestName] = useState('');
    const [contestDescription, setContestDescription] = useState('');
    const [contestMaxRating, setContestMaxRating] = useState('');
    const [contestStartTime, setContestStartTime] = useState('');
    const [contestDuration, setContestDuration] = useState('');
    const [problemIds, setProblemIds] = useState<string[]>(['']);

    const loadContest = () => {
        if (contestId) {
            axiosInstance.get(`/admin/contest/${contestId}`)
                .then(response => {
                    const contest = response.data;
                    setContestName(contest.name);
                    setContestDescription(contest.description);
                    setContestMaxRating(contest.maxRating.toString());
                    setContestStartTime(contest.startTime);
                    setContestDuration(contest.duration.toString());
                    setProblemIds(contest.problems || []);
                })
                .catch(error => {
                    console.error(error);
                    alert('Failed to fetch contest details');
                });
        }
    };

    const handleContestSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const resp = await axiosInstance.put(`/admin/contest/${contestId}`, {
            name: contestName,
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
            alert('Failed to update contest');
            console.error(resp);
            return;
        }
        alert('Contest updated successfully');
    };

    const handleContestDelete = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axiosInstance.delete(`/admin/contest/${contestId}`);
            alert('Contest deleted successfully');
        } catch (error) {
            console.error(error);
            alert('Failed to delete contest');
        }
    };

    const handleAddProblem = () => {
        debugger;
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
        <div>
            <form onSubmit={handleContestSubmit} className="form-contest-edit">
                <h1>Edit Contest</h1>
                <input
                    type="text"
                    placeholder="Contest ID"
                    value={contestId}
                    onChange={(e) => setContestId(e.target.value)}
                    required
                />
                <button type="button" onClick={loadContest}>Load</button>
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
                {problemIds ? problemIds.map((problemId, index) => (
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
                )) : null}
                <button type="button" onClick={handleAddProblem}>Add Problem</button>
                <button type="submit">Edit Contest</button>
            </form>
            <form onSubmit={handleContestDelete} className="form-contest-delete">
                <h1>Delete Contest</h1>
                <input
                    type="text"
                    placeholder="Contest ID"
                    value={contestId}
                    onChange={(e) => setContestId(e.target.value)}
                    required
                />
                <button type="submit">Delete Contest</button>
            </form>
        </div>
    );
}