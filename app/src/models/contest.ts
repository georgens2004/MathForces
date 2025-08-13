import axiosInstance from './axiosConfig';
import { DateTime } from 'luxon';

import { IUser, IProblem, IContest, IContestResult } from "./interfaces"
import { Problem } from "./problem"

const CONTESTS_PER_PAGE = 5;

export default class Contest implements IContest {
    id: string;
    name: string;
    description: string;
    maxRating: number;
    problems: string[];
    startTime: string;
    duration: number;
    participants: string[];
    status: string;

    constructor(data: { [key: string]: any }) {
        this.id = data.id || "";
        this.name = data.name;
        this.description = data.description;
        this.maxRating = data.maxRating;
        this.problems = data.problems || [];
        this.startTime = data.startTime;
        this.duration = data.duration;
        this.participants = data.participants || [];
        this.status = data.status || "";
    }

    static formatDate(dateString: string) {
        const date = DateTime.fromISO(dateString);
        if (!date.isValid) {
            return "invalid"
        }
        return date.toFormat('yyyy LLL dd, hh:mm a');
    }


    static async loadOngoingContests(): Promise<IContest[]> {
        const contests: IContest[] = [];
        const resp = await axiosInstance.get(`/api/contest/ongoing`);
        if (resp.status != 200 || resp.data == null) {
            return [];
        }
        resp.data.forEach((contest: any) => {
            contest["status"] = "Ongoing";
            contests.push(new Contest(contest));
        });
        return contests;
    }

    static async loadUpcomingContests(): Promise<IContest[]> {
        const contests: IContest[] = [];
        const resp = await axiosInstance.get(`/api/contest/upcoming`);
        if (resp.status != 200 || resp.data == null) {
            return [];
        }
        resp.data.forEach((contest: any) => {
            contest["status"] = "Upcoming";
            contests.push(new Contest(contest));
        });
        return contests;
    }

    static async loadFinishedContests(page: number): Promise<IContest[]> {
        const contests: IContest[] = [];
        const resp = await axiosInstance.get(`/api/contest/finished`, { 
            params: { 
                page: page,
                perPage: CONTESTS_PER_PAGE
            } 
        });
        if (resp.status != 200 || resp.data == null) {
            return [];
        }
        let i = 0
        resp.data.forEach((contest: any) => {
            contest["status"] = "Finished";
            contests.push(new Contest(contest));
        });
        return contests;
    }

    static async loadContest(id: string): Promise<{contest: IContest, err: string}> {
        const resp = await axiosInstance.get(`/api/contest/${id}`);
        if (resp.status != 200 && resp.status != 500) {
            return {contest: null, err: resp.data.error};
        }
        if (resp.status == 500) {
            return {contest: null, err: 'An error occurred'};
        }
        return {contest: new Contest(resp.data), err: null};
    }

    static async loadContestInfo(id: string): Promise<{contestInfo: IContest, err: string}> {
        const resp = await axiosInstance.get(`/api/contest/${id}/info`);
        if (resp.status != 200 && resp.status != 500) {
            return {contestInfo: null, err: resp.data.error};
        }
        if (resp.status == 500) {
            return {contestInfo: null, err: 'An error occurred'};
        }
        return {contestInfo: new Contest(resp.data), err: null};
    }

    static async loadContestProblem(id: string, problemID: string): Promise<{problem: IProblem, err: string}> {
        const resp = await axiosInstance.get(`/api/problem/${problemID}`, {
            params: {
                contestID: id,
            }
        });
        if (resp.status != 200 && resp.status != 500) {
            return {problem: null, err: resp.data.error};
        }
        if (resp.status == 500) {
            return {problem: null, err: 'An error occurred'};
        }
        return {problem: new Problem(resp.data), err: null};
    }

    static async registerParticipant(contestID: string): Promise<string> {
        const resp = await axiosInstance.post(`/api/contest/${contestID}/register`);
        if (resp.status != 200 && resp.status != 500) {
            return resp.data.error;
        }
        if (resp.status == 500) {
            return 'An error occurred';
        }
        return null;
    }

    static async checkAnswerOnProblem(contestID: string, problemID: string, answer: string): Promise<{correct: boolean, err: string}> {
        const resp = await axiosInstance.patch(`/api/contest/${contestID}/problem/${problemID}/check-answer`,
            {
                answer: answer,
            }
        );
        if (resp.status != 200 && resp.status != 500) {
            return {correct: false, err: resp.data.error};
        }
        if (resp.status == 500) {
            return {correct: false, err: 'An error occurred'};
        }
        return {correct: resp.data.correct, err: null};
    }

    static async checkRegistration(contestID: string): Promise<boolean> {
        const resp = await axiosInstance.get(`/api/contest/${contestID}/check-registration`)
        if (resp.status != 200) {
            return false;
        }
        return resp.data.registered;
    }

    static async loadResults(contestID: string): Promise<{results: IContestResult[], problems: string[], err: string}> {
        const resp = await axiosInstance.get(`/api/contest/${contestID}/results`);
        if (resp.status != 200 && resp.status != 500) {
            return {results: [], problems: [], err: resp.data.error};
        }
        if (resp.status == 500) {
            return {results: [], problems: [], err: 'An error occurred'};
        }
        if (resp.data.results == null) {
            return {results: [], problems: resp.data.problems, err: null};
        }
        return {results: Object.values(resp.data.results), problems: resp.data.problems, err: null};
    }

    static async loadProblems(contestID: string): Promise<IProblem[]> {
        let problems: IProblem[] = [];
        const resp = await axiosInstance.get(`/api/contest/${contestID}/problems`);
        if (resp.status != 200 || resp.data == null) {
            return []
        }
        for (const problem of resp.data) {
            problems.push({
                id: problem["id"],
                name: problem["name"],
                description: problem["description"],
                format: problem["format"],
                answer: problem["answer"],
                status: problem["status"],
            });
        }
        return problems;
    }
}
