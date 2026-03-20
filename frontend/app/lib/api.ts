import { IEntityDTO, PromptDTO, ResponseDTO } from "./type";
const API_URL = process.env.NEXT_PUBLIC_API_URL as string;

export const Get_Prompts = async (): Promise<ResponseDTO<Array<PromptDTO>>> => {
    let request = await fetch(API_URL + "data", {
        mode: "cors",
        method: "GET"
    });
    let data = await request.json();
    return data;
}

export const Add_Prompts = async (prompt: PromptDTO): Promise<ResponseDTO<string>> => {    
    let request = await fetch(API_URL + "data", {
        mode: "cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prompt),
        method: "POST"
    });
    let data = await request.json();
    return data;
}