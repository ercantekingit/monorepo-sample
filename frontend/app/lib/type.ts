export interface ResponseDTO<T> {
    status: "pending" | "success" | "error";
    data?: T;    
}

export interface IEntityDTO{
    created_at?: string;
}

export interface PromptDTO extends IEntityDTO {
    id?: number;
    title?: string;
}