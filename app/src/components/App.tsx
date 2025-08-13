import * as React from "react";
import { BrowserRouter as Router, Route, Routes, Navigate, Link } from 'react-router-dom';
import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import Navbar from "./Navbar"
import Bigtext from "./Bigtext"
import LeftMenu from "./LeftMenu"
import RightMenu from "./RightMenu"

import Home from "./content/Home"

import Admin from "./admin/Admin";
import CreateProblem from "./admin/problems/CreateProblem";
import EditProblem from "./admin/problems/EditProblem";
import CreateContest from "./admin/contests/CreateContest";
import EditContest from "./admin/contests/EditContest";
import EditUser from "./admin/users/EditUser";

import LogIn from "./content/LogIn"
import SignUp from "./content/SignUp"
import Problems from "./content/Problems";
import Problem from "./content/Problem";
import Contests from "./content/Contests"
import Contest from "./content/contest/Contest"
import ContestRegister from "./content/contest/ContestRegister"
import Leaderboard from "./content/Leaderboard";

import "../media/styles.css"

function ContestRedirect(): React.JSX.Element {
    const { id } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        navigate(`/contest/${id}/problems`, { replace: true });
    }, [id, navigate]);

    return null;
}

export default function App(): React.JSX.Element {
    const date = new Date().toDateString();
    return (
    <div>
        <Navbar />
        <div className="container-outer">
            <Bigtext />
            <div className="container">
                <LeftMenu />
                <RightMenu />
                <div className="content-outer">
                    <div className="content">
                        <Routes>
                            <Route path="/" element={<Home />} />

                            <Route path="/admin" element={<Admin />} />
                            <Route path="/admin/problem/create" element={<CreateProblem />} />
                            <Route path="/admin/problem/edit" element={<EditProblem />} />
                            <Route path="/admin/contest/create" element={<CreateContest />} />
                            <Route path="/admin/contest/edit" element={<EditContest />} />
                            <Route path="/admin/user/edit" element={<EditUser />} />
                            
                            <Route path="/login" element={<LogIn />} />
                            <Route path="/signup" element={<SignUp />} />

                            <Route path="/leaderboard/:page" element={<Leaderboard />} />
                            <Route path="/leaderboard" element={<Leaderboard />} />

                            <Route path="/contests/:page" element={<Contests />} />
                            <Route path="/contests" element={<Contests />} />

                            <Route path="/contest/:id" element={<ContestRedirect />} />
                            <Route path="/contest/:id/register" element={<ContestRegister />} />
                            <Route path="/contest/:id/*" element={<Contest />} />

                            <Route path="/problems/:page" element={<Problems />} />
                            <Route path="/problems" element={<Problems />} />
                            <Route path="/problem/:id/*" element={<Problem />} />
                        </Routes>
                    </div>
                </div>
            </div>
        </div>
    </div>
    );
}
