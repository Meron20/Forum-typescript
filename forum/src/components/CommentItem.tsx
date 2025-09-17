import type { Comment, QNAThread,Thread, User } from "../types";
import type { useRepo } from "../repo";
import { censorText } from "../utils/censor";
import { useState } from "react";


export default function CommentItem ({
    c,
    qna,
    currentUser,
    thread,
    repo,
    handleMarkAsAnswer,
}: {
    c: Comment;
    qna: QNAThread | null;
    currentUser: User | null;
    thread: Thread |  QNAThread;
    repo: ReturnType<typeof useRepo>;
    handleMarkAsAnswer: (id: number) => void;
}) {

    const [replying, setReplying] = useState(false);
    const [replyText, setReplyText] = useState("");

    const isAnswer = qna?.commentAnswerId === c.id;

    const handleReply = () => {
        if(!currentUser){
            alert("Du måste vara inloggad för ata svara.")
            return;
        }
    

    if (!replyText.trim()) return;

    repo.actions.addComment(thread.id, replyText, currentUser, c.id)
    setReplyText("")
    setReplying(false)

}

    return (
        <li>
            {isAnswer && (
                <div className="bg-emerald-600 text-white text-xs px-2 py-1 rounded-t-lg inline-block mb-1">
                   Markerad som svar
                </div>
            )}
        <div         
             className={`p-3 rounded-lg border ${
              isAnswer ? "border-emerald-600 bg-emerald-50" : "border-gray-200"
            }`}
            >    
            <p className="text-sm text-gray-700">{ censorText(c.content)}</p>
            <span className="text-xs text-gray-500">{c.creator.userName}</span>


            <div className="mt-3 flex gap-2 justify-end">
                {currentUser && (
                    <button
                        onClick={() => setReplying(!replying)}
                        className="px-3 py-1 text-xs border rounded border-blue-300 text-blue-600 hover:bg-blue-600 transtion bg-blue-500 text-white font-bold"
                        >  
                     Svara
                    </button>
                )}
           
                {currentUser && 
                  (currentUser.userName === c.creator.userName ||
                    currentUser.isModerator ||
                    currentUser.userName === thread.creator.userName) && (
                        <button onClick={() => repo.actions.deleteComment(c.id)}
                        className="px-3 py-1 text-xs border rounded border-red-300 text-red-600 hover:bg-red-600 transtion font-bold bg-red-500 text-white"
                        >  
                         Ta bort
                        </button>
                    )}

                    {
                        !isAnswer && 
                        !c.parentCommentId &&
                        currentUser?.userName === thread.creator.userName && 
                        thread.category === "QNA" && (
                            <button 
                             onClick ={() => handleMarkAsAnswer(c.id)}
                             className="px-3 py-1 text-xs border  bg-green-600 text-white rounded border-emerald-300 text-emerald-600 hover:bg-emerald-600 transtion font-bold"
                          >
                                Markera som svar

                            </button>
                        )}
                     </div>

                        {replying && (
                            <div className="mt-2">
                              <textarea
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                className="w-full border rounded p-2 text-sm text-black"
                                placeholder="Skriv ett svar..."
                              />
                              <button
                                onClick={handleReply}
                                className="mt-2 px-3 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-700  "
                              >
                                Skicka svar
                              </button>
                            </div>
                          )}
                </div>
            </li>
    )
}