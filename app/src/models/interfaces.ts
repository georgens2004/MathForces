export interface IAuthedUser {
    id: string;
}

export interface IUser {
    id: string;
    username: string;
    rating: number;
}

export interface IProblem {
    id: string;
    name: string;
    description: string;
    format: string;
    answer: string;
    status: number;
}

export interface IContest {
    id: string;
    name: string;
    description: string;
    maxRating: number;
    problems: string[];
    startTime: string;
    duration: number;
    participants: string[];
    status: string;
}

export interface IContestResult {
    username: string;
    rating: number;
    points: number;
    problems: { [key: string]: boolean };
}
