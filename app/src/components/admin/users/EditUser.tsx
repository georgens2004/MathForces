import * as React from 'react';
import { useState } from 'react';
import axiosInstance from '../../../models/axiosConfig';

export default function EditUser(): React.JSX.Element {
    const [userId, setUserId] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [rating, setRating] = useState<number | string>('');

    const handleUserEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        const cur_username = username;
        const resp = await axiosInstance.put(`/admin/user/${userId}`, {
            username: username,
            rating: Number(rating),
        });
        if (resp.status != 200) {
            alert('Failed to edit user info');
            console.error(resp);
            return;
        }
        alert('User info edited successfully');
    };

    const handleUserDelete = async (e: React.FormEvent) => {
        e.preventDefault();
        const resp = await axiosInstance.delete(`/admin/user/${userId}`);
        if (resp.status != 200) {
            alert('Failed to delete user');
            console.error(resp);
            return;
        }
        alert('User deleted successfully');
    };

    return (
        <div>
            <form onSubmit={handleUserEdit} className="form-user-edit">
                <h1>Edit User</h1>
                <input
                    type="text"
                    placeholder="User ID"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    required
                />
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
                <input
                    type="number"
                    placeholder="Rating"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    required
                />
                <button type="submit">Edit User</button>
            </form>
            <form onSubmit={handleUserDelete} className="form-user-delete">
                <h1>Delete User</h1>
                <input
                    type="text"
                    placeholder="User ID"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    required
                />
                <button type="submit">Delete User</button>
            </form>
        </div>
    );
}