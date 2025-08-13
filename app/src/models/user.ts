import axiosInstance from './axiosConfig'

import { IUser } from "./interfaces"

export const LEADERBOARD_PER_PAGE = 10;

export default class User implements IUser {
    id: string;
    username: string;
    rating: number;

    constructor(data) {
        this.id = data.id;
        this.username = data.username;
        this.rating = data.rating;
    }

    static async registerAccount(username: string, password: string): Promise<{user: IUser, err: string}> {
        const resp = await axiosInstance.post('/api/user/signup', 
            {
                username: username,
                password: password
            }
        );
        if (resp.status != 200 && resp.status != 500) {
            return {user: null, err: resp.data.err};
        }
        if (resp.status == 500) {
            return {user: null, err: 'Failed to register'};
        }
        const {user, err} = await User.logIn(username, password);
        if (err) {
            return {user: null, err: "Successfully registered. " + err};
        }
        return {user: user, err: null};
    }

    static async logIn(username: string, password: string): Promise<{user: IUser, err: string}> {
        const resp = await axiosInstance.post(`/api/user/login`, 
            {
                username: username,
                password: password,
            }
        );
        if (resp.status != 200) {
            return {user: null, err: 'Failed to log in'};
        }
        return {user: new User(resp.data), err: null};
    }

    static async loadUser(authedUser): Promise<IUser> {
        if (!authedUser) {
            return null;
        }
        const resp = await axiosInstance.get(`/api/user/${authedUser.id}`);
        if (resp.status != 200) {
            return null;
        }
        const user = new User(resp.data)
        return user;
    }

    static async getMostRatedUsers(): Promise<User[]> {
        const resp = await axiosInstance.get(`/api/user/most-rated`, {
            params: {
                page: 1,
                perPage: 8,
            }
        });
        if (resp.status != 200 || resp.data == null) {
            return [];
        }
        return resp.data;
    }

    static async getLeaderboard(page: number): Promise<User[]> {
        const resp = await axiosInstance.get(`/api/user/most-rated`, {
            params: {
                page: page,
                perPage: LEADERBOARD_PER_PAGE
            }
        });
        if (resp.status != 200 || resp.data == null) {
            return [];
        }
        return resp.data
    } 
}
