export class TendersPerMonthDto
{
    private num: number;

    private yearMonth: Date;

    public constructor(num: number, yearMonth: Date)
    {
        this.num = num;
        this.yearMonth = yearMonth;
    }

    public getNum(): number
    {
        return this.num;
    }

    public getYearMonth(): Date
    {
        return this.yearMonth;
    }
}