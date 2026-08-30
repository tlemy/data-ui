export class SupplierDto {
    private seaoName: string;
    private amountCents: bigint;
    
    public constructor(seaoName: string, amountCents: bigint)
    {
        this.seaoName = seaoName;
        this.amountCents = amountCents;
    }

    public getSeaoName(): string
    {
        return this.seaoName;
    }

    public getAmountCents(): bigint
    {
        return this.amountCents;
    }
}