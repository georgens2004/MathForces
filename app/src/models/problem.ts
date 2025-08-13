import axiosInstance from './axiosConfig'

import { IUser, IProblem } from "./interfaces"

const PROBLEMS_PER_PAGE = 10;

export const problemStatusColors = [
    "rgba(220, 0, 0, 0.8)",      // red      (wrong answer)
    "rgba(200, 205, 255, 0.8)",  // neutral  (no attempts)
    "rgba(0, 200, 0, 0.8)",      // green    (correct)
];

export class Problem implements IProblem {
    id: string;
    name: string;
    description: string;
    format: string;
    answer: string;
    status: number;

    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.description = data.description;
        this.format = data.format;
        this.answer = data.answer;
        this.status = data.status;
    }

    static async loadProblems(page: number): Promise<IProblem[]> {
        let problems: IProblem[] = [];
        const resp = await axiosInstance.get(`/api/problem`, {
            params: {
                page: page,
                perPage: PROBLEMS_PER_PAGE,
            }
        });
        if (resp.status != 200 || resp.data == null) {
            return [];
        }
        resp.data.forEach(problem => {
            problems.push(new Problem(problem));
        });
        return problems
    }

    static async loadProblem(id: string): Promise<{problem: IProblem, err: string}> {
        const resp = await axiosInstance.get(`/api/problem/${id}`);
        if (resp.status != 200 && resp.status != 500) {
            return {problem: null, err: resp.data.error};
        }
        if (resp.status == 500) {
            return {problem: null, err: 'An error occurred'};
        }
        return {problem: new Problem(resp.data), err: null};
    }

    static async checkAnswer(id: string, answer: string): Promise<{correct: boolean, err: string}> {
        const resp = await axiosInstance.patch(`/api/problem/${id}/check-answer`,
            {
                answer: answer,
            }
        );
        debugger;
        if (resp.status != 200 && resp.status != 500) {
            return {correct: false, err: resp.data.error};
        }
        if (resp.status == 500) {
            return {correct: false, err: 'Failed to check the answer'};
        }
        return {correct: resp.data.correct, err: null};
    }
};
