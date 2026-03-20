'use client';
import { ChangeEvent, useCallback, useLayoutEffect, useRef, useState } from "react";
import { Add_Prompts, Get_Prompts } from '../lib/api';
import { PromptDTO, ResponseDTO } from "../lib/type";
import moment from "../lib/moment";

const Index = () => {

    const PromptInput = useRef<HTMLTextAreaElement>(null);
    const [PromptSendButtonState, setPromptSendButtonState] = useState<boolean>(true);
    const [Prompt, setPrompt] = useState<PromptDTO>();
    const [Response, setResponse] = useState<ResponseDTO<Array<PromptDTO>>>();

    const Initial = async () => {
        let responsed = await Get_Prompts();
        if (responsed.status === "error" || responsed?.data?.length === 0)
            setResponse({
                ...responsed,
                data: []
            });
        else
            setResponse(responsed);
    }

    const PromptInputOnChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
        setPrompt({
            ...Prompt,
            title: e.target.value
        });
        if (e.target.value.length >= 5) {
            setPromptSendButtonState(false);
        }
        else {
            setPromptSendButtonState(true);
        }

    }, [Prompt])

    const CreatePrompt = useCallback(async () => {

        if (!Prompt?.title) {
            alert("Sorgu yazmadınız.");

            if (PromptInput.current)
                PromptInput.current.focus();

            setPromptSendButtonState(true);

            return;
        }

        setPromptSendButtonState(true);
        setResponse({
            ...Response,
            status: "pending"            
        })

        let request = await Add_Prompts(Prompt);
        let response: PromptDTO = { id: 0, created_at: "", title: "" };

        if (request.status === "success" && Response && Response.data) {
            response = {
                created_at: moment().toString(),
                id: Response.data.length + 1,
                title: Prompt.title
            };
            setResponse({
                ...Response,
                data: [
                    response,
                    ...Response.data,
                ]
            });
            setPromptSendButtonState(true);
            setPrompt({ title: "", id: 0, created_at: "" });
        }
    }, [Prompt, Response]);

    useLayoutEffect(() => {
        Initial();
    }, []);

    return (
        <div className="flex flex-col gap-3 justify-center items-center m-auto h-screen flex-1 container min-w-2/4 max-w-3/4">
            <div className="shadow-4xl border-[0.5] border-gray-700 rounded-2xl dark:bg-gray-900 bg-gray-50 w-full lg:w-3/4 p-4 min-h-[100] animate-fadeIn">
                <form onSubmit={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    CreatePrompt();
                }}>
                    <textarea
                        ref={PromptInput}
                        value={Prompt?.title}
                        className="resize-none focus:ring-0 placeholder:text-body w-full outline-0 h-full"
                        placeholder="Sorunu buraya yazabilirsin.."
                        required
                        rows={3}
                        onChange={PromptInputOnChange}
                        onKeyDown={(e) => {
                            let { key, shiftKey } = e;

                            if (key === "Enter" && !shiftKey) {

                                if (Prompt?.title && Prompt?.title.length < 5)
                                    return;

                                e.preventDefault();
                                CreatePrompt();
                            }
                        }
                        }
                    ></textarea>
                    <div className="flex justify-end">
                        <button
                            disabled={PromptSendButtonState}
                            type="submit"
                            className={`${PromptSendButtonState ? "opacity-25 pointer-events-none" : ""} text-body dark:bg-neutral-900 dark:hover:bg-neutral-800 bg-neutral-100 hover:bg-neutral-50 outline-none border-[0.5] border-gray-700 focus:border-gray-600 transition-colors duration-300 ease-in-out shadow-xs font-medium leading-5 rounded-full text-sm px-4 py-2.5 cursor-pointer flex flex-row gap-1 items-center`}
                        >
                            {
                                Response?.status === "pending" && <svg aria-hidden="true" className="w-4 h-4 text-neutral-tertiary animate-spin fill-brand me-2" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                    <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                </svg>
                            }
                            Sorumu cevapla</button>
                    </div>
                </form>
            </div>
            {
                Response && Response.data && Response.data?.length > 0 ?
                    <div className="shadow-4xl border-[0.5] border-gray-700 rounded-2xl dark:bg-gray-900 bg-gray-50 w-full lg:w-3/4 p-4 min-h-[100] max-h-[250] overflow-auto animate-fadeIn">
                        <b className="text-lg">Geçmiş sorgularım</b>
                        <div className="mt-7 flex gap-1 flex-col">
                            {
                                Response.data.map((line, index) => {
                                    return (
                                        <div key={line.id + "_prompt"}>
                                            <div className="flex flex-col gap-1">
                                                <label className="text-gray-400">{line?.title}</label>
                                                <small className="text-gray-300 flex justify-end items-end">{moment(new Date(line.created_at as string)).format("DD MMMM dddd - HH:mm")}</small>
                                            </div>
                                            {
                                                Response && Response.data && index !== Response.data.length - 1 &&
                                                <hr className="h-px my-2 bg-neutral-700 border-0" />
                                            }
                                        </div>
                                    )
                                })
                            }
                        </div>
                    </div> :
                    Response && Response.data && Response.data.length === 0 ?
                        <div className="min-h-[100] max-h-[250]">
                            <label>Henüz sorgu yapmadınız..</label>
                        </div> :
                        <div className="min-h-[100] max-h-[250]">
                            <label>Geçmiş sorgularınız yükleniyor..</label>
                        </div>
            }
        </div>
    )
}

export default Index;