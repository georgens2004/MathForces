import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import User from "../models/user"

const userSlice = createSlice({
    name: 'user',
    initialState: {
        authedUser: null,
    },
    reducers: {
        logIn: (state, action: PayloadAction<User>) => {
            state.authedUser = {id: action.payload.id};
        },
        logOut: (state) => {
            state.authedUser = null;
        },
    },
});

export const { logIn, logOut } = userSlice.actions;
export default userSlice.reducer;
