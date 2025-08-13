import * as React from 'react';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { RootState } from '../../../redux/store';
import { useAppSelector } from '../../../redux/hooks';
import Contest from "../../../models/contest";
import Popup from "../../general/Popup";

import ContestInfo from './ContestInfo';

export default function ContestRegister(): React.JSX.Element {
    const { id } = useParams();
    const navigate = useNavigate();

    const authedUser = useAppSelector((state: RootState) => state.user.authedUser);
    const [error, setError] = useState('');

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!authedUser) {
            setError('You must be logged in to register for a contest');
            return;
        }
        const err = await Contest.registerParticipant(id);
        setError(err);
        if (err) {
            return;
        }
        alert('Successfully registered for contest');
        navigate(`/contest/${id}`);
    };

    return (
        <div className="contest-register">
            <ContestInfo id={id} />
            <form onSubmit={handleRegister}>
                <button type="submit">Register</button>
            </form>
            <Popup text={error} />
        </div>
    );
}