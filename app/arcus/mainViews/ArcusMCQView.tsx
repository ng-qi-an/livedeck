import { ClassContext } from "@/components/providers"
import { ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Separator } from "@/components/ui/separator"
import { useContext, useEffect, useState } from "react"
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis } from "recharts"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function ArcusMCQView(){
    const ctx = useContext<any>(ClassContext)
    const [chartData, setChartData] = useState<any>([])
    const [chartConfig, setChartConfig] = useState<any>([])
    const optionColors = ["#dc2626", "#2563eb", "#d97706", "#059669"]

    // const chartData = [
    //     { option: "A", value: 2 },
    //     { option: "B", value: 3 },
    //     { option: "C", value: 1 },
    //     { option: "D", value: 4 },
    // ]
    useEffect(()=>{
        console.log('changed')
        if (ctx.responses[ctx.activeTask]){
            if (ctx.taskData.options.length > 0){
                const options:Array<{option: string, id:string, index:number, value: number}> = [];
                const config:Record<string, any> = {} satisfies ChartConfig
                console.log(ctx.taskData.options);
                
                ctx.taskData.options.map((x:Record<string, string>, index:number) => {
                    options.push({option: x.content, id: x.id, index,  value: 0})
                    config[x.id] = {label: x.content, color: optionColors[index]}
                });
                (Object.values(ctx.responses[ctx.activeTask]) as string[]).map((response:string)=> {
                    const optionData = ctx.taskData.options.find((option:any)=> option.id == response)
                    const index = ctx.taskData.options.indexOf(optionData)
                    options[index].value += 1
                });
                setChartData(options)
                console.log(chartConfig)
                setChartConfig(config)
                console.log(options)
            }
        } else {
            setChartData([])
        }
    }, [ctx.responses, ctx.taskData])

    return <div className="flex">
        <Tabs defaultValue="summary" className="w-[400px]">
            <TabsList>
                <TabsTrigger value="summary">Summary</TabsTrigger>
                <TabsTrigger value="responses">Responses</TabsTrigger>
            </TabsList>
            <TabsContent value="summary">
                <ChartContainer config={chartConfig} className="h-[350px] w-[350px]">
                    <PieChart accessibilityLayer>
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Pie dataKey="value" nameKey={"option"} data={chartData}>
                            {
                                chartData.map((entry:Record<string, any>, index:number) => (
                                    <Cell key={`cell-${index}`}  fill={`var(--color-${entry.id})`}/>
                                ))
                            }
                        </Pie>
                    </PieChart>
                </ChartContainer>
            </TabsContent>
            <TabsContent value="responses">
                {ctx.responses[ctx.activeTask] && Object.keys(ctx.responses[ctx.activeTask] || {}).map((x)=>{
                    const optionData = ctx.taskData.options.find((option:any)=> option.id == x)
                    return <div key={x} className="flex items-center py-2 px-4 border-b w-full max-w-[500px] hover:bg-neutral-900 cursor-pointer">
                        <p>{ctx.users.find((y:Record<string, any>)=> y.id == x) ? ctx.users.find((y:Record<string, any>)=> y.id == x).name : "Unknown"}</p>
                        <div className="flex-1"/>
                        <div className="ml-3 h-2 w-2 rounded-full" style={{backgroundColor: chartConfig[ctx.responses[ctx.activeTask][x]]?.color}}></div>
                        <p className="text-sm ml-1 opacity-70">{chartConfig[ctx.responses[ctx.activeTask][x]]?.label}</p>
                    </div>
                })}
            </TabsContent>
        </Tabs>
        {/* <div className="flex flex-col">
            <p className="font-medium opacity-50 text-center">Summary</p>
            <ChartContainer config={chartConfig} className="h-[350px] w-[350px]">
                <PieChart accessibilityLayer>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Pie dataKey="value" nameKey={"option"} data={chartData}>
                        {
                            chartData.map((entry:Record<string, any>, index:number) => (
                                <Cell key={`cell-${index}`}  fill={`var(--color-${entry.id})`}/>
                            ))
                        }
                    </Pie>
                </PieChart>
            </ChartContainer>
        </div>
        <Separator orientation="vertical" className="h-[350px]"/>
        <div className="flex flex-col px-4">
            <p className="font-medium opacity-50">Responses</p>
        </div> */}
    </div>
}