import * as React from "react";
import { useEffect, useState } from "react";

import { RootState } from '../../../redux/store';
import { useAppSelector } from '../../../redux/hooks';
import Contest from "../../../models/contest";
import User from "../../../models/user"
import Popup from "../../general/Popup";

export default function ContestInfo({ id }): React.JSX.Element {

    const [contestInfo, setContestInfo] = useState<Contest>();
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchContest = async () => {
            const {contestInfo, err} = await Contest.loadContestInfo(id)
            if (err) {
                setError(err);
            }
            setContestInfo(contestInfo);
        };
        fetchContest();
    }, [id]);

    if (error) {
        return (
            <Popup text={error} />
        );
    }
    if (!contestInfo) {
        return;
    }

    return (
    <div className="post-outer">
        <div className="post">
            <h1>{contestInfo.name}</h1>
            <p>{contestInfo.description}</p>
            <br />
            <p><b>Start:</b> {Contest.formatDate(contestInfo.startTime)}</p>
            <p><b>Duration:</b> {contestInfo.duration} min</p>
        </div>
    </div>
    );
}
