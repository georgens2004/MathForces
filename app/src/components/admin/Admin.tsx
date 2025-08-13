import * as React from 'react';
import { Link } from 'react-router-dom';

export default function Admin(): React.JSX.Element {
    return (
        <div className="admin-outer">
            <h1>Admin Page</h1>
            <Link to="/admin/problem/create" className='a-btn'>Create Problem</Link>
            <Link to="/admin/problem/edit" className='a-btn'>Edit Problem</Link>
            <br/>
            <Link to="/admin/contest/create" className='a-btn'>Create Contest</Link>
            <Link to="/admin/contest/edit" className='a-btn'>Edit Contest</Link>
            <br/>
            <Link to="/admin/user/edit" className='a-btn'>Edit User</Link>
        </div>
    );
}
