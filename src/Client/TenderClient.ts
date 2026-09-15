import axios, { type AxiosResponse } from "axios";
import { TendersPerMonthDto } from "../Dto/TendersPerMonthDto.js";

export class TenderClient
{
    private baseUrl: string = "http://localhost:8080/tender"; // TODO: put in config

    private static instance: TenderClient | undefined;

    private constructor() {}

    public static getInstance(): TenderClient
    {
        return this.instance || (this.instance = new this());
    }

    public async getTendersPerMonth(industry: number): Promise<TendersPerMonthDto[]>
    {
        let result: TendersPerMonthDto[] = [];

        if (TenderClient.instance == undefined)
        {
            throw new Error("instance is undefined");
        }

        let url: string = `${this.baseUrl}/tenders-per-month?industry=${industry}`;
        let response: Promise<AxiosResponse<TendersPerMonthDto[]>> = axios?.get<TendersPerMonthDto[]>(url)

        console.log(url);
        
        return this.parseResponseData(response);
    }

    private async parseResponseData(response: Promise<AxiosResponse<TendersPerMonthDto[]>>): Promise<TendersPerMonthDto[]>
    {
        let data: TendersPerMonthDto[] = [];

       (await response).data.forEach(s => {
            data.push(new TendersPerMonthDto(s["num"], s["yearMonth"]));
       });

       return data;
    }
}