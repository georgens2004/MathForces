import * as React from 'react';
import { useState } from 'react';
import axiosInstance from '../../../models/axiosConfig';

export default function EditProblem(): React.JSX.Element {
    const [problemId, setProblemId] = useState('');
    const [problemName, setProblemName] = useState('');
    const [problemDescription, setProblemDescription] = useState('');
    const [problemFormat, setProblemFormat] = useState('');
    const [problemAnswer, setProblemAnswer] = useState('');
    const [problemHidden, setProblemHidden] = useState(false);

    const loadProblem = () => {
        if (problemId) {
            axiosInstance.get(`/admin/problem/${problemId}`)
                .then(response => {
                    const problem = response.data;
                    setProblemName(problem.name);
                    setProblemDescription(problem.description);
                    setProblemFormat(problem.format);
                    setProblemAnswer(problem.answer);
                    setProblemHidden(problem.hidden);
                })
                .catch(error => {
                    console.error(error);
                    alert('Failed to fetch problem details');
                });
        }
    };

    const handleProblemEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        const resp = await axiosInstance.put(`/admin/problem/${problemId}`, {
            name: problemName,
            description: problemDescription,
            format: problemFormat,
            answer: problemAnswer,
            hidden: problemHidden,
        });
        if (resp.status != 200) {
            alert('Failed to edit problem');
            console.error(resp);
            return;
        }
        alert('Problem edited successfully');
    };

    const handleProblemDelete = async (e: React.FormEvent) => {
        e.preventDefault();
        const resp = await axiosInstance.delete(`http://localhost:3001/admin/problem/${problemId}`);
        if (resp.status != 200) {
            alert('Failed to delete problem');
            console.error(resp);
            return;
        }
        alert('Problem deleted successfully');
    };

    return (
        <div>
            <form onSubmit={handleProblemEdit} className="form-problem-edit">
                <h1>Edit Problem</h1>
                <input
                    type="text"
                    placeholder="Problem ID"
                    value={problemId}
                    onChange={(e) => setProblemId(e.target.value)}
                    required
                />
                <button type="button" onClick={loadProblem}>Load</button>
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
                <button type="submit">Edit Problem</button>
            </form>
            <form onSubmit={handleProblemDelete} className="form-problem-delete">
                <h1>Delete Problem</h1>
                <input
                    type="text"
                    placeholder="Problem ID"
                    value={problemId}
                    onChange={(e) => setProblemId(e.target.value)}
                    required
                />
                <button type="submit">Delete Problem</button>
            </form>
        </div>
    );
}
