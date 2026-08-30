import axios, { type AxiosResponse } from "axios";
import { SupplierDto } from "../Dto/SupplierDto.js";

export class SupplierClient
{
    private baseUrl: string = "http://localhost:8080/supplier"; // TODO: put in config

    private static instance: SupplierClient | undefined;

    private constructor() {}

    public static getInstance(): SupplierClient
    {
        return this.instance || (this.instance = new this());
    }

    public async getSupplierMultiSelect(maxAmount: bigint, limit: number): Promise<SupplierDto[]>
    {
        let result: SupplierDto[] = [];

        if (SupplierClient.instance == undefined)
        {
            throw new Error("instance is undefined");
        }

        let url: string = `${this.baseUrl}/multi-with-amount?maxAmount=${maxAmount}&limit=${limit}`;
        let response: Promise<AxiosResponse<SupplierDto[]>> = axios?.get<SupplierDto[]>(url)

        console.log(url);
        
        return this.parseResponseData(response);
    }

    private async parseResponseData(response: Promise<AxiosResponse<SupplierDto[]>>): Promise<SupplierDto[]>
    {
        let data: SupplierDto[] = [];

       (await response).data.forEach(s => {
            data.push(new SupplierDto(s["seaoName"], s["amountCents"]));
       });

       return data;
    }
}